import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

/* 0.67.168: 역할 세트(ROLE_SETS) — 장크로다일(160) 더블 실전 세트.
 * 종전 코치는 도우미·카운터·안다리걸기·분풀이처럼 물 자속기조차 없는 구성을 줬다(특성은 우격다짐인데 적용 기술이 거의 없음).
 * 이제 ① 우격다짐 생명의구슬 용춤 에이스형(아쿠아브레이크·냉동펀치·용의춤 + 넷째 칸)
 *       ② 순풍·트릭룸 돌격형(아쿠아브레이크·스톤샤워·냉동펀치·견제기 + 돌격조끼) 중 하나를 고른다.
 * 함께 고친 규칙: 생명의구슬 도구 평가의 우격다짐 시너지, 세트 핵심 도구(KEY_BONUS) 구단 배분 우선,
 * 공격·스피드 동시 상승기의 템포 역전(setupFlipsTempo), 날따름·분노가루 + 랭크업 협동(coordinateRedirectSetup). */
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
  'PPX.install();globalThis.__PPL_TEST__={starterState,setState(s){state=s},coachClub,coachBrief,makePlayer,toSpec,evolvePlayer,levelStats,ensureAbility,learnByLevel,moveAccessFor,moveAccessFor,roleSetPlan,roleSetOf,roleSetItemPref,roleSetAbility,ROLE_SETS,isSheerForceBoostedMove,ITM,DEX,MV,LEARN,EGG,battle};'),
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


const mv = p => p.moves.join('/');
const BASE = [160, 445, 149, 376, 130, 94];
const GARCH = [445, ['드래곤', '땅'], ['드래곤클로', '지진', '칼춤', '방어']];
const TTAR = [248, ['바위', '악'], ['스톤에지', '깨물어부수기', '방어', '지진']];
const GENG = [94, ['고스트', '독'], ['섀도볼', '오물폭탄', '방어', '명상']];
const ROTO = [479, ['전기', '물'], ['10만볼트', '하이드로펌프', '방어', '도깨비불']];
const TALN = [663, ['불꽃', '비행'], ['브레이브버드', '플레어드라이브', '순풍', '방어']];
const FERR = [598, ['풀', '강철'], ['파워휩', '아이언헤드', '방어', '씨뿌리기']];
const PHYS = [GARCH, TTAR, GARCH, TTAR];
const SPEC = [GENG, ROTO, GENG, ROTO];
const AIRF = [TALN, GARCH, TALN, FERR];
function coachEnv(ids, s, specs, mod, brief = false) {
  const env = setup(ids, s);
  if (specs) setLeague(env.save, env.club, specs);
  if (mod) mod(env.players);
  if (brief) E.coachBrief(env.club, env.save.season); else E.coachClub(env.club, true, true);
  return env;
}
function lockMate(q, ms) { q.learned = [...new Set([...(q.learned || []), ...ms])]; q.moves = [...ms]; q.lockedMoves = [...ms]; }

test('장크로다일 실전 기술은 모두 배울 수 있고, 우격다짐 적용 여부가 본가와 같다', () => {
  const { players: [f] } = setup([160]);
  for (const n of ['아쿠아브레이크', '폭포오르기', '냉동펀치', '용의춤', '지진', '깨물어부수기', '스톤샤워', '엄청난힘', '방어'])
    assert.ok(E.moveAccessFor(f, n).ok, n);
  const sf = { ability: '우격다짐' };
  for (const n of ['아쿠아브레이크', '폭포오르기', '냉동펀치', '깨물어부수기', '스톤샤워']) assert.equal(E.isSheerForceBoostedMove(sf, E.MV[n], {}), true, n);
  for (const n of ['지진', '엄청난힘', '아쿠아제트']) assert.equal(E.isSheerForceBoostedMove(sf, E.MV[n], {}), false, n);
  assert.equal(E.roleSetAbility(f)?.ab, '우격다짐');
});

test('물리 리그에서는 우격다짐 생명의구슬 용춤 에이스형 — 아쿠아브레이크·냉동펀치·용의춤 + 리그 맞춤 견제기', () => {
  for (let s = 1; s <= 8; s++) {
    const { players: [f] } = coachEnv(BASE, s, PHYS, null, true);
    assert.equal(f.coachSet?.id, 'sf_orb_dance', `시드 ${s}: ${mv(f)}`);
    for (const n of ['아쿠아브레이크', '냉동펀치', '용의춤']) assert.ok(f.moves.includes(n), `시드 ${s}: ${mv(f)}`);
    assert.ok(f.moves.includes('엄청난힘'), `마기라스·한카리아스 리그에는 엄청난힘 — 시드 ${s}: ${mv(f)}`);
    assert.equal(f.ability, '우격다짐');
  }
});

test('날따름 동료가 있으면 방어 대신 견제기, 지원이 없으면 방어로 용의춤 타이밍을 번다', () => {
  for (let s = 1; s <= 6; s++) {
    const a = coachEnv([160, 445, 149, 376, 130, 35], s, null, q => lockMate(q[5], ['날따름', '도우미', '문포스', '방어'])).players[0];
    assert.equal(a.coachSet?.id, 'sf_orb_dance', `시드 ${s}: ${mv(a)}`);
    assert.ok(!a.moves.includes('방어') && a.moves.includes('용의춤'), `시드 ${s}: ${mv(a)}`);
    const b = coachEnv(BASE, s, AIRF).players[0];
    assert.equal(b.coachSet?.id, 'sf_orb_dance', `시드 ${s}: ${mv(b)}`);
    assert.ok(b.moves.includes('방어') && b.moves.includes('용의춤'), `시드 ${s}: ${mv(b)}`);
  }
});

test('트릭룸 동료·특수 리그에서는 순풍·트릭룸 돌격형 — 스톤샤워 포함 공격기 4개, 방어·용의춤 없음, 돌격조끼', () => {
  for (let s = 1; s <= 6; s++) {
    for (const [nm, specs, mod] of [['TR', null, q => lockMate(q[1], ['트릭룸', '지진', '드래곤클로', '방어'])], ['특수', SPEC, null]]) {
      const { players: [f] } = coachEnv(BASE, s, specs, mod, true);
      assert.equal(f.coachSet?.id, 'tr_tw_assault', `${nm} 시드 ${s}: ${mv(f)}`);
      for (const n of ['아쿠아브레이크', '스톤샤워', '냉동펀치']) assert.ok(f.moves.includes(n), `${nm} 시드 ${s}: ${mv(f)}`);
      assert.ok(f.moves.every(n => E.MV[n].c !== 'x'), `${nm} 시드 ${s}: ${mv(f)}`);
      assert.equal(f.item, '돌격조끼', `${nm} 시드 ${s}: ${f.item}`);
    }
  }
});

test('용춤 에이스형은 생명의구슬을 핵심 도구로 받는다(우격다짐 기술은 반동 없음) — 구단 배분에서도 대부분 장크로다일 몫', () => {
  let orb = 0;
  for (let s = 1; s <= 10; s++) {
    const { players: [f] } = coachEnv(BASE, s, PHYS, null, true);
    assert.ok(['생명의구슬', '신비의물방울'].includes(f.item), `시드 ${s}: ${f.item}`);
    if (f.item === '생명의구슬') orb++;
    const pref = E.roleSetItemPref(f);
    assert.equal(pref.primary, '생명의구슬'); assert.equal(pref.key, '생명의구슬');
    const lo = E.ITM.rankPlayer(f).list.find(e => e.id === '생명의구슬');
    assert.ok(lo.why.some(w => w.includes('우격다짐')), lo.why.join(' / '));
  }
  assert.ok(orb >= 5, `생명의구슬 ${orb}/10`);
});

/* ---------- 전투 ---------- */
function battle(seedValue, homePlayers, awayPlayers) {
  seed = seedValue;
  const save = E.starterState();
  E.setState(save);
  const [home, away] = save.clubs;
  home.full = away.full = true;
  home.counsel = away.counsel = 0;
  home.players = homePlayers.map((p, i) => ({ ...p, idx: i }));
  away.players = awayPlayers.map((p, i) => ({ ...p, idx: i }));
  return E.battle(home, away);
}
const FST = [160, 158, 120, 99, 103, 98];
const FERA = (moves, item) => player('fg', 160, '장크로다일', moves, FST, ['물'], '우격다짐', item);
const ORB = FERA(['아쿠아브레이크', '냉동펀치', '용의춤', '방어'], '생명의구슬');
const CLEF = player('cf', 35, '삐삐', ['날따름', '문포스', '방어', '도우미'], [175, 65, 93, 80, 85, 55], ['페어리'], '매직가드', '진화의휘석');
const SNORF = player('f9', 143, '잠만보', ['누르기', '깨물어부수기', '방어'], [235, 130, 85, 85, 130, 50], ['노말'], '두꺼운지방');
const SNORF2 = { ...SNORF, id: 'f10' };
const KANGA = player('f3', 115, '캥카', ['이판사판태클', '인파이트', '방어', '깨물어부수기'], [180, 145, 100, 60, 100, 110], ['노말'], '배짱');
const CORVF = player('f11', 823, '아머까오', ['브레이브버드', '철벽', '방어', '날개쉬기'], [205, 132, 157, 73, 120, 87], ['비행', '강철'], '프레셔');
const CHAR = player('f1', 6, '리자몽', ['화염방사', '에어슬래시', '방어', '열풍'], [153, 104, 98, 129, 105, 120], ['불꽃', '비행'], '맹화');
const TALON = player('f4', 663, '파이어로', ['브레이브버드', '플레어드라이브', '방어', '순풍'], [153, 101, 91, 94, 89, 146], ['불꽃', '비행'], '질풍날개');
const ROT = player('f5', 479, '로토무', ['10만볼트', '하이드로펌프', '방어', '도깨비불'], [125, 85, 127, 125, 127, 106], ['전기', '물'], '부유');
const t1 = log => log.slice(0, log.findIndex(l => l.includes('— 2턴 —')));

test('우격다짐 기술은 생명의구슬 반동이 없고, 우격다짐이 안 붙는 기술(아쿠아제트)은 반동이 있다', () => {
  let hits = 0, rec = 0;
  for (let s = 1; s <= 6; s++) {
    const log = battle(s, [ORB, CLEF], [SNORF, SNORF2, KANGA]).log;
    hits += log.filter(l => l === '장크로다일의 아쿠아브레이크!' || l === '장크로다일의 냉동펀치!').length;
    rec += log.filter(l => l.startsWith('장크로다일은 생명의구슬의 반동')).length;
  }
  assert.ok(hits > 0 && rec === 0, `공격 ${hits}회, 반동 ${rec}회`);
  const JET = FERA(['아쿠아제트'], '생명의구슬');
  const log = battle(1, [JET, CLEF], [SNORF, SNORF2]).log;
  assert.ok(log.some(l => l.startsWith('장크로다일은 생명의구슬의 반동')), '아쿠아제트는 반동');
});

test('날따름 동료가 1턴에 공격을 끌어오면 장크로다일은 그 틈에 용의춤을 춘다(한 번만)', () => {
  for (const [nm, foes] of [['잠만보', [SNORF, SNORF2, KANGA]], ['아머까오', [CORVF, SNORF, KANGA]]]) {
    for (let s = 1; s <= 8; s++) {
      const log = battle(s, [ORB, CLEF], foes).log, first = t1(log);
      assert.ok(first.includes('삐삐의 날따름!') && first.includes('장크로다일의 용의춤!'), `${nm} 시드 ${s}: ${first.join(' | ')}`);
      assert.equal(log.filter(l => l === '장크로다일의 용의춤!').length, 1, `${nm} 시드 ${s}`);
    }
  }
});

test('이미 확정으로 잡을 수 있으면(불꽃·비행 상대) 유도·용의춤 대신 바로 공격한다', () => {
  let fm = 0, dd = 0, aqua = 0;
  for (let s = 1; s <= 8; s++) {
    const first = t1(battle(s, [ORB, CLEF], [CHAR, TALON, ROT]).log);
    fm += first.filter(l => l === '삐삐의 날따름!').length;
    dd += first.filter(l => l === '장크로다일의 용의춤!').length;
    aqua += first.filter(l => l === '장크로다일의 아쿠아브레이크!').length;
  }
  assert.equal(fm + dd, 0, `날따름 ${fm} 용의춤 ${dd}`);
  assert.ok(aqua >= 4, `아쿠아브레이크 ${aqua}/8`);
});
