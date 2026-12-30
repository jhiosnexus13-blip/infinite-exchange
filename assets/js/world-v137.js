/* v137 — town centre and quays stops, one grouped/deduped jump list, clickable bridge markers,
   Market Gates glazing + kerbs + lamps. Preview only. IE_V137=false disables.
   Stop coordinates are real lat/lon from the REAL.md pass (Haven / Breydon bridge ends, Market Place polygon).
   v138: The Rows (on OSM Row 61, way 39074512), South Quay (OSM way 36800070) and Southtown (Bridge Road, west of Haven Bridge, way 192346919) now use real OSM coordinates. */
export function initV137({ T, S, warp, fx }) {
  const info = { stops: 0, grouped: 0, regroups: 0, glazing: 0 };
  fx.v137Info = info; window.__fx137 = info;
  const J = fx.extraJumps || (fx.extraJumps = {});
  const spots = fx.mapSpots || (fx.mapSpots = []);

  /* ---- town centre & quays stops (lat/lon -> world once the projection origin is ready) ---- */
  const STOPS = [
    ['haven_bridge', 'Haven Bridge', [52.60643 + 0.000542 * 0.14, 1.721964 + 0.001286 * 0.14], [52.606972, 1.72325], 2.4, true, '#7fd4ff', 'HAVEN BR'],
    ['herring_bridge', 'Herring Bridge', [52.592916 + 0.00009 * 0.10, 1.724964 + 0.002042 * 0.10], [52.593006, 1.727006], 6.8, true, '#7fd4ff', 'HERRING BR'],
    ['suspension_bridge', 'Suspension Bridge Site', [52.612815, 1.723824], [52.612842, 1.723513], null, false, '#d8c49a', 'SUSPENSION SITE'],
    ['breydon_bridge', 'Breydon Bridge', [52.61313 - 0.002055 * 0.10, 1.716614 - 0.001855 * 0.10], [52.611075, 1.714759], 4.1, true, '#7fd4ff', 'BREYDON BR'],
    ['market_place', 'Market Place', [52.6084, 1.7270], [52.6098, 1.7270], null, false, '#ffcc66', 'MARKET PL'],
    ['the_rows', 'The Rows', [52.606869, 1.724646], [52.606768, 1.724396], null, false, '#ffcc66', null],
    ['south_quay', 'South Quay', [52.606905, 1.723858], [52.606974, 1.723247], null, false, '#ffcc66', null],
    ['southtown', 'Southtown', [52.606286, 1.721694], [52.606657, 1.722493], null, false, '#ffcc66', null],
    ['havenbridge_house', "Havenbridge House", [52.607679, 1.722596], [52.607752, 1.721931], null, false, '#ffcc66', 'HAVENBRIDGE HSE'],
    ['north_quay', "North Quay", [52.608543, 1.72182], [52.60929, 1.721694], null, false, '#ffcc66', 'NORTH QUAY'],
    ['town_hall', "Town Hall", [52.605762, 1.724416], [52.605906, 1.724756], null, false, '#ffcc66', 'TOWN HALL'], /* v139: west (quay) front, tower centred */
    ['star_hotel', "Star Hotel", [52.606721, 1.723883], [52.606757, 1.724623], null, false, '#ffcc66', 'STAR HOTEL'],
    ['st_georges_park', "St George's Park", [52.605915, 1.731258], [52.605908, 1.731353], null, false, '#ffcc66', 'ST GEORGE PK'],
    ['bure_park', "Bure Park", [52.629168, 1.725325], [52.629178, 1.725143], null, false, '#ffcc66', 'BURE PARK'],
    /* v139: Minster + heritage/civic landmarks (OSM footprints; stand ~20 m out from the main front) */
    ['gy_minster', "Great Yarmouth Minster", [52.611054, 1.726516], [52.61137, 1.727329], null, false, '#ffcc66', 'MINSTER'],
    ['kings_henrys_tower', "King Henry's Tower", [52.611964, 1.728929], [52.611766, 1.728891], null, false, '#ffcc66', 'KHT'],
    ['covered_market', "Covered Market", [52.609067, 1.726659], [52.608869, 1.726699], null, false, '#ffcc66', 'COVERED MKT'],
    ['tolhouse', "Tolhouse Gaol", [52.604519, 1.727405], [52.604407, 1.727503], null, false, '#ffcc66', 'TOLHOUSE'],
    ['elizabethan_house', "Elizabethan House", [52.605214, 1.724988], [52.605307, 1.725276], null, false, '#ffcc66', 'ELIZ HOUSE'],
    ['time_tide', "Time and Tide", [52.601606, 1.730882], [52.601595, 1.731207], null, false, '#ffcc66', 'TIME+TIDE'],
    ['st_georges_theatre', "St George's Theatre", [52.60528, 1.729844], [52.605193, 1.729552], null, false, '#ffcc66', 'ST GEORGE TH'],
    ['gy_station', "Great Yarmouth Station", [52.612759, 1.720791], [52.612561, 1.720817], null, false, '#ffcc66', 'STATION'],
    /* v141: Fishermen's Hospital (open west side of the U) and Nelson's Monument; both from OSM */
    ['fishermens_hospital', "Fishermen's Hospital", [52.610068, 1.726708], [52.610068, 1.727226], null, false, '#ffcc66', 'FISHERMENS HSP'],
    ['nelsons_monument', "Nelson's Monument", [52.588639, 1.733598], [52.58844, 1.733598], null, false, '#ffcc66', 'NELSON MON']
  ];
  let tries = 0;
  const place = () => {
    let ok = true;
    try {
      for (const [k, , a, f, deckY, raw, col, lab] of STOPS) {
        const q = fx.local(a[0], a[1]), r = fx.local(f[0], f[1]), A = warp(q.e, q.n), F = warp(r.e, r.n);
        J[k] = [A.x, A.z, deckY != null ? [F.x, F.z, 0.06, deckY] : [F.x, F.z, 0.08], raw];
        if (lab && !spots.some(s => s.label === lab)) spots.push({ pos: A, label: lab, col, jump: k });
      }
      /* Herring Bridge: marker + stop at the model's centre, on the deck facing east */
      if (fx.herringBridge) {
        const hb = fx.herringBridge;
        J.herring_bridge = [hb.x - 30, hb.z, [hb.x + 30, hb.z, 0.06, 2.9], true];
        if (!spots.some(s => s.label === 'HERRING BR')) spots.push({ pos: hb.clone(), label: 'HERRING BR', col: '#7fd4ff', jump: 'herring_bridge' });
      } else ok = false;
      info.stops = STOPS.length + (fx.herringBridge ? 1 : 0);
    } catch (_) { ok = false; }
    if (!ok && ++tries < 30) setTimeout(place, 1000);
    else addButtons();
  };

  /* ---- one grouped, de-duplicated jump list ---- */
  const GROUPS = [
    ['Seafront', ['plaza', 'pleasure_beach', 'tower_complex', 'britannia_pier', 'wellington_pier', 'joyland', 'arc_cinema', 'lodge', 'harbour_mouth', 'venetian_waterways', 'dance_ancients', 'police_investigation_centre', 'versions_hatch', 'the_stack']],
    ['Town centre & quays', ['haven_bridge', 'herring_bridge', 'breydon_bridge', 'suspension_bridge', 'market_place', 'the_rows', 'south_quay', 'southtown', 'town_hall', 'star_hotel', 'north_quay', 'havenbridge_house']],
    ['Heritage & civic', ['gy_minster', 'kings_henrys_tower', 'covered_market', 'tolhouse', 'elizabethan_house', 'time_tide', 'st_georges_theatre', 'gy_station', 'fishermens_hospital', 'nelsons_monument']],
    ['Parks', ['st_georges_park', 'bure_park']],
    ['Newtown', ['sturdee_ave', 'sturdee_curve', 'cunningham_ave', 'beatty_rd', 'the_avenues', 'iron_duke', 'newtown_archive', 'youth_centre', 'racecourse', 'barnard_field', 'barnard_bridge', 'jellicoe_deck']]
  ];
  const LABELS = {}; STOPS.forEach(s => { LABELS[s[0]] = s[1]; }); LABELS.herring_bridge = 'Herring Bridge';
  function addButtons() {
    const nav = document.querySelector('.wmap-jumps');
    if (!nav) { if (++tries < 60) setTimeout(addButtons, 800); return; }
    for (const k in LABELS) if (!nav.querySelector(`[data-jump="${k}"]`)) {
      const b = document.createElement('button'); b.type = 'button'; b.dataset.jump = k; b.textContent = LABELS[k]; nav.appendChild(b);
    }
    watch(nav);
  }
  let quiet = 0, mo = null, t0 = performance.now(), done = 0;
  function regroup(nav) {
    if (mo) mo.disconnect();
    const seen = new Map();
    for (const b of [...nav.querySelectorAll('button[data-jump]')]) { if (seen.has(b.dataset.jump)) b.remove(); else seen.set(b.dataset.jump, b); }
    nav.querySelectorAll('.wmap-grp').forEach(e => e.remove());
    const used = new Set(), frag = document.createDocumentFragment();
    const head = txt => { const h = document.createElement('div'); h.className = 'wmap-grp'; h.textContent = txt; h.style.cssText = 'flex:0 0 100%;width:100%;font:700 10px ui-monospace,monospace;letter-spacing:.12em;color:#00ff9d;opacity:.75;margin:6px 0 2px;text-transform:uppercase'; return h; };
    for (const [name, keys] of GROUPS) {
      const own = keys.filter(k => seen.has(k)); if (!own.length) continue;
      frag.appendChild(head(name)); own.forEach(k => { frag.appendChild(seen.get(k)); used.add(k); });
    }
    const rest = [...seen.keys()].filter(k => !used.has(k));
    if (rest.length) { frag.appendChild(head('More')); rest.forEach(k => frag.appendChild(seen.get(k))); }
    nav.appendChild(frag);
    info.grouped = seen.size; info.regroups++; done = seen.size;
    if (mo) mo.observe(nav, { childList: true });
  }
  function watch(nav) {
    mo = new MutationObserver(() => { quiet = performance.now(); });
    mo.observe(nav, { childList: true });
    const tick = () => {
      const now = performance.now(), n = nav.querySelectorAll('button[data-jump]').length;
      if ((now - quiet > 2500 && n !== done) || (now - t0 > 32000 && !info.regroups)) regroup(nav);
      if (now - t0 < 120000) setTimeout(tick, 1200);
    };
    quiet = performance.now(); setTimeout(tick, 1500);
  }

  /* ---- Market Gates: glazing along the east (bus-apron) face, kerb and lamps. Positions follow the v65 footprint edge. ---- */
  { const glass = new T.MeshBasicMaterial({ color: 0x1d2c38, fog: true }), mull = new T.MeshBasicMaterial({ color: 0x2c3138, fog: true });
    const kerbM = new T.MeshBasicMaterial({ color: 0x9a968c, fog: true }), poleM = new T.MeshBasicMaterial({ color: 0x3a3d42, fog: true }), lampM = new T.MeshBasicMaterial({ color: 0xfff2c0, fog: false });
    const grp = new T.Group(); grp.name = 'v137-market-gates'; S.add(grp);
    const ry = 0.0927, box = (m, w, h, d, e, n, y, r = 0) => { const q = warp(e, n), mesh = new T.Mesh(new T.BoxGeometry(w, h, d), m); mesh.position.set(q.x, y, q.z); mesh.rotation.y = r; mesh.raycast = () => {}; grp.add(mesh); return mesh; };
    const wallE = n => -501.5 - (n - 412) * 0.093;
    for (let n = 416; n <= 458; n += 3.6) { box(glass, 0.08, 1.9, 2.8, wallE(n) + 0.1, n, 1.9, ry); box(mull, 0.1, 2.0, 0.14, wallE(n + 1.8) + 0.1, n + 1.8, 1.9, ry); info.glazing++; }
    box(mull, 0.12, 0.16, 46, wallE(437) + 0.1, 437, 2.9, ry); box(mull, 0.12, 0.16, 46, wallE(437) + 0.1, 437, 0.92, ry);
    box(kerbM, 0.25, 0.15, 66, -487.2, 457, 0.08);
    for (const n of [428, 448, 468, 488]) { box(poleM, 0.12, 4.4, 0.12, -485.8, n, 2.2); box(lampM, 0.34, 0.2, 0.34, -485.8, n, 4.5); } }

  place();
  return { info, update() {} };
}
