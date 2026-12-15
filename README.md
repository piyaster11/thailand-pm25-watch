# Thailand PM2.5 Watch · ฝุ่นมาจากไหน

[![On GitHub's Eye View](https://img.shields.io/badge/on-GitHub's_Eye_View-39d0ff)](https://johnnythetank.github.io/githubs-eye-view/#layers=mekong-fire-hotspots)

Open investigation dashboard of where Thailand's PM2.5 smoke comes from: NASA FIRMS satellite fire hotspots
(Thailand, Myanmar, Laos, Cambodia) by province, district, land cover and protected area, plus PM2.5, wind,
public cameras and cited evidence on the drivers of burning.

Live: https://piyaster11.github.io/thailand-pm25-watch/

* Static site (`index.html`, `app.js`, `style.css`, `data/*.json`), so it can move to Cloudflare Pages unchanged
  (build command: none, output directory: `/`).
* `scripts/build_data.py` rebuilds `data/`. It exits with code 2 and leaves data untouched if FIRMS returns nothing.
* `.github/workflows/refresh.yml` runs it at 07:30 and 17:30 Bangkok time and commits only non-empty results.
* Hand-curated: `data/evidence.json` (who/why, with citations) and `scripts/cameras_seed.json` (public cameras).

Data sources: NASA FIRMS, geoBoundaries, ESA WorldCover 2021, WDPA (UNEP-WCMC), Open-Meteo (CAMS air quality, wind),
Windy Webcams, NASA GIBS/Worldview. Unofficial; cross-check with GISTDA and Air4Thai.
