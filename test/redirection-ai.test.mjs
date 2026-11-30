import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const app = readFileSync(new URL("../assets/js/app.js", import.meta.url), "utf8");
const context = vm.createContext({});
vm.runInContext(readFileSync(new URL("../assets/js/battle-ai.js", import.meta.url), "utf8"), context);
const { resolveRedirectTarget } = context.PPL_BATTLE_AI;

const active = (name, ability) => ({ name, ability, hpNow: 100 });
const hasAbility = (pokemon, ability) => pokemon.ability === ability;

test("AI target resolution mirrors Lightning Rod and Storm Drain redirection", () => {
  const target = active("춤추새", "색안경");
  const lightningRod = active("텅구리", "피뢰침");
  const stormDrain = active("트리토돈", "마중물");

  assert.equal(resolveRedirectTarget({ c: "s", t: "전기" }, target, [target, lightningRod], null, false, hasAbility), lightningRod);
  assert.equal(resolveRedirectTarget({ c: "s", t: "물" }, target, [target, stormDrain], null, false, hasAbility), stormDrain);
  assert.equal(resolveRedirectTarget({ c: "s", t: "불꽃" }, target, [target, lightningRod], null, false, hasAbility), target);
  assert.equal(resolveRedirectTarget({ c: "s", t: "전기" }, target, [target, lightningRod], null, true, hasAbility), target);
});

test("Follow Me takes priority, while fainted redirectors no longer attract attacks", () => {
  const target = active("상대", "없음");
  const followMe = active("날따름 사용자", "없음");
  const lightningRod = active("피뢰침 사용자", "피뢰침");
  assert.equal(resolveRedirectTarget({ c: "s", t: "전기" }, target, [target, followMe, lightningRod], followMe, false, hasAbility), followMe);

  lightningRod.hpNow = 0;
  assert.equal(resolveRedirectTarget({ c: "s", t: "전기" }, target, [target, lightningRod], null, false, hasAbility), target);
});

test("AI scoring and move execution share the same redirection resolver", () => {
  assert.match(app, /map\(d=>redirectedMoveTarget\(u,m,d,foes,env\)\)/);
  assert.match(app, /redirectedTarget=redirectedMoveTarget\(u,m,originalTarget,foes,env,spread\)/);
  assert.match(app, /function redirectedMoveTarget\(u,m,target,foes,env,spread=false\)/);
});
