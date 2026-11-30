import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const app = readFileSync(new URL("../assets/js/app.js", import.meta.url), "utf8");

test("fainted slots are refilled only at the start of the next turn, not between actions", () => {
  const loop = app.indexOf("for(let ai=0;ai<acts.length;ai++){");
  assert.notEqual(loop, -1);
  const loopHead = app.slice(loop, loop + 200);
  assert.doesNotMatch(loopHead, /fillFaintedActiveSlots/);
  assert.match(app, /env\._log=log;fillFaintedActiveSlots\(T,env,log\);syncForecast\(env,log\);/);
});
