import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const root = process.cwd();
const source = fs.readFileSync(path.join(root, 'assets/js/battle-ai.js'), 'utf8');
const app = fs.readFileSync(path.join(root, 'assets/js/app.js'), 'utf8');

function loadAI() {
  const sandbox = { Math };
  vm.createContext(sandbox);
  vm.runInContext(source, sandbox);
  return sandbox.PPL_BATTLE_AI;
}

test('spread attacks are rejected when every opponent is immune', () => {
  const ai = loadAI();
  assert.equal(ai.skipSpreadMoveWhenNoEffectiveTargets([
    { eff: 0 }, { eff: 0 }
  ]), true);
  assert.equal(ai.skipSpreadMoveWhenNoEffectiveTargets([
    { eff: 0 }, { eff: 0.5 }
  ]), false);
  assert.equal(ai.skipSpreadMoveWhenNoEffectiveTargets([
    { eff: 2 }, { eff: 1 }
  ]), false);
});

test('single-target moves and missing target data are not incorrectly rejected', () => {
  const ai = loadAI();
  assert.equal(ai.skipSpreadMoveWhenNoEffectiveTargets([{ eff: 0 }]), true);
  assert.equal(ai.skipSpreadMoveWhenNoEffectiveTargets([]), false);
  assert.equal(ai.skipSpreadMoveWhenNoEffectiveTargets(null), false);
});

test('battle move selection skips an all-immune spread move before scoring it', () => {
  assert.match(app, /if\(spread&&globalThis\.PPL_BATTLE_AI\?\.skipSpreadMoveWhenNoEffectiveTargets\(vals\)\)continue/);
});
