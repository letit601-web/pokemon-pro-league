import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import path from "node:path";

/* 0.67.147: 노래하기 점수 균형.
 * 노래하기는 명중 55인 수면기인데, 0.67.146까지 전투 AI의 변화기 점수가 명중 100짜리
 * 버섯포자(60)보다 오히려 높았다(66). 코치 지원기 점수도 28.7 대 36으로 차이가 작았다.
 * 이 테스트는 실제 배틀 엔진에서 "명중 55는 위협이 큰 상대에게만 남고, 보통 상대에게는
 * 공격기로 넘어간다"는 경계선을 고정한다. */

const root = process.cwd();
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
const app = fs.readFileSync(path.join(root, "assets/js/app.js"), "utf8");
const boot = 'PPX.install();const autoSaveToggle=$("autoSaveToggle");if(autoSaveToggle)autoSaveToggle.checked=autoSaveEnabled;if(!load()){state=starterState();save()}fixRosters();save();render();';
assert.ok(app.includes(boot), "test harness must intercept the browser-only app bootstrap");
vm.runInContext(app.replace(boot,
  'PPX.install();globalThis.__PPL_TEST__={battle,starterState,setState(s){state=s}};'),
context, { filename: "app.js" });
const engine = context.__PPL_TEST__;

function player(id, dex, name, moves, stats, types, ability) {
  return {
    id, dex, name, level: 50, overall: 100,
    stats: { hp: stats[0], atk: stats[1], def: stats[2], spa: stats[3], spd: stats[4], spe: stats[5] },
    moves: [...moves], type: [...types], ability,
    abPick: { dex, to: ability }, _ad: dex, _abv: 41,
    hpNow: stats[0], inj: 0, items: [],
  };
}

/* 라프라스(노래하기를 배우는 대표적인 종)가 수면기 + 약한 견제기(누르기)를 들고
 * 아무 상태이상이 없는 노말 타입과 1:1로 맞붙을 때의 첫 수를 본다. */
function openingMove(seedValue, sleepMove, foeStats) {
  seed = seedValue;
  const save = engine.starterState();
  engine.setState(save);
  const [home, away] = save.clubs;
  home.full = away.full = true;
  home.counsel = away.counsel = 0;
  home.players = [player("sing-user", 131, "라프라스", [sleepMove, "누르기"], [400, 60, 180, 90, 190, 110], ["물", "얼음"], "저수")];
  away.players = [player("sing-target", 143, "상대", ["몸통박치기"], foeStats, ["노말"], "면역")];
  const result = engine.battle(home, away);
  const line = result.log.find(entry => entry.startsWith("라프라스의 ") && entry.endsWith("!")) || "";
  return line.slice("라프라스의 ".length).replace(/!$/, "");
}

const STRONG = [600, 220, 140, 120, 120, 90];
const AVERAGE = [420, 160, 110, 80, 100, 90];
const SEEDS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

test("Sing is still worth a turn against a genuinely dangerous target", () => {
  const opens = SEEDS.map(s => openingMove(s, "노래하기", STRONG));
  assert.deepEqual(opens, Array(SEEDS.length).fill("노래하기"),
    `위협이 큰 상대에게는 명중 55 수면기가 여전히 1순위여야 한다: ${opens.join(", ")}`);
});

test("Sing yields to a direct attack against an ordinary target while Hypnosis holds the line", () => {
  const sing = SEEDS.map(s => openingMove(s, "노래하기", AVERAGE));
  const hypnosis = SEEDS.map(s => openingMove(s, "최면술", AVERAGE));
  assert.deepEqual(sing, Array(SEEDS.length).fill("누르기"),
    `명중 55짜리 노래하기는 보통 상대에게 공격기를 양보해야 한다: ${sing.join(", ")}`);
  assert.deepEqual(hypnosis, Array(SEEDS.length).fill("최면술"),
    `명중 60짜리 최면술은 경계선을 유지해야 한다(노래하기와 같은 취급이 되면 과도한 하향): ${hypnosis.join(", ")}`);
  assert.notDeepEqual(sing, hypnosis, "명중 55와 60이 같은 판단을 받으면 안 된다");
});

test("neither low-accuracy sleep move is spent on a target that barely threatens us", () => {
  const weak = [300, 110, 80, 60, 80, 95];
  for (const move of ["노래하기", "최면술"]) {
    const opens = SEEDS.map(s => openingMove(s, move, weak));
    assert.ok(opens.every(name => name === "누르기"),
      `약한 상대에게 ${move}를 쓰면 안 된다: ${opens.join(", ")}`);
  }
});

test("Sing's move data keeps the low accuracy that justifies the score split", () => {
  assert.match(app, /노래하기\|1\|x\|0\|55\|0\|0\|slp/);
  /* 수면기 명중 서열: 노래하기 55 < 최면술 60 < 수면가루·악마의키스 75 < 버섯포자 100 */
  assert.match(app, /최면술\|14\|x\|0\|60\|0\|0\|slp/);
  assert.match(app, /수면가루\|12\|x\|0\|75\|0\|0\|slp/);
  assert.match(app, /버섯포자\|12\|x\|0\|100\|0\|0\|slp/);
});
