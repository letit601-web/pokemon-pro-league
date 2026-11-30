import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const app = readFileSync(new URL("../assets/js/app.js", import.meta.url), "utf8");
const context = vm.createContext({});
vm.runInContext(readFileSync(new URL("../assets/js/battle-ai.js", import.meta.url), "utf8"), context);

const moveDex = {
  "수면가루": { n: "수면가루", c: "x", fx: "slp", q: 75 },
  "저리가루": { n: "저리가루", c: "x", fx: "par", q: 75 },
  "맹독": { n: "맹독", c: "x", fx: "psn", q: 90 },
  "도깨비불": { n: "도깨비불", c: "x", fx: "brn", q: 85 },
};

test("Compound Eyes Butterfree prioritizes an available powder status move", () => {
  const butterfree = { dex: 12, learned: ["도깨비불", "맹독", "저리가루", "수면가루"] };
  assert.equal(context.PPL_BATTLE_AI.compoundStatusMove(butterfree, moveDex).n, "수면가루");
  assert.equal(context.PPL_BATTLE_AI.compoundStatusMove({ learned: ["도깨비불"] }, moveDex), null);

  assert.match(app, /function compoundStatusMove\(p\).*PPL_BATTLE_AI\.compoundStatusMove\(p,MV\)/);
  assert.match(app, /const preferred=compoundStatusMove\(p\),candidate=preferred&&byName\(preferred\.n\);if\(candidate\)addSup\(\{m:candidate\}\)/);
  assert.match(app, /ensureAbility\(p\)\.ability==="복안"&&!\(p\.moves\|\|\[\]\)\.some\(n=>POWDER_MOVES\.has\(n\)\)/);
});
