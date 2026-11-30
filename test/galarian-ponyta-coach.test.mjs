import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const app = readFileSync(new URL("../assets/js/app.js", import.meta.url), "utf8");
const declaration = app.match(/const GALARIAN_PONYTA_LV=([\s\S]*?)function learnByLevel/);
assert.ok(declaration, "Galarian Ponyta learnset is present");
const allowed = [...declaration[1].matchAll(/"([^"]+)"/g)].map(([, name]) => name);
const context = vm.createContext({});
vm.runInContext(readFileSync(new URL("../assets/js/battle-ai.js", import.meta.url), "utf8"), context);

test("Galarian Ponyta coach candidates exclude inherited base-form TMs", () => {
  assert.equal(allowed.includes("열풍"), false);
  assert.equal(allowed.includes("방어"), true);
  assert.deepEqual(
    Array.from(context.PPL_BATTLE_AI.filterAllowedMoves(["열풍", "방어"], allowed)),
    ["방어"],
  );
  assert.match(app, /regionalLegal=p=>\+p\.dex===11022\?GALARIAN_PONYTA_MOVES/);
  assert.match(app, /filterAllowedMoves\(\[\.\.\.new Set\(\[\.\.\.\(p\.learned\|\|\[\]\)/);
});
