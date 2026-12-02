import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import path from "node:path";

/* 0.67.151: 포이즌힐 + 맹독구슬 콤보.
 *
 * 포이즌힐은 독 상태일 때 매 턴 최대 HP의 1/8을 회복하고, 맹독구슬이 건 독은
 * 그 회복을 방해하지 않는다(오히려 다른 상태이상까지 막아 준다). 실전 더블에서
 * 포이즌힐 개체가 맹독구슬을 드는 것은 표준 세트다.
 * 그런데 코치 배정은 그렇지 않았다. 세 가지가 어긋나 있었다.
 *   1) 아이템 점수(맹독구슬 항목)가 포이즌힐에게 64점 고정이었다. HP·내구가
 *      전혀 반영되지 않아, 정규화(CAL)를 거치면 68점짜리 메트로놈·반감 열매에 밀렸다.
 *   2) 특성-아이템 시너지 테이블(ACX_FIT)이 실제로는 존재하지 않는 이름 "독구슬"을
 *      참조해 포이즌힐·독폭주·근성·속보 항목이 모두 죽어 있었다(정식 명칭은 "맹독구슬").
 *   3) 팀 시너지에 구슬+특성 콤보에 대한 가산이 없었다.
 */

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
  'PPX.install();globalThis.__PPL_TEST__={starterState,setState(s){state=s},coachBrief,makePlayer,toSpec,ensureAbility,ITM,battle,get state(){return state}};'),
context, { filename: "app.js" });
const engine = context.__PPL_TEST__;

const POISON_HEAL = [
  [285, "버섯모", ["풀", "격투"], [60, 130, 80, 60, 60, 70]],
  [472, "글라이온", ["땅", "비행"], [75, 95, 125, 45, 75, 95]],
];

function coachClubFor(seedValue, mon, mates) {
  seed = seedValue;
  engine.setState(engine.starterState());
  const club = engine.state.clubs[0];
  const mk = (dex, name, types, base) =>
    engine.makePlayer(engine.toSpec({ id: dex, dname: name, type: types, b: base, leg: false }, club.generation), club, 50);
  const me = mk(mon[0], mon[1], mon[2], mon[3]);
  club.players = [me, ...mates.map(m => mk(m[0], m[1], m[2], m[3]))];
  const foe = engine.state.clubs[1];
  foe.players = [
    [143, "잠만보", ["노말"], [160, 110, 65, 65, 110, 30]],
    [65, "후딘", ["에스퍼"], [55, 50, 45, 135, 95, 120]],
    [94, "팬텀", ["고스트", "독"], [60, 65, 60, 130, 75, 110]],
    [130, "갸라도스", ["물", "비행"], [95, 125, 79, 60, 100, 81]],
  ].map(m => mk(m[0], m[1], m[2], m[3]));
  engine.coachBrief(foe, 1);
  engine.coachBrief(club, 1);
  return me;
}

const MATES = [
  [149, "망나뇽", ["드래곤", "비행"], [91, 134, 95, 100, 100, 80]],
  [6, "리자몽", ["불꽃", "비행"], [78, 84, 78, 109, 85, 100]],
  [9, "거북왕", ["물"], [79, 83, 100, 85, 105, 78]],
];

test("맹독구슬 점수는 특성 이름뿐 아니라 HP·내구까지 반영한다", () => {
  /* 64점 고정값이던 시절에는 정규화 후 메트로놈(68)·반감 열매(68)에 밀렸다. */
  assert.match(app, /if\(ab==="포이즌힐"\)\{s=78\+\.18\*X\.F\.hp\+\.12\*X\.bulk/);
  assert.doesNotMatch(app, /if\(ab==="포이즌힐"\)\{s=64;/, "고정 64점으로 되돌아가면 안 된다");
});

test("특성-아이템 시너지가 실제 아이템 이름(맹독구슬)을 참조한다", () => {
  /* "독구슬"은 ITEM_BASE에 없는 이름이라 포이즌힐·독폭주·근성·속보 항목이 전부 무효였다. */
  assert.doesNotMatch(app, /P\.item==="독구슬"/, "\"독구슬\"은 존재하지 않는 아이템 이름이다");
  assert.match(app, /"포이즌힐":P=>P\.item==="맹독구슬"\?10:-4/);
  assert.match(app, /"독폭주":P=>P\.item==="맹독구슬"\?10:-6/);
});

test("구슬 + 전용 특성 조합에 팀 시너지 가산이 있다", () => {
  assert.match(app, /const ORB_AB=\{"맹독구슬":\["포이즌힐","독폭주","근성","속보"\]/);
});

for (const mon of POISON_HEAL) {
  test(`포이즌힐 ${mon[1]}은 코치 상담에서 맹독구슬을 받는다`, () => {
    let withOrb = 0;
    for (let k = 1; k <= 20; k++) {
      const me = coachClubFor(k * 11, mon, MATES);
      if (me.item === "맹독구슬") withOrb++;
    }
    assert.ok(withOrb >= 18, `${mon[1]} 20세트 중 맹독구슬 채용이 ${withOrb}세트뿐이다(18 이상 기대)`);
  });
}

test("근성 보유자도 맹독구슬 시너지를 받는다(ACX_FIT 오타 회귀)", () => {
  /* 근성 + 구슬은 특성 시너지가 실제로 붙어야 한다. 오타 상태에서는 항상 -2였다. */
  assert.match(app, /"근성":P=>\(P\.side==="p"\?2:-6\)\+\(P\.item==="화염구슬"\|\|P\.item==="맹독구슬"\?8:-2\)/);
});

test("전투에서 포이즌힐 개체가 맹독 상태로 매 턴 회복한다", () => {
  seed = 5;
  engine.setState(engine.starterState());
  const club = engine.state.clubs[0];
  const mk = (dex, name, types, base) =>
    engine.makePlayer(engine.toSpec({ id: dex, dname: name, type: types, b: base, leg: false }, club.generation), club, 50);
  const me = mk(285, "버섯모", ["풀", "격투"], [60, 130, 80, 60, 60, 70]);
  club.players = [me, mk(149, "망나뇽", ["드래곤", "비행"], [91, 134, 95, 100, 100, 80]),
    mk(6, "리자몽", ["불꽃", "비행"], [78, 84, 78, 109, 85, 100]),
    mk(9, "거북왕", ["물"], [79, 83, 100, 85, 105, 78])];
  const foe = engine.state.clubs[1];
  foe.players = [
    [143, "잠만보", ["노말"], [160, 110, 65, 65, 110, 30]],
    [65, "후딘", ["에스퍼"], [55, 50, 45, 135, 95, 120]],
    [94, "팬텀", ["고스트", "독"], [60, 65, 60, 130, 75, 110]],
    [130, "갸라도스", ["물", "비행"], [95, 125, 79, 60, 100, 81]],
  ].map(m => mk(m[0], m[1], m[2], m[3]));
  engine.coachBrief(foe, 1);
  engine.coachBrief(club, 1);
  const result = engine.battle(club, foe);
  const all = result.log.join("\n");
  assert.ok(all.includes("맹독 상태가 되었다"), "맹독구슬이 맹독을 걸어야 한다");
  assert.match(all, /포이즌힐! HP를 \d+ 회복했다/, "포이즌힐이 매 턴 회복해야 한다");
});
