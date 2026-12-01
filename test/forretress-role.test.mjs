import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import path from "node:path";

/* 0.67.150: 쏘콘(205) 역할 정리.
 * 쏘콘은 방어 140·스피드 40의 느린 물리 내구형으로, 실전 더블에서는
 * 대폭발 · 바디프레스 · 자이로볼 · 스텔스록 · 고속스핀을 쓰는 서포터/자폭 요원이다.
 * 그런데 실제 배정은 40시드 전부 "도우미, 리플렉터, 아이언헤드, 지진"으로 고정돼 있었다.
 * 원인은 세 가지였다.
 *   1) 학습표에 자이로볼(레벨 46·TM180)·아픔나누기(TM202)·저주(레벨 23·TM224)가 누락.
 *      → 본가 9세대에서 배우는 기술인데 후보에 아예 오르지 않았다.
 *   2) 시그니처 목록이 없어(sigFor(205) === ["아픔나누기"]) 대폭발이 공격기 12위로 밀렸다.
 *   3) 자폭기가 "지원기 1칸"으로 세어져 4칸 경쟁에서 항상 졌고,
 *      전투 AI는 HP 40% 이하에서만 자폭기를 고려해 풀피에서는 절대 쓰지 않았다.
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
  'PPX.install();globalThis.__PPL_TEST__={starterState,setState(s){state=s},coachClub,makePlayer,toSpec,sigFor,MV,LEARN,get state(){return state}};'),
context, { filename: "app.js" });
const engine = context.__PPL_TEST__;

function makeForretress(seedValue) {
  seed = seedValue;
  engine.setState(engine.starterState());
  const club = engine.state.clubs[0];
  const mk = (dex, name, types, base) =>
    engine.makePlayer(engine.toSpec({ id: dex, dname: name, type: types, b: base, leg: false }, club.generation), club, 50);
  const forretress = mk(205, "쏘콘", ["벌레", "강철"], [75, 90, 140, 60, 60, 40]);
  club.players = [forretress, mk(149, "망나뇽", ["드래곤", "비행"], [91, 134, 95, 100, 100, 80])];
  engine.coachClub(club, true);
  return forretress;
}

test("Forretress learns Gyro Ball, Pain Split and Curse (Gen 9 learnset)", () => {
  /* SV: 자이로볼 레벨 46·TM180, 아픔나누기 TM202, 저주 레벨 23·TM224 */
  const learnset = engine.LEARN.get(205);
  assert.ok(learnset, "205 학습표가 있어야 한다");
  const moves = new Set([...learnset.lv.map(x => x[0]), ...learnset.tm, ...(learnset.egg || [])]);
  for (const move of ["자이로볼", "아픔나누기", "저주"]) {
    assert.ok(moves.has(move), `쏘콘이 ${move}를 배우지 못한다`);
  }
});

test("Forretress's signature list names its real doubles role", () => {
  const forretress = makeForretress(1);
  const sig = engine.sigFor(forretress);
  assert.ok(sig.includes("대폭발"), `시그니처에 대폭발이 없다: ${sig.join(",")}`);
  assert.ok(sig.includes("바디프레스"), `시그니처에 바디프레스가 없다: ${sig.join(",")}`);
});

test("Explosion is scored as a real option, not a 0.3x power move", () => {
  /* 0.67.149까지는 위력 ×0.3만 적용돼 대폭발이 116점(최고 공격기 617점의 19%)이었다.
     방어 140·HP 296 내구형이 광역 250을 넣고 기절하는 기술이므로 훨씬 높게 평가돼야 한다. */
  assert.match(app, /if\(m\.n==="대폭발"\|\|m\.n==="자폭"\)\{/);
  assert.match(app, /v\*=\(m\.n==="대폭발"\?1\.55:1\.15\)/);
});

test("a self-destruct move takes a slot for bulky users instead of being crowded out", () => {
  assert.match(app, /const boom=attacks\.find\(x=>SELFDESTRUCT\.has\(x\.m\.n\)/);
  /* HP×방어 기준 — HP와 방어를 단순 합산하면 쏘콘(205·195=400)이 걸러진다 */
  assert.match(app, /const _physBulk=S\(p,"hp"\)\*S\(p,"def"\)/);
});

test("coach gives Forretress an Explosion/Body Press set instead of the generic supporter set", () => {
  let withBoom = 0, withBodyPress = 0, genericOnly = 0;
  for (let k = 1; k <= 30; k++) {
    const moves = makeForretress(k).moves || [];
    if (moves.includes("대폭발")) withBoom++;
    if (moves.includes("바디프레스")) withBodyPress++;
    if (moves.includes("도우미") && moves.includes("리플렉터") && !moves.includes("대폭발")) genericOnly++;
  }
  assert.ok(withBoom >= 27, `쏘콘 30세트 중 대폭발 채용이 ${withBoom}세트뿐이다(27 이상 기대)`);
  assert.ok(withBodyPress >= 27, `바디프레스 채용이 ${withBodyPress}세트뿐이다(27 이상 기대)`);
  assert.ok(genericOnly <= 3, `도우미·리플렉터만 채운 세트가 ${genericOnly}개 남았다(3 이하 기대)`);
});

test("battle AI may fire Explosion from full HP when it wins the exchange", () => {
  /* 0.67.149까지는 HP 40% 이하에서만 자폭기를 고려해, 풀피 자폭형이 한 번도 터뜨리지 못했다. */
  assert.match(app, /function selfdestructWorthIt\(u,foes,env\)/);
  assert.match(app, /if\(SELFDESTRUCT\.has\(n\)&&u\.hpNow\/u\.stats\.hp>\.4&&!selfdestructWorthIt\(u,foes,env\)\)continue;/);
});
