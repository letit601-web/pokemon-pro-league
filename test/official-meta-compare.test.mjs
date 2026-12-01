import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const context = vm.createContext({});
vm.runInContext(readFileSync(new URL("../assets/js/official-meta.js", import.meta.url), "utf8"), context);
const OM = context.PPL_OFFICIAL_META;

const app = readFileSync(new URL("../assets/js/app.js", import.meta.url), "utf8");

test("official meta list covers the 5 categories and 34 moves", () => {
  assert.equal(OM.CATS.length, 5);
  const all = OM.CATS.flatMap(c => c.moves);
  assert.equal(all.length, 34);
  assert.equal(new Set(all.map(m => m[0])).size, 34, "official names are unique");
  assert.equal(new Set(all.map(m => m[1])).size, 34, "game names are unique");
  for (const c of OM.CATS) assert.ok(c.moves.length > 0, c.id);
});

test("every official game name exists in the app move table", () => {
  const start = app.indexOf("const MOVES=[];");
  const end = app.indexOf(".split(", start);
  const block = app.slice(start, end);
  const names = new Set([...block.matchAll(/^([^|]+)\|/gm)].map(m => m[1]));
  for (const m of app.matchAll(/\{n:"([^"]+)"/g)) names.add(m[1]);
  for (const game of OM.GAME_NAMES) assert.ok(names.has(game), game);
});

test("name mapping covers the two moves whose official and game names differ", () => {
  const flat = Object.fromEntries(OM.CATS.flatMap(c => c.moves));
  assert.equal(flat["속이다"], "속이기");
  assert.equal(flat["얼다바람"], "얼어붙은바람");
});

/* 0.67.140: 봉인(Imprison)은 앵콜(Encore)과 다른 기술이다. 예전에는 봉인을 앵콜에 매핑해
   앵콜 사용 횟수가 봉인 통계로 집계됐다(게임에 봉인이 없던 시절의 우회). 이제 봉인은 실제 기술이므로 1:1로 둔다. */
test("봉인은 앵콜과 별개 기술로 집계된다", () => {
  const flat = Object.fromEntries(OM.CATS.flatMap(c => c.moves));
  assert.equal(flat["봉인"], "봉인");
  assert.equal(flat["봉인"] === "앵콜", false);
  assert.equal(Object.values(flat).includes("앵콜"), false);
});

test("compare on an empty bucket reports every move as unused", () => {
  const c = OM.compare({});
  assert.equal(c.total, 34);
  assert.equal(c.inTop30, 0);
  assert.equal(c.unused, 34);
  assert.equal(c.under, 0);
  assert.equal(c.outside.length, 0);
  assert.ok(c.rows.every(r => r.verdict === "미사용" && r.rank === null));
});

test("compare ranks official moves by in-game uses and flags underused ones", () => {
  const bucket = { "방어": { uses: 100, battles: 40, wins: 24 } };
  // 150 filler moves with more uses than 방어 would push it down; instead give 방어 the top rank
  const c = OM.compare(bucket);
  const protect = c.rows.find(r => r.game === "방어");
  assert.equal(protect.rank, 1);
  assert.equal(protect.verdict, "메타 일치");
  assert.equal(protect.winRate, 60);
  assert.equal(c.inTop30, 1);
  assert.equal(c.unused, 33);
});

test("compare flags official moves ranked below 100 as underused", () => {
  const bucket = {};
  for (let i = 0; i < 120; i++) bucket["가짜기술" + i] = { uses: 1000 - i, battles: 10, wins: 5 };
  bucket["순풍"] = { uses: 1, battles: 1, wins: 0 };
  const c = OM.compare(bucket);
  const tailwind = c.rows.find(r => r.game === "순풍");
  assert.equal(tailwind.rank, 121);
  assert.equal(tailwind.verdict, "과소 채용");
  assert.equal(c.under, 1);
  assert.equal(c.outside.length, 10);
  assert.ok(c.outside.every(r => !OM.GAME_NAMES.has(r.name)));
});

test("verdict thresholds follow the documented rank bands", () => {
  assert.equal(OM.verdict(1, 10), "메타 일치");
  assert.equal(OM.verdict(30, 10), "메타 일치");
  assert.equal(OM.verdict(31, 10), "보통");
  assert.equal(OM.verdict(100, 10), "보통");
  assert.equal(OM.verdict(101, 10), "과소 채용");
  assert.equal(OM.verdict(null, 0), "미사용");
});

test("isValidBook accepts a real moveBook shape and rejects injected values", () => {
  assert.equal(OM.isValidBook({ all: { "방어": { uses: 3, hits: 3, misses: 0, damage: 0, kos: 0, battles: 1, wins: 1 } }, seasons: { "1": {} } }), true);
  assert.equal(OM.isValidBook({ all: {} }), true);
  assert.equal(OM.isValidBook(null), false);
  assert.equal(OM.isValidBook({}), false);
  assert.equal(OM.isValidBook({ all: [] }), false);
  assert.equal(OM.isValidBook({ all: { "방어": { uses: -1 } } }), false);
  assert.equal(OM.isValidBook({ all: { "방어": { uses: "3" } } }), false);
  assert.equal(OM.isValidBook({ all: { "방어": { uses: 1 } }, seasons: [] }), false);
  assert.equal(OM.isValidBook({ all: { "방어": { uses: 1, evil: "x" } } }), true, "unknown fields are ignored by validation but never merged");
});

test("coach assignment gives role bonuses to official utility attacks that were never assigned", () => {
  // 100시즌 실측: 얼어붙은바람·탁쳐서떨구기·개척하기·신속이 위력만으로 평가돼 0회 배정됐다
  for (const [move, bonus] of [["얼어붙은바람", 18], ["탁쳐서떨구기", 14], ["개척하기", 12], ["신속", 10]]) {
    assert.match(app, new RegExp(`if\\(m\\.n==="${move}"\\)role\\+=${bonus};`), move);
  }
  // 위력 60 미만 유틸기(얼어붙은바람·개척하기·페인트)는 커버리지 후보 필터에서도 제외됐다
  assert.match(app, /\["얼어붙은바람","개척하기","페인트"\]\.includes\(m\.n\)/);
});

test("coach assigns Detect as the Protect fallback for species that cannot learn Protect", () => {
  assert.match(app, /byName\("방어"\)\|\|byName\("판별"\)/);
});

test("Ally Switch is scored by the coach and used by the battle AI instead of being skipped", () => {
  assert.match(app, /if\(fx==="allyswap"\)v\+=24;/);
  assert.doesNotMatch(app, /else if\(f==="allyswap"\)\{continue\}/);
  // 자리를 바꾼 뒤 상대의 단일 대상 공격이 새 자리 기준으로 맞도록 재지정한다
  assert.match(app, /if\(y\.c\.t===al\)y\.c\.t=u;else if\(y\.c\.t===u\)y\.c\.t=al/);
});

test("coach prefers Icy Wind over Blizzard unless the team actually sets snow", () => {
  // 100시즌 실측: 눈보라 195회 : 얼어붙은바람 0회. 위력 110 대 55, 명중률 미반영이 원인이었다.
  assert.match(app, /if\(m\.n==="얼어붙은바람"\)\{const _snowSelf=/, "Icy Wind should get a speed-control multiplier");
  assert.match(app, /v\*=_snowSelf\?1\.02:\(1\.36\+0\.26\*_spGap\)/, "Icy Wind should beat Blizzard outside snow");
  // 눈 날씨 지원이 없으면 명중 70%인 눈보라를 감점한다
  assert.match(app, /if\(m\.n==="눈보라"&&!ps\.some\(q=>q\.id!==p\.id\?ensureAbility\(q\)\.ability==="눈퍼뜨리기"[\s\S]{0,120}?\)v\*=\.[0-9]+;/,
    "Blizzard should be discounted without Snow Warning");
});

test("Urshifu learns Surging Strikes alongside Wicked Blow", () => {
  assert.match(app, /LEARN\.has\(892\)[\s\S]*?수류연타/);
});

test("mergeBook sums numeric fields and creates season buckets", () => {
  const target = { all: { "방어": { uses: 5, hits: 5, misses: 0, damage: 10, kos: 1, battles: 2, wins: 1 } }, seasons: {} };
  const incoming = { all: { "방어": { uses: 3, hits: 2, misses: 1, damage: 7, kos: 0, battles: 1, wins: 1 }, "순풍": { uses: 2 } }, seasons: { "2": { "방어": { uses: 3, battles: 1, wins: 0 } } } };
  OM.mergeBook(target, incoming);
  assert.deepEqual(target.all["방어"], { uses: 8, hits: 7, misses: 1, damage: 17, kos: 1, battles: 3, wins: 2 });
  assert.equal(target.all["순풍"].uses, 2);
  assert.equal(target.all["순풍"].hits, 0);
  assert.equal(target.seasons["2"]["방어"].uses, 3);
  assert.equal(target.seasons["2"]["방어"].battles, 1);
});

test("coach no longer starves Spore behind Helping Hand and keeps Taunt in the AI move pool", () => {
  // 100시즌 실측: 버섯포자 0회(지원기 1칸에서 도우미 317점에 밀림), 도발 50회(3.15%, 실전 목표 미달)
  assert.match(app, /const bestSleep=supports\.map\(x=>x\.m\)\.filter\(m=>fx\(m\)==="slp"\)/, "coach should rank sleep moves by accuracy");
  assert.match(app, /const evict=chosen\.findIndex\(m=>m\.n==="도우미"\)/, "Spore should replace Helping Hand in a full 4-move set");
  assert.match(app, /if\(f==="taunt"\)\{const _opp=/, "Taunt should be scored by opponent setup tendency");
  assert.match(app, /else if\(f==="slp"&&POWDER_MOVES\.has\(m\.n\)\)/, "powder sleep moves need their own AI branch");
});
