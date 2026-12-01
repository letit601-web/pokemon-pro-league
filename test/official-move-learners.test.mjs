import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const sandbox = { globalThis: {} };
sandbox.globalThis = sandbox;
vm.createContext(sandbox);
vm.runInContext(readFileSync(new URL("../assets/js/official-env-learnsets.js", import.meta.url), "utf8"), sandbox);
const off = sandbox.PPL_OFFICIAL_MOVE_LEARNERS;
const app = readFileSync(new URL("../assets/js/app.js", import.meta.url), "utf8");

test("official learner lists cover Fake Out, Sucker Punch and Kowtow Cleave", () => {
  assert.ok(off["속이기"][25] !== undefined, "Pikachu line learns Fake Out");
  assert.equal(off["속이기"][652], undefined, "Chesnaught cannot learn Fake Out");
  assert.equal(off["사죄의마음"][983] !== undefined && Object.keys(off["사죄의마음"]).length, 1, "only Kingambit learns Kowtow Cleave");
  assert.ok(Object.keys(off["기습"]).length > 100);
});

test("the app no longer randomly spreads these moves by type and hash", () => {
  assert.doesNotMatch(app, /hh\(o,"속이기"/);
  assert.doesNotMatch(app, /hh\(o,"기습"/);
  assert.doesNotMatch(app, /hh\(o,"사죄의마음"/);
  assert.match(app, /PPL_OFFICIAL_MOVE_LEARNERS/);
});
