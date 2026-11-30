import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const context = vm.createContext({});
vm.runInContext(readFileSync(new URL("../assets/js/battle-ai.js", import.meta.url), "utf8"), context);
const { encoreLocksStatusMove } = context.PPL_BATTLE_AI;

const moveDex = {
  "트릭룸": { c: "x" },
  "풀묶기": { c: "p" },
};

test("Encore-locked status moves make Sucker Punch an invalid AI choice", () => {
  assert.equal(encoreLocksStatusMove({ encore: { n: "트릭룸", t: 1 } }, moveDex), true);
  assert.equal(encoreLocksStatusMove({ encore: { n: "풀묶기", t: 2 } }, moveDex), false);
  assert.equal(encoreLocksStatusMove({ encore: { n: "트릭룸", t: 0 } }, moveDex), false);
  assert.equal(encoreLocksStatusMove({}, moveDex), false);
  assert.equal(encoreLocksStatusMove({ encore: { n: "없는 기술", t: 2 } }, moveDex), false);

  const app = readFileSync(new URL("../assets/js/app.js", import.meta.url), "utf8");
  assert.match(app, /m\.n==="기습"&&t&&globalThis\.PPL_BATTLE_AI\?\.encoreLocksStatusMove\(t,MV\)/);
});

test("failed status moves name the target when no specific failure message exists", () => {
  const log = [];
  const ponyta = { name: "포니타" };
  const applyAil = (_target, _status, output) => {
    output.push("특성으로 상태이상을 막았다!");
    return false;
  };
  assert.equal(context.PPL_BATTLE_AI.applyAilWithFeedback(ponyta, "brn", log, null, false, applyAil), false);
  assert.deepEqual(Array.from(log), ["특성으로 상태이상을 막았다!"]);

  const fireImmuneLog = [];
  assert.equal(context.PPL_BATTLE_AI.applyAilWithFeedback(ponyta, "brn", fireImmuneLog, null, false, () => false), false);
  assert.deepEqual(Array.from(fireImmuneLog), ["포니타에게는 효과가 없었다!"]);

  const app = readFileSync(new URL("../assets/js/app.js", import.meta.url), "utf8");
  assert.match(app, /applyAilWithFeedback\(z,f,log,env\.terrain,m\.n==="맹독",applyAil\)/);
});
