import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const app = readFileSync(new URL("../assets/js/app.js", import.meta.url), "utf8");
const context = vm.createContext({});
vm.runInContext(readFileSync(new URL("../assets/js/battle-ai.js", import.meta.url), "utf8"), context);
const { drainMoveBonus } = context.PPL_BATTLE_AI;

const user = (hpNow) => ({ hpNow, stats: { hp: 200 } });
const foe = (hpNow) => ({ hpNow });

test("AI values drain attacks more when the user can recover HP", () => {
  const targets = [foe(100)];
  assert.equal(drainMoveBonus(user(200), targets, [80], [1], 0.5), 0);
  assert.ok(drainMoveBonus(user(100), targets, [80], [1], 0.5) > 0);
  assert.ok(drainMoveBonus(user(100), targets, [80], [1], 0.5) > drainMoveBonus(user(175), targets, [80], [1], 0.5));
});

test("drain value respects the target HP cap, accuracy, Big Root, and Liquid Ooze", () => {
  const target = [foe(20)];
  const base = drainMoveBonus(user(100), target, [100], [1], 0.5);
  assert.equal(base, 7.5); // 20 actual damage × 50% drain × 75% AI recovery value
  assert.equal(drainMoveBonus(user(100), target, [100], [0.5], 0.5), base / 2);
  assert.equal(drainMoveBonus(user(100), target, [100], [1], 0.5, true), base * 1.3);
  assert.equal(drainMoveBonus(user(100), target, [100], [1], 0.5, false, [true]), -7.5);
  assert.equal(drainMoveBonus(user(200), target, [100], [1], 0.5, false, [true]), -7.5);
});

test("move selection adds drain recovery value and accounts for Liquid Ooze", () => {
  assert.match(app, /drainBonus=DRAIN_MOVES\[m\.n\].*drainMoveBonus/);
  assert.match(app, /targets\.map\(d=>hasAbility\(d,"해감액",env\)&&!hasAbility\(u,"매직가드",env\)\)/);
});
