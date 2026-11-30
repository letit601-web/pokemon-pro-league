import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const app = readFileSync(new URL("../assets/js/app.js", import.meta.url), "utf8");
const context = vm.createContext({});
vm.runInContext(readFileSync(new URL("../assets/js/battle-ai.js", import.meta.url), "utf8"), context);
const { schoolingFormBaseStats } = context.PPL_BATTLE_AI;

const solo = { hp: 45, atk: 20, def: 20, spa: 25, spd: 25, spe: 40 };
const school = { hp: 45, atk: 140, def: 130, spa: 140, spd: 135, spe: 30 };

test("Wishiwashi form base stats switch and restore without treating level stats as base stats", () => {
  assert.deepEqual({ ...schoolingFormBaseStats(solo, true) }, school);
  assert.deepEqual({ ...schoolingFormBaseStats(solo, false) }, solo);
  assert.notEqual(schoolingFormBaseStats(solo, false).atk, schoolingFormBaseStats(solo, true).atk);

  assert.match(app, /function syncSchoolingForm\(p,log,env=CUR_ENV\).*p\._schoolingBaseStats=clone\(p\.baseStats\|\|/);
  assert.match(app, /function schoolingFormBaseStats\(baseStats,school\)/);
  assert.match(app, /levelStats\(schoolingFormBaseStats\(p\._schoolingBaseStats,school\),p\.level,p\.nature\)/);
  assert.match(app, /Number\(p\.level\)\|\|1\)>=20&&p\.hpNow>p\.stats\.hp\/4/);
  assert.match(app, /if\(dex===746\).*폼체인지 · 어군/);
});
