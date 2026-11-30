import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const root = process.cwd();
const source = fs.readFileSync(path.join(root, 'assets/js/battle-damage.js'), 'utf8');
function loadDamage() {
  const sandbox = { Math };
  vm.createContext(sandbox);
  vm.runInContext(source, sandbox);
  return sandbox.PPL_BATTLE_DAMAGE;
}

test('damage modifiers use 12-bit fixed-point chaining and integer rounding', () => {
  const damage = loadDamage();
  assert.equal(damage.modify(100, 0.75), 75);
  assert.equal(damage.applyModifiers(3, [0.75, 1.5, 0.5]), 2);
  assert.equal(damage.applyModifiers(10, [1.5, 0.5]), 8);
});

test('damage random roll is an inclusive integer from 85 through 100', () => {
  const damage = loadDamage();
  assert.equal(damage.randomRoll(() => 0), 85);
  assert.equal(damage.randomRoll(() => 0.999999), 100);
  assert.equal(damage.applyRandomRoll(37, 85), 31);
  assert.equal(damage.applyRandomRoll(37, 100), 37);
});

test('spread modifier counts only active targets and checks the actual double-battle field', () => {
  const damage = loadDamage();
  const attacker = { s: 0, hpNow: 100 };
  const foe1 = { s: 1, hpNow: 100 };
  const foe2 = { s: 1, hpNow: 20 };
  const ally = { s: 0, hpNow: 100 };
  const bench = { s: 1, hpNow: 100 };
  const teams = [[attacker, ally], [foe1, foe2, bench]];
  const env = { teams };
  const spreadMove = { n: '열풍' };
  const allAdjacent = new Set(['지진']);

  assert.equal(damage.spreadTargetCount(attacker, spreadMove, env, allAdjacent), 2);
  assert.equal(damage.spreadTargetCount(attacker, { n: '지진' }, env, allAdjacent), 3);
  assert.equal(damage.spreadTargetCount(attacker, { n: '지진' }, env, allAdjacent, p => p === ally), 2);
  foe2.hpNow = 0;
  assert.equal(damage.spreadTargetCount(attacker, spreadMove, env, allAdjacent), 1);
  assert.equal(damage.spreadTargetCount(attacker, { n: '지진' }, env, allAdjacent), 2);
  assert.equal(damage.spreadTargetCount(attacker, spreadMove, null, allAdjacent), 1);
});

test('the battle engine loads integer helpers and uses integer damage rolls and dynamic spread targets', () => {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const app = fs.readFileSync(path.join(root, 'assets/js/app.js'), 'utf8');
  const helperPosition = html.indexOf('battle-damage.js');
  const appPosition = html.indexOf('app.js?v=');
  assert.ok(helperPosition >= 0 && appPosition > helperPosition);
  assert.match(app, /applyModifiers\(base,mods\.slice\(0,3\)\)/);
  assert.match(app, /applyModifiers\(PPL_BATTLE_DAMAGE\.applyRandomRoll\(pre,randomRoll\),post\)/);
  assert.match(app, /PPL_BATTLE_DAMAGE\.spreadTargetCount\(u,m,env,ALLADJ,\(p,a\)=>hasAbility\(p,a,env\)\)/);
  assert.match(app, /roll=PPL_BATTLE_DAMAGE\.randomRoll\(\)/);
  assert.equal(app.includes('.85+Math.random()*.15'), false);
});
