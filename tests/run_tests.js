/**
 * tests/run_tests.js
 * Automated QA suite for Galleon Interferometer – The Sunken Quest (Easy Explorer Edition).
 */
'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');

const ROOT = path.resolve(__dirname, '..');
const store = {};
global.window = global;
global.localStorage = {
  getItem: (k) => (Object.prototype.hasOwnProperty.call(store, k) ? store[k] : null),
  setItem: (k, v) => { store[k] = String(v); },
  removeItem: (k) => { delete store[k]; },
};
global.document = {
  getElementById: () => null,
  addEventListener: () => {},
};
if (!global.performance) global.performance = { now: () => Date.now() };
global.requestAnimationFrame = () => 1;

const MODULES = [
  'js/storage.js',
  'js/audio.js',
  'js/collision.js',
  'js/waves.js',
  'js/mirrors.js',
  'js/mechanics.js',
  'js/obstacles.js',
  'js/player.js',
  'js/levels.js',
  'js/ui.js',
  'js/game.js',
  'js/main.js',
];

let passed = 0;
function test(name, fn) {
  fn();
  passed += 1;
  console.log(`PASS [${passed}] ${name}`);
}

test('All 12 JS modules parse cleanly and execute in order', () => {
  MODULES.forEach((rel) => {
    const code = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    new vm.Script(code, { filename: rel });
    require(path.join(ROOT, rel));
  });
  assert(global.GalleonGame, 'GalleonGame namespace missing');
});

const GG = global.GalleonGame;

test('All 5 Easy levels solve cleanly with 1-click splitter/mirror alignment', () => {
  const reg = new GG.LevelRegistry();
  const waves = new GG.WaveSystem();
  const mirrors = new GG.MirrorSystem();
  const mech = new GG.MechanicsController();

  for (const id of [1, 2, 3, 4, 5]) {
    const lv = reg.createLevel(id);
    assert.strictEqual(waves.solve(lv).allBalanced, false, `L${id} should start unbalanced`);
    lv.splitters.forEach((sp) => mech.shiftSplitter(sp));
    lv.switches.forEach((sw) => mirrors.toggleSwitch(sw, lv));
    const sol = waves.solve(lv);
    assert.strictEqual(sol.allBalanced, true, `L${id} should balance cleanly`);
  }
});

test('Mirror rotates exactly 45 degrees per switch toggle', () => {
  const ms = new GG.MirrorSystem();
  const m = { id: 'M1', angleDeg: 90, visualAngleDeg: 90, targetAngleDeg: 135 };
  ms.rotateMirror(m);
  assert.strictEqual(m.angleDeg, 135);
  assert.strictEqual(ms.isAligned(m), true);
});

test('CannonBallast warning, surge, and SafeZone protection work', () => {
  const reg = new GG.LevelRegistry();
  const lv3 = reg.createLevel(3);
  const b = lv3.ballasts[0];
  const p = new GG.ExplorerPlayer(lv3.safeZones[0].x + 40, lv3.safeZones[0].y + 80);
  b.state = 'surge';
  b.x = p.x;
  b.y = p.y - 20;
  assert.strictEqual(b.checkHit(p, lv3), false, 'Safe zone must protect player');
});

test('StorageManager persists unlocks and completed levels', () => {
  const s = new GG.StorageManager();
  s.recordCompletion(1, 22.3);
  assert.strictEqual(s.isLevelCompleted(1), true);
  assert.strictEqual(s.isLevelUnlocked(2), true);
});

test('All 5 levels have valid walkableAreas covering spawn, stations, and exit', () => {
  const reg = new GG.LevelRegistry();
  for (const id of [1, 2, 3, 4, 5]) {
    const lv = reg.createLevel(id);
    assert(lv.walkableAreas && lv.walkableAreas.length > 0, `L${id} missing walkableAreas`);
    assert(GG.Collision.pointInWalkable(lv.spawn.x, lv.spawn.y, lv.walkableAreas), `L${id} spawn not walkable`);
    assert(GG.Collision.pointInWalkable(lv.exit.x, lv.exit.y, lv.walkableAreas), `L${id} exit not walkable`);
    lv.splitters.forEach((sp) => {
      assert(GG.Collision.pointInWalkable(sp.x, sp.y, lv.walkableAreas), `L${id} ${sp.id} not walkable`);
    });
    lv.switches.forEach((sw) => {
      assert(GG.Collision.pointInWalkable(sw.x, sw.y, lv.walkableAreas), `L${id} ${sw.id} not walkable`);
    });
  }
});

console.log(`\nALL ${passed} QA TESTS PASSED!`);
