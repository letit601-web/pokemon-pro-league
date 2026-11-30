import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const app = readFileSync(new URL("../assets/js/app.js", import.meta.url), "utf8");

test("coach prioritizes sleep-inducing moves and permits one on eligible attackers", () => {
  assert.match(app, /if\(f==="slp"\)v\+=42\+\(m\.q\|\|0\)\*\.08\+\(sp<80\?7:0\)/);
  assert.match(app, /if\(f==="yawn"\)v\+=34\+\(sp>=75\?5:0\)\+Math\.min\(8,b\*\.008\)/);
  assert.match(app, /if\(supN\(\)===0&&!CHOICE\.has\(p\.item\)&&p\.item!=="돌격조끼"&&attacks\.length>=2\)\{const sleep=supports\.find\(x=>\["slp","yawn"\]\.includes\(fx\(x\.m\)\)&&x\.score>=30\);if\(sleep\)addSup\(sleep\)\}/);
  assert.match(app, /버섯포자\|12\|x\|0\|100\|0\|0\|slp/);
  assert.match(app, /\{n:"하품",t:"노말",c:"x",p:0,q:100,a:false,pr:0,fx:"yawn"\}/);
});
