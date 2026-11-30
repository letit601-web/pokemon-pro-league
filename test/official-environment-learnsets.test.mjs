import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const app = readFileSync(new URL("../assets/js/app.js", import.meta.url), "utf8");
const learnsetSource = readFileSync(new URL("../assets/js/official-env-learnsets.js", import.meta.url), "utf8");
const context = vm.createContext({});
vm.runInContext(learnsetSource, context);
const learnsets = context.PPL_OFFICIAL_ENV_LEARNSETS;

test("environment moves use species learnsets, not broad type heuristics", () => {
  assert.equal(learnsets["모래바람"].has(395), false, "Empoleon must not receive Sandstorm solely for being Steel-type");
  assert.equal(learnsets["비바라기"].has(395), true, "Empoleon's official Rain Dance compatibility is preserved");
  assert.equal(learnsets["모래바람"].has(248), true, "Tyranitar keeps an official Sandstorm learn source");
  assert.match(app, /official\[n\]&&official\[n\]\.has\(dex\)/);
  assert.match(app, /Object\.entries\(official\)\.forEach\(\(\[move,ids\]\)=>ids\.forEach\(id=>\{/);
  assert.match(app, /if\(removeIllegalEnvMoves\(p\)\)refit=true/);
  assert.doesNotMatch(app, /has\("바위","땅","강철"\)\)addTm\(o,"모래바람"\)/);
});
