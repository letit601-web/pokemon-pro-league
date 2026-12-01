/* Pokémon Showdown의 공식 습득 데이터로 특정 기술의 본가 습득 종(전국도감 번호)을 뽑는다.
 * 사용: node scripts/generate-official-move-learners.mjs <showdown-data-dir> > out.js
 * - 내려받은 데이터는 실행하지 않고 텍스트로만 읽는다(정규식 파싱).
 * - 어느 세대에서든 레벨업·기술머신·교배·이벤트 등 공식 습득 경로가 있거나, 진화 전 단계에 있으면 습득 가능으로 본다.
 * - 폼은 전국도감 번호로 합친다(앱의 습득 목록 모델과 동일). 값은 해당 종의 가장 이른 레벨업 레벨(없으면 0). */
import fs from "node:fs";
import path from "node:path";

const dir = process.argv[2];
if (!dir) throw new Error("usage: node scripts/generate-official-move-learners.mjs <showdown-data-dir>");
const MOVES = { "속이기": "fakeout", "기습": "suckerpunch", "사죄의마음": "kowtowcleave" };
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
  result[ko] = Object.fromEntries(Object.entries(byNum).map(([n, l]) => [n, l === 999 ? 0 : l]));
}

const out = Object.entries(result).map(([ko, m]) => `  ${JSON.stringify(ko)}: ${JSON.stringify(m)}`).join(",\n");
process.stdout.write(`globalThis.PPL_OFFICIAL_MOVE_LEARNERS = Object.freeze({\n${out}\n});\n`);
