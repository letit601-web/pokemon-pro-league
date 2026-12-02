import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

/* 앵콜로 묶인 방어/와이드가드 반복(실전 로그: 아르코 앵콜 → 왕구리 방어·대지의힘 낭비) 회귀 방지.
 * - 방어에 묶인 상대에게 단일 대상 공격을 낭비하지 않고 와이드가드에 묶인 상대를 노린다.
 * - 연속 방어(prot2)로 이번 턴 실패할 방어는 막지 못한다고 본다.
 * - 앵콜이 없으면 일반적인 방어 예측으로 과잉 할인하지 않는다. */

const root = process.cwd();
const aiSource = fs.readFileSync(path.join(root, "assets/js/battle-ai.js"), "utf8");
const aiSandbox = {};
vm.createContext(aiSandbox);
vm.runInContext(aiSource, aiSandbox);
const AI = aiSandbox.PPL_BATTLE_AI;

const moveDex = {
  "방어": { n: "방어", c: "x", fx: "prot" },
  "판별": { n: "판별", c: "x", fx: "prot" },
  "킹실드": { n: "킹실드", c: "x", fx: "prot" },
  "토치카": { n: "토치카", c: "x", fx: "pplx" },
  "와이드가드": { n: "와이드가드", c: "x", fx: "wg" },
  "퀵가드": { n: "퀵가드", c: "x", fx: "qg" },
  "대지의힘": { n: "대지의힘", c: "s", fx: "" },
  "우드해머": { n: "우드해머", c: "p", fx: "" },
};

test("protectBlockChance: 방어에 묶이면 단일 대상은 막히고 연속 방어면 뚫린다", () => {
  assert.equal(AI.protectBlockChance({ encore: { n: "방어", t: 2 } }, moveDex, { spread: false, priority: 0 }), 1);
  assert.equal(AI.protectBlockChance({ encore: { n: "방어", t: 2 }, prot2: true }, moveDex, { spread: false, priority: 0 }), 0);
  assert.equal(AI.protectBlockChance({ encore: { n: "판별", t: 1 } }, moveDex, { spread: false, priority: 0 }), 1);
  assert.equal(AI.protectBlockChance({ encore: { n: "토치카", t: 3 } }, moveDex, { spread: false, priority: 0 }), 1);
});

test("protectBlockChance: 와이드가드는 범위기만 막고 퀵가드는 선공기만 막는다", () => {
  assert.equal(AI.protectBlockChance({ encore: { n: "와이드가드", t: 2 } }, moveDex, { spread: true, priority: 0 }), 1);
  assert.equal(AI.protectBlockChance({ encore: { n: "와이드가드", t: 2 } }, moveDex, { spread: false, priority: 0 }), 0);
  assert.equal(AI.protectBlockChance({ encore: { n: "퀵가드", t: 2 } }, moveDex, { spread: false, priority: 1 }), 1);
  assert.equal(AI.protectBlockChance({ encore: { n: "퀵가드", t: 2 } }, moveDex, { spread: false, priority: 0 }), 0);
});

test("protectBlockChance: 앵콜이 없거나 만료됐거나 모르는 기술이면 막지 않는다", () => {
  assert.equal(AI.protectBlockChance({}, moveDex, { spread: false, priority: 0 }), 0);
  assert.equal(AI.protectBlockChance({ encore: { n: "방어", t: 0 } }, moveDex, { spread: false, priority: 0 }), 0);
  assert.equal(AI.protectBlockChance({ encore: { n: "없는기술", t: 2 } }, moveDex, { spread: false, priority: 0 }), 0);
  assert.equal(AI.protectBlockChance({ encore: { n: "우드해머", t: 2 } }, moveDex, { spread: false, priority: 0 }), 0);
  assert.equal(AI.protectBlockChance(null, moveDex, {}), 0);
});

/* ── 엔진 통합: chooseMove / statusPick ── */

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
  "PPX.install();globalThis.__PPL_TEST__={battle,starterState,setState(s){state=s},fixRosters,MV,chooseMove,statusPick};"),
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

function setup({ probLocked = false, tortLocked = false, probProt2 = false } = {}) {
  const politoed = mon("p1", "왕구리", 186, ["대지의힘", "방어"], [222, 140, 140, 170, 190, 130], ["물"], "물집", 0);
  const jumpluff = mon("p2", "아르코", 189, ["문포스", "앵콜"], [231, 150, 180, 170, 190, 100], ["풀", "비행"], "재생력", 0);
  const torterra = mon("e1", "토대부기", 389, ["와이드가드", "우드해머"], [246, 200, 195, 140, 160, 100], ["풀", "땅"], "오버그로우", 1);
  const probopass = mon("e2", "화강돌", 442, ["방어", "대지의힘"], [180, 170, 200, 170, 200, 70], ["바위", "강철"], "자력", 1);
  torterra.hpNow = 200;
  probopass.hpNow = 30;
  politoed.hpNow = 32;
  if (tortLocked) {
    torterra.encore = { n: "와이드가드", t: 2, _turn: 12 };
    torterra.lastMove = "와이드가드";
  }
  if (probLocked) {
    probopass.encore = { n: "방어", t: 2, _turn: 12 };
    probopass.lastMove = "방어";
    probopass.prot2 = probProt2;
  }
  const env = {
    turn: 12, teams: [[politoed, jumpluff], [torterra, probopass]],
    side: [
      { tw: 0, rf: 0, ls: 0, fm: null, tactic: { id: "", until: 0 } },
      { tw: 0, rf: 0, ls: 0, fm: null, tactic: { id: "", until: 0 } },
    ],
    hazards: [{ rock: false, spikes: 0, toxic: 0, web: false }, { rock: false, spikes: 0, toxic: 0, web: false }],
    tr: 0, terrain: null, terrainTurns: 0, weatherTurns: 0, tacticHistory: [], future: [],
    echo: null, lastOK: null, entryPhase: false, _aiMemory: new Map(), _cmCache: new Map(), _cu: false,
    grav: 0, mroom: 0, wroom: 0,
  };
  return { politoed, jumpluff, torterra, probopass, env };
}

test("왕구리는 방어에 묶인 화강돌 대신 와이드가드에 묶인 토대부기를 노린다", () => {
  const { politoed, torterra, probopass, env } = setup({ probLocked: true, tortLocked: true });
  const choice = engine.chooseMove(politoed, [torterra, probopass], env, false);
  assert.equal(choice?.m?.n, "대지의힘");
  assert.equal(choice?.t?.name, "토대부기");
});

test("화강돌이 자유로우면 4배 약점인 화강돌을 그대로 노린다(과잉 할인 방지)", () => {
  const { politoed, torterra, probopass, env } = setup({ probLocked: false, tortLocked: true });
  const choice = engine.chooseMove(politoed, [torterra, probopass], env, false);
  assert.equal(choice?.m?.n, "대지의힘");
  assert.equal(choice?.t?.name, "화강돌");
});

test("연속 방어로 이번 턴 실패할 방어 묶음은 뚫고 화강돌을 노린다", () => {
  const { politoed, torterra, probopass, env } = setup({ probLocked: true, tortLocked: true, probProt2: true });
  const choice = engine.chooseMove(politoed, [torterra, probopass], env, false);
  assert.equal(choice?.m?.n, "대지의힘");
  assert.equal(choice?.t?.name, "화강돌");
});

test("양쪽이 앵콜로 묶이면 왕구리는 방어를 쓰지 않는다", () => {
  const { politoed, jumpluff, torterra, probopass, env } = setup({ probLocked: true, tortLocked: true });
  const pick = engine.statusPick(politoed, [torterra, probopass], jumpluff, env);
  assert.equal(pick?.n || null, null);
});

test("위협이 살아 있으면 왕구리는 방어를 쓴다(과잉 억제 방지)", () => {
  const { politoed, jumpluff, torterra, probopass, env } = setup({ probLocked: false, tortLocked: false });
  const pick = engine.statusPick(politoed, [torterra, probopass], jumpluff, env);
  assert.equal(pick?.n, "방어");
});

test("chooseMove와 와이드가드·TAC 판단이 앵콜 묶음을 함께 본다", () => {
  assert.match(app, /protectBlockChance\(t,MV,\{spread:false,priority:m\.pr\|\|0\}\)/);
  assert.match(app, /protectBlockChance\(d,MV,\{spread:true,priority:m\.pr\|\|0\}\)/);
  assert.match(app, /x\.encore&&x\.encore\.t>0&&x\.encore\.n==="와이드가드"/);
  assert.match(app, /_enc=u\.encore&&u\.encore\.t>0&&MV\[u\.encore\.n\]&&ppLeft\(u,u\.encore\.n\)>0\?u\.encore\.n:null/);
});
