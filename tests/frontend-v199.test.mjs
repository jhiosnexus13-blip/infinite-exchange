import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const read = p => fs.readFileSync(new URL('../' + p, import.meta.url), 'utf8');

test('signup and chat only acknowledge a real server ok', () => {
  const welcome = read('assets/js/world-welcome.js');
  const chat = read('assets/js/world-chat.js');
  const names = read('assets/js/world-v66.js');
  assert.match(welcome, /body\.ok !== true/);
  assert.match(welcome, /localStorage\.setItem\(MK, '1'\)/);
  assert.doesNotMatch(welcome, /fails < 2/);
  assert.match(chat, /d\.ok === true && d\.msg/);
  assert.match(chat, /j\.ok === true && j\.msg/);
  assert.doesNotMatch(chat, /last = d\.msg\.k/);
  assert.doesNotMatch(chat, /last = j\.msg\.k/);
  assert.match(names, /method !== 'GET' && d\.ok !== true/);
  assert.match(names, /say\('Added\.'\)/);
  assert.match(names, /Sent for review/);
});

test('microphone cancel discards and a denied permission does not upload', () => {
  const chat = read('assets/js/world-chat.js');
  assert.match(chat, /function discardRec\(\)/);
  assert.match(chat, /pointercancel', \(\) => discardRec\(\)/);
  assert.match(chat, /addEventListener\('blur', \(\) => discardRec\(\)\)/);
  assert.match(chat, /if \(document\.hidden\) discardRec\(\)/);
  assert.match(chat, /NotAllowedError/);
  assert.match(chat, /Could not start the recorder/);
  assert.match(chat, /Recording cancelled/);
  assert.match(chat, /pointerup', \(\) => stop\(\)/);
  assert.doesNotMatch(chat, /lostpointercapture/);
  assert.match(chat, /aria-pressed/);
});

test('load gate waits for a late guide and unlocks a hidden return visit', () => {
  const gate = read('assets/js/world-load-gate.js');
  assert.match(gate, /if\(guideDismissed\|\|node\.hidden\)dismiss\(\)/);
  assert.match(gate, /if\(!guide\)\{ if\(guideDismissed\)dismiss\(\); return; \}/);
  assert.match(gate, /RETRY \/ TRY LITE MODE/);
  assert.doesNotMatch(gate, /ENTER ANYWAY/);
  assert.match(gate, /prefers-reduced-motion:reduce/);
});

test('arcade close blanks the frame and always resumes the world loop', () => {
  const arcade = read('assets/js/world-v114-arcade.js');
  const closeAt = arcade.indexOf('function closeArcade()');
  const openAt = arcade.indexOf('function openArcade(', closeAt);
  const body = arcade.slice(closeAt, openAt);
  assert.match(body, /about:blank/);
  assert.match(body, /__ieWorldLoop\(true\)/);
  assert.doesNotMatch(body, /if \(!ov\) return/);
  assert.match(arcade, /closeArcade\(\);\s*if \(openKind\) close\(\)/);
});

test('phone HUD column sits under the minimap and sticks are touch-only', () => {
  const ui = read('assets/js/world-v115-ui.js');
  const css = read('assets/css/world.css');
  const world = read('assets/js/world.js');
  assert.match(ui, /#v188-map-lbl\{position:fixed;z-index:56;top:calc\(env\(safe-area-inset-top\) \+ 5\.55rem\)/);
  assert.match(ui, /width:72px!important;height:72px!important/);
  assert.doesNotMatch(css, /top:calc\(5\.6rem \+ env\(safe-area-inset-top\)\)/);
  assert.match(world, /hover:none/);
  assert.match(world, /e\.pointerType === 'touch'/);
  assert.match(world, /e\.pointerType === 'mouse' \|\| e\.pointerType === 'pen'/);
});

test('visitor figures use instance color and stay hidden until the ground answers', () => {
  const presence = read('assets/js/world-presence.js');
  assert.match(presence, /vCol = instanceColor/);
  assert.doesNotMatch(presence, /MeshBasicMaterial\(\{ color: 0xffffff/);
  assert.match(presence, /if \(gy == null\) continue/);
  assert.match(presence, /if \(!parts \|\| !parts\.length\) return null/);
  assert.match(presence, /if \(window\.__gfx === 'neon'\) return 0/);
});

test('no invented door 36; the real runway 18/36 designation stays', () => {
  const rooms = read('assets/js/world-v128.js');
  const air = read('assets/js/world-v157.js');
  assert.doesNotMatch(rooms, /putPlate\(|numFor\(|gy-housenumbers-v134/);
  assert.match(air, /runway 18\/36 way 36365285/);
  assert.match(air, /run\('runway-1836'/);
});

test('preview badge is v199', () => {
  const badge = read('assets/js/world-v188.js');
  const html = read('world.html');
  assert.match(badge, /v199b-preview/);
  assert.match(html, /world-load-gate\.js\?v=199/);
  assert.match(html, /world\.js\?v=199/);
  assert.match(read('assets/js/world-fx.js'), /world-chat\.js\?v=199/);
  assert.match(read('assets/js/world-fx.js'), /world-presence\.js\?v=199/);
});
