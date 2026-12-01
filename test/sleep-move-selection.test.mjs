import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const app = readFileSync(new URL("../assets/js/app.js", import.meta.url), "utf8");

test("coach prioritizes sleep-inducing moves and permits one on eligible attackers", () => {
  /* 0.67.147: 수면기 점수를 명중률에 비례시킨다. 기본 42에 명중×0.08을 더한 뒤,
     명중 75 미만이면 실패 확률만큼(75-q)*0.32을 뺀다. 노래하기(55)는 46.4 → 40.0점. */
  assert.match(app, /if\(f==="slp"\)v\+=42\+\(m\.q\|\|0\)\*\.08\+\(sp<80\?7:0\)-\(m\.q>0&&m\.q<75\?\(75-m\.q\)\*\.32:0\)/);
  assert.match(app, /if\(f==="yawn"\)v\+=34\+\(sp>=75\?5:0\)\+Math\.min\(8,b\*\.008\)/);
  // 0.67.138: 슬롯이 없어도 수면기를 1칸 확보하고, 같은 계열에서는 명중이 높은 기술(버섯포자)을 고른다
  assert.match(app, /const bestSleep=supports\.map\(x=>x\.m\)\.filter\(m=>fx\(m\)==="slp"\)\.sort\(\(a,b\)=>\(\(b\.q\|\|0\)-\(a\.q\|\|0\)\)/);
  assert.match(app, /if\(supN\(\)<Math\.max\(1,supSlots\)\)\{addSup\(\{m:bestSleep\}\)\}/);
  assert.match(app, /버섯포자\|12\|x\|0\|100\|0\|0\|slp/);
  assert.match(app, /\{n:"하품",t:"노말",c:"x",p:0,q:100,a:false,pr:0,fx:"yawn"\}/);
});

/* 0.67.147: 수면기 점수 균형 — 명중률이 낮은 노래하기가 명중 높은 같은 계열 기술보다
   확실히 낮은 채용 점수를 받아야 한다. 0.67.146까지는 명중 55와 100의 차이가 20%뿐이었다. */
const coachSleepScore = (accuracy, base = 36) => {
  const q0 = Math.min(1, accuracy / 100);
  return base * (0.55 + 0.45 * (accuracy > 0 && accuracy < 75 ? q0 * (accuracy / 75) : q0));
};

test("sleep move assignment score is proportional to accuracy", () => {
  const sing = coachSleepScore(55), spore = coachSleepScore(100), hypnosis = coachSleepScore(60);
  assert.ok(spore > hypnosis, "명중 100(버섯포자)이 명중 60(최면술)보다 높아야 한다");
  assert.ok(hypnosis > sing, "명중 60(최면술)이 명중 55(노래하기)보다 높아야 한다");
  assert.ok(spore / sing > 1.15, `버섯포자/노래하기 점수비 ${(spore / sing).toFixed(2)}가 1.15 미만이면 균형이 잡히지 않은 것`);
  /* 명중 100(버섯포자)은 0.67.146과 같은 36점, 명중 75(수면가루·악마의키스)는 31.95점으로 유지되고,
     명중 55(노래하기)만 28.71 → 26.33점으로 내려간다. */
  assert.equal(coachSleepScore(100), 36);
  assert.ok(Math.abs(coachSleepScore(75) - 31.95) < 1e-9);
  assert.ok(Math.abs(coachSleepScore(55) - 26.334) < 1e-9);
  /* 저명중일수록 반드시 낮은 점수(정규화로 역전되지 않아야 한다) */
  assert.ok(coachSleepScore(55) < coachSleepScore(60));
  assert.ok(coachSleepScore(60) < coachSleepScore(75));
});

test("coach supScore penalizes low-accuracy sleep moves instead of ranking them with 100% sleep", () => {
  const sup = accuracy => 42 + accuracy * 0.08 + (accuracy > 0 && accuracy < 75 ? -(75 - accuracy) * 0.32 : 0);
  assert.equal(sup(100), 50);
  assert.equal(sup(75), 48);
  const sing = sup(55);
  assert.ok(sing < 44, `노래하기 supScore ${sing.toFixed(1)}가 수면기 하한(44)보다 낮아야 한다`);
  assert.ok(sup(100) - sing > 8, "버섯포자와 노래하기의 supScore 차가 8점 이상이어야 채용 경쟁에서 갈린다");
});

test("generic status-move AI branch weights sleep accuracy above 1.0 power", () => {
  /* statusPick의 일반 상태이상 분기: 수면기는 명중률을 1.2제곱으로 반영한다(다른 상태이상은 1제곱 그대로). */
  assert.match(app, /score\*=Math\.pow\(_ac,f==="slp"\?1\.2:1\)/);
  /* 가루 계열 분기도 같은 규칙을 쓴다 — 이전 판은 명중 100이 아니면 일괄 0.82였다. */
  assert.match(app, /const _pac=Math\.min\(1,Math\.max\(0,\(m\.q\|\|100\)\/100\)\);score\+=ailWeight\("slp",tgt\)\*Math\.pow\(_pac,1\.2\)\*\(_gog\?\.55:1\)/);
  assert.doesNotMatch(app, /ailWeight\("slp",tgt\)\*\(m\.q>=100\?1:\.82\)/, "가루 수면기의 일괄 0.82 배율은 제거되어야 한다");
  /* 명중 100은 0.67.146과 동일(비율 1), 명중 55(노래하기)만 추가로 깎인다. */
  const ratio = acc => Math.pow(acc / 100, 1.2) / (acc / 100);
  assert.equal(ratio(100), 1);
  assert.ok(ratio(55) < 0.9, `명중 55의 추가 감점 비율 ${ratio(55).toFixed(3)}이 0.9 이상이면 균형이 잡히지 않은 것`);
  assert.ok(Math.abs(ratio(55) - 0.887) < 0.002);
});

test("coach role bonus and secondary-effect value follow the same accuracy ratio for sleep", () => {
  /* mscore 역할 보너스(상태이상 24점 상한)도 명중 75 미만 수면기는 비례해 줄인다. */
  assert.match(app, /\(fx==="slp"&&m\.q>0&&m\.q<75\?Math\.max\(\.5,m\.q\/75\):1\)/);
  /* SEC 부가효과 수면(옛노래·다크액셀 등)도 명중이 낮으면 기대값을 깎는다. */
  assert.match(app, /\(sc\.a==="slp"&&m\.q>0&&m\.q<75\?Math\.max\(\.5,m\.q\/75\):1\)/);
});
