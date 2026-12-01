import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const app = readFileSync(new URL("../assets/js/app.js", import.meta.url), "utf8");

test("coach prioritizes sleep-inducing moves and permits one on eligible attackers", () => {
  assert.match(app, /if\(f==="slp"\)v\+=42\+\(m\.q\|\|0\)\*\.08\+\(sp<80\?7:0\)/);
  assert.match(app, /if\(f==="yawn"\)v\+=34\+\(sp>=75\?5:0\)\+Math\.min\(8,b\*\.008\)/);
  // 0.67.138: 슬롯이 없어도 수면기를 1칸 확보하고, 같은 계열에서는 명중이 높은 기술(버섯포자)을 고른다
  assert.match(app, /const bestSleep=supports\.map\(x=>x\.m\)\.filter\(m=>fx\(m\)==="slp"\)\.sort\(\(a,b\)=>\(\(b\.q\|\|0\)-\(a\.q\|\|0\)\)/);
  assert.match(app, /if\(supN\(\)<Math\.max\(1,supSlots\)\)\{addSup\(\{m:bestSleep\}\)\}/);
  assert.match(app, /버섯포자\|12\|x\|0\|100\|0\|0\|slp/);
  assert.match(app, /\{n:"하품",t:"노말",c:"x",p:0,q:100,a:false,pr:0,fx:"yawn"\}/);
});
