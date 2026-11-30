import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const app = readFileSync(new URL("../assets/js/app.js", import.meta.url), "utf8");

test("Toxapex migration refits newly learned Toxic and preserves explicitly locked Poison Powder", () => {
  assert.match(app, /if\(\+p\.dex===748\)\{p\.learned=p\.learned\|\|\[\];\["맹독","HP회복"\]\.forEach\(n=>\{if\(!p\.learned\.includes\(n\)\)\{p\.learned\.push\(n\);refit=true\}\}\)/);
  assert.match(app, /_m\[_m\.indexOf\("독가루"\) \]="맹독";refit=true/);
  assert.match(app, /if\(\+p\.dex===748&&!CHOICE\.has\(p\.item\)&&p\.item!=="돌격조끼"&&!\(p\.lockedMoves\|\|\[\]\)\.includes\("독가루"\)\)\{const toxic=byName\("맹독"\);if\(toxic\)addSup\(\{m:toxic\}\)\}/);
});
