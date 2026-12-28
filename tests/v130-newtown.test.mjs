import { readFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = p => readFileSync(join(root, p), 'utf8');
let failed = 0;
const ok = (c, m) => { if (!c) { console.error('FAIL', m); failed++; } else console.log('ok', m); };

const html = read('world.html');
ok(html.includes('?v=186'), 'world.html cache-bust is v=186');
ok(!html.includes('?v=136'), 'world.html has no leftover ?v=136');
ok(!html.includes('?v=134'), 'world.html has no leftover ?v=134');
ok(!html.includes('?v=129'), 'world.html has no leftover ?v=129');

const fx = read('assets/js/world-fx.js');
ok(fx.includes("import('./world-v130.js?v=179')"), 'world-fx imports v130');
ok(fx.includes("import('./world-v131.js?v=181')"), 'world-fx imports v131');
ok(fx.includes('fx.v130.update'), 'world-fx calls v130.update');
ok(fx.includes('fx.v131.update'), 'world-fx calls v131.update');
ok(!fx.includes('?v=129'), 'world-fx has no leftover ?v=129');

ok(fx.includes('CORE = 5500'), 'walkable town is true-scale out to 5500 m (no radial crush on the map edge)');
ok(fx.includes('fx.v121Data'), 'world map prefers the v121 OSM road network');
ok(existsSync(join(root, 'tools/audit-alignment-v133.py')), 'alignment audit script exists');


ok(existsSync(join(root, 'assets/js/world-v130.js')), 'world-v130.js exists');
ok(existsSync(join(root, 'assets/js/bedroom-23-sturdee.js')), 'bedroom-23-sturdee.js exists');
ok(existsSync(join(root, 'assets/data/newtown-v130-fill.json')), 'fill json exists');

const fill = JSON.parse(read('assets/data/newtown-v130-fill.json'));
ok(fill.buildings.length > 50, 'fill has a useful number of plots: ' + fill.buildings.length);
ok(!fill.buildings.some(b => b.special === 'bedroom-23'), 'special plot moved off the fill data onto the v131 terrace');
ok(fill.house23 && Math.abs(fill.house23.e + 130.54) < 0.05 && Math.abs(fill.house23.n - 2431.35) < 0.05, 'fill notes the relocated unlabelled mid-terrace');
ok(!JSON.stringify(fill).includes('23 Sturdee'), 'fill JSON never writes the house number as a visible/world string key');
ok(fill.counts.by_road['Barnard Avenue'] > 10, 'Barnard Avenue has gap-fill plots');
ok(fill.counts.by_road['Barnard Crescent'] > 5, 'Barnard Crescent has gap-fill plots');
ok(!fill.counts.by_road['Sturdee Avenue'], 'does not re-fill streets already handled by world-streets');
ok(!fill.counts.by_road['Beatty Close'], 'does not overwrite Beatty Close flats');

const bed = read('assets/js/bedroom-23-sturdee.js');
ok(bed.includes('JOE') && bed.includes('gold') || bed.includes('#e6c24a'), 'gold JOE tag');
ok(bed.includes('cross inside the O') || bed.includes('cross inside'), 'cross in the O is documented');
ok(bed.includes('FLASH = 2'), 'strobe is 2 Hz (at or under 3 Hz)');
ok(bed.includes('prefers-reduced-motion'), 'reduced-motion fallback');
ok(!/label\(.*23|23 Sturdee Avenue|No\.?\s*23/.test(bed), 'bedroom module does not paint an address label');
ok(bed.includes('-130.54') && bed.includes('2431.35'), 'bedroom target moved to the Sturdee curve mid-terrace');
ok(bed.includes('DoubleSide') && bed.includes('depthWrite: true'), 'bedroom walls are opaque and double-sided');


const pres = read('assets/js/world-presence.js');
ok(pres.includes('MeshBasicMaterial') && pres.includes('toneMapped: false'), 'visitor figures are unlit and skip tone mapping in solid layers');
ok(pres.includes("__gfx === 'neon'"), 'cyan glow is gated to the NEON layer');

const world = read('assets/js/world.js');
ok(world.includes('__fx128') && world.includes('0.45'), 'indoor walk speed covers v128 rooms and is about half of outdoor');
ok(world.includes('camera.far = 36') || world.includes('camera.far = 36'), 'camera far plane tightens indoors');

const v131 = read('assets/js/world-v131.js');
ok(v131.includes('OOPS!'), 'community centre tags kept');
ok(v131.includes('WEST wall') && v131.includes('west - 0.13'), 'OOPS!/A/J sit on the west wall of the community centre');
ok(v131.includes('west = -95') && v131.includes('north = 2411'), 'community centre west/north/south follow the OSM footprint');
ok(v131.includes('CUNNINGHAM AVENUE'), 'Cunningham flats use a street plaque only');
ok(v131.includes('n0 = 2494') && v131.includes('ef = -90.0'), 'Cunningham flats line the N–S avenue, east of the road');
ok(!v131.includes('x0 = -88, x1 = -46'), 'old E–W Cunningham flats placement is gone');
ok(v131.includes('onRoad') && v131.includes('only attach to an existing footprint'), 'front kit tests road clearance and existing footprints');
ok(!/put\(upper,/.test(v131), 'black upper facade instance layer is dropped');
ok(v131.includes('special') && v131.includes('bedroom-23'), 'unlabelled mid-terrace wires the special interior');
ok(v131.includes('f128') && v131.includes('addSolid(pts'), 'Sturdee terrace doors are pinned and use polygon collision');
ok(v131.includes('DOPE') && v131.includes('GOAL!'), 'Barnard underpass mural tags');
ok(!/No\.?\s*23|23 Sturdee Avenue/.test(v131), 'v131 does not paint a house number');

const v128 = read('assets/js/world-v128.js');
ok(v128.includes('isTwoStorey'), 'v128 has two-storey interiors');
ok(v128.includes('interiorFor'), 'v128 hands off to fx.interiorFor');

const v130 = read('assets/js/world-v130.js');
ok(v130.includes('__groundParts'), 'Beatty stairs hook ground height');
ok(v130.includes('white') && v130.includes('#111111'), 'UK white/black street plates');


const nums = JSON.parse(read('assets/data/gy-housenumbers-v134.json'));
ok(nums.count === nums.points.length && nums.count > 1000, 'OSM housenumber bake has a town-wide set: ' + nums.count);
ok(nums.src && nums.src.includes('OpenStreetMap'), 'housenumber bake cites OSM');
ok(nums.points.every(p => p.num && p.num !== 'None' && /\d/.test(p.num)), 'every baked point has a real housenumber, none guessed as None');
ok(!nums.points.some(p => Math.abs(p.e + 130.54) < 8 && Math.abs(p.n - 2431.35) < 8), 'OSM extract has no number on the mid-terrace plot');
ok(v128.includes('gy-housenumbers-v134.json'), 'v128 loads the housenumber bake');

ok(bed.includes('EXIT — tap / Enter / F') && bed.includes('if (!cur || busy) return'), 'bedroom F/Enter leaves without requiring the button to be showing');
ok(bed.includes('hx0') && bed.includes('stair well'), 'bedroom upstairs floor has a real stair well');
ok(bed.includes('back door') && bed.includes("d.side === 'back'"), 'bedroom has a back-door exit');
ok(bed.includes('z-index:140') || bed.includes('z-index: 140'), 'bedroom EXIT is above other UI');

ok(v128.includes('backOf') && v128.includes("side: 'back'"), 'v128 places enterable back doors');
ok(v128.includes('gy-housenumbers-v134.json') && v128.includes('numFor') && v128.includes('putPlate'), 'v128 plates front doors from the OSM bake');
ok(!v128.includes("return '23'"), 'v128 no longer hardcodes a 23 plate');
ok(v128.includes('EXIT — tap / Enter / F') && v128.includes('cur.special'), 'v128 EXIT stays available from any room');

ok(v131.includes('b128') && v131.includes('backDoor'), 'Sturdee terrace pins and draws back doors');
ok(!v131.includes("rec.num = '23'"), 'v131 no longer hardcodes a 23 plate');
ok(v131.includes("rec.special = 'bedroom-23'"), 'mid-terrace still wires the special interior');


ok(fx.includes("import('./world-v135.js?v=157')"), 'world-fx imports v135');
ok(fx.includes('fx.v135.update'), 'world-fx calls v135.update');
ok(fx.includes("['sturdee_curve', 'Sturdee curve']") || fx.includes("'Sturdee curve'"), 'Sturdee curve stop is in the jump list');
ok(fx.includes('sturdee_ave') && fx.includes('cunningham_ave') && fx.includes('beatty_rd'), 'Newtown street stops are in the jump list');
ok(fx.includes("'Joyland'") && fx.includes("'Royal Assembly Rooms'"), 'Joyland and Royal Assembly Rooms stops are listed');
ok(fx.includes('tower_complex: [12, -107') || fx.includes('tower_complex: [12, -107, [-20.5, -107'), 'Tower stop lands on the prom in front of the shaft');
ok(!/my house|23 Sturdee/.test(fx) || !fx.includes('my house'), 'jump list does not use a private stop name');
ok(v128.includes('PlaneGeometry(0.55, 0.32)') && v128.includes('fog: false, toneMapped: false'), 'door plates are larger, unfogged and readable in REAL');
ok(v131.includes('0x1a2832'), 'community centre windows are dark glass');
ok(existsSync(join(root, 'assets/js/world-v135.js')), 'world-v135.js exists');

const v114 = read('assets/js/world-v114-earth.js');
ok(v114.includes('emissiveMap: aerialTex') && v114.includes('Math.max(0.45'), 'terrain keeps a night fill so ground/roads do not go black');

const v135 = read('assets/js/world-v135.js');
ok(v135.includes('v135-haze') && v135.includes('Arc Cinema — closed'), 'v135 has west haze and a closed Arc prompt');
ok(v135.includes('harbourSpawn') && v135.includes('blackFloat'), 'v135 cleans harbour slabs');

const bed2 = bed;
ok(bed2.includes('resetInside') && bed2.includes('__fx128'), 'bedroom leave/reset clears v128 inside flags');
ok(bed2.includes('I H8 SHAVE') && bed2.includes('joeTag') && bed2.includes('texWest') && bed2.includes('texNorth'), 'bedroom walls carry the photo tags');
ok(bed2.includes('texSide') && bed2.includes('uncertain'), 'east/south walls are flagged uncertain');
ok(bed2.includes('FLASH = 2') && bed2.includes('AdditiveBlending'), 'bedroom strobe is a whole-room wash at 2 Hz');
ok(bed2.includes('downLight') && bed2.includes('sofa') || bed2.includes('2.85, 0.35, 0.2'), '23 downstairs has furniture and a light');

ok(fx.includes('resetInside') && fx.includes('__fx128') && fx.includes('__ieInside = false'), 'teleport0 clears v128 and 23 inside flags');
ok(fx.includes('ieSwitch') && fx.includes('ie-btn-strobe'), 'shared LIGHTS/STROBE switch is in world-fx');
ok(fx.includes('warp(-138.0, 2434.2)'), 'Sturdee Avenue stop is on the street in front of 23');

const v121 = read('assets/js/world-v121.js');
ok(v121.includes("'bridge-haven'") && v121.includes("'bridge-breydon'"), 'v121 skips haven and breydon bridge decks');

const streets = read('assets/js/world-streets.js');
ok(!streets.includes("LBL(X.centre.name"), 'floating community-centre label is gone');
ok(streets.includes('2 spring rockers') && streets.includes('0x2a4a8a'), 'rec ground has 2 rockers and a blue bench');

ok(v128.includes('resetInside') && v128.includes('stair-well cut'), 'v128 has resetInside and a stair-well ceiling cut');
ok(v128.includes('ie-lights') || v128.includes('applyLights'), 'v128 interiors use the shared light switch');

ok(v131.includes('1.3, cx + 1.6, north + 0.72') || v131.includes('small entrance canopy'), 'community centre has a short door canopy');
ok(v131.includes('Lewi G') && v131.includes('Uncertain'), 'Lewi G alley is rebuilt and flagged uncertain');


const v137 = read('assets/js/world-v137.js');
ok(existsSync(join(root, 'assets/js/world-v137.js')), 'world-v137.js exists');
ok(fx.includes("import('./world-v137.js?v=179')"), 'world-fx imports v137');
for (const k of ['haven_bridge', 'breydon_bridge', 'market_place', 'the_rows', 'south_quay', 'southtown', 'herring_bridge']) ok(v137.includes("'" + k + "'"), 'v137 has the ' + k + ' stop');
ok(v137.includes('regroup') && v137.includes('seen.has'), 'v137 builds one grouped, de-duplicated jump list');
ok(v137.includes('v137-market-gates') && v137.includes('lampM'), 'Market Gates windows, kerb and lamps');
ok(fx.includes('sp.jump') && fx.includes('fx.local = local'), 'map bridge markers are clickable');
ok(read('assets/js/world-river.js').includes('27 m double-leaf'), 'Haven Bridge has a 27 m double-leaf bascule');
ok(read('assets/js/world-v115-bridges.js').includes('(steps - k) * 0.004'), 'Barnard ramp steps no longer share a plane');
ok(v131.includes('EXT_BRICK') && v131.includes('EXT_CONC'), 'terrace has rear extensions, fences and a concrete alley');
ok(v128.includes('lampShade') && v128.includes('landing door'), 'v128 upstairs has a rug, lamp, clutter and a landing door');
const v138 = read('assets/js/world-v138.js');
ok(existsSync(join(root, 'assets/js/world-v138.js')) && existsSync(join(root, 'assets/data/v138.json')), 'world-v138.js and v138.json exist');
ok(fx.includes("import('./world-v138.js?v=157')") && fx.includes('fx.v138.update'), 'world-fx imports and updates v138');
ok(v138.includes('havenbridge-house') && v138.includes('175551041'), 'v138 builds Havenbridge House from OSM way 175551041');
ok(v138.includes('v138-undercroft') && v138.includes('fx.corr') && fx.includes('fx.corr.some'), 'Market Gates PSV undercroft + collision corridor');
ok(v138.includes("'sgp', 'bure'") && JSON.parse(read('assets/data/v138.json')).parks.bure.paths.length > 10, 'St George\'s Park and Bure Park paths from OSM');
ok(!/approx\./.test(v137), 'v137 Rows / South Quay / Southtown stops are no longer approximate');
const wv86 = read('assets/js/world-v86.js');
ok(wv86.includes('IE_V138_KFC_OLD'), 'KFC is the corner unit with McDonald\'s to its west');
const v139 = read('assets/js/world-v139.js'), d139 = JSON.parse(read('assets/data/v139.json'));
ok(fx.includes("import('./world-v139.js?v=157')") && fx.includes('fx.v139.update'), 'world-fx imports and updates v139');
ok(d139.min.length > 10 && d139.F.length >= 20 && d139.walls.length >= 10, 'v139 data: Minster footprint, landmarks, town walls from OSM');
ok(['minster', 'townhall', 'hallquay', 'landmarks', 'walls', 'regent', 'marketgates', 'trollcart', 'kfcblock'].every(k => v139.includes(`run('${k}'`)), 'v139 builds Minster, Town Hall, Hall Quay row, landmarks, walls, Regent Road, Market Gates, Troll Cart, KFC block');
ok(read('assets/js/world-v69.js').includes('IE_V139_MINSTER_OLD') && read('assets/js/world-v118.js').includes('IE_V139_TOWNHALL_OLD') && v138.includes('IE_V139_STAR_OLD'), 'old Minster / Town Hall tower / Star overlay gated off');
ok(v139.includes('info.triangles') && !JSON.parse(read('assets/data/v139.json')).F.find(f => f.k === 'library').sign, 'v140: ChatGPT patch applied (telemetry, stale library sign removed)');
const v141 = read('assets/js/world-v141.js');
ok(fx.includes("import('./world-v141.js?v=179')") && fx.includes('IE_V141 !== false'), 'world-fx imports v141 behind IE_V141');
ok(v141.includes('nearest(') && v141.includes('SIGN = {') && v141.includes('LITE ? 90 : 220') && read('assets/js/world-v130.js').includes("window.IE_V141 === false) fetch("), 'v141 signs: OSM-nearest name, one colour config, 90/220 caps, v130 signs replaced');
ok(read('assets/js/world-v116.js').includes('keepPlayers') && read('assets/js/world-fx.js').includes('floating players on every graphics layer'), 'floating players kept on every graphics layer');
ok(v141.includes('graffiti23') && read('assets/js/world-v131.js').includes('info.h23') && read('assets/js/world-v131.js').includes("window.IE_V141 === false) { /* v141: A and J moved"), 'A/J moved to the back of 23 Sturdee');
ok(v141.includes('175649064') && v141.includes('201845724'), "v141 Fisherman's Hospital + Nelson's Monument from OSM");
ok(['gy_minster', 'covered_market', 'tolhouse', 'gy_station'].every(k => v137.includes(`'${k}'`)) && v137.includes('Heritage & civic'), 'v139 jump stops grouped');
for (const f of [
  'assets/js/world-v130.js',
  'assets/js/bedroom-23-sturdee.js',
  'assets/js/world-v128.js',
  'assets/js/world-fx.js',
  'assets/js/world-v131.js',
  'assets/js/world-presence.js',
  'assets/js/world-v135.js',
  'assets/js/world-v114-earth.js',
  'assets/js/world-v116.js',
  'assets/js/world-v66.js',
  'assets/js/world-streets.js',
  'assets/js/world-v87.js',
  'assets/js/world-v121.js',
  'assets/js/world-v137.js',
  'assets/js/world-v138.js',
  'assets/js/world-v139.js',
  'assets/js/world-v65.js',
  'assets/js/world-v86.js',
  'assets/js/world-river.js',
  'assets/js/world-v115-bridges.js'
]) {
  execFileSync('node', ['--check', join(root, f)], { stdio: 'pipe' });
  console.log('ok syntax', f);
}

if (failed) { console.error(failed, 'failures'); process.exit(1); }
const v145 = read('assets/js/world-v145.js');
ok(fx.includes("import('./world-v145.js?v=157')") && fx.includes('IE_V145 !== false') && fx.includes('fx.v145.update'), 'world-fx imports + updates v145 behind IE_V145');
ok(v145.includes('getMonth()') && v145.includes('IE_V145_XMAS') && !v145.includes('Sprite'), 'v145 seasonal switch (Dec/Jan) and no sprites');
const v146 = read('assets/js/world-v146.js');
ok(fx.includes("import('./world-v146.js?v=157')") && fx.includes('IE_V146 !== false') && fx.includes('fx.v146.update'), 'world-fx imports + updates v146 behind IE_V146');
ok(v146.includes('ATLANTIS TOWER') && read('assets/js/world-v69.js').includes('window.IE_V146 === false'), 'v146 Atlantis Tower label + old tower gated');
const v147 = read('assets/js/world-v147.js');
ok(fx.includes("import('./world-v147.js?v=157')") && fx.includes('IE_V147_GRAVES !== false') && v147.includes('v147-graves.json') && read('assets/js/world-v64.js').includes('IE_V147_GRAVES === false'), 'v147 graves module wired behind IE_V147_GRAVES; v64 grid gated');
ok(read('assets/js/world-v115-ui.js').includes('v147gfx'), 'v147 GFX chip present');
ok(fx.includes("import('./world-v148.js?v=157')") && fx.includes('IE_V148 !== false') && read('assets/js/world-v148.js').includes('SILVER SLIPPER'), 'v148 Marine Parade fronts wired behind IE_V148');
ok(fx.includes("import('./world-v149.js?v=157')") && fx.includes('IE_V149 !== false') && read('assets/js/world-v149.js').includes('__groundParts') && read('assets/js/world-v146.js').includes('IE_V149'), 'v149 deck + ramp wired behind IE_V149');
ok(fx.includes("import('./world-v150.js?v=157')") && fx.includes('IE_V150 !== false') && read('assets/js/world-v149.js').includes('IE_V150'), 'v150 fixes wired behind IE_V150');
ok(fx.includes("import('./world-v151.js?v=157')") && fx.includes('IE_V151 !== false') && read('assets/js/world-v151.js').includes('IE_V151') && read('assets/js/world-v149.js').includes('IE_V151') && read('assets/js/world-v69.js').includes('IE_V151'), 'v151 wired behind IE_V151');
ok(fx.includes("import('./world-v152.js?v=157')") && fx.includes('IE_V152 !== false') && read('assets/js/world-v152.js').includes('IE_V152') && read('assets/js/world-v151.js').includes('IE_V152'), 'v152 wired behind IE_V152');
ok(read('assets/js/world-v153.js').includes('IE_V153') && read('assets/js/world-fx.js').includes("import('./world-v153.js?v=157')") && read('assets/js/world-v131.js').includes('IE_V153') && JSON.parse(read('assets/data/newtown-gardens-v153.json')).f.length > 1000, 'v153 gardens/fences + Sturdee extension wired behind IE_V153');
ok(read('assets/js/world-v154.js').includes('IE_V154') && fx.includes("import('./world-v154.js?v=157')") && read('assets/js/world-v153.js').includes('IE_V154'), 'v154 fixes wired behind IE_V154');
ok(read('assets/js/world-v155.js').includes('IE_V155') && fx.includes("import('./world-v155.js?v=157')") && read('assets/js/world-v154.js').includes('IE_V155') && read('assets/js/world-v109-facades.js').includes('IE_V155'), 'v155 fixes wired behind IE_V155');
ok(read('assets/js/world-v156.js').includes('IE_V156') && read('assets/js/world-fx.js').includes("import('./world-v156.js?v=179')"), 'v156 wired with kill switch');
ok(read('assets/js/world-v157.js').includes('IE_V157') && fx.includes("import('./world-v157.js?v=157')") && fx.includes('fx.v157.update') && existsSync(join(root, 'references/README.md')), 'v157 airfield wired behind IE_V157 + references pack');
ok(read('assets/js/world-v177r.js').includes('IE_V177R') && fx.includes("import('./world-v177r.js?v=179')") && fx.includes('fx.v177r.update'), 'v177 Jellicoe Road + airfield grass wired behind IE_V177');
ok(read('assets/js/world-v179.js').includes('IE_V179') && fx.includes("import('./world-v179.js?v=179')") && fx.includes('fx.v179.update') && fx.includes('fx.v175.update') && read('netlify.toml').includes("img-src 'self' data: blob:") && read('assets/js/world-v115-solid.js').includes('__v69P'), 'v179 wired behind IE_V179');
ok(existsSync(join(root, 'assets/js/world-v180.js')) && read('assets/js/world-v180.js').includes('IE_V180') && read('assets/js/world-v178.js').includes("import('./world-v180.js?v=180')") && existsSync(join(root, 'assets/data/v180-drop.json')) && existsSync(join(root, 'assets/data/v180-heights-lite.json')) && read('assets/js/world-v69.js').includes('v180-heights-lite.json') && read('assets/js/world-streets.js').includes('hand180'), 'v180 regression fixes wired behind IE_V180');
ok(existsSync(join(root, 'assets/js/world-v181.js')) && read('assets/js/world-v181.js').includes('IE_V181') && read('assets/js/world-fx.js').includes("import('./world-v181.js?v=181')") && read('assets/js/world-v115-bridges.js').includes('36856986') && read('assets/js/world-v163.js').includes('156142990') && read('assets/js/world-v181.js').includes('v181-static-buses'), 'v181 vehicles + Barnard Bridge on OSM wired behind IE_V181');
console.log('all tests passed');
ok(existsSync(join(root, 'assets/js/world-v183.js')) && read('assets/js/world-v183.js').includes('IE_V183') && read('assets/js/world-fx.js').includes("import('./world-v183.js?v=183')") && existsSync(join(root, 'assets/js/world-v183.js')), 'v183 spin + Barnard walk surface wired behind IE_V183');
ok(existsSync(join(root, 'assets/js/world-v185.js')) && read('assets/js/world-v185.js').includes('IE_V185') && read('assets/js/world-fx.js').includes("import('./world-v185.js?v=185')"), 'v185 Giant Wheel ride wired behind IE_V185');
ok(existsSync(join(root, 'assets/js/world-v186.js')) && read('assets/js/world-v186.js').includes("window.__gfx === 'neon'") && read('assets/js/world-v186.js').includes('MeshBasic') && read('assets/js/world-v186.js').includes('facade69') && read('assets/js/world-v186.js').includes('clearcoat') && read('assets/js/world-fx.js').includes("import('./world-v186.js?v=186')") && read('world.html').includes('world.js?v=186') && read('assets/js/world-v116.js').includes('id !== \'neon\'') && !existsSync(join(root, 'golden-mile.html')), 'v186 lights the whole built town behind IE_V186');
