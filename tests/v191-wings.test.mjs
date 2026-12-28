import { readFileSync } from 'node:fs';
import { WING_RECTS, wingTongueHitsMain, officeRole } from '../assets/js/world-v191-hq-wings.js';

let failed = 0;
const ok = (c, m) => { if (!c) { console.error('FAIL', m); failed++; } else console.log('ok', m); };

ok(WING_RECTS.length === 8, 'eight walkable wings');
for (const r of WING_RECTS) ok(wingTongueHitsMain(r), r.id + ' tongue overlaps the main office');

const ids = WING_RECTS.map(r => r.id);
ok(new Set(ids).size === ids.length, 'wing ids are unique');

/* south exit corridor x -4..4 stays out of the south wings */
const south = WING_RECTS.filter(r => r.z1 < -15);
for (const x of [-2, 0, 2]) {
  const hit = south.some(r => x >= r.x0 && x <= r.x1);
  ok(!hit, 'exit corridor x=' + x + ' is not inside a south wing');
}

ok(officeRole('?office=1&guest=1', 'operator') === 'guest', 'guest query wins');
ok(officeRole('?office=1', 'guest') === 'guest', 'stored guest sticks');
ok(officeRole('?office=1', 'operator') === 'operator', 'operator stays operator');
ok(officeRole('', null) === 'operator', 'default is operator');

const src = readFileSync(new URL('../assets/js/world-v191-hq-wings.js', import.meta.url), 'utf8');
ok(src.includes('IE_V191') && src.includes('GUEST LOCK') && src.includes('Nothing is posted'), 'kill switch, guest lock, no-send copy');
ok(!/fetch\s*\(/.test(src), 'wings do not fetch');
ok(!src.includes('password') && !src.includes('apiKey'), 'no secrets in the wing file');

const v189 = readFileSync(new URL('../assets/js/world-v189-cyber-office.js', import.meta.url), 'utf8');
ok(v189.includes('buildHqWings') && v189.includes('...hqWings.zones') && v189.includes('get rects()'), 'v189 mounts wings, zones, and rects');

const v109 = readFileSync(new URL('../assets/js/world-v109-office.js', import.meta.url), 'utf8');
ok(v109.includes('cyber.rects') && v109.includes('ie_office_role'), 'v109 clamp is a union and sets role');

const fx = readFileSync(new URL('../assets/js/world-fx.js', import.meta.url), 'utf8');
ok(fx.includes('world-v109-office.js?v=191'), 'fx cache-busts the office to v191');

if (failed) process.exit(1);
console.log('v191 wings ok');
