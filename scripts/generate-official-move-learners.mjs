/* Pokémon Showdown의 공식 습득 데이터로 특정 기술의 본가 습득 종(전국도감 번호)을 뽑는다.
 * 사용: node scripts/generate-official-move-learners.mjs <showdown-data-dir> > out.js
 * - 내려받은 데이터는 실행하지 않고 텍스트로만 읽는다(정규식 파싱).
 * - 어느 세대에서든 레벨업·기술머신·교배·이벤트 등 공식 습득 경로가 있거나, 진화 전 단계에 있으면 습득 가능으로 본다.
 * - 폼은 전국도감 번호로 합친다(앱의 습득 목록 모델과 동일).
 * - 출력은 기술별로 { 가장 이른 레벨업 레벨(레벨업 습득이 없으면 0): [전국도감 번호, ...] } 형태다. */
import fs from "node:fs";
import path from "node:path";

const dir = process.argv[2];
if (!dir) throw new Error("usage: node scripts/generate-official-move-learners.mjs <showdown-data-dir>");
const MOVES = {
  "속이기": "fakeout", "기습": "suckerpunch", "사죄의마음": "kowtowcleave",
  "막말내뱉기": "snarl", "아쿠아제트": "aquajet", "문포스": "moonblast", "날따름": "followme", "분노가루": "ragepowder", "헤롱헤롱": "attract",
  "도발": "taunt", "와이드가드": "wideguard", "퀵가드": "quickguard", "잠자기": "rest", "잠꼬대": "sleeptalk", "대타출동": "substitute",
  "맹독": "toxic", "독가루": "poisonpowder", "앵콜": "encore", "카운터": "counter", "미러코트": "mirrorcoat", "메탈버스트": "metalburst",
  "사이드체인지": "allyswitch", "스킬스왑": "skillswap", "바꿔치기": "switcheroo", "울부짖기": "roar", "꿈먹기": "dreameater", "오로라베일": "auroraveil",
  "신비의부적": "safeguard", "흰안개": "mist", "리프레시": "refresh", "중력": "gravity", "매직룸": "magicroom", "원더룸": "wonderroom",
  "바위연마": "rockpolish", "단단해지기": "harden", "웅크리기": "defensecurl", "울음소리": "growl", "꼬리흔들기": "tailwhip", "노려보기": "leer",
  "째지는소리": "screech", "연막": "smokescreen", "모래뿌리기": "sandattack", "겁나는얼굴": "scaryface", "눈물그렁그렁": "tearfullook",
  "금속음": "metalsound", "간지르기": "tickle", "초음파": "supersonic",
  "마하펀치": "machpunch", "집게덫": "clamp", "껍질깨기": "shellsmash", "소닉붐": "sonicboom", "용의분노": "dragonrage", "나이트헤드": "nightshade",
  "지구던지기": "seismictoss", "분노의앞니": "superfang", "자폭": "selfdestruct", "대폭발": "explosion", "기어체인지": "shiftgear",
  "배턴터치": "batonpass", "소원": "wish", "하품": "yawn"
};
const wanted = new Set(Object.values(MOVES));
const toId = s => String(s || "").toLowerCase().replace(/[^a-z0-9]/g, "");

const dex = {};
{
  let cur = null;
  for (const line of fs.readFileSync(path.join(dir, "pokedex.ts"), "utf8").split("\n")) {
    let m = /^\t(\w+): \{$/.exec(line);
    if (m) { cur = dex[m[1]] = { id: m[1] }; continue; }
    if (!cur) continue;
    if ((m = /^\t\tnum: (-?\d+),/.exec(line))) cur.num = +m[1];
    else if ((m = /^\t\tprevo: "([^"]+)"/.exec(line))) cur.prevo = toId(m[1]);
  }
}

const learn = {};
{
  let cur = null, inLearnset = false;
  for (const line of fs.readFileSync(path.join(dir, "learnsets.ts"), "utf8").split("\n")) {
    let m = /^\t(\w+): \{$/.exec(line);
    if (m) { cur = learn[m[1]] = {}; inLearnset = false; continue; }
    if (/^\t\tlearnset: \{$/.test(line)) { inLearnset = true; continue; }
    if (/^\t\t\},?$/.test(line)) { inLearnset = false; continue; }
    if (!cur || !inLearnset) continue;
    m = /^\t\t\t(\w+): \[(.*)\],?$/.exec(line);
    if (m && wanted.has(m[1])) cur[m[1]] = [...m[2].matchAll(/"([^"]+)"/g)].map(x => x[1]);
  }
}

const chain = id => {
  const out = [];
  for (let e = dex[id], g = 0; e && g++ < 6; e = e.prevo && dex[e.prevo]) out.push(e);
  return out;
};

const result = {};
for (const [ko, mv] of Object.entries(MOVES)) {
  const byNum = {};
  for (const id of Object.keys(dex)) {
    const e = dex[id];
    if (!(e.num > 0)) continue;
    const ch = chain(id);
    let can = false, lv = 0;
    for (const s of ch) {
      const src = learn[s.id]?.[mv];
      if (!src || !src.length) continue;
      can = true;
      if (s === ch[0]) for (const x of src) {
        const m = /^\dL(\d+)$/.exec(x);
        if (m && (!lv || +m[1] < lv)) lv = +m[1];
      }
    }
    if (can) byNum[e.num] = Math.min(byNum[e.num] ?? 999, lv || 999);
  }
  result[ko] = byNum;
}

const group = m => {
  const g = {};
  for (const [n, l] of Object.entries(m)) (g[l === 999 ? 0 : l] ||= []).push(+n);
  return Object.fromEntries(Object.entries(g).sort((a, b) => +a[0] - +b[0]).map(([l, ids]) => [l, ids.sort((a, b) => a - b)]));
};
const out = Object.entries(result).map(([ko, m]) => `  ${JSON.stringify(ko)}: ${JSON.stringify(group(m))}`).join(",\n");
process.stdout.write(`globalThis.PPL_OFFICIAL_MOVE_LEARNERS = Object.freeze({\n${out}\n});\n`);
