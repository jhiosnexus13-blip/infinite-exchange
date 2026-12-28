import { readFileSync } from 'node:fs';
import { WING_RECTS, WING_SHELLS, DOOR_CUTS, wingTongueHitsMain, wingPointSupported, clampToUnion, officeRole } from '../assets/js/world-v191-hq-wings.js';

let failed = 0;
const ok = (c, m) => { if (!c) { console.error('FAIL', m); failed++; } else console.log('ok', m); };

const ids = [...new Set(WING_RECTS.map(r => r.id))];
ok(ids.length === 8, 'eight wings');
ok(WING_SHELLS.length === 8 && DOOR_CUTS.length === 8, 'eight shells and eight door cuts');

for (const id of ids) {
  const rects = WING_RECTS.filter(r => r.id === id);
  ok(rects.some(r => wingTongueHitsMain(r)), id + ' has a tongue into the main office');
  const shells = WING_SHELLS.filter(s => s.id === id);
  for (const r of rects) {
    for (const [x, z] of [[r.x0, r.z0], [r.x0, r.z1], [r.x1, r.z0], [r.x1, r.z1], [(r.x0 + r.x1) / 2, (r.z0 + r.z1) / 2]]) {
      ok(wingPointSupported(x, z, shells), id + ' rect is floored at ' + x.toFixed(2) + ',' + z.toFixed(2));
    }
  }
}

for (const c of DOOR_CUTS) {
  ok(Math.abs((c.b - c.a) - 2.4) < 0.011, c.id + ' door is 2.4 m');
  ok(!(c.axis === 'x' && c.at > 0), c.id + ' does not cut the north window wall');
}
const look = DOOR_CUTS.find(c => c.id === 'lookout');
ok(look.axis === 'z' && look.at === -24 && look.a > 14 && look.b < 19.2, 'lookout door is on the west wall, clear of the archive shelves');

/* south exit corridor x -4..4 stays out of the south wings */
const south = WING_RECTS.filter(r => r.z1 < -15 && r.z0 < -15);
for (const x of [-2, 0, 2]) {
  const hit = south.some(r => x >= r.x0 && x <= r.x1);
  ok(!hit, 'exit corridor x=' + x + ' is not inside a south wing');
}

const edge = clampToUnion(-40, -9, WING_RECTS);
ok(edge.x === -35.45 && edge.z === -9, 'a wing edge snaps to that wing, not back into HQ');
const inside = clampToUnion(-30, -9, WING_RECTS);
ok(inside.x === -30 && inside.z === -9, 'standing in a wing is left alone');
const main = clampToUnion(0, 0, WING_RECTS);
ok(main.x === 0 && main.z === 0, 'main floor is left alone');
const oldLook = clampToUnion(0, 26, WING_RECTS);
ok(Math.abs(oldLook.x) < 1 && oldLook.z < 20, 'the old north-window lookout is not a walk rect');

ok(officeRole('?office=1&guest=1', 'operator') === 'guest', 'guest query wins');
ok(officeRole('?office=1', 'guest') === 'guest', 'stored guest sticks');
ok(officeRole('?office=1', 'operator') === 'operator', 'operator stays operator');
ok(officeRole('', null) === 'operator', 'default is operator');

const src = readFileSync(new URL('../assets/js/world-v191-hq-wings.js', import.meta.url), 'utf8');
ok(src.includes('IE_V191') && src.includes('GUEST LOCK') && src.includes('Nothing is posted'), 'kill switch, guest lock, no-send copy');
ok(!/fetch\s*\(/.test(src), 'wings do not fetch');
ok(!src.includes('password') && !src.includes('apiKey'), 'no secrets in the wing file');

const v189 = readFileSync(new URL('../assets/js/world-v189-cyber-office.js', import.meta.url), 'utf8');
ok(v189.includes('buildHqWings') && v189.includes('DOOR_CUTS') && v189.includes('get rects()'), 'v189 cuts door spans and still exports rects');
ok(v189.includes('SIMULATION') && v189.includes("k === 'approval'"), 'comms is labelled local and guest cannot jump Approval');
ok(v189.includes('b.hidden = g'), 'guest hides operator zones in the menu');

const v109 = readFileSync(new URL('../assets/js/world-v109-office.js', import.meta.url), 'utf8');
ok(v109.includes('clampToUnion') && v109.includes('ie_office_role'), 'v109 clamp is the union and sets role');

const fx = readFileSync(new URL('../assets/js/world-fx.js', import.meta.url), 'utf8');
ok(fx.includes('world-v109-office.js?v=192'), 'fx cache-busts the office to v192');

if (failed) process.exit(1);
console.log('v191 wings ok');
