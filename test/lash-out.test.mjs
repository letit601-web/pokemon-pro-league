import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const app = readFileSync(new URL("../assets/js/app.js", import.meta.url), "utf8");
const context = vm.createContext({});
vm.runInContext(readFileSync(new URL("../assets/js/battle-ai.js", import.meta.url), "utf8"), context);

test("Lash Out tracks actual stat drops anywhere in the current turn, including switch-in effects", () => {
  const user = { lowTurn: 0 };
  context.PPL_BATTLE_AI.recordStatDropThisTurn(user, { turn: 3, entryPhase: true });
  assert.equal(user.lowTurn, 3);
  context.PPL_BATTLE_AI.recordStatDropThisTurn(user, { turn: 4, entryPhase: false });
  assert.equal(user.lowTurn, 4);

  assert.match(app, /actual<0&&env&&env\.turn\)globalThis\.PPL_BATTLE_AI\.recordStatDropThisTurn\(target,env\)/);
  assert.match(app, /if\(p\.st\.spe<before&&env\.turn\)globalThis\.PPL_BATTLE_AI\.recordStatDropThisTurn\(p,env\)/);
  assert.match(app, /m\.n==="분풀이"&&env&&env\.turn&&u\.lowTurn===env\.turn\)p\*=2/);
});
