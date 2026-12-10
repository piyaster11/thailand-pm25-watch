#!/usr/bin/env python3
"""Build data files for the Thailand PM2.5 smoke-source dashboard.

Public, no-key sources:
  * NASA FIRMS active-fire CSVs (VIIRS NOAA-20, NOAA-21, Suomi NPP; MODIS), South-East Asia, last 7 days
  * geoBoundaries admin boundaries (geo/*.geojson)
  * ESA WorldCover 2021 v200 land cover (sampled around each hotspot, read from the public AWS bucket)
  * WDPA protected areas (UNEP-WCMC public map service, saved in geo/wdpa.geojson)
  * PM2.5: Air4Thai (Pollution Control Department) if reachable, otherwise Open-Meteo / CAMS model
  * Wind: Open-Meteo forecast API (current 10 m wind)

Safety: if FIRMS returns no usable VIIRS rows, the script exits with code 2 and leaves the
existing data files untouched, so good data is never overwritten by an empty fetch.
"""
import csv, io, json, math, os, sys, time, datetime as dt
from collections import Counter, defaultdict
import requests
import numpy as np
from shapely.geometry import shape
from shapely import STRtree, points as shp_points

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
GEO = os.path.join(ROOT, 'geo')
OUT = os.path.join(ROOT, 'data')
BKK = dt.timezone(dt.timedelta(hours=7))
UA = {'User-Agent': 'thailand-pm25-watch (github.com/piyaster11/thailand-pm25-watch)'}
BBOX = (92.0, 5.0, 110.0, 29.0)

FIRMS = {
    'N20': 'https://firms.modaps.eosdis.nasa.gov/data/active_fire/noaa-20-viirs-c2/csv/J1_VIIRS_C2_SouthEast_Asia_7d.csv',
    'N21': 'https://firms.modaps.eosdis.nasa.gov/data/active_fire/noaa-21-viirs-c2/csv/J2_VIIRS_C2_SouthEast_Asia_7d.csv',
    'SNPP': 'https://firms.modaps.eosdis.nasa.gov/data/active_fire/suomi-npp-viirs-c2/csv/SUOMI_VIIRS_C2_SouthEast_Asia_7d.csv',
    'MODIS': 'https://firms.modaps.eosdis.nasa.gov/data/active_fire/modis-c6.1/csv/MODIS_C6_1_SouthEast_Asia_7d.csv',
}
COUNTRY = {'THA': ('Thailand', 'ไทย'), 'MMR': ('Myanmar', 'เมียนมา'), 'LAO': ('Laos', 'ลาว'), 'KHM': ('Cambodia', 'กัมพูชา')}
TH_PROV = {
 'Amnat Charoen':'อำนาจเจริญ','Ang Thong':'อ่างทอง','Bangkok':'กรุงเทพมหานคร','Bueng Kan':'บึงกาฬ','Buri Ram':'บุรีรัมย์',
 'Chachoengsao':'ฉะเชิงเทรา','Chai Nat':'ชัยนาท','Chaiyaphum':'ชัยภูมิ','Chanthaburi':'จันทบุรี','Chiang Mai':'เชียงใหม่',
 'Chiang Rai':'เชียงราย','Chon Buri':'ชลบุรี','Chumphon':'ชุมพร','Kalasin':'กาฬสินธุ์','Kamphaeng Phet':'กำแพงเพชร',
 'Kanchanaburi':'กาญจนบุรี','Khon Kaen':'ขอนแก่น','Krabi':'กระบี่','Lampang':'ลำปาง','Lamphun':'ลำพูน','Loei':'เลย',
 'Lopburi':'ลพบุรี','Mae Hong Son':'แม่ฮ่องสอน','Maha Sarakham':'มหาสารคาม','Mukdahan':'มุกดาหาร','Nakhon Nayok':'นครนายก',
 'Nakhon Pathom':'นครปฐม','Nakhon Phanom':'นครพนม','Nakhon Ratchasima':'นครราชสีมา','Nakhon Sawan':'นครสวรรค์',
 'Nakhon Si Thammarat':'นครศรีธรรมราช','Nan':'น่าน','Narathiwat':'นราธิวาส','Nong Bua Lam Phu':'หนองบัวลำภู',
 'Nong Khai':'หนองคาย','Nonthaburi':'นนทบุรี','Pathum Thani':'ปทุมธานี','Pattani':'ปัตตานี','Phangnga':'พังงา',
 'Phatthalung':'พัทลุง','Phayao':'พะเยา','Phetchabun':'เพชรบูรณ์','Phetchaburi':'เพชรบุรี','Phichit':'พิจิตร',
 'Phitsanulok':'พิษณุโลก','Phra Nakhon Si Ayutthaya':'พระนครศรีอยุธยา','Phrae':'แพร่','Phuket':'ภูเก็ต',
 'Prachin Buri':'ปราจีนบุรี','Prachuap Khiri Khan':'ประจวบคีรีขันธ์','Ranong':'ระนอง','Ratchaburi':'ราชบุรี',
 'Rayong':'ระยอง','Roi Et':'ร้อยเอ็ด','Sa Kaeo':'สระแก้ว','Sakon Nakhon':'สกลนคร','Samut Prakan':'สมุทรปราการ',
 'Samut Sakhon':'สมุทรสาคร','Samut Songkhram':'สมุทรสงคราม','Saraburi':'สระบุรี','Satun':'สตูล','Si Sa Ket':'ศรีสะเกษ',
 'Sing Buri':'สิงห์บุรี','Songkhla':'สงขลา','Sukhothai':'สุโขทัย','Suphan Buri':'สุพรรณบุรี','Surat Thani':'สุราษฎร์ธานี',
 'Surin':'สุรินทร์','Tak':'ตาก','Trang':'ตรัง','Trat':'ตราด','Ubon Ratchathani':'อุบลราชธานี','Udon Thani':'อุดรธานี',
 'Uthai Thani':'อุทัยธานี','Uttaradit':'อุตรดิตถ์','Yala':'ยะลา','Yasothon':'ยโสธร'}
LC_CLASS = {10: 'forest', 95: 'forest', 40: 'cropland', 20: 'shrub_grass', 30: 'shrub_grass', 90: 'shrub_grass',
            50: 'built', 60: 'other', 80: 'other', 70: 'other', 100: 'other'}
LC_LABEL = {'cropland': ('Cropland', 'พื้นที่เกษตร'), 'forest': ('Forest / tree cover', 'ป่าไม้'),
            'shrub_grass': ('Shrub & grassland', 'ไม้พุ่ม/ทุ่งหญ้า'), 'built': ('Built-up (may be industrial heat)', 'พื้นที่สิ่งปลูกสร้าง'),
            'other': ('Other (bare/water)', 'อื่น ๆ'), 'unknown': ('Not classified', 'ไม่ทราบ')}


def log(*a):
    print(time.strftime('%H:%M:%S'), *a, file=sys.stderr, flush=True)


def load_fc(name):
    with open(os.path.join(GEO, name)) as f:
        return json.load(f)['features']


def fix(g):
    return g if g.is_valid else g.buffer(0)


def fetch_firms():
    rows, status = [], {}
    for sat, url in FIRMS.items():
        try:
            r = requests.get(url, headers=UA, timeout=120)
            r.raise_for_status()
            rd = list(csv.DictReader(io.StringIO(r.text)))
            st = status[sat] = {'url': url, 'rows_file': len(rd), 'rows_region': 0, 'ok': True}
            for x in rd:
                try:
                    lat, lon = float(x['latitude']), float(x['longitude'])
                except Exception:
                    continue
                if not (BBOX[0] <= lon <= BBOX[2] and BBOX[1] <= lat <= BBOX[3]):
                    continue
                when = dt.datetime.strptime(x['acq_date'] + x['acq_time'].zfill(4), '%Y-%m-%d%H%M').replace(tzinfo=dt.timezone.utc)
                conf = x.get('confidence', '')
                if sat == 'MODIS':
                    try:
                        c = int(conf)
                    except Exception:
                        c = 0
                    cl = 'l' if c < 30 else ('h' if c >= 80 else 'n')
                else:
                    cl = (conf or 'n')[0].lower()
                rows.append({'lat': lat, 'lon': lon, 'sat': sat, 't': when, 'conf': cl, 'frp': float(x.get('frp') or 0)})
                st['rows_region'] += 1
        except Exception as e:
            status[sat] = {'url': url, 'ok': False, 'error': str(e)[:200]}
            log('FIRMS fail', sat, e)
    return rows, status


def first_hits(tree, pts):
    a, b = tree.query(pts, predicate='intersects')
    h = {}
    for i, j in zip(a, b):
        h.setdefault(int(i), int(j))
    return h


def assign_admin(rows):
    polys, meta = [], []
    for iso in COUNTRY:
        for f in load_fc(f'{iso}-ADM1.geojson'):
            polys.append(fix(shape(f['geometry'])))
            meta.append((iso, f['properties']['shapeName'].replace(' Province', '').strip()))
    pts = shp_points([(r['lon'], r['lat']) for r in rows])
    hit = first_hits(STRtree(polys), pts)
    for i, r in enumerate(rows):
        j = hit.get(i)
        r['iso'], r['adm1'] = (meta[j] if j is not None else (None, None))
    log('countries assigned')
    dpolys, dnames = [], []
    for f in load_fc('THA-ADM2.geojson'):
        dpolys.append(fix(shape(f['geometry'])))
        dnames.append(f['properties']['shapeName'])
    th_idx = [i for i, r in enumerate(rows) if r['iso'] == 'THA']
    if th_idx:
        dh = first_hits(STRtree(dpolys), shp_points([(rows[i]['lon'], rows[i]['lat']) for i in th_idx]))
        for k, i in enumerate(th_idx):
            j = dh.get(k)
            rows[i]['adm2'] = dnames[j] if j is not None else None
    log('districts assigned')
    wp, wn = [], []
    for f in load_fc('wdpa.geojson'):
        p = f['properties']
        if p.get('realm') == 'Marine' or not f.get('geometry'):
            continue
        try:
            wp.append(fix(shape(f['geometry'])))
        except Exception:
            continue
        wn.append(f"{p.get('name_eng') or p.get('name')} ({p.get('desig_eng')})")
    wh = first_hits(STRtree(wp), pts)
    for i, r in enumerate(rows):
        j = wh.get(i)
        r['pa'] = wn[j] if j is not None else None
    log('protected areas assigned')
    return [r for r in rows if r['iso']]


def landcover(rows):
    """Majority ESA WorldCover class in a ~400 m window (80 m overview, 5x5 px) around each hotspot."""
    try:
        import rasterio
        from rasterio.windows import Window
    except Exception as e:
        log('rasterio missing, land cover skipped', e)
        for r in rows:
            r['lc'] = 'unknown'
        return
    cache_path = os.path.join(ROOT, 'cache', 'landcover_cache.json')
    os.makedirs(os.path.dirname(cache_path), exist_ok=True)
    try:
        cache = json.load(open(cache_path))
    except Exception:
        cache = {}
    by_tile = defaultdict(list)
    for i, r in enumerate(rows):
        r['_k'] = f"{round(r['lat'], 3)},{round(r['lon'], 3)}"
        if r['_k'] in cache:
            r['lc'] = cache[r['_k']]
            continue
        by_tile[(int(math.floor(r['lat'] / 3) * 3), int(math.floor(r['lon'] / 3) * 3))].append(i)
    log('land cover: tiles to read', len(by_tile), 'points', sum(len(v) for v in by_tile.values()))
    with rasterio.Env(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR', GDAL_HTTP_MAX_RETRY=3, GDAL_HTTP_RETRY_DELAY=2, GDAL_CACHEMAX=512):
        for n, ((la, lo), idxs) in enumerate(by_tile.items()):
            ns = f"N{la:02d}" if la >= 0 else f"S{-la:02d}"
            ew = f"E{lo:03d}"
            url = f'/vsicurl/https://esa-worldcover.s3.eu-central-1.amazonaws.com/v200/2021/map/ESA_WorldCover_10m_2021_v200_{ns}{ew}_Map.tif'
            try:
                with rasterio.open(url, overview_level=2) as src:
                    for i in idxs:
                        r = rows[i]
                        row, col = src.index(r['lon'], r['lat'])
                        arr = src.read(1, window=Window(col - 2, row - 2, 5, 5), boundless=True, fill_value=0).ravel()
                        arr = arr[arr > 0]
                        r['lc'] = LC_CLASS.get(int(Counter(arr.tolist()).most_common(1)[0][0]), 'other') if arr.size else 'unknown'
                        cache[r['_k']] = r['lc']
            except Exception as e:
                log('WorldCover tile fail', ns, ew, str(e)[:120])
                for i in idxs:
                    rows[i]['lc'] = 'unknown'
            log(f'  tile {n+1}/{len(by_tile)} {ns}{ew} ({len(idxs)} pts)')
    if len(cache) > 400000:
        cache = dict(list(cache.items())[-300000:])
    json.dump(cache, open(cache_path, 'w'))


def fetch_pm25(adm_points):
    for url in ['https://air4thai.pcd.go.th/services/getNewAQI_JSON.php', 'http://air4thai.pcd.go.th/services/getNewAQI_JSON.php']:
        try:
            d = requests.get(url, headers=UA, timeout=25).json()
            st = []
            for s in d.get('stations', []):
                try:
                    v = float(s['AQILast']['PM25']['value'])
                except Exception:
                    continue
                if v < 0:
                    continue
                st.append({'name': s.get('nameEN') or s.get('nameTH'), 'name_th': s.get('nameTH'), 'area': s.get('areaEN'), 'iso': 'THA',
                           'lat': float(s['lat']), 'lon': float(s['long']), 'pm25': v,
                           'time': f"{s['AQILast'].get('date','')} {s['AQILast'].get('time','')}", 'kind': 'station'})
            if st:
                return st, {'name': 'Air4Thai, Pollution Control Department (ground stations)', 'url': 'http://air4thai.pcd.go.th/webV3/', 'kind': 'station'}
        except Exception as e:
            log('Air4Thai unavailable', url, str(e)[:100])
    out = []
    for k in range(0, len(adm_points), 80):
        chunk = adm_points[k:k + 80]
        params = {'latitude': ','.join(f"{p['lat']:.3f}" for p in chunk), 'longitude': ','.join(f"{p['lon']:.3f}" for p in chunk),
                  'current': 'pm2_5', 'hourly': 'pm2_5', 'past_days': 1, 'forecast_days': 1, 'timezone': 'Asia/Bangkok'}
        try:
            d = requests.get('https://air-quality-api.open-meteo.com/v1/air-quality', params=params, headers=UA, timeout=60).json()
            d = d if isinstance(d, list) else [d]
            for p, x in zip(chunk, d):
                cur, hrs = x.get('current', {}), x.get('hourly', {})
                now_s = cur.get('time')
                vals = [v for t, v in zip(hrs.get('time', []), hrs.get('pm2_5', [])) if v is not None and now_s and t <= now_s][-24:]
                out.append({'name': p['name'], 'name_th': p.get('name_th'), 'area': COUNTRY[p['iso']][0], 'iso': p['iso'],
                            'lat': p['lat'], 'lon': p['lon'], 'pm25': cur.get('pm2_5'),
                            'pm25_24h': round(sum(vals) / len(vals), 1) if vals else None, 'time': now_s, 'kind': 'model'})
        except Exception as e:
            log('Open-Meteo AQ fail', e)
    return out, {'name': 'Open-Meteo Air Quality API (CAMS global model, ~40 km grid): modelled, not measured', 'url': 'https://open-meteo.com/en/docs/air-quality-api', 'kind': 'model'}


def fetch_wind():
    grid = [(float(a), float(b)) for a in np.arange(6, 25, 1.5) for b in np.arange(93, 109.1, 1.5)]
    out = []
    for k in range(0, len(grid), 90):
        chunk = grid[k:k + 90]
        params = {'latitude': ','.join(f'{a:.2f}' for a, _ in chunk), 'longitude': ','.join(f'{b:.2f}' for _, b in chunk),
                  'current': 'wind_speed_10m,wind_direction_10m', 'wind_speed_unit': 'kmh', 'timezone': 'Asia/Bangkok'}
        try:
            d = requests.get('https://api.open-meteo.com/v1/forecast', params=params, headers=UA, timeout=60).json()
            d = d if isinstance(d, list) else [d]
            for (a, b), x in zip(chunk, d):
                c = x.get('current', {})
                if c.get('wind_direction_10m') is not None:
                    out.append({'lat': a, 'lon': b, 'spd': c.get('wind_speed_10m'), 'dir': c.get('wind_direction_10m'), 'time': c.get('time')})
        except Exception as e:
            log('Open-Meteo wind fail', e)
    return out


def haversine(a, b, c, d):
    p1, p2 = math.radians(a), math.radians(c)
    h = math.sin(math.radians(c - a) / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(math.radians(d - b) / 2) ** 2
    return 2 * 6371.0 * math.asin(math.sqrt(h))


def compass(deg):
    en = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW']
    th = ['เหนือ', 'ตะวันออกเฉียงเหนือ', 'ตะวันออก', 'ตะวันออกเฉียงใต้', 'ใต้', 'ตะวันตกเฉียงใต้', 'ตะวันตก', 'ตะวันตกเฉียงเหนือ']
    i = int(((deg % 360) + 22.5) // 45) % 8
    return en[i], th[i]


def check_cameras(seed):
    cams, now = [], time.time() * 1000
    for c in seed['cameras']:
        c = dict(c)
        if c.get('windy_id'):
            try:
                d = requests.get(f"https://node.windy.com/webcams/v1.0/detail/{c['windy_id']}", headers=UA, timeout=20).json()
                last = d.get('lastUpdate') or 0
                c['last_update_bkk'] = dt.datetime.fromtimestamp(last / 1000, BKK).strftime('%Y-%m-%d %H:%M') if last else None
                c['live'] = bool(last) and (now - last) < 48 * 3600 * 1000
            except Exception as e:
                c['live'] = None
                log('windy check fail', c['id'], e)
        else:
            try:
                c['live'] = requests.get(c['url'], headers={'User-Agent': 'Mozilla/5.0'}, timeout=20).status_code == 200
            except Exception:
                c['live'] = None
        c['checked_bkk'] = dt.datetime.now(BKK).strftime('%Y-%m-%d %H:%M')
        cams.append(c)
    return cams


def main():
    now = dt.datetime.now(dt.timezone.utc)
    rows, firms_status = fetch_firms()
    log('FIRMS rows in bbox', len(rows))
    if not any(r['sat'] != 'MODIS' for r in rows):
        log('No VIIRS rows in region: keeping existing data, exit 2'); sys.exit(2)
    rows = assign_admin(rows)
    if not any(r['sat'] != 'MODIS' for r in rows):
        log('No VIIRS rows inside TH/MM/LA/KH: keeping existing data, exit 2'); sys.exit(2)
    landcover(rows)

    latest_obs = max(r['t'] for r in rows)
    t24 = now - dt.timedelta(hours=24)
    for r in rows:
        r['in24'] = r['t'] >= t24
    good = [r for r in rows if r['conf'] != 'l']
    V = [r for r in good if r['sat'] != 'MODIS']
    V24 = [r for r in V if r['in24']]

    def split(rs):
        c, f = Counter(r['iso'] for r in rs), defaultdict(float)
        for r in rs:
            f[r['iso']] += r['frp']
        tot = sum(c.values()) or 1
        return {iso: {'count': c.get(iso, 0), 'share': round(100 * c.get(iso, 0) / tot, 1), 'frp': round(f.get(iso, 0), 1),
                      'name_en': COUNTRY[iso][0], 'name_th': COUNTRY[iso][1]} for iso in COUNTRY}

    def lc_split(rs):
        c = Counter(r.get('lc', 'unknown') for r in rs)
        tot = sum(c.values()) or 1
        return [{'key': k, 'label_en': LC_LABEL[k][0], 'label_th': LC_LABEL[k][1], 'count': v, 'share': round(100 * v / tot, 1)} for k, v in c.most_common()]

    def rank(rs, keyf, labf):
        agg = {}
        for r in rs:
            k = keyf(r)
            if k is None:
                continue
            a = agg.setdefault(k, {'count': 0, 'frp': 0.0, 'lc': Counter(), 'pa': 0, 'c24': 0, 'f24': 0.0})
            a['count'] += 1; a['frp'] += r['frp']; a['lc'][r.get('lc', 'unknown')] += 1
            a['pa'] += 1 if r.get('pa') else 0
            if r['in24']:
                a['c24'] += 1; a['f24'] += r['frp']
        out = []
        for k, a in agg.items():
            d = labf(k)
            d.update({'count_24h': a['c24'], 'frp_24h': round(a['f24'], 1), 'count_7d': a['count'], 'frp_7d': round(a['frp'], 1),
                      'top_landcover': a['lc'].most_common(1)[0][0],
                      'cropland_pct': round(100 * a['lc'].get('cropland', 0) / a['count'], 1),
                      'forest_pct': round(100 * a['lc'].get('forest', 0) / a['count'], 1),
                      'protected_pct': round(100 * a['pa'] / a['count'], 1)})
            out.append(d)
        out.sort(key=lambda d: (-d['count_7d'], -d['frp_7d']))
        return out

    th = [r for r in V if r['iso'] == 'THA']
    provinces = rank(th, lambda r: r['adm1'], lambda k: {'province': k, 'province_th': TH_PROV.get(k, '')})
    districts = rank(th, lambda r: (r.get('adm2'), r['adm1']) if r.get('adm2') else None,
                     lambda k: {'district': k[0], 'province': k[1], 'province_th': TH_PROV.get(k[1], '')})
    neigh = rank([r for r in V if r['iso'] != 'THA'], lambda r: (r['iso'], r['adm1']),
                 lambda k: {'country': COUNTRY[k[0]][0], 'country_th': COUNTRY[k[0]][1], 'region': k[1]})

    daily = defaultdict(Counter)
    for r in V:
        daily[r['t'].astimezone(BKK).strftime('%Y-%m-%d')][r['iso']] += 1
    daily_list = [{'date': d, **{iso: daily[d].get(iso, 0) for iso in COUNTRY}} for d in sorted(daily)]

    adm_points = []
    for iso in COUNTRY:
        for f in load_fc(f'{iso}-ADM1.geojson'):
            p = fix(shape(f['geometry'])).representative_point()
            nm = f['properties']['shapeName'].replace(' Province', '').strip()
            adm_points.append({'iso': iso, 'name': nm, 'name_th': TH_PROV.get(nm) if iso == 'THA' else None, 'lat': round(p.y, 4), 'lon': round(p.x, 4)})
    pm, pm_src = fetch_pm25(adm_points)
    wind = fetch_wind()
    log('pm', len(pm), pm_src['kind'], 'wind', len(wind))

    base = V24 if len(V24) >= 30 else V
    cells = defaultdict(list)
    for r in base:
        cells[(math.floor(r['lat'] / 0.25), math.floor(r['lon'] / 0.25))].append(r)
    seed = json.load(open(os.path.join(ROOT, 'scripts', 'cameras_seed.json')))
    cams = check_cameras(seed)
    live_cams = [c for c in cams if c.get('live') is not False]
    clusters = []
    for _, rs in sorted(cells.items(), key=lambda kv: -sum(r['frp'] for r in kv[1]))[:20]:
        w = sum(max(r['frp'], 0.1) for r in rs)
        lat = sum(r['lat'] * max(r['frp'], 0.1) for r in rs) / w
        lon = sum(r['lon'] * max(r['frp'], 0.1) for r in rs) / w
        iso = Counter(r['iso'] for r in rs).most_common(1)[0][0]
        adm1 = Counter(r['adm1'] for r in rs).most_common(1)[0][0]
        adm2 = Counter(r.get('adm2') for r in rs if r.get('adm2')).most_common(1)
        lcc = Counter(r.get('lc', 'unknown') for r in rs)
        pas = Counter(r['pa'] for r in rs if r.get('pa')).most_common(1)
        near = sorted(({'id': c['id'], 'name_en': c['name_en'], 'name_th': c['name_th'], 'url': c['url'],
                        'km': round(haversine(lat, lon, c['lat'], c['lon']))} for c in live_cams), key=lambda x: x['km'])[:2]
        nw = min(wind, key=lambda x: (x['lat'] - lat) ** 2 + (x['lon'] - lon) ** 2) if wind else None
        tw = compass((nw['dir'] + 180) % 360) if nw else None
        last = max(r['t'] for r in rs)
        clusters.append({
            'lat': round(lat, 4), 'lon': round(lon, 4), 'count': len(rs), 'frp': round(sum(r['frp'] for r in rs), 1),
            'iso': iso, 'country_en': COUNTRY[iso][0], 'country_th': COUNTRY[iso][1], 'adm1': adm1,
            'adm1_th': TH_PROV.get(adm1, '') if iso == 'THA' else '', 'adm2': adm2[0][0] if adm2 else None,
            'landcover': [{'key': k, 'pct': round(100 * v / len(rs))} for k, v in lcc.most_common(3)],
            'protected_area': pas[0][0] if pas else None, 'protected_n': sum(1 for r in rs if r.get('pa')),
            'last_seen_bkk': last.astimezone(BKK).strftime('%Y-%m-%d %H:%M'),
            'wind': {'spd': nw['spd'], 'from_deg': nw['dir'], 'toward_en': tw[0], 'toward_th': tw[1]} if nw else None,
            'nearest_cameras': near,
            'worldview': f"https://worldview.earthdata.nasa.gov/?v={lon-0.6:.2f},{lat-0.45:.2f},{lon+0.6:.2f},{lat+0.45:.2f}&l=VIIRS_NOAA20_CorrectedReflectance_TrueColor,VIIRS_NOAA20_Thermal_Anomalies_375m_All,Reference_Labels_15m,Reference_Features_15m&t={last.strftime('%Y-%m-%d')}",
            'firms': f"https://firms.modaps.eosdis.nasa.gov/map/#d:24hrs;@{lon:.3f},{lat:.3f},11.0z",
        })

    pm_valid = [p for p in pm if p.get('pm25') is not None]
    pm_th = sorted([p for p in pm_valid if p.get('iso') == 'THA'], key=lambda p: -p['pm25'])
    hs = [[round(r['lat'], 4), round(r['lon'], 4), round(r['frp'], 1), r['sat'], r['conf'], r['iso'],
           r['t'].astimezone(BKK).strftime('%m-%d %H:%M'), r.get('lc', 'unknown'), 1 if r['in24'] else 0,
           r.get('adm1') or '', r.get('adm2') or '', r.get('pa') or ''] for r in rows]
    summary = {
        'built_utc': now.strftime('%Y-%m-%dT%H:%M:%SZ'), 'built_bkk': now.astimezone(BKK).strftime('%Y-%m-%d %H:%M'),
        'latest_obs_bkk': latest_obs.astimezone(BKK).strftime('%Y-%m-%d %H:%M'),
        'window_24h_from_bkk': t24.astimezone(BKK).strftime('%Y-%m-%d %H:%M'),
        'counts': {
            'viirs_24h': len(V24), 'viirs_7d': len(V),
            'viirs_low_conf_24h': sum(1 for r in rows if r['sat'] != 'MODIS' and r['in24'] and r['conf'] == 'l'),
            'modis_24h': sum(1 for r in good if r['sat'] == 'MODIS' and r['in24']), 'modis_7d': sum(1 for r in good if r['sat'] == 'MODIS'),
            'frp_24h': round(sum(r['frp'] for r in V24), 1),
            'protected_24h': sum(1 for r in V24 if r.get('pa')), 'protected_7d': sum(1 for r in V if r.get('pa')),
            'th_protected_7d': sum(1 for r in th if r.get('pa')),
            'by_sat_7d': dict(Counter(r['sat'] for r in good)),
        },
        'split_24h': split(V24), 'split_7d': split(V),
        'landcover_24h': lc_split(V24), 'landcover_7d': lc_split(V), 'landcover_th_7d': lc_split(th),
        'landcover_th_24h': lc_split([r for r in V24 if r['iso'] == 'THA']),
        'top_provinces_24h': sorted([p for p in provinces if p['count_24h']], key=lambda p: (-p['count_24h'], -p['frp_24h']))[:5],
        'firms_status': firms_status, 'pm25_source': pm_src, 'pm25_top_th': pm_th[:10],
        'cluster_basis': '24h' if base is V24 else '7d', 'daily': daily_list,
    }
    os.makedirs(OUT, exist_ok=True)

    def dump(name, obj):
        tmp = os.path.join(OUT, name + '.tmp')
        with open(tmp, 'w') as f:
            json.dump(obj, f, ensure_ascii=False, separators=(',', ':'))
        os.replace(tmp, os.path.join(OUT, name))

    dump('summary.json', summary)
    dump('hotspots.json', {'fields': ['lat', 'lon', 'frp', 'sat', 'conf', 'iso', 'time_bkk', 'landcover', 'in24h', 'adm1', 'adm2', 'protected_area'], 'rows': hs})
    dump('provinces.json', provinces); dump('districts.json', districts); dump('neighbours.json', neigh)
    dump('clusters.json', clusters); dump('pm25.json', {'source': pm_src, 'points': pm_valid}); dump('wind.json', wind)
    dump('cameras.json', {'cameras': cams, 'networks': seed['networks'], 'not_public': seed['not_public']})
    hp = os.path.join(OUT, 'history.json')
    try:
        hist = json.load(open(hp))
    except Exception:
        hist = {}
    for d in daily_list:
        hist[d['date']] = {iso: d[iso] for iso in COUNTRY}
    dump('history.json', dict(sorted(hist.items())[-400:]))
    log('OK', summary['counts'])


if __name__ == '__main__':
    main()
