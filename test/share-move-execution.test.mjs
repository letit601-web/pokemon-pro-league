import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import path from "node:path";

/* 0.67.149: 셰어 계열 기술 실행 검증.
 * 0.67.148에서 단단지가 파워셰어·가드셰어를 배정받게 만들었지만, 정작 전투에서
 * "단단지의 파워셰어!" 한 줄만 찍히고 능력치가 그대로였다. 원인은 두 가지였다.
 *   1) 효과는 적용되는데 아무 로그도 남기지 않아 플레이어가 결과를 확인할 수 없었다.
 *   2) AI가 이미 공유된 상태(power_split/guard_split)를 보지 않아 매 턴 같은 기술을
 *      다시 골랐다. 실측 로그: 파워셰어 11회 연속, PP 10을 다 쓰고도 재선택.
 * 이 테스트는 실제 battle() 안에서 능력치가 평균으로 바뀌는지, 로그가 남는지,
 * 재선택이 멈추는지를 한 번에 확인한다. */

const root = process.cwd();
const app = fs.readFileSync(path.join(root, "assets/js/app.js"), "utf8");

let seed = 1;
const seededMath = Object.create(Math);
seededMath.random = () => {
  seed = (seed * 16807) % 2147483647;
  return (seed - 1) / 2147483646;
};
const element = () => ({
  innerHTML: "", textContent: "", hidden: false, style: {},
  classList: { add() {}, remove() {}, toggle() {} },
  addEventListener() {}, appendChild() {}, remove() {}, select() {}, click() {},
});
const document = {
  getElementById: element,
  querySelectorAll: () => [], querySelector: () => null,
  addEventListener() {}, createElement: element,
  body: { appendChild() {}, removeChild() {} },
};
const context = vm.createContext({
  console, Math: seededMath, Date, setTimeout() {}, clearTimeout() {},
  performance: { now: () => 0 },
  localStorage: { getItem: () => null, setItem() {}, removeItem() {} },
  alert() {}, confirm: () => true, navigator: {}, Blob, URL, structuredClone,
  document, window: { scrollY: 0, scrollTo() {}, addEventListener() {}, matchMedia: () => ({ matches: false }) },
});
for (const file of [
  "effect-db.js", "pokemon-weights.js", "ppx.js", "security-helpers.js",
  "battle-log.js", "battle-ai.js", "official-env-learnsets.js", "battle-damage.js",
]) {
  vm.runInContext(fs.readFileSync(path.join(root, "assets/js", file), "utf8"), context, { filename: file });
}
const boot = 'PPX.install();const autoSaveToggle=$("autoSaveToggle");if(autoSaveToggle)autoSaveToggle.checked=autoSaveEnabled;if(!load()){state=starterState();save()}fixRosters();save();render();';
assert.ok(app.includes(boot), "test harness must intercept the browser-only app bootstrap");
vm.runInContext(app.replace(boot,
  'PPX.install();globalThis.__PPL_TEST__={battle,starterState,setState(s){state=s},get state(){return state}};'),
context, { filename: "app.js" });
const engine = context.__PPL_TEST__;
const DB = context.PPL_EFFECT_DB;

/* battle()는 이름·점수만 돌려주므로 전투 중 실제 유닛의 능력치를 훅에서 잡아 둔다.
   "로그만 찍히고 능력치는 그대로"인 0.67.148 동작을 잡기 위한 계측이다. */
const observed = { power: [], guard: [] };
for (const [name, bucket] of [["파워셰어", "power"], ["가드셰어", "guard"]]) {
  const record = DB.move(name);
  const original = record.hooks.onHit;
  record.hooks.onHit = function (ctx) {
    const result = original.call(this, ctx);
    observed[bucket].push({
      selfAtk: ctx.self.stats.atk, selfDef: ctx.self.stats.def,
      selfSpa: ctx.self.stats.spa, selfSpd: ctx.self.stats.spd,
      targetAtk: ctx.target.stats.atk, targetDef: ctx.target.stats.def,
      targetSpa: ctx.target.stats.spa, targetSpd: ctx.target.stats.spd,
    });
    return result;
  };
}

function player(id, dex, name, moves, stats, types, ability) {
  return {
    id, dex, name, level: 50, overall: 100,
    stats: { hp: stats[0], atk: stats[1], def: stats[2], spa: stats[3], spd: stats[4], spe: stats[5] },
    moves: [...moves], type: [...types], ability,
    abPick: { dex, to: ability }, _ad: dex, _abv: 41,
    hpNow: stats[0], inj: 0, items: [],
  };
}

/* 단단지 실수치(레벨 50, 0 노력치): HP 20 / 공 10 / 방 230 / 특공 10 / 특방 230 / 스피드 5
   → HP 285, 공격 65, 방어 313, 특공 58, 특방 313, 스피드 60 수준.
   대상은 망나뇽(공 134·특공 100) 계열로 잡아 평균이 확실히 움직이게 한다. */
function runBattle(shuckleMoves) {
  seed = 7;
  const save = engine.starterState();
  engine.setState(save);
  const [home, away] = save.clubs;
  home.full = away.full = true;
  home.counsel = away.counsel = 0;
  const shuckle = player("sh", 213, "단단지", shuckleMoves, [600, 65, 285, 58, 313, 60], ["벌레", "바위"], "옹골참");
  const dragon = player("foe", 149, "망나뇽", ["역린"], [900, 344, 226, 236, 236, 259], ["드래곤", "비행"], "멀티스케일");
  home.players = [shuckle];
  away.players = [dragon];
  const result = engine.battle(home, away);
  return { result, shuckle, dragon };
}

const shareLines = (result, word) => result.log.filter(line => line.includes(word));

test("Power Split actually averages Attack and Sp. Atk inside a real battle", () => {
  /* 효과가 적용되면 망나뇽의 공격 344가 단단지 쪽으로 끌려 내려와야 한다.
     로그만 찍히고 능력치가 그대로이던 0.67.148 동작을 잡는다. */
  observed.power.length = 0;
  runBattle(["파워셰어", "가드셰어", "스톤에지", "벌레의저항"]);
  const atk = Math.floor((65 + 344) / 2);
  const spa = Math.floor((58 + 236) / 2);
  assert.ok(observed.power.length >= 1, "전투 중 파워셰어가 실행되지 않았다");
  const hit = observed.power[0];
  assert.equal(hit.selfAtk, atk, `단단지 공격이 ${atk}가 아니다`);
  assert.equal(hit.targetAtk, atk, `망나뇽 공격이 ${atk}로 내려오지 않았다`);
  assert.equal(hit.selfSpa, spa);
  assert.equal(hit.targetSpa, spa);
});

test("Power Split leaves a log line that names the result", () => {
  const { result } = runBattle(["파워셰어", "가드셰어", "스톤에지", "벌레의저항"]);
  const lines = shareLines(result, "평균");
  assert.ok(lines.length >= 1, `평균화 로그가 없다: ${result.log.join(" | ")}`);
  assert.match(lines[0], /공격과 특수공격이 평균이 되었다/);
  assert.match(lines[0], /공격 \d+ · 특수공격 \d+/);
});

test("Guard Split averages Defense and Sp. Def and logs it", () => {
  observed.guard.length = 0;
  const { result } = runBattle(["가드셰어", "파워셰어", "스톤에지", "벌레의저항"]);
  const def = Math.floor((285 + 226) / 2);
  const spd = Math.floor((313 + 236) / 2);
  assert.ok(observed.guard.length >= 1, "전투 중 가드셰어가 실행되지 않았다");
  const hit = observed.guard[0];
  assert.equal(hit.selfDef, def);
  assert.equal(hit.targetDef, def);
  assert.equal(hit.selfSpd, spd);
  assert.equal(hit.targetSpd, spd);
  const lines = shareLines(result, "평균");
  assert.ok(lines.some(line => /방어와 특수방어가 평균이 되었다/.test(line)), result.log.join(" | "));
});

test("a split move is not spent twice on the same target", () => {
  /* AI가 power_split 상태를 읽지 못해 매 턴 같은 기술을 다시 고르던 문제.
     한 번 공유한 뒤에는 후보에서 빠져야 한다(파워셰어 PP 10 낭비 방지). */
  const { result } = runBattle(["파워셰어", "가드셰어", "스톤에지", "벌레의저항"]);
  const casts = result.log.filter(line => line === "단단지의 파워셰어!").length;
  assert.equal(casts, 1, `파워셰어를 ${casts}회 사용했다(1회 기대): ${result.log.slice(0,30).join(" >> ")}`);
});

test("Speed Swap exchanges Speed values between the two Pokémon", () => {
  /* 같은 실패 계열: 스피드스왑도 로그가 없었다. */
  const record = DB.move("스피드스왑");
  const u = { name: "A", s: 0, hpNow: 100, stats: { hp: 100, atk: 50, def: 50, spa: 50, spd: 50, spe: 120 }, st: {}, type: ["노말"], _px: { vol: {}, extra: {}, abilityState: {} } };
  const t = { name: "B", s: 1, hpNow: 100, stats: { hp: 100, atk: 50, def: 50, spa: 50, spd: 50, spe: 40 }, st: {}, type: ["노말"], _px: { vol: {}, extra: {}, abilityState: {} } };
  const messages = [];
  const fakeQ = { baseStat: (b, k) => b.stats[k] };
  const fakeA = {
    message: (text) => messages.push(text),
    setVolatile: () => {}, clearVolatile: () => {},
    setStat: (b, k, v) => { b.stats[k] = v },
  };
  record.hooks.onHit({ self: u, target: t, q: fakeQ, a: fakeA });
  assert.equal(u.stats.spe, 40);
  assert.equal(t.stats.spe, 120);
  assert.match(messages.join(" "), /스피드를 맞바꿨다/);
});

test("Power Trick swaps the user's own Attack and Defense and logs it", () => {
  const record = DB.move("파워트릭");
  const u = { name: "C", s: 0, hpNow: 100, stats: { hp: 100, atk: 130, def: 60, spa: 50, spd: 50, spe: 70 }, st: {}, type: ["노말"], _px: { vol: {}, extra: {}, abilityState: {} } };
  const messages = [];
  const vol = {};
  const fakeQ = { baseStat: (b, k) => b.stats[k], hasVolatile: (b, key) => !!vol[key] };
  const fakeA = {
    message: (text) => messages.push(text),
    setVolatile: (b, key) => { vol[key] = true },
    clearVolatile: (b, key) => { delete vol[key] },
    setStat: (b, k, v) => { b.stats[k] = v },
  };
  record.hooks.onHit({ self: u, q: fakeQ, a: fakeA });
  assert.equal(u.stats.atk, 60);
  assert.equal(u.stats.def, 130);
  assert.match(messages.join(" "), /공격과 방어를 맞바꿨다/);
});

test("switching out restores the split stats", () => {
  /* 파워셰어는 교체되면 원래 능력치로 돌아간다(휘발성 조건 onEnd).
     평균값을 stats에 직접 써 두고 복원 훅이 원본을 되돌리는지 확인한다. */
  const record = DB.move("파워셰어");
  const cond = record.conditions.power_split;
  const u = { name: "D", s: 0, hpNow: 100, stats: { atk: 204, spa: 147 }, _px: { vol: {}, extra: {}, abilityState: {} } };
  cond.onEnd({ self: u, state: { orig: { atk: 65, spa: 58 } }, a: { setStat: (b, k, v) => { b.stats[k] = v } } });
  assert.equal(u.stats.atk, 65);
  assert.equal(u.stats.spa, 58);
});
