import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const sandbox = { globalThis: {} };
sandbox.globalThis = sandbox;
vm.createContext(sandbox);
vm.runInContext(readFileSync(new URL("../assets/js/official-env-learnsets.js", import.meta.url), "utf8"), sandbox);
const raw = sandbox.PPL_OFFICIAL_MOVE_LEARNERS;
const off = Object.fromEntries(Object.entries(raw).map(([move, groups]) => [move, Object.fromEntries(Object.entries(groups).flatMap(([lv, ids]) => ids.map(id => [id, +lv])))]));
const app = readFileSync(new URL("../assets/js/app.js", import.meta.url), "utf8");

test("official learner lists cover Fake Out, Sucker Punch and Kowtow Cleave", () => {
  assert.ok(off["속이기"][25] !== undefined, "Pikachu line learns Fake Out");
  assert.equal(off["속이기"][652], undefined, "Chesnaught cannot learn Fake Out");
  assert.equal(off["사죄의마음"][983] !== undefined && Object.keys(off["사죄의마음"]).length, 1, "only Kingambit learns Kowtow Cleave");
  assert.ok(Object.keys(off["기습"]).length > 100);
});

test("official learner lists also cover the other moves that used to be spread by type or hash", () => {
  for (const move of ["막말내뱉기", "아쿠아제트", "문포스", "날따름", "분노가루", "헤롱헤롱", "도발", "와이드가드", "퀵가드", "잠자기", "잠꼬대", "대타출동", "맹독", "독가루", "앵콜", "카운터", "미러코트", "메탈버스트", "사이드체인지", "스킬스왑", "바꿔치기", "울부짖기", "꿈먹기", "오로라베일", "신비의부적", "흰안개", "리프레시", "중력", "매직룸", "원더룸", "바위연마", "단단해지기", "웅크리기", "울음소리", "꼬리흔들기", "노려보기", "째지는소리", "연막", "모래뿌리기", "겁나는얼굴", "눈물그렁그렁", "금속음", "간지르기", "초음파", "마하펀치", "집게덫", "껍질깨기", "소닉붐", "용의분노", "나이트헤드", "지구던지기", "분노의앞니", "자폭", "대폭발", "기어체인지", "배턴터치", "소원", "하품"]) {
    assert.ok(Object.keys(off[move] || {}).length > 0, move);
  }
  assert.deepEqual(Object.keys(off["날따름"]).map(Number).filter(id => [35, 36, 161, 162, 175, 176, 468, 925, 1017].includes(id)).sort((a, b) => a - b), [35, 36, 161, 162, 175, 176, 468, 925, 1017]);
});

test("the app no longer randomly spreads these moves by type and hash", () => {
  assert.doesNotMatch(app, /hh\(o,"속이기"/);
  assert.doesNotMatch(app, /hh\(o,"기습"/);
  assert.doesNotMatch(app, /hh\(o,"사죄의마음"/);
  assert.match(app, /PPL_OFFICIAL_MOVE_LEARNERS/);
});
