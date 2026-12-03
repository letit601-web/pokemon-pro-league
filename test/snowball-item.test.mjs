import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

/* 0.67.165: 가메노키(본가에 없는 도구 — 얼음 기술 완전 무효) 삭제, 본가 도구 눈덩이 추가.
 * 눈덩이: 얼음 기술을 맞으면 공격 +1(1회 소모). 코치는 물리 어태커이면서 얼음을 4배로 받지 않고,
 * 리그 상대 주전 중 얼음 공격기를 가진 선수가 있을 때만 후보로 본다. */
const root = process.cwd();
let seed = 7;
const seededMath = Object.create(Math);
seededMath.random = () => {
  seed = (seed * 16807) % 2147483647;
  return (seed - 1) / 2147483646;
};
const element = () => ({
  innerHTML: '', textContent: '', hidden: false, style: {}, value: {}, dataset: {},
  classList: { add() {}, remove() {}, toggle() {} },
  addEventListener() {}, appendChild() {}, remove() {}, select() {}, click() {},
});
const document = {
  getElementById: element, querySelectorAll: () => [], querySelector: () => null,
  addEventListener() {}, createElement: element,
  body: { appendChild() {}, removeChild() {} },
};
const context = vm.createContext({
  console, Math: seededMath, Date, setTimeout() {}, clearTimeout() {},
  performance: { now: () => 0 },
  localStorage: { getItem: () => null, setItem() {}, removeItem() {} },
  alert() {}, confirm: () => true, navigator: {}, Blob, URL, structuredClone,
  document, window: { scrollY: 0, scrollTo() {}, addEventListener() {}, matchMedia: () => ({ matches: false }) },
});
for (const file of [
  'effect-db.js', 'pokemon-weights.js', 'ppx.js', 'security-helpers.js',
  'move-info.js', 'battle-log.js', 'battle-ai.js', 'official-env-learnsets.js',
  'battle-damage.js', 'official-meta.js',
]) {
  vm.runInContext(fs.readFileSync(path.join(root, 'assets/js', file), 'utf8'), context, { filename: file });
}
const app = fs.readFileSync(path.join(root, 'assets/js/app.js'), 'utf8');
const boot = 'PPX.install();const autoSaveToggle=$("autoSaveToggle");if(autoSaveToggle)autoSaveToggle.checked=autoSaveEnabled;if(!load()){state=starterState();save()}fixRosters();save();render();';
assert.ok(app.includes(boot), 'test harness must intercept browser bootstrap');
vm.runInContext(app.replace(boot,
  'PPX.install();globalThis.__PPL_TEST__={starterState,setState(s){state=s},coachClub,coachBrief,makePlayer,toSpec,evolvePlayer,levelStats,ensureAbility,learnByLevel,moveAccessFor,sigFor,bodyPressSetupWeight,calcDmg,statusPick,chooseMove,PPX,setBattleEnv(e){CUR_ENV=e},setWeather(id){WEATHER=WEATHERS.find(w=>w.id===id)},ITM,DEX,MV,LEARN,EGG,battle};'),
context, { filename: 'app.js' });
const E = context.__PPL_TEST__;


function setup(ids, seedValue = 7, level = 50, gen = 1) {
  seed = seedValue;
  const save = E.starterState();
  E.setState(save);
  save.weather = { season: save.season, id: 'clear', name: '평범한 날씨', short: '' };
  const club = save.clubs.find(c => c.generation === gen);
  club.counsel = 0;
  club.players = [];
  const players = ids.map(id => {
    const p = E.makePlayer(E.toSpec(E.DEX.get(id), club.generation), club, level);
    club.players.push(p);
    E.ensureAbility(p);
    return p;
  });
  club.counsel = 1;
  return { save, club, players };
}
function lock(p, names) {
  p.learned = [...new Set([...(p.learned || []), ...names])];
  p.moves = [...names];
  p.lockedMoves = [...names];
}
function player(id, dex, name, moves, stats, types, ability, item) {
  return {
    id, dex, name, level: 50, overall: 100,
    stats: { hp: stats[0], atk: stats[1], def: stats[2], spa: stats[3], spd: stats[4], spe: stats[5] },
    moves: [...moves], learned: [...moves], type: [...types], ability,
    abPick: { dex, to: ability }, _ad: dex, _abv: 41, hpNow: stats[0], inj: 0, items: [],
    ...(item ? { item } : {}),
  };
}
/* 리그의 다른 구단 선수를 지정한 종·타입·기술로 채운다(상대 분석 입력 고정). */
function setLeague(save, club, specs) {
  save.clubs.filter(c => c !== club).forEach((c, ci) => {
    c.players = specs.map(([dex, types, moves], i) => player(`foe-${ci}-${i}`, dex, '상대' + i, moves, [150, 120, 100, 120, 110, 90], types, '트레이스'));
  });
}
function coach(ids, seedValue, specs) {
  const env = setup(ids, seedValue);
  if (specs) setLeague(env.save, env.club, specs);
  E.coachClub(env.club, true, true);
  return env;
}

const ICEF = [131, ['물', '얼음'], ['냉동빔', '파도타기', '방어', '얼음뭉치']];
const ICEG = [473, ['얼음', '땅'], ['고드름침', '지진', '얼음뭉치', '방어']];
const NOICE = [248, ['바위', '악'], ['스톤에지', '깨물어부수기', '방어', '지진']];
const TEAM = [212, 445, 94, 130, 149, 68];
const entry = (plan, name, id) => {
  const it = plan.items.find(x => x.name === name);
  return it && it.list.find(d => d.id === id);
};

test('가메노키는 아이템 목록·카탈로그에서 빠지고 눈덩이가 들어갔다', () => {
  const ids = new Set(E.ITM.CATALOG.map(d => d.id));
  assert.ok(!ids.has('가메노키'));
  assert.ok(ids.has('눈덩이'));
  assert.ok(ids.has('플카열매'), '얼음 반감 열매(플카열매)는 그대로 있다');
});

test('눈덩이 후보: 얼음 기술이 많은 리그의 물리 어태커(핫삼)만 — 얼음 4배(한카리아스)·특수형(팬텀)은 제외', () => {
  const { club } = coach(TEAM, 1, [ICEF, ICEG, ICEF, ICEG]);
  const plan = E.ITM.planClub(club);
  const scizor = entry(plan, '핫삼', '눈덩이');
  assert.ok(scizor && !scizor.na && scizor.score > 0, JSON.stringify(scizor));
  assert.ok(scizor.why.some(w => w.includes('얼음 공격기')), scizor.why.join(' / '));
  assert.ok(scizor.why.some(w => w.includes('반감')), '핫삼은 얼음 반감');
  assert.match(entry(plan, '한카리아스', '눈덩이').na || '', /4배/);
  assert.match(entry(plan, '팬텀', '눈덩이').na || '', /물리/);
});

test('리그에 얼음 공격기가 없으면 눈덩이는 후보가 아니다', () => {
  const { club } = coach(TEAM, 1, [NOICE, NOICE, NOICE, NOICE]);
  assert.match(entry(E.ITM.planClub(club), '핫삼', '눈덩이').na || '', /얼음 공격기/);
});

test('얼음 기술이 많은 리그에서는 맘모꾸리·핫삼이 실제로 눈덩이를 받기도 한다', () => {
  let n = 0;
  for (const team of [[473, 376, 445, 94, 130, 68], TEAM]) {
    for (let s = 1; s <= 6; s++) {
      const env = coach(team, s, [ICEF, ICEG, ICEF, ICEG]);
      E.coachBrief(env.club, env.save.season);
      if (env.players[0].item === '눈덩이') n++;
      assert.ok(env.players.every(p => p.item !== '가메노키'));
    }
  }
  assert.ok(n >= 2, `눈덩이 배정 ${n}/12`);
});
