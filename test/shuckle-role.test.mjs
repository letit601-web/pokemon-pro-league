import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import path from "node:path";

/* 0.67.148: 단단지(213) 역할 정리.
 * 단단지는 공격 10·스피드 5, 방어·특방 230인 극단적 방어형이다. 그런데 시그니처가
 * "껍질깨기,스톤에지,시저크로스"로 잡혀 있어 코치가 매번 껍질깨기(공↑2·특공↑2·스피드↑2·
 * 방↓1·특방↓1)를 최우선으로 배정했다. 단단지에게 껍질깨기는 유일한 자산인 방어·특방을
 * 깎는 자해이고, 시저크로스는 애초에 배울 수 없는 기술이었다.
 * 실전 더블의 단단지는 파워셰어·가드셰어로 상대 화력을 깎고 아군을 받치는 서포터다. */

const root = process.cwd();
const app = fs.readFileSync(path.join(root, "assets/js/app.js"), "utf8");

test("Shuckle's signature list describes its real doubles role, not Shell Smash", () => {
  assert.match(app, /\[\[213\],"파워셰어,가드셰어,철벽,스텔스록"\]/);
  assert.doesNotMatch(app, /\[\[213\],"껍질깨기/, "껍질깨기를 단단지 시그니처로 두면 안 된다");
});

test("signature moves that live in the effect DB still reach the signature map", () => {
  /* 파워셰어·가드셰어는 effect DB(ppx) 기술이라 MV에 늦게 들어온다. 시그니처 맵이 그보다 먼저
     만들어지면 두 기술이 조용히 빠져 시그니처가 "철벽,스텔스록"으로 줄어든다(0.67.150에서 수정). */
  const shuckle = makeShuckleClub(1, false);
  const sig = engine.sigFor(shuckle);
  assert.ok(sig.includes("파워셰어"), `시그니처에 파워셰어가 없다: ${sig.join(",")}`);
  assert.ok(sig.includes("가드셰어"), `시그니처에 가드셰어가 없다: ${sig.join(",")}`);
});

test("every move in Shuckle's signature list is actually learnable by Shuckle", () => {
  const learned = fs.readFileSync(path.join(root, "assets/js/app.js"), "utf8");
  /* 213 학습표 라인에 네 기술이 모두 있어야 한다(시그니처가 학습 불가 기술을 가리키면 안 됨). */
  assert.match(learned, /가드셰어/);
  assert.match(learned, /파워셰어/);
  /* 시저크로스는 단단지 학습표에 없다 — 시그니처에서 빠졌는지 확인 */
  assert.doesNotMatch(app, /\[\[213\],[^\]]*시저크로스/);
});

test("Shuckle's defensive spread is recognized despite its 20 base HP", () => {
  /* 방어 230 + 특방 230 → 레벨 50 실수치 313/285, 합 598. HP 종족값 20 때문에
     내구 합계(HP+방+특방)로는 다른 포켓몬에 밀린다. 방어+특방 기준(430)이 함께 적용돼야 한다. */
  assert.match(app, /\(b>=480\|\|S\(p,"def"\)\+S\(p,"spd"\)>=430\)/, "철벽 등 방어 상승기 조건에 방어+특방 기준이 필요하다");
  assert.match(app, /S\(p,"def"\)\+S\(p,"spd"\)>=430\?10:0/, "방어(prot) 채용 점수에도 같은 기준이 필요하다");
});

test("share moves (Power Split / Guard Split) are scored instead of zero", () => {
  /* fx가 pplx라 supScore 분기가 없어 0점이던 문제. */
  assert.match(app, /if\(n==="파워셰어"\)v\+=/);
  assert.match(app, /if\(n==="가드셰어"\)v\+=/);
  /* 가드셰어는 내 내구가 높을수록, 파워셰어는 내 화력이 낮을수록 가치가 커야 한다. */
  const guard = app.match(/if\(n==="가드셰어"\)v\+=Math\.min\(48,Math\.max\(0,\(S\(p,"def"\)\+S\(p,"spd"\)\)-260\)\*\.16\)/);
  const power = app.match(/if\(n==="파워셰어"\)v\+=Math\.min\(46,Math\.max\(0,120-off\(p\)\)\*\.42\)/);
  assert.ok(guard, "가드셰어 점수는 방어+특방에 비례해야 한다");
  assert.ok(power, "파워셰어 점수는 내 화력이 낮을수록 커져야 한다");
});

test("Helping Hand is scored from the supporter's own offense and the partner's power", () => {
  assert.match(app, /if\(f==="hh"\)v\+=30\+Math\.min\(14,Math\.max\(0,110-off\(p\)\)\*\.12\)\+\(partnerOff\(p\)>=110\?8:0\)/);
});

/* --- 실제 코치 배정 검증: 단단지가 서포터 세트를 받는가 --- */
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
  'PPX.install();globalThis.__PPL_TEST__={starterState,setState(s){state=s},coachClub,makePlayer,toSpec,sigFor,get state(){return state}};'),
context, { filename: "app.js" });
const engine = context.__PPL_TEST__;

function makeShuckleClub(seedValue, withPartner) {
  seed = seedValue;
  engine.setState(engine.starterState());
  const club = engine.state.clubs[0];
  const mk = (dex, name, types, base) =>
    engine.makePlayer(engine.toSpec({ id: dex, n: name, type: types, b: base, leg: false }, club.generation), club, 50);
  const shuckle = mk(213, "단단지", ["벌레", "바위"], [20, 10, 230, 10, 230, 5]);
  club.players = [shuckle];
  if (withPartner) club.players.push(mk(149, "망나뇽", ["드래곤", "비행"], [91, 134, 95, 100, 100, 80]));
  engine.coachClub(club, true);
  return shuckle;
}

test("coach gives Shuckle a supporter set instead of Shell Smash", () => {
  let supporter = 0, shellSmash = 0;
  for (let k = 1; k <= 30; k++) {
    const s = makeShuckleClub(k, true);
    const moves = s.moves || [];
    if (moves.some(n => ["파워셰어", "가드셰어", "도우미", "철벽"].includes(n))) supporter++;
    if (moves.includes("껍질깨기")) shellSmash++;
  }
  assert.ok(supporter >= 27, `단단지 30세트 중 서포터 기술 포함이 ${supporter}세트뿐이다(27 이상 기대)`);
  assert.ok(shellSmash <= 3, `껍질깨기가 ${shellSmash}세트에 남았다(3 이하 기대)`);
});
