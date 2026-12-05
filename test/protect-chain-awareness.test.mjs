import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

/* 0.67.214: 직전 턴에 방어해 이번 턴 연속 방어를 못 하는 상대(prot2)를 AI가 인지한다.
 * - 점프킥·무릎차기 같은 빗나가면 반동 기술: prot2인 상대에게는 방어에 막힐 위험을 빼고 본다.
 * - 대상 선택: 이득이 비슷하면 확실히 맞는 prot2 상대를, 방어를 쓸 수 있는 다른 상대보다 조금 우선(집중 공격).
 *   상대 방어 예측 자체는 하지 않으므로(과잉 할인 방지) 방어를 쓸 수 있는 상대가 없으면 가산도 없다. */
const root = process.cwd();
let seed = 5;
const seededMath = Object.create(Math);
seededMath.random = () => {
  seed = (seed * 16807) % 2147483647;
  return (seed - 1) / 2147483646;
};
const element = () => ({
  innerHTML: "", textContent: "", hidden: false, style: {}, value: {}, dataset: {},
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
  "move-info.js", "battle-log.js", "battle-ai.js", "official-env-learnsets.js",
  "battle-damage.js", "official-meta.js",
]) {
  vm.runInContext(fs.readFileSync(path.join(root, "assets/js", file), "utf8"), context, { filename: file });
}
const app = fs.readFileSync(path.join(root, "assets/js/app.js"), "utf8");
const boot = 'PPX.install();const autoSaveToggle=$("autoSaveToggle");if(autoSaveToggle)autoSaveToggle.checked=autoSaveEnabled;if(!load()){state=starterState();save()}fixRosters();save();render();';
assert.ok(app.includes(boot), "test harness must intercept the browser-only app bootstrap");
vm.runInContext(app.replace(boot,
  "PPX.install();globalThis.__PPL_TEST__={battle,starterState,setState(s){state=s},fixRosters,MV,chooseMove,statusPick,crashFailureProbability};"),
context, { filename: "app.js" });
const engine = context.__PPL_TEST__;

function mon(id, name, dex, moves, stats, types, ability, s) {
  return {
    id, dex, name, level: 50, overall: 100,
    stats: { hp: stats[0], atk: stats[1], def: stats[2], spa: stats[3], spd: stats[4], spe: stats[5] },
    moves: [...moves], type: [...types], ability,
    abPick: { dex, to: ability }, _ad: dex, _abv: 41,
    hpNow: stats[0], inj: 0, items: [], s, entered: true, lastSwitchTurn: -99,
    prot: false, prot2: false, flinch: false, hh: false, chargeMove: null, semiInvuln: null, subHP: 0,
    st: {}, ail: null, ailT: 0, fresh: true, pp: {}, facedOpponents: {}, damage: 0, kos: 0, played: false, moveStats: {},
    lastMove: null, encore: null, taunt: 0, disabledMove: null, disabledUntil: 0, lock: null,
    _protectChain: 0, protMove: null, guardT: 0, tox: 0, conf: 0, infat: null, seedSource: null, saltCure: false,
    roll: null, uproar: null, rampage: null, trap: null, yawn: 0, dbond: false, recharge: 0, rechargeMove: null,
    _imp: null, _stMiss: {}, _stFail: {}, lowTurn: 0, _curFail: undefined, _prevFail: undefined,
  };
}

function env(teams) {
  return {
    turn: 6, teams,
    side: [
      { tw: 0, rf: 0, ls: 0, fm: null, tactic: { id: "", until: 0 } },
      { tw: 0, rf: 0, ls: 0, fm: null, tactic: { id: "", until: 0 } },
    ],
    hazards: [{ rock: false, spikes: 0, toxic: 0, web: false }, { rock: false, spikes: 0, toxic: 0, web: false }],
    tr: 0, terrain: null, terrainTurns: 0, weatherTurns: 0, tacticHistory: [], future: [],
    echo: null, lastOK: null, entryPhase: false, _aiMemory: new Map(), _cmCache: new Map(), _cu: false,
    grav: 0, mroom: 0, wroom: 0,
  };
}
/* 두 상대: 잠만보A는 조금 더 단단하고(덜 아프다), 잠만보B는 조금 더 무르다. 둘 다 방어 보유. */
function scene({ aProt2 = false, bMoves = ["누르기", "방어"] } = {}) {
  const u = mon("u", "엘레이드", 475, ["인파이트"], [143, 145, 85, 63, 135, 100], ["에스퍼", "격투"], "불굴의마음", 0);
  const ally = mon("al", "잠만보", 143, ["누르기"], [235, 130, 85, 85, 130, 50], ["노말"], "두꺼운지방", 0);
  const a = mon("a", "잠만보A", 143, ["누르기", "방어"], [300, 100, 100, 80, 110, 30], ["노말"], "두꺼운지방", 1);
  const b = mon("b", "잠만보B", 143, bMoves, [300, 100, 95, 80, 110, 30], ["노말"], "두꺼운지방", 1);
  for (const x of [u, ally, a, b]) x.fresh = false;
  a.lastMove = "방어"; a.prot2 = aProt2;
  return { u, a, b, e: env([[u, ally], [a, b]]) };
}

test("이득이 비슷하면 직전 턴에 방어해 이번 턴 확실히 맞는 상대를 노린다", () => {
  const free = scene();
  assert.equal(engine.chooseMove(free.u, [free.a, free.b], free.e, false)?.t?.name, "잠만보B", "기준: 더 무른 쪽");
  const s = scene({ aProt2: true });
  assert.equal(engine.chooseMove(s.u, [s.a, s.b], s.e, false)?.t?.name, "잠만보A");
});

test("다른 상대가 방어를 쓸 수 없으면(방어 미보유) 가산하지 않고 원래대로 더 무른 쪽을 노린다", () => {
  const s = scene({ aProt2: true, bMoves: ["누르기"] });
  assert.equal(engine.chooseMove(s.u, [s.a, s.b], s.e, false)?.t?.name, "잠만보B");
});

test("점프킥류: 직전 턴에 방어한 상대에게는 방어에 막힐 위험을 빼고 본다", () => {
  const jk = engine.MV["무릎차기"];
  const d = { moves: ["누르기", "방어"], prot2: false };
  const withProt = engine.crashFailureProbability(jk, d, 1);
  const chained = engine.crashFailureProbability(jk, { ...d, prot2: true }, 1);
  const none = engine.crashFailureProbability(jk, { moves: ["누르기"] }, 1);
  assert.ok(chained < withProt, JSON.stringify({ withProt, chained }));
  assert.equal(chained, none);
});
