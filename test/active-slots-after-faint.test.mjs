import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const app = readFileSync(new URL("../assets/js/app.js", import.meta.url), "utf8");

test("active field Pokémon are the first two team slots, never a bench Pokémon filling an empty slot", () => {
  assert.doesNotMatch(app, /\.filter\((\w+)=>(?:\1&&)?\1\.hpNow>0\)\.slice\(0,2\)/);
  assert.doesNotMatch(app, /cnt<2/);
  assert.doesNotMatch(app, /alive\(T\[\w+\]\)\.slice\(0,2\)/);
  assert.match(app, /const cs=\[\.\.\.T\[0\]\.slice\(0,2\)\.filter\(p=>p\.hpNow>0\),\.\.\.T\[1\]\.slice\(0,2\)\.filter\(p=>p\.hpNow>0\)\]/);
  assert.match(app, /낙뢰가 "\+u\.name\+"에게 내리쳤다!"\);if\(u\.hpNow<=0\)log\.push\(u\.name\+" 전투불능!"\)/);
});
