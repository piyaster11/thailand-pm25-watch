/* Thailand PM2.5 Watch: static front end. All numbers come from data/*.json built by scripts/build_data.py */
(function(){
'use strict';
const T={
 en:{badge:'Open investigation · unofficial · refreshed twice daily',
  title:'Where Thailand’s <em>smoke</em> comes from',
  sub:'The news reports the PM2.5 number. This page follows the smoke back to the fires: NASA satellite hotspots by province, district, land type and country, next to PM2.5, wind, public cameras and what the published evidence says about who and why.',
  h_today:'Where the smoke comes from today',l_today:'Satellite fire detections (VIIRS, 375 m) in Thailand, Myanmar, Laos and Cambodia over the last 24 hours. Click any small number to see its source.',
  h_map:'Map: fires, PM2.5, wind and cameras',l_map:'Each dot is one satellite fire detection. Bigger dots are hotter fires (FRP). Blue arrows show where the wind is blowing smoke. Tap anything for details.',
  h_trend:'Last 7 days',l_trend:'Daily VIIRS fire detections by country (Bangkok dates). The newest day is partial until the afternoon satellite pass.',
  h_tables:'Ranked tables',l_tables:'Sort by any column, search, or download as CSV. Counts are nominal and high-confidence VIIRS detections.',
  csv:'Download CSV',search:'Search province, district, region…',
  t_prov:'Thai provinces',t_dist:'Thai districts',t_neigh:'Neighbour states/provinces',
  h_clusters:'Biggest fire clusters right now',l_clusters:'Grid cells of about 25 km ranked by total fire power. For each one: what is burning, whether it is inside a protected area, where the wind is taking the smoke, the nearest public camera and a satellite photo link.',
  h_pm:'PM2.5: where the air is worst',h_who:'Who’s behind it: what the evidence says',
  h_cams:'Cameras and the eye in the sky',l_cams:'There is no public CCTV pointed at burning fields. These are real public cameras near fire areas and smoky cities, checked on every refresh. They show haze and sky, not the fire itself. For the fire itself, use the satellite links.',
  h_method:'Method and limitations',h_sources:'Sources',
  s_hot24:'fire detections, last 24 h',s_th:'in Thailand',s_ngh:'in Myanmar, Laos, Cambodia',s_lc:'on cropland',s_pa:'inside protected areas',
  fresh:'Data built {b} (Bangkok time). Latest satellite detection: {o}. 24-hour window from {w}.',
  split:'Thailand vs neighbours (24 h)',topprov:'Top 5 Thai provinces (24 h)',land:'What is burning (24 h)',
  win24:'Last 24 h',win7:'7 days',conf:'Hide low confidence',l_hot:'Fire hotspots',l_pm:'PM2.5',l_wind:'Wind',l_cam:'Cameras',l_cl:'Top clusters',l_sat:'Satellite true colour (yesterday)',
  province:'Province',district:'District',country:'Country',region:'State / province',c24:'24 h',f24:'FRP 24 h (MW)',c7:'7 days',f7:'FRP 7 d (MW)',toplc:'Main land cover',crop:'Cropland %',forest:'Forest %',prot:'Protected area %',
  near:'Nearest public camera',km:'~{k} km from cluster',windto:'Wind is carrying smoke toward the {d} ({s} km/h)',
  lastseen:'Last detected',det:'detections',frp:'Fire power',inpa:'Inside',sat:'Satellite view (NASA Worldview)',firms:'Open in NASA FIRMS',
  pm_model:'PM2.5 below is <b>modelled</b> by the CAMS global model via Open-Meteo, at each province centre, because Thailand’s official Air4Thai station feed did not answer our automated request from outside Thailand. Treat it as an estimate and check <a href="http://air4thai.pcd.go.th/webV3/" target="_blank" rel="noopener">Air4Thai</a> for official station readings. Thai 24-hour standard: 37.5 µg/m³; WHO guideline: 15 µg/m³.',
  pm_station:'PM2.5 below comes from Air4Thai ground stations (Pollution Control Department). Thai 24-hour standard: 37.5 µg/m³; WHO guideline: 15 µg/m³.',
  pm_name:'Place',pm_now:'PM2.5 now (µg/m³)',pm_24:'24 h average',pm_time:'Time',
  live:'Live',dead:'Not updating',lastimg:'last image',networks:'Official camera and fire-watch networks',notpublic:'Fire cameras that exist but are not public',
  cams_live:'Public cameras (checked {c})',
  foot:'Built by Piya’s Grok Bot from public data. Unofficial; not a substitute for GISTDA, PCD or DNP information. Code and data: <a href="https://github.com/piyaster11/thailand-pm25-watch">GitHub</a>.',
  nav:[['today','Today'],['map-s','Map'],['trend','7 days'],['tables','Tables'],['clusters','Clusters'],['pm','PM2.5'],['who','Who'],['cams','Cameras'],['method','Method'],['sources','Sources']]
 },
 th:{badge:'งานสืบค้นแบบเปิด · ไม่เป็นทางการ · อัปเดตวันละ 2 ครั้ง',
  title:'ควัน<em>ฝุ่น PM2.5</em> มาจากไหน',
  sub:'ข่าวรายงานแต่ตัวเลขฝุ่น หน้านี้ตามควันกลับไปหาไฟ: จุดความร้อนจากดาวเทียม NASA แยกตามจังหวัด อำเภอ ประเภทพื้นที่ และประเทศ พร้อมค่า PM2.5 ทิศลม กล้องสาธารณะ และหลักฐานที่เผยแพร่ว่าใครและเพราะอะไร',
  h_today:'วันนี้ควันมาจากไหน',l_today:'จุดความร้อนจากดาวเทียม (VIIRS 375 ม.) ในไทย เมียนมา ลาว กัมพูชา ใน 24 ชั่วโมงล่าสุด กดตัวเลขเล็กเพื่อดูแหล่งที่มา',
  h_map:'แผนที่: ไฟ ฝุ่น ลม และกล้อง',l_map:'แต่ละจุดคือจุดความร้อนหนึ่งจุด จุดใหญ่คือไฟแรง (FRP) ลูกศรสีฟ้าคือทิศที่ลมพัดควันไป แตะเพื่อดูรายละเอียด',
  h_trend:'7 วันล่าสุด',l_trend:'จำนวนจุดความร้อน VIIRS รายวันแยกประเทศ (วันที่ตามเวลาไทย) วันล่าสุดยังไม่ครบจนกว่าดาวเทียมรอบบ่ายจะผ่าน',
  h_tables:'ตารางจัดอันดับ',l_tables:'เรียงตามคอลัมน์ ค้นหา หรือดาวน์โหลด CSV นับเฉพาะจุดความร้อน VIIRS ความเชื่อมั่นปกติและสูง',
  csv:'ดาวน์โหลด CSV',search:'ค้นหาจังหวัด อำเภอ รัฐ…',
  t_prov:'จังหวัดในไทย',t_dist:'อำเภอในไทย',t_neigh:'รัฐ/แขวงในประเทศเพื่อนบ้าน',
  h_clusters:'กลุ่มไฟใหญ่ที่สุดตอนนี้',l_clusters:'ช่องตาราง ~25 กม. จัดอันดับตามพลังความร้อนรวม แต่ละกลุ่มบอกว่าอะไรกำลังไหม้ อยู่ในพื้นที่อนุรักษ์หรือไม่ ลมพาควันไปทางไหน กล้องสาธารณะที่ใกล้ที่สุด และลิงก์ภาพดาวเทียม',
  h_pm:'PM2.5: ที่ไหนอากาศแย่ที่สุด',h_who:'ใครอยู่เบื้องหลัง: หลักฐานว่าอย่างไร',
  h_cams:'กล้องและตาบนฟ้า',l_cams:'ไม่มีกล้อง CCTV สาธารณะที่ส่องไปยังไร่ที่กำลังเผา รายการนี้คือกล้องสาธารณะจริงใกล้พื้นที่ไฟและเมืองที่มีหมอกควัน ตรวจสอบทุกครั้งที่อัปเดต แสดงหมอกควันและท้องฟ้า ไม่ใช่ตัวไฟ หากต้องการดูไฟให้ใช้ลิงก์ภาพดาวเทียม',
  h_method:'วิธีการและข้อจำกัด',h_sources:'แหล่งที่มา',
  s_hot24:'จุดความร้อน 24 ชม.',s_th:'อยู่ในไทย',s_ngh:'อยู่ในเมียนมา ลาว กัมพูชา',s_lc:'อยู่ในพื้นที่เกษตร',s_pa:'อยู่ในพื้นที่อนุรักษ์',
  fresh:'สร้างข้อมูลเมื่อ {b} (เวลาไทย) จุดความร้อนล่าสุด {o} ช่วง 24 ชม. นับจาก {w}',
  split:'ไทย vs เพื่อนบ้าน (24 ชม.)',topprov:'5 จังหวัดสูงสุด (24 ชม.)',land:'อะไรกำลังไหม้ (24 ชม.)',
  win24:'24 ชม.',win7:'7 วัน',conf:'ซ่อนความเชื่อมั่นต่ำ',l_hot:'จุดความร้อน',l_pm:'PM2.5',l_wind:'ลม',l_cam:'กล้อง',l_cl:'กลุ่มไฟหลัก',l_sat:'ภาพดาวเทียมสีจริง (เมื่อวาน)',
  province:'จังหวัด',district:'อำเภอ',country:'ประเทศ',region:'รัฐ/แขวง',c24:'24 ชม.',f24:'FRP 24 ชม. (MW)',c7:'7 วัน',f7:'FRP 7 วัน (MW)',toplc:'สิ่งปกคลุมหลัก',crop:'เกษตร %',forest:'ป่า %',prot:'พื้นที่อนุรักษ์ %',
  near:'กล้องสาธารณะที่ใกล้ที่สุด',km:'ห่างจากกลุ่มไฟ ~{k} กม.',windto:'ลมพาควันไปทาง{d} ({s} กม./ชม.)',
  lastseen:'พบล่าสุด',det:'จุด',frp:'พลังความร้อน',inpa:'อยู่ใน',sat:'ภาพดาวเทียม (NASA Worldview)',firms:'เปิดใน NASA FIRMS',
  pm_model:'ค่า PM2.5 ด้านล่างเป็น<b>ค่าจากแบบจำลอง</b> CAMS ผ่าน Open-Meteo ที่ศูนย์กลางของแต่ละจังหวัด เพราะระบบ Air4Thai ไม่ตอบสนองคำขออัตโนมัติจากนอกประเทศไทย ใช้เป็นค่าประมาณ และดูค่าสถานีทางการที่ <a href="http://air4thai.pcd.go.th/webV3/" target="_blank" rel="noopener">Air4Thai</a> มาตรฐานไทยเฉลี่ย 24 ชม. 37.5 µg/m³ แนวทาง WHO 15 µg/m³',
  pm_station:'ค่า PM2.5 ด้านล่างมาจากสถานี Air4Thai กรมควบคุมมลพิษ มาตรฐานไทยเฉลี่ย 24 ชม. 37.5 µg/m³ แนวทาง WHO 15 µg/m³',
  pm_name:'พื้นที่',pm_now:'PM2.5 ตอนนี้ (µg/m³)',pm_24:'เฉลี่ย 24 ชม.',pm_time:'เวลา',
  live:'ใช้งานได้',dead:'ไม่อัปเดต',lastimg:'ภาพล่าสุด',networks:'เครือข่ายกล้องและระบบเฝ้าระวังไฟทางการ',notpublic:'กล้องไฟป่าที่มีแต่ไม่เปิดสาธารณะ',
  cams_live:'กล้องสาธารณะ (ตรวจเมื่อ {c})',
  foot:'จัดทำโดย Grok Bot ของปิยะ จากข้อมูลสาธารณะ ไม่เป็นทางการ ไม่ใช่ข้อมูลแทน GISTDA คพ. หรือกรมอุทยานฯ โค้ดและข้อมูล: <a href="https://github.com/piyaster11/thailand-pm25-watch">GitHub</a>',
  nav:[['today','วันนี้'],['map-s','แผนที่'],['trend','7 วัน'],['tables','ตาราง'],['clusters','กลุ่มไฟ'],['pm','PM2.5'],['who','ใคร'],['cams','กล้อง'],['method','วิธีการ'],['sources','แหล่งที่มา']]
 }};
const ISO_COL={THA:'var(--th)',MMR:'var(--mm)',LAO:'var(--la)',KHM:'var(--kh)'};
const ISO_HEX={THA:'#d9480f',MMR:'#7048e8',LAO:'#1c7ed6',KHM:'#2b8a3e'};
const LC={cropland:['Cropland','พื้นที่เกษตร','#f2c94c'],forest:['Forest / tree cover','ป่าไม้','#2f9e44'],shrub_grass:['Shrub & grassland','ไม้พุ่ม/ทุ่งหญ้า','#94d82d'],built:['Built-up','สิ่งปลูกสร้าง','#e03131'],other:['Other','อื่น ๆ','#adb5bd'],unknown:['Not classified','ไม่ทราบ','#ced4da']};
// Data sources (numbered D1..)
const DS=[
 ['NASA FIRMS, VIIRS NOAA-20 (375 m) active fires, South-East Asia, 7 days','https://firms.modaps.eosdis.nasa.gov/data/active_fire/noaa-20-viirs-c2/csv/J1_VIIRS_C2_SouthEast_Asia_7d.csv'],
 ['NASA FIRMS, VIIRS NOAA-21 (375 m) active fires, South-East Asia, 7 days','https://firms.modaps.eosdis.nasa.gov/data/active_fire/noaa-21-viirs-c2/csv/J2_VIIRS_C2_SouthEast_Asia_7d.csv'],
 ['NASA FIRMS, VIIRS Suomi NPP (375 m) active fires, South-East Asia, 7 days','https://firms.modaps.eosdis.nasa.gov/data/active_fire/suomi-npp-viirs-c2/csv/SUOMI_VIIRS_C2_SouthEast_Asia_7d.csv'],
 ['NASA FIRMS, MODIS Collection 6.1 (1 km) active fires, South-East Asia, 7 days','https://firms.modaps.eosdis.nasa.gov/data/active_fire/modis-c6.1/csv/MODIS_C6_1_SouthEast_Asia_7d.csv'],
 ['geoBoundaries (open admin boundaries): Thailand ADM1/ADM2, Myanmar, Laos, Cambodia ADM1','https://www.geoboundaries.org/'],
 ['ESA WorldCover 10 m 2021 v200 land cover (public AWS bucket)','https://esa-worldcover.org/en'],
 ['World Database on Protected Areas (UNEP-WCMC & IUCN), public map service','https://data-gis.unep-wcmc.org/server/rest/services/ProtectedSites/The_World_Database_of_Protected_Areas/MapServer'],
 ['Open-Meteo Air Quality API (CAMS global model)','https://open-meteo.com/en/docs/air-quality-api'],
 ['Open-Meteo Weather Forecast API (10 m wind)','https://open-meteo.com/en/docs'],
 ['Windy Webcams (camera pages and last-update time)','https://www.windy.com/webcams'],
 ['NASA GIBS / Worldview (VIIRS NOAA-20 corrected reflectance, true colour)','https://worldview.earthdata.nasa.gov/'],
 ['Air4Thai, Pollution Control Department (official PM2.5 stations; cross-check)','http://air4thai.pcd.go.th/webV3/'],
 ['GISTDA hotspot dashboard (official Thai hotspot counts; cross-check)','https://disaster.gistda.or.th/fire']
];
let L=localStorage.getItem('pm25lang')||((navigator.language||'').startsWith('th')?'th':'en');
const $=s=>document.querySelector(s);
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const fmt=n=>n==null?'–':Number(n).toLocaleString('en-US',{maximumFractionDigits:1});
const t=(k,o)=>{let s=T[L][k]||T.en[k]||k;if(o)for(const x in o)s=s.replace('{'+x+'}',o[x]);return s;};
const ds=(...n)=>'<sup class="s">'+n.map(i=>`<a href="#d${i}" title="${esc(DS[i-1][0])}">[D${i}]</a>`).join('')+'</sup>';
const es=(arr)=>'<sup class="s">'+arr.map(i=>`<a href="#e${i}">[${i}]</a>`).join('')+'</sup>';
const lcName=k=>(LC[k]||LC.unknown)[L==='th'?1:0];
const lcTag=k=>`<span class="lc lc-${k}">${esc(lcName(k))}</span>`;
let D={};
async function j(p){const r=await fetch(p+'?v='+Date.now().toString().slice(0,-5));if(!r.ok)throw new Error(p+' '+r.status);return r.json();}

async function init(){
 const names=['summary','provinces','districts','neighbours','clusters','pm25','wind','cameras','evidence','hotspots','history'];
 const vals=await Promise.all(names.map(n=>j('data/'+n+'.json').catch(e=>{console.warn(e);return null;})));
 names.forEach((n,i)=>D[n]=vals[i]);
 document.querySelectorAll('.seg button').forEach(b=>b.onclick=()=>{L=b.dataset.lang;localStorage.setItem('pm25lang',L);render();});
 buildMap();
 render();
}
function render(){
 document.documentElement.lang=L;
 document.querySelectorAll('.seg button').forEach(b=>b.classList.toggle('on',b.dataset.lang===L));
 document.querySelectorAll('[data-i]').forEach(e=>e.innerHTML=t(e.dataset.i));
 document.querySelectorAll('[data-ph]').forEach(e=>e.placeholder=t(e.dataset.ph));
 $('#nav').innerHTML=T[L].nav.map(([id,n])=>`<a href="#${id}">${n}</a>`).join('');
 renderHero();renderToday();renderControls();renderLegend();renderChart();renderTables();renderClusters();renderPM();renderWho();renderCams();renderMethod();renderSources();
 $('#foot').innerHTML=t('foot');
 refreshMap();
}
function renderHero(){
 const s=D.summary;if(!s)return;const c=s.counts,sp=s.split_24h;
 const ngh=sp.MMR.count+sp.LAO.count+sp.KHM.count;
 const crop=(s.landcover_24h.find(x=>x.key==='cropland')||{share:0}).share;
 $('#stats').innerHTML=[
  [fmt(c.viirs_24h),t('s_hot24'),ds(1,2,3)],
  [sp.THA.share+'%',t('s_th')+' ('+fmt(sp.THA.count)+')',ds(1,2,5)],
  [(100-sp.THA.share).toFixed(1)+'%',t('s_ngh')+' ('+fmt(ngh)+')',ds(1,2,5)],
  [crop+'%',t('s_lc'),ds(6)],
  [fmt(c.protected_24h),t('s_pa'),ds(7)]
 ].map(([b,l,src])=>`<div class="stat"><b>${b}</b><span>${l}${src}</span></div>`).join('');
 $('#fresh').innerHTML=t('fresh',{b:s.built_bkk,o:s.latest_obs_bkk,w:s.window_24h_from_bkk});
}
function renderToday(){
 const s=D.summary;if(!s)return;const sp=s.split_24h;
 const bar=Object.keys(sp).map(k=>`<span style="width:${sp[k].share}%;background:${ISO_COL[k]}" title="${sp[k].name_en} ${sp[k].share}%"></span>`).join('');
 const rows=Object.keys(sp).map(k=>`<div class="kv"><span class="k"><i class="dot" style="background:${ISO_COL[k]}"></i>${L==='th'?sp[k].name_th:sp[k].name_en}</span><span><b>${fmt(sp[k].count)}</b> · ${sp[k].share}% · ${fmt(sp[k].frp)} MW</span></div>`).join('');
 const s7=s.split_7d;
 const tp=s.top_provinces_24h.map((p,i)=>`<div class="kv"><span class="k">${i+1}. ${esc(L==='th'?p.province_th||p.province:p.province)}</span><span><b>${p.count_24h}</b> · ${lcTag(p.top_landcover)}</span></div>`).join('');
 const lc=s.landcover_24h;
 const lbar=lc.map(x=>`<span style="width:${x.share}%;background:${(LC[x.key]||LC.unknown)[2]}" title="${esc(x.label_en)} ${x.share}%"></span>`).join('');
 const lrows=lc.map(x=>`<div class="kv"><span class="k"><i class="dot" style="background:${(LC[x.key]||LC.unknown)[2]}"></i>${esc(lcName(x.key))}</span><span><b>${fmt(x.count)}</b> · ${x.share}%</span></div>`).join('');
 const thlc=(s.landcover_th_24h||[]).find(x=>x.key==='cropland');
 const sentence=L==='th'
  ?`ใน 24 ชม. ล่าสุด ดาวเทียมพบจุดความร้อน ${fmt(s.counts.viirs_24h)} จุด ${sp.THA.share}% อยู่ในไทย และ ${(100-sp.THA.share).toFixed(1)}% อยู่ในประเทศเพื่อนบ้าน (7 วัน: ไทย ${s7.THA.share}%) จุดส่วนใหญ่อยู่ใน${lcName(lc[0].key)} (${lc[0].share}%)${thlc?` ในไทยอยู่ในพื้นที่เกษตร ${thlc.share}%`:''}`
  :`In the last 24 hours satellites detected ${fmt(s.counts.viirs_24h)} fires: ${sp.THA.share}% in Thailand and ${(100-sp.THA.share).toFixed(1)}% across the border (7-day share in Thailand: ${s7.THA.share}%). Most are on ${lcName(lc[0].key).toLowerCase()} (${lc[0].share}%)${thlc?`; inside Thailand, ${thlc.share}% are on cropland`:''}.`;
 $('#todaygrid').innerHTML=`
  <div class="card"><h3>${t('split')}${ds(1,2,5)}</h3><div class="bar">${bar}</div>${rows}<p class="small muted" style="margin:8px 0 0">${esc(sentence)}</p></div>
  <div class="card"><h3>${t('topprov')}${ds(1,2,5,6)}</h3>${tp||'<p class="muted">–</p>'}<p class="small muted" style="margin:8px 0 0">${L==='th'?'จำนวนจุด 24 ชม. · สิ่งปกคลุมดินหลัก':'24 h detections · main land cover'}</p></div>
  <div class="card"><h3>${t('land')}${ds(6)}</h3><div class="bar">${lbar}</div>${lrows}<p class="small muted" style="margin:8px 0 0">${L==='th'?'ESA WorldCover 2021 รอบแต่ละจุด ~400 ม.':'ESA WorldCover 2021, majority class in ~400 m around each detection.'}</p></div>`;
}
// ---------- Map ----------
let map,layers={},state={win:'24',hideLow:true,show:{hot:true,pm:true,wind:true,cam:true,cl:true,sat:false}};
function buildMap(){
 map=L_.map('map',{preferCanvas:true,zoomControl:true}).setView([16.2,101],5);
 L_.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}',{maxZoom:16,attribution:'Tiles © Esri, HERE, Garmin, © OpenStreetMap contributors'}).addTo(map);
 layers.ref=L_.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Reference/MapServer/tile/{z}/{y}/{x}',{maxZoom:16,pane:'overlayPane'});
 const y=new Date(Date.now()-86400000+7*3600000).toISOString().slice(0,10);
 layers.sat=L_.tileLayer(`https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/VIIRS_NOAA20_CorrectedReflectance_TrueColor/default/${y}/GoogleMapsCompatible_Level9/{z}/{y}/{x}.jpg`,{maxNativeZoom:9,maxZoom:18,opacity:.9,attribution:'NASA GIBS / Worldview'});
 layers.hot=L_.layerGroup();layers.pm=L_.layerGroup();layers.wind=L_.layerGroup();layers.cam=L_.layerGroup();layers.cl=L_.layerGroup();
 if(window.innerWidth>900)map.setView([15.6,101.2],6);else map.setView([15.8,101],5);
}
const L_=window.L;
function pmColor(v){return v==null?'#adb5bd':v<=15?'#4dabf7':v<=25?'#51cf66':v<=37.5?'#fcc419':v<=75?'#ff922b':'#e03131';}
function refreshMap(){
 if(!map)return;
 Object.values(layers).forEach(l=>map.removeLayer(l));
 Object.values(layers).forEach(l=>{if(l.clearLayers)l.clearLayers();});
 const rend=L_.canvas({padding:.3});
 if(D.hotspots){
  const F=D.hotspots.fields,ix=Object.fromEntries(F.map((f,i)=>[f,i]));
  for(const r of D.hotspots.rows){
   if(r[ix.sat]==='MODIS')continue;
   if(state.win==='24'&&!r[ix.in24h])continue;
   if(state.hideLow&&r[ix.conf]==='l')continue;
   const frp=r[ix.frp];
   const m=L_.circleMarker([r[0],r[1]],{renderer:rend,radius:Math.min(9,2.5+Math.sqrt(frp)/1.6),color:'#7a1d00',weight:.6,fillColor:r[ix.in24h]?'#ff3d00':'#ffa94d',fillOpacity:.75});
   m.bindPopup(()=>`<b>${L==='th'?'จุดความร้อน':'Fire detection'}</b> (${r[ix.sat]}, ${({h:'high',n:'nominal',l:'low'})[r[ix.conf]]||r[ix.conf]} conf.)<br>${r[ix.time_bkk]} ${L==='th'?'เวลาไทย':'Bangkok time'}<br>FRP ${frp} MW<br>${esc([r[ix.adm2],r[ix.adm1]].filter(Boolean).join(', '))} (${r[ix.iso]})<br>${lcTag(r[ix.landcover])}${r[ix.protected_area]?'<br>'+t('inpa')+': '+esc(r[ix.protected_area]):''}<br><a target="_blank" rel="noopener" href="https://firms.modaps.eosdis.nasa.gov/map/#d:24hrs;@${r[1]},${r[0]},12.0z">NASA FIRMS ↗</a>`);
   m.addTo(layers.hot);
  }
 }
 if(D.pm25){for(const p of D.pm25.points){
  L_.circleMarker([p.lat,p.lon],{radius:5,color:'#333',weight:1.5,fillColor:pmColor(p.pm25),fillOpacity:.55,dashArray:p.kind==='model'?'2 2':null}).bindPopup(`<b>${esc(L==='th'&&p.name_th?p.name_th:p.name)}</b> (${esc(p.area||'')})<br>PM2.5 ${fmt(p.pm25)} µg/m³${p.pm25_24h!=null?'<br>'+t('pm_24')+': '+fmt(p.pm25_24h):''}<br><span class="small">${esc(p.time||'')} · ${p.kind==='model'?(L==='th'?'ค่าแบบจำลอง CAMS':'CAMS model estimate'):'Air4Thai station'}</span>`).addTo(layers.pm);}}
 if(D.wind){for(const w of D.wind){
  const to=(w.dir+180)%360;
  L_.marker([w.lat,w.lon],{icon:L_.divIcon({className:'',html:`<div class="windarrow" style="transform:rotate(${to}deg)">↑</div>`,iconSize:[18,18],iconAnchor:[9,9]}),interactive:true}).bindPopup(`${L==='th'?'ลมจาก':'Wind from'} ${Math.round(w.dir)}°, ${fmt(w.spd)} km/h<br><span class="small">${esc(w.time)} · Open-Meteo</span>`).addTo(layers.wind);}}
 if(D.cameras){for(const c of D.cameras.cameras){ if(c.live===false)continue;
  L_.marker([c.lat,c.lon],{icon:L_.divIcon({className:'',html:'<div class="camicon">📷</div>',iconSize:[20,20],iconAnchor:[10,10]})}).bindPopup(`<b>${esc(L==='th'?c.name_th:c.name_en)}</b><br>${esc(c.type)}${c.approx?' (approx. location)':''}<br>${c.last_update_bkk?t('lastimg')+': '+c.last_update_bkk+'<br>':''}<a href="${esc(c.url)}" target="_blank" rel="noopener">${L==='th'?'เปิดกล้อง':'Open camera'} ↗</a>`).addTo(layers.cam);}}
 if(D.clusters){D.clusters.slice(0,10).forEach((c,i)=>{
  L_.circleMarker([c.lat,c.lon],{radius:16,color:'#c92a2a',weight:2,fill:false,dashArray:'4 4'}).bindPopup(`<b>#${i+1} ${esc([c.adm2,c.adm1,c.country_en].filter(Boolean).join(', '))}</b><br>${c.count} ${t('det')}, ${fmt(c.frp)} MW<br><a href="#cl${i+1}">${L==='th'?'ดูรายละเอียด':'Details'} ↓</a>`).addTo(layers.cl);});}
 if(state.show.sat)layers.sat.addTo(map);
 layers.ref.addTo(map);
 ['hot','pm','wind','cl','cam'].forEach(k=>{if(state.show[k])layers[k].addTo(map);});
}
function renderControls(){
 const chip=(k,lab)=>`<label class="chip"><input type="checkbox" data-k="${k}" ${state.show[k]?'checked':''}> ${lab}</label>`;
 $('#controls').innerHTML=`<span class="segd"><button data-w="24" class="${state.win==='24'?'on':''}">${t('win24')}</button><button data-w="7" class="${state.win==='7'?'on':''}">${t('win7')}</button></span>
 <label class="chip"><input type="checkbox" id="hl" ${state.hideLow?'checked':''}> ${t('conf')}</label>
 ${chip('hot','🔥 '+t('l_hot'))}${chip('pm','🟠 '+t('l_pm'))}${chip('wind','➜ '+t('l_wind'))}${chip('cam','📷 '+t('l_cam'))}${chip('cl','◌ '+t('l_cl'))}${chip('sat','🛰 '+t('l_sat'))}`;
 document.querySelectorAll('#controls [data-w]').forEach(b=>b.onclick=()=>{state.win=b.dataset.w;renderControls();refreshMap();});
 $('#hl').onchange=e=>{state.hideLow=e.target.checked;refreshMap();};
 document.querySelectorAll('#controls [data-k]').forEach(b=>b.onchange=e=>{state.show[b.dataset.k]=e.target.checked;refreshMap();});
}
function renderLegend(){
 const pmsrc=D.pm25&&D.pm25.source.kind==='model'?ds(8):ds(12);
 $('#legend').innerHTML=`<span><i class="dot" style="background:#ff3d00"></i>${L==='th'?'จุดความร้อน 24 ชม.':'Fire, last 24 h'}${ds(1,2,3)}</span><span><i class="dot" style="background:#ffa94d"></i>${L==='th'?'1–7 วันก่อน':'Fire, 1–7 days ago'}</span>
 <span>PM2.5 µg/m³${pmsrc}: <i class="dot" style="background:#4dabf7"></i>≤15 <i class="dot" style="background:#51cf66"></i>≤25 <i class="dot" style="background:#fcc419"></i>≤37.5 <i class="dot" style="background:#ff922b"></i>≤75 <i class="dot" style="background:#e03131"></i>&gt;75</span>
 <span><b style="color:#1c7ed6">↑</b> ${L==='th'?'ทิศที่ลมพัดไป':'wind blowing toward'}${ds(9)}</span><span>📷 ${L==='th'?'กล้องสาธารณะ':'public camera'}${ds(10)}</span><span>🛰 ${L==='th'?'ภาพสีจริง':'true colour'}${ds(11)}</span>`;
}
function renderChart(){
 const s=D.summary;if(!s)return;const d=s.daily;const isos=['THA','MMR','LAO','KHM'];
 const max=Math.max(...d.map(x=>isos.reduce((a,k)=>a+x[k],0)),1);
 const W=Math.max(320,Math.min(1180,($('#chart').clientWidth||900)-28)),H=230,pad=34,bw=(W-pad-10)/d.length;
 let g='';
 d.forEach((x,i)=>{let y=H-24;isos.forEach(k=>{const h=(x[k]/max)*(H-50);y-=h;g+=`<rect x="${pad+i*bw+4}" y="${y}" width="${bw-8}" height="${h}" fill="${ISO_HEX[k]}"><title>${x.date} ${k}: ${x[k]}</title></rect>`;});
  const tot=isos.reduce((a,k)=>a+x[k],0);g+=`<text x="${pad+i*bw+bw/2}" y="${y-4}" text-anchor="middle" font-size="11" fill="#333">${tot}</text><text x="${pad+i*bw+bw/2}" y="${H-8}" text-anchor="middle" font-size="11" fill="#666">${x.date.slice(5)}</text>`;});
 const leg=isos.map(k=>`<span><i class="dot" style="background:${ISO_HEX[k]}"></i>${s.split_7d[k][L==='th'?'name_th':'name_en']}</span>`).join(' ');
 $('#chart').innerHTML=`<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="daily hotspots">${g}</svg><div class="legend">${leg}<span>${ds(1,2,5)}</span></div>`;
}
// ---------- Tables ----------
let tab='prov',sortK=null,sortD=-1;
const COLS={
 prov:[['province','province'],['province_th',''],['count_24h','c24',1],['frp_24h','f24',1],['count_7d','c7',1],['frp_7d','f7',1],['top_landcover','toplc'],['cropland_pct','crop',1],['forest_pct','forest',1],['protected_pct','prot',1]],
 dist:[['district','district'],['province','province'],['province_th',''],['count_24h','c24',1],['frp_24h','f24',1],['count_7d','c7',1],['frp_7d','f7',1],['top_landcover','toplc'],['cropland_pct','crop',1],['forest_pct','forest',1],['protected_pct','prot',1]],
 neigh:[['country','country'],['region','region'],['count_24h','c24',1],['frp_24h','f24',1],['count_7d','c7',1],['frp_7d','f7',1],['top_landcover','toplc'],['cropland_pct','crop',1],['forest_pct','forest',1],['protected_pct','prot',1]]};
const SRC={prov:'provinces',dist:'districts',neigh:'neighbours'};
function renderTables(){
 $('#tabs').innerHTML=[['prov','t_prov'],['dist','t_dist'],['neigh','t_neigh']].map(([k,l])=>`<button data-t="${k}" class="${tab===k?'on':''}">${t(l)}</button>`).join('')+`<span class="small muted" style="align-self:center">${ds(1,2,5,6,7)}</span>`;
 document.querySelectorAll('#tabs [data-t]').forEach(b=>b.onclick=()=>{tab=b.dataset.t;sortK=null;renderTables();});
 $('#q').oninput=drawTable;$('#csv').onclick=downloadCSV;drawTable();
}
function rowsNow(){
 let rs=(D[SRC[tab]]||[]).slice();const q=($('#q').value||'').toLowerCase().trim();
 if(q)rs=rs.filter(r=>Object.values(r).join(' ').toLowerCase().includes(q));
 if(sortK)rs.sort((a,b)=>{const x=a[sortK],y=b[sortK];return (typeof x==='number'?x-y:String(x).localeCompare(String(y)))*sortD;});
 return rs;
}
function drawTable(){
 const cols=COLS[tab],rs=rowsNow();
 const head='<tr><th class="n">#</th>'+cols.map(([k,l,n])=>`<th data-k="${k}" class="${n?'n':''} ${sortK===k?'sorted':''}">${l?t(l):'ไทย'}${sortK===k?(sortD<0?' ▼':' ▲'):''}</th>`).join('')+'</tr>';
 const body=rs.slice(0,1200).map((r,i)=>'<tr><td class="n">'+(i+1)+'</td>'+cols.map(([k,,n])=>`<td class="${n?'n':''}">${k==='top_landcover'?lcTag(r[k]):n?fmt(r[k]):esc(r[k])}</td>`).join('')+'</tr>').join('');
 $('#tbl').innerHTML='<thead>'+head+'</thead><tbody>'+body+'</tbody>';
 document.querySelectorAll('#tbl th[data-k]').forEach(th=>th.onclick=()=>{const k=th.dataset.k;if(sortK===k)sortD=-sortD;else{sortK=k;sortD=-1;}drawTable();});
}
function downloadCSV(){
 const cols=COLS[tab],rs=rowsNow();
 const lines=[cols.map(c=>c[0]).join(',')].concat(rs.map(r=>cols.map(([k])=>{const v=r[k]==null?'':String(r[k]);return /[",\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v;}).join(',')));
 const blob=new Blob(['\ufeff'+lines.join('\n')],{type:'text/csv;charset=utf-8'});
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=`thailand-pm25-watch_${SRC[tab]}_${(D.summary||{}).built_bkk||''}.csv`.replace(/[ :]/g,'-');a.click();
}
// ---------- Clusters ----------
function renderClusters(){
 const c=D.clusters||[];const basis=D.summary&&D.summary.cluster_basis==='7d'?(L==='th'?'(ใช้ข้อมูล 7 วัน)':'(based on 7 days)'):(L==='th'?'(24 ชม.)':'(last 24 h)');
 $('#clist').innerHTML=c.slice(0,12).map((x,i)=>{
  const where=[x.adm2,L==='th'&&x.adm1_th?x.adm1_th:x.adm1,L==='th'?x.country_th:x.country_en].filter(Boolean).join(', ');
  const lc=x.landcover.map(l=>`${lcTag(l.key)} ${l.pct}%`).join(' ');
  const cams=x.nearest_cameras.map(k=>`<div class="kv"><span class="k">📷 <a href="${esc(k.url)}" target="_blank" rel="noopener">${esc(L==='th'?k.name_th:k.name_en)}</a></span><span class="muted">${t('km',{k:fmt(k.km)})}</span></div>`).join('');
  return `<div class="card cl" id="cl${i+1}"><h3><span>${esc(where)}</span><span class="rank">#${i+1}</span></h3>
  <div class="kv"><span class="k">${t('det')} ${basis}</span><span><b>${x.count}</b>${ds(1,2,3)}</span></div>
  <div class="kv"><span class="k">${t('frp')}</span><span><b>${fmt(x.frp)}</b> MW</span></div>
  <div class="kv"><span class="k">${t('lastseen')}</span><span>${esc(x.last_seen_bkk)}</span></div>
  <div class="kv"><span class="k">${L==='th'?'สิ่งปกคลุมดิน':'Land cover'}${ds(6)}</span><span>${lc}</span></div>
  ${x.protected_area?`<div class="kv"><span class="k">${t('inpa')}${ds(7)}</span><span>${esc(x.protected_area)} (${x.protected_n})</span></div>`:''}
  ${x.wind?`<div class="kv"><span class="k">${L==='th'?'ลม':'Wind'}${ds(9)}</span><span>${esc(t('windto',{d:L==='th'?x.wind.toward_th:x.wind.toward_en,s:fmt(x.wind.spd)}))}</span></div>`:''}
  <div class="small muted" style="margin-top:6px">${t('near')}${ds(10)}</div>${cams}
  <div class="links"><a class="btn" href="${esc(x.worldview)}" target="_blank" rel="noopener">🛰 ${t('sat')}</a><a class="btn" href="${esc(x.firms)}" target="_blank" rel="noopener">🔥 ${t('firms')}</a></div></div>`;}).join('');
}
// ---------- PM2.5 ----------
function renderPM(){
 const p=D.pm25;if(!p)return;const model=p.source.kind==='model';
 $('#pmlede').innerHTML=(model?t('pm_model'):t('pm_station'))+(model?ds(8):ds(12));
 const rs=p.points.filter(x=>(x.iso||'THA')==='THA').sort((a,b)=>b.pm25-a.pm25).slice(0,15);
 $('#pmtbl').innerHTML=`<thead><tr><th class="n">#</th><th>${t('pm_name')}</th><th class="n">${t('pm_now')}</th>${model?`<th class="n">${t('pm_24')}</th>`:''}<th>${t('pm_time')}</th></tr></thead><tbody>`+
  rs.map((x,i)=>`<tr><td class="n">${i+1}</td><td>${esc(L==='th'&&x.name_th?x.name_th:x.name)}</td><td class="n"><i class="dot" style="background:${pmColor(x.pm25)}"></i> <b>${fmt(x.pm25)}</b></td>${model?`<td class="n">${fmt(x.pm25_24h)}</td>`:''}<td>${esc(x.time)}</td></tr>`).join('')+'</tbody>';
}
// ---------- Who ----------
function renderWho(){
 const e=D.evidence;if(!e)return;
 $('#whodisc').innerHTML=esc(L==='th'?e.disclaimer_th:e.disclaimer_en);
 $('#wholist').innerHTML=e.drivers.map(d=>`<div class="card driver"><h3>${esc(L==='th'?d.title_th:d.title_en)}</h3><ul>${d.points.map(p=>`<li>${esc(L==='th'?p.th:p.en)}${es(p.src)}</li>`).join('')}</ul>${(d.companies||[]).map(c=>`<div class="co">${esc(L==='th'?c.th:c.en)}${es(c.src)}</div>`).join('')}</div>`).join('');
}
// ---------- Cameras ----------
function renderCams(){
 const c=D.cameras;if(!c)return;
 const checked=(c.cameras[0]||{}).checked_bkk||'';
 const cams=c.cameras.map(x=>`<div class="cam"><div><b><a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(L==='th'?x.name_th:x.name_en)}</a></b><div class="small muted">${esc(x.type)} · ${esc(x.operator)}${x.approx?(L==='th'?' · ตำแหน่งโดยประมาณ':' · approximate location'):''}</div>
  <div class="small">${nearestCluster(x)}</div></div><div class="small" style="text-align:right;white-space:nowrap">${x.live===false?`<span class="bad">${t('dead')}</span>`:`<span class="ok">● ${t('live')}</span>`}${x.last_update_bkk?'<br>'+t('lastimg')+'<br>'+esc(x.last_update_bkk):''}</div></div>`).join('');
 const nets=c.networks.map(n=>`<div class="cam"><div><b><a href="${esc(n.url)}" target="_blank" rel="noopener">${esc(L==='th'?n.name_th:n.name_en)}</a></b><div class="small muted">${esc(n.note)}</div></div><div class="small">${n.official?(L==='th'?'ทางการ':'official'):''}</div></div>`).join('');
 const np=c.not_public.map(n=>`<div class="cam"><div><b>${esc(L==='th'?n.name_th:n.name_en)}</b><div class="small muted">${esc(n.note)} <a href="${esc(n.url)}" target="_blank" rel="noopener">${esc(n.source)} ↗</a></div></div></div>`).join('');
 $('#camlist').innerHTML=`<div class="grid2"><div class="card"><h3>${t('cams_live',{c:checked})}${ds(10)}</h3>${cams}</div><div class="card"><h3>${t('networks')}</h3>${nets}<h3 style="margin-top:14px">${t('notpublic')}</h3>${np}</div></div>`;
}
function hav(a,b,c,d){const R=6371,r=Math.PI/180,x=Math.sin((c-a)*r/2)**2+Math.cos(a*r)*Math.cos(c*r)*Math.sin((d-b)*r/2)**2;return 2*R*Math.asin(Math.sqrt(x));}
function nearestCluster(cam){
 const cl=D.clusters||[];if(!cl.length)return '';
 let best=null;cl.forEach((x,i)=>{const k=hav(cam.lat,cam.lon,x.lat,x.lon);if(!best||k<best.k)best={k,i,x};});
 const nm=[best.x.adm2,best.x.adm1].filter(Boolean).join(', ');
 return L==='th'?`กลุ่มไฟหลักที่ใกล้ที่สุด: #${best.i+1} ${esc(nm)} ห่าง ~${Math.round(best.k)} กม.`:`Nearest top cluster: #${best.i+1} ${esc(nm)}, ~${Math.round(best.k)} km away`;
}
// ---------- Method ----------
function renderMethod(){
 const s=D.summary||{counts:{}};const st=s.firms_status||{};
 const satline=Object.entries(st).map(([k,v])=>`${k}: ${v.ok?(v.rows_file+' rows in file, '+(v.rows_region||0)+' in our area'):'fetch failed'}`).join(' · ');
 const en=`<p><b>What a hotspot is.</b> A hotspot (fire detection) is a 375 m satellite pixel (VIIRS) where the ground was much hotter than its surroundings when a satellite passed over${ds(1,2,3)}. One fire can show up as several pixels, and the same fire can be seen by two satellites (NOAA-20 and NOAA-21 pass about 50 minutes apart), so treat counts as a relative measure of burning, not a count of separate fires. FRP (fire radiative power, in megawatts) measures how intense the fire was at that moment.</p>
 <p><b>When satellites look.</b> VIIRS satellites cross Thailand around 01:00–03:00 and 13:00–15:00 Bangkok time; MODIS around 10:30 and 13:30 (MODIS is shown only in the counts, not the map). Fires that start and end between passes are missed, as are fires under thick cloud or smoke. Small fires below the detection limit are missed too. The newest day in the chart is partial.</p>
 <p><b>False positives.</b> Hot industrial sites, flares and sun glint can be detected as fires. Detections on "built-up" land are flagged for this reason. We hide low-confidence detections by default and count only nominal- and high-confidence ones.</p>
 <p><b>Where.</b> Each detection is placed in a country and a Thai province and district using geoBoundaries polygons${ds(5)}. Boundaries are simplified, so detections within a few hundred metres of a border may be assigned to the neighbour.</p>
 <p><b>What is burning.</b> We take the most common ESA WorldCover 2021 land-cover class in a ~400 m window around each detection${ds(6)}. WorldCover is a 2021 map, so recently cleared forest may show as forest or cropland. "Cropland" means the fire is on farmland; it does not say which crop. Protected areas come from the WDPA${ds(7)}; Thailand's National Forest Reserves are mostly not in WDPA, so GISTDA's official land-use split${ds(13)} is the better cross-check for forest fires inside Thailand.</p>
 <p><b>PM2.5 and wind.</b> ${D.pm25&&D.pm25.source.kind==='model'?'PM2.5 is modelled (CAMS via Open-Meteo)'+ds(8)+' because Air4Thai'+ds(12)+' did not answer automated requests from outside Thailand. Model values are smoothed over ~40 km and can miss local peaks.':'PM2.5 comes from Air4Thai ground stations'+ds(12)+'.'} Wind is the current 10 m wind from Open-Meteo${ds(9)}; arrows point where the air is moving to. Smoke higher in the atmosphere can travel differently from surface wind.</p>
 <p><b>Who.</b> Satellites show where and on what kind of land fires burn, not who lit them. The "Who" section only reports what named, published sources say, and does not name individuals.</p>
 <p><b>Refresh.</b> A GitHub Action rebuilds the data twice a day (about 07:30 and 17:30 Bangkok time, after the night and afternoon satellite passes have reached FIRMS). If NASA returns an empty file, the old data is kept. Last FIRMS fetch: ${esc(satline)}.</p>`;
 const th=`<p><b>จุดความร้อนคืออะไร</b> คือพิกเซลดาวเทียม VIIRS ขนาด 375 ม. ที่ร้อนกว่าพื้นที่รอบข้างมากขณะดาวเทียมผ่าน${ds(1,2,3)} ไฟหนึ่งกองอาจปรากฏหลายพิกเซล และอาจถูกดาวเทียมสองดวงเห็นซ้ำ (NOAA-20 และ NOAA-21 ผ่านห่างกันราว 50 นาที) จึงควรใช้เป็นตัวชี้วัดเชิงเปรียบเทียบ ไม่ใช่จำนวนไฟที่แยกกัน FRP (เมกะวัตต์) คือความรุนแรงของไฟ ณ ขณะนั้น</p>
 <p><b>ดาวเทียมผ่านเมื่อไร</b> VIIRS ผ่านไทยราว 01:00–03:00 และ 13:00–15:00 น. MODIS ราว 10:30 และ 13:30 น. (แสดงเฉพาะในตัวเลข) ไฟที่เกิดและดับระหว่างรอบ ไฟใต้เมฆหรือควันหนา และไฟเล็กมากอาจตรวจไม่พบ วันล่าสุดในกราฟยังไม่ครบ</p>
 <p><b>สัญญาณผิดพลาด</b> โรงงานที่มีความร้อนสูง เปลวไฟเผาก๊าซ หรือแสงสะท้อน อาจถูกนับเป็นไฟ จุดที่อยู่บนพื้นที่สิ่งปลูกสร้างจึงถูกระบุไว้ และเราซ่อนจุดความเชื่อมั่นต่ำเป็นค่าเริ่มต้น</p>
 <p><b>ที่ไหน</b> ระบุประเทศ จังหวัด และอำเภอด้วยขอบเขตจาก geoBoundaries${ds(5)} ซึ่งถูกทำให้ง่ายขึ้น จุดใกล้ชายแดนไม่กี่ร้อยเมตรอาจถูกนับเป็นอีกฝั่ง</p>
 <p><b>อะไรกำลังไหม้</b> ใช้ประเภทสิ่งปกคลุมดินที่พบมากที่สุดของ ESA WorldCover 2021 ในรัศมี ~400 ม.${ds(6)} เป็นแผนที่ปี 2564 ป่าที่เพิ่งถูกแผ้วถางอาจยังแสดงเป็นป่า "พื้นที่เกษตร" ไม่ได้บอกชนิดพืช พื้นที่อนุรักษ์มาจาก WDPA${ds(7)} ซึ่งส่วนใหญ่ไม่รวมป่าสงวนแห่งชาติ จึงควรเทียบกับข้อมูลทางการของ GISTDA${ds(13)}</p>
 <p><b>PM2.5 และลม</b> ${D.pm25&&D.pm25.source.kind==='model'?'ค่า PM2.5 เป็นค่าแบบจำลอง CAMS ผ่าน Open-Meteo'+ds(8)+' เพราะ Air4Thai'+ds(12)+' ไม่ตอบคำขออัตโนมัติจากนอกประเทศ ค่าแบบจำลองเฉลี่ยพื้นที่ ~40 กม. อาจไม่เห็นค่าสูงเฉพาะจุด':'ค่า PM2.5 มาจากสถานี Air4Thai'+ds(12)} ลมคือลมระดับ 10 ม. จาก Open-Meteo${ds(9)} ลูกศรชี้ทิศที่ลมพัดไป ควันในระดับสูงอาจเคลื่อนต่างจากลมผิวพื้น</p>
 <p><b>ใคร</b> ดาวเทียมบอกได้ว่าไฟอยู่ที่ไหนและบนพื้นที่แบบใด แต่ไม่ได้บอกว่าใครจุด ส่วน "ใคร" จึงรายงานเฉพาะสิ่งที่แหล่งข่าวและงานวิจัยที่ระบุชื่อเผยแพร่ไว้ และไม่ระบุชื่อบุคคล</p>
 <p><b>การอัปเดต</b> GitHub Action สร้างข้อมูลใหม่วันละสองครั้ง (ราว 07:30 และ 17:30 น.) หาก NASA ส่งไฟล์ว่าง จะเก็บข้อมูลเดิมไว้ ผลการดึงล่าสุด: ${esc(satline)}</p>`;
 $('#methodbody').innerHTML=L==='th'?th:en;
}
function renderSources(){
 const e=D.evidence;
 $('#srclist').innerHTML='<li style="list-style:none;margin-left:-24px"><b>'+(L==='th'?'ข้อมูล':'Data')+'</b></li>'+DS.map((d,i)=>`<li id="d${i+1}" value="${i+1}"><b>D${i+1}</b> ${esc(d[0])}: <a href="${esc(d[1])}" target="_blank" rel="noopener">${esc(d[1])}</a></li>`).join('')+
 '<li style="list-style:none;margin-left:-24px;margin-top:10px"><b>'+(L==='th'?'หลักฐานเรื่องสาเหตุ':'Evidence on drivers')+'</b></li>'+(e?e.sources.map(s=>`<li id="e${s.n}" value="${s.n}"><b>[${s.n}]</b> ${esc(s.title)}: <a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.url)}</a></li>`).join(''):'');
}
init().catch(e=>{console.error(e);document.querySelector('main').insertAdjacentHTML('afterbegin','<p class="callout">Data failed to load: '+esc(e.message)+'</p>');});
})();
