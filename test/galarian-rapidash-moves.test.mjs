import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const app = readFileSync(new URL("../assets/js/app.js", import.meta.url), "utf8");
const match = app.match(/const GALARIAN_RAPIDASH_MOVES=\[([\s\S]*?)\]\.filter/);
assert.ok(match, "Galarian Rapidash learnset is present in the battle data");
const legalMoves = [...match[1].matchAll(/"([^"]+)"/g)].map(([, move]) => move);
const context = vm.createContext({});
vm.runInContext(readFileSync(new URL("../assets/js/battle-ai.js", import.meta.url), "utf8"), context);

test("existing Galarian Rapidash movesets discard moves outside its form learnset", () => {
  assert.equal(legalMoves.includes("플레어드라이브"), false);
  assert.equal(legalMoves.includes("열풍"), false);
  assert.equal(legalMoves.includes("사이코커터"), true);

  const rapidash = {
    dex: 11023,
    moves: ["방어", "플레어드라이브", "열풍", "사이코커터"],
    learned: ["방어", "플레어드라이브", "열풍", "사이코커터"],
    lockedMoves: ["플레어드라이브", "사이코커터"],
  };
  assert.equal(context.PPL_BATTLE_AI.retainLegalMoves(rapidash, legalMoves), true);
  assert.deepEqual(Array.from(rapidash.moves), ["방어", "사이코커터"]);
  assert.deepEqual(Array.from(rapidash.learned), ["방어", "사이코커터"]);
  assert.deepEqual(Array.from(rapidash.lockedMoves), ["사이코커터"]);
  assert.equal(context.PPL_BATTLE_AI.retainLegalMoves(rapidash, legalMoves), false);

  assert.match(app, /\(\+p\.dex===11023\|\|\+p\.dex===11022\)&&globalThis\.PPL_BATTLE_AI\.retainLegalMoves/);
});
