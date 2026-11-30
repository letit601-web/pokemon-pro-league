import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const app = readFileSync(new URL("../assets/js/app.js", import.meta.url), "utf8");
const line = name => {
  const start = app.indexOf(name);
  assert.notEqual(start, -1, name);
  return app.slice(start, app.indexOf("\n", start));
};
const context = vm.createContext({ STAT_KEYS: ["hp", "atk", "def", "spa", "spd", "spe"] });
vm.runInContext(line("function levelStats") + "\n" + line("function setIceFaceForm"), context);

test("Eiscue switches between Ice Face and Noice Face stats and restores exactly", () => {
  const base = { hp: 75, atk: 80, def: 110, spa: 65, spd: 90, spe: 50 };
  context.p = { dex: 875, level: 50, nature: null, baseStats: base };
  vm.runInContext("p.stats = levelStats(p.baseStats, 50, null); p.ice = {...p.stats}; setIceFaceForm(p, true);", context);
  const noice = context.p.stats, ice = context.p.ice;
  assert.ok(noice.def < ice.def && noice.spd < ice.spd && noice.spe > ice.spe);
  assert.equal(noice.hp, ice.hp);
  assert.equal(noice.atk, ice.atk);
  assert.equal(noice.spa, ice.spa);
  vm.runInContext("setIceFaceForm(p, false)", context);
  assert.deepEqual({ ...context.p.stats }, { ...ice });
});

test("Ice Face restores only when snow starts or on snowy switch-in, and a block hides the 0-damage line", () => {
  assert.doesNotMatch(app, /if\(u\._iceBroken&&weatherIs\("snow",env\)\)/);
  assert.match(app, /env\._iceSnowPrev===false\)iceFaceRestoreActive/);
  assert.match(app, /rep\._iceBroken&&rep\.hpNow>0&&hasAbility\(rep,"아이스페이스",env\)&&weatherIs\("snow",env\)/);
  assert.match(app, /d\._iceBlocked&&total===0/);
});
