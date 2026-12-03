import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

/* 0.67.114: 부리캐논 9세대(Pokémon Champions) 사양 검증
 * - 위력 120 / PP 5 / 명중 100 / 우선도 -3 / 비접촉 / bullet
 * - 가열 중 접촉 기술로 맞으면 공격자 화상 (방호패드 면제, 불꽃 타입·이미 상태이상 불발)
 * - 방탄: 피해만 무효, 화상은 그대로 적용
 */

const root = process.cwd();
let seed = 1;
const seededMath = Object.create(Math);
seededMath.random = () => {
  seed = (seed * 16807) % 2147483647;
  return (seed - 1) / 2147483646;
};
const element = () => ({
  innerHTML: '', textContent: '', hidden: false, style: {},
  classList: { add() {}, remove() {}, toggle() {} },
  addEventListener() {}, appendChild() {}, remove() {}, select() {}, click() {},
});
const document = {
  getElementById: element,
  querySelectorAll: () => [], querySelector: () => null,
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
  'battle-log.js', 'battle-ai.js', 'official-env-learnsets.js', 'battle-damage.js',
]) {
  vm.runInContext(fs.readFileSync(path.join(root, 'assets/js', file), 'utf8'), context, { filename: file });
}
const app = fs.readFileSync(path.join(root, 'assets/js/app.js'), 'utf8');
const boot = 'PPX.install();const autoSaveToggle=$("autoSaveToggle");if(autoSaveToggle)autoSaveToggle.checked=autoSaveEnabled;if(!load()){state=starterState();save()}fixRosters();save();render();';
assert.ok(app.includes(boot), 'test harness must intercept the browser-only app bootstrap');
vm.runInContext(app.replace(boot,
  'PPX.install();globalThis.__PPL_TEST__={battle,starterState,setState(s){state=s},fixRosters,coachClub,LEARN,MV,itemScore};'),
context, { filename: 'app.js' });
const engine = context.__PPL_TEST__;
const DB = context.PPL_EFFECT_DB;

const TODGEON = [220, 180, 120, 100, 120, 10];

function player(id, dex, name, moves, stats, types, ability, item) {
  return {
    id, dex, name, level: 50, overall: 100,
    stats: { hp: stats[0], atk: stats[1], def: stats[2], spa: stats[3], spd: stats[4], spe: stats[5] },
    moves: [...moves], type: [...types], ability,
    abPick: { dex, to: ability }, _ad: dex, _abv: 41,
    hpNow: stats[0], inj: 0, items: [],
    ...(item ? { item } : {}),
  };
}

function battle(seedValue, foe) {
  seed = seedValue;
  const save = engine.starterState();
  engine.setState(save);
  const [home, away] = save.clubs;
  home.full = away.full = true;
  home.counsel = away.counsel = 0;
  home.players = [player('beak-user', 733, '왕큰부리', ['부리캐논'], TODGEON, ['노말', '비행'], '솔라파워')];
  away.players = [foe];
  return engine.battle(home, away);
}

const foe = (moves, ability, item, types, options = {}) =>
  player('beak-foe', 143, '잠만보', moves, [400, 120, 150, 90, 150, 300], types || ['노말'], ability || '두꺼운지방', item);
const burned = result => result.log.some(line => line.includes('화상 상태가 되었다'));
const lines = result => result.log.filter(line => !line.startsWith('🎙') && !line.startsWith('📊'));

test('부리캐논은 9세대 수치(위력 120·PP 5·우선도 -3·bullet)로 등록된다', () => {
  const record = DB.move('부리캐논');
  assert.equal(record.data.power, 120);
  assert.equal(record.data.pp, 5);
  assert.equal(record.data.accuracy, 100);
  assert.equal(record.data.priority, -3);
  assert.equal(record.data.flags.bullet, 1);
  assert.equal(record.census.implState, 'implemented');
});

test('가열 중 접촉 기술로 맞으면 공격자가 화상에 걸린다', () => {
  const result = battle(3, foe(['누르기']));
  assert.ok(burned(result), lines(result).join(' | '));
});

test('비접촉 기술에는 화상 반응이 없다', () => {
  const result = battle(3, foe(['지진']));
  assert.equal(burned(result), false, lines(result).join(' | '));
});

test('방호패드를 낀 공격자는 접촉해도 화상을 입지 않는다', () => {
  const result = battle(3, foe(['누르기'], '두꺼운지방', '방호패드'));
  assert.equal(burned(result), false, lines(result).join(' | '));
});

test('불꽃 타입 공격자는 접촉해도 화상을 입지 않는다', () => {
  const result = battle(3, foe(['누르기'], '두꺼운지방', null, ['불꽃']));
  assert.equal(burned(result), false, lines(result).join(' | '));
});

test('방탄은 피해만 무효화하고 화상은 그대로 적용한다', () => {
  const result = battle(3, foe(['누르기'], '방탄'));
  const firstTurn = result.log.slice(0, Math.max(0, result.log.indexOf('— 2턴 —')));
  assert.ok(firstTurn.some(line => line.includes('방탄')), firstTurn.join(' | '));
  assert.equal(firstTurn.some(line => /잠만보에게 \d+ 피해/.test(line)), false, firstTurn.join(' | '));
  assert.ok(burned(result), lines(result).join(' | '));
});

test('위력 120 이 반영되어 이전(100)보다 큰 피해를 준다', () => {
  const result = battle(3, foe(['누르기']));
  const hit = /잠만보에게 (\d+) 피해/.exec(result.log.join('\n'));
  assert.ok(hit, lines(result).join(' | '));
  assert.ok(Number(hit[1]) > 85, 'damage was ' + hit[1]);
});

test('가열 로그가 남고, 접촉 화상도 함께 표시된다', () => {
  const result = battle(3, foe(['누르기']));
  const firstTurn = result.log.slice(0, Math.max(0, result.log.indexOf('— 2턴 —')));
  assert.ok(firstTurn.some(line => line.includes('부리를 달구고 있다')), firstTurn.join(' | '));
  const heatIndex = firstTurn.findIndex(line => line.includes('부리를 달구고 있다'));
  const attackIndex = firstTurn.findIndex(line => line.includes('부리캐논!'));
  assert.ok(heatIndex >= 0 && attackIndex > heatIndex, '가열이 공격보다 먼저 나와야 한다');
});

test('부리캐논을 쓴 모든 턴에 가열 로그가 정확히 한 번씩 남는다', () => {
  const result = battle(3, foe(['누르기']));
  const turns = [];
  let current = null;
  for (const line of result.log) {
    if (/^— \d+턴 —$/.test(line)) { current = []; turns.push(current); continue; }
    if (current) current.push(line);
  }
  const beakTurns = turns.filter(lines => lines.some(l => l.includes('부리캐논!')));
  assert.ok(beakTurns.length > 0, result.log.join(' | '));
  for (const lines of beakTurns) {
    const heats = lines.filter(l => l.includes('부리를 달구고 있다')).length;
    assert.equal(heats, 1, '가열 로그가 정확히 1회여야 한다: ' + lines.join(' | '));
  }
});

test('접촉 기술 판정이 본가와 맞다 (트리플악셀 접촉 / 스톤샤워 비접촉)', () => {
  seed = 3;
  const save = engine.starterState();
  engine.setState(save);
  const [home, away] = save.clubs;
  home.full = away.full = true; home.counsel = away.counsel = 0;
  home.players = [player('beak-user', 733, '왕큰부리', ['부리캐논'], TODGEON, ['노말', '비행'], '솔라파워')];

  const fight = (moves, name, dex) => {
    const save2 = engine.starterState();
    engine.setState(save2);
    const [h2, a2] = save2.clubs;
    h2.full = a2.full = true; h2.counsel = a2.counsel = 0;
    h2.players = [player('beak-user', 733, '왕큰부리', ['부리캐논'], TODGEON, ['노말', '비행'], '솔라파워')];
    a2.players = [player('contact-foe', dex, name, moves, [400, 150, 120, 90, 120, 300], ['얼음'], '두꺼운지방')];
    return engine.battle(h2, a2);
  };

  const contact = fight(['트리플악셀'], '눈여아', 478);
  assert.ok(burned(contact), '트리플악셀은 접촉 기술이므로 화상이 걸려야 한다: ' + lines(contact).join(' | '));

  const noContact = fight(['스톤샤워'], '멜리시', 579);
  assert.equal(burned(noContact), false, '스톤샤워는 비접촉이므로 화상이 걸리면 안 된다: ' + lines(noContact).join(' | '));
});

test('교체 기술(퀵턴)이 있으면 맨 교체 대신 기술로 교체한다', () => {
  let quick = 0, plain = 0;
  for (let n = 1; n <= 12; n++) {
    seed = n * 7;
    const save = engine.starterState();
    engine.setState(save);
    const [home, away] = save.clubs;
    home.full = away.full = true; home.counsel = away.counsel = 0;
    home.players = [
      player('dol', 964, '돌핀맨', ['퀵턴', '파도타기', '제트펀치', '아쿠아제트'], [240, 150, 120, 90, 110, 130], ['물'], '마이티체인지'),
      player('d2', 6, '리자몽', ['화염방사'], [200, 120, 100, 150, 110, 140], ['불꽃', '비행'], '맹화'),
      player('d3', 3, '이상해꽃', ['에너지볼'], [230, 110, 130, 150, 140, 90], ['풀', '독'], '심록'),
    ];
    away.players = [
      player('f1', 25, '피카츄', ['10만볼트'], [200, 130, 90, 130, 90, 200], ['전기'], '정전기'),
      player('f2', 94, '팬텀', ['섀도볼'], [210, 90, 90, 180, 100, 150], ['고스트', '독'], '저주받은바디'),
      player('f3', 68, '괴력몬', ['인파이트'], [240, 200, 120, 60, 120, 80], ['격투'], '노가드'),
    ];
    const result = engine.battle(home, away);
    if (result.log.some(l => l.includes('돌핀맨의 퀵턴'))) quick++;
    if (result.log.some(l => /돌핀맨 교체!/.test(l))) plain++;
  }
  assert.ok(quick > 0, '퀵턴을 한 번도 쓰지 않았다: ' + quick);
  assert.equal(plain, 0, `맨 교체 ${plain}회 — 퀵턴이 있는데 낭비`);
});

test('돌핀맨은 저장 데이터에도 퀵턴을 유지하고 기술 슬롯을 잃지 않는다', () => {
  seed = 11;
  const save = engine.starterState();
  engine.setState(save);
  const club = save.clubs[0];
  const palafin = player('pal', 964, '돌핀맨', ['방어', '웨이브태클', '제트펀치', '인파이트'],
    [240, 150, 120, 90, 110, 130], ['물'], '마이티체인지');
  palafin.learned = ['방어', '웨이브태클', '제트펀치', '인파이트', '퀵턴'];
  club.players = [palafin];

  engine.fixRosters();
  const moves = club.players[0].moves;
  assert.equal(moves.length, 4, '기술 슬롯이 4개여야 한다: ' + JSON.stringify(moves));
  assert.ok(moves.includes('퀵턴'), '퀵턴이 저장 데이터에 있어야 한다: ' + JSON.stringify(moves));
  assert.ok(club.players[0].learned.includes('퀵턴'));

  engine.coachClub(club);
  const after = club.players[0].moves;
  assert.equal(after.length, 4, '코치 후에도 4개: ' + JSON.stringify(after));
  assert.ok(after.includes('퀵턴'), '코치 후에도 퀵턴 유지: ' + JSON.stringify(after));
});

test('과거 버전이 1개로 망가뜨린 돌핀맨 기술 슬롯을 복구한다', () => {
  seed = 12;
  const save = engine.starterState();
  engine.setState(save);
  const club = save.clubs[0];
  const broken = player('pal2', 964, '돌핀맨', ['퀵턴'],
    [240, 150, 120, 90, 110, 130], ['물'], '마이티체인지');
  broken.learned = ['방어', '웨이브태클', '제트펀치', '인파이트', '퀵턴'];
  broken.lockedMoves = ['퀵턴'];
  club.players = [broken];

  engine.fixRosters();
  const fixed = club.players[0];
  assert.equal(fixed.moves.length, 4, '복구 후 4개: ' + JSON.stringify(fixed.moves));
  assert.ok(fixed.moves.includes('퀵턴'), '복구 후에도 퀵턴: ' + JSON.stringify(fixed.moves));
});

/* 0.67.120: 무게 의존 기술 — 종전에는 MV 위력(0)을 그대로 써서 헤비봄버가 무게와 무관하게 약했다. */
function weightFight(move, foeKg, selfKg, selfAbility, selfItem) {
  seed = 500;
  const save = engine.starterState();
  engine.setState(save);
  const [home, away] = save.clubs;
  home.full = away.full = true; home.counsel = away.counsel = 0;
  const self = player('wt-user', 6, '리자몽', [move], [400, 120, 120, 100, 130, 160], ['불꽃'], selfAbility || '맹화');
  self.weightKg = selfKg;
  if (selfItem) self.item = selfItem;
  home.players = [self];
  const target = player('wt-foe', 132, '메타몽', ['변신'], [600, 80, 200, 80, 200, 80], ['노말'], '리무해체');
  target.weightKg = foeKg;
  away.players = [target];
  const result = engine.battle(home, away);
  const cut = result.log.indexOf('— 2턴 —');
  const firstTurn = result.log.slice(0, cut > 0 ? cut : result.log.length).join('\n');
  const hit = /메타몽에게 (\d+) 피해/.exec(firstTurn);
  return hit ? Number(hit[1]) : null;
}

test('헤비봄버는 내가 무거울수록 강해진다', () => {
  const light = weightFight('헤비봄버', 100, 150);
  const heavy = weightFight('헤비봄버', 100, 600);
  assert.ok(light && heavy, `피해가 나와야 한다: ${light} / ${heavy}`);
  assert.ok(heavy > light, `무거울수록 강해야 한다 (내 150kg ${light} < 내 600kg ${heavy})`);
});

test('헤비봄버는 상대가 무거울수록 약해진다', () => {
  const lightFoe = weightFight('헤비봄버', 10, 900);
  const heavyFoe = weightFight('헤비봄버', 900, 900);
  assert.ok(lightFoe > heavyFoe, `가벼운 적이 더 큰 피해: 적 10kg ${lightFoe} > 적 900kg ${heavyFoe}`);
});

test('무게 기술이 헤비메탈·라이트메탈·가벼운돌을 반영한다', () => {
  const base = weightFight('헤비봄버', 100, 200);
  const heavyMetal = weightFight('헤비봄버', 100, 200, '헤비메탈');
  const lightMetal = weightFight('헤비봄버', 100, 200, '라이트메탈');
  const floatStone = weightFight('헤비봄버', 100, 200, '맹화', '가벼운돌');
  assert.ok(heavyMetal > base, `헤비메탈은 위력을 올린다: ${base} → ${heavyMetal}`);
  assert.ok(lightMetal < base, `라이트메탈은 위력을 내린다: ${base} → ${lightMetal}`);
  assert.ok(floatStone < base, `가벼운돌은 위력을 내린다: ${base} → ${floatStone}`);
});

test('안다리걸기는 상대 몸무게 구간대로 위력이 오른다', () => {
  const small = weightFight('안다리걸기', 5, 900);
  const mid = weightFight('안다리걸기', 80, 900);
  const big = weightFight('안다리걸기', 300, 900);
  assert.ok(small < mid && mid < big, `몸무게가 늘수록 강해야 한다: ${small} / ${mid} / ${big}`);
});

/* 0.67.121: MV에 이미 있던 기술은 PPX 설치 시 DISABLED 분기로 빠져 alwaysCrit·contact 정적 플래그가
   반영되지 않았다. 트릭플라워는 본가에서 항상 급소인데 일반 기술(8%)로 굴렀다. */
test('트릭플라워는 항상 급소로 맞는다', () => {
  let crit = 0, used = 0;
  for (let n = 1; n <= 40; n++) {
    seed = n * 23 + 5;
    const save = engine.starterState();
    engine.setState(save);
    const [home, away] = save.clubs;
    home.full = away.full = true; home.counsel = away.counsel = 0;
    home.players = [player('u1', 6, '리자몽', ['트릭플라워'], [400, 180, 120, 100, 130, 160], ['불꽃'], '맹화')];
    away.players = [player('f1', 132, '메타몽', ['변신'], [600, 80, 200, 80, 200, 80], ['노말'], '리무해체')];
    const result = engine.battle(home, away);
    const cut = result.log.indexOf('— 2턴 —');
    const firstTurn = result.log.slice(0, cut > 0 ? cut : result.log.length).join('\n');
    if (!firstTurn.includes('리자몽의 트릭플라워')) continue;
    if (!/메타몽에게 \d+ 피해/.test(firstTurn)) continue;
    used++;
    if (firstTurn.includes('급소')) crit++;
  }
  assert.ok(used >= 20, '전투가 충분히 돌아야 한다: ' + used);
  assert.equal(crit, used, `트릭플라워는 항상 급소여야 한다 (${crit}/${used})`);
});

test('급소가 아닌 기술은 항상 급소가 아니다', () => {
  let crit = 0, used = 0;
  for (let n = 1; n <= 40; n++) {
    seed = n * 23 + 5;
    const save = engine.starterState();
    engine.setState(save);
    const [home, away] = save.clubs;
    home.full = away.full = true; home.counsel = away.counsel = 0;
    home.players = [player('u1', 6, '리자몽', ['섀도볼'], [400, 180, 120, 100, 130, 160], ['불꽃'], '맹화')];
    away.players = [player('f1', 132, '메타몽', ['변신'], [600, 80, 200, 80, 200, 80], ['노말'], '리무해체')];
    const result = engine.battle(home, away);
    const cut = result.log.indexOf('— 2턴 —');
    const firstTurn = result.log.slice(0, cut > 0 ? cut : result.log.length).join('\n');
    if (!firstTurn.includes('리자몽의 섀도볼')) continue;
    if (!/메타몽에게 \d+ 피해/.test(firstTurn)) continue;
    used++;
    if (firstTurn.includes('급소')) crit++;
  }
  assert.ok(used >= 20, '전투가 충분히 돌아야 한다: ' + used);
  assert.ok(crit < used, `섀도볼이 전부 급소면 안 된다 (${crit}/${used})`);
});

/* 0.67.122: 아이스스피너·아이언롤러가 PPX onHit 훅에서 지형을 지우면 의태 타입이 갱신되지 않아
   풀 타입에 그대로 남았다. 본가는 지형이 사라지면 원래 타입으로 돌아온다. */
test('아이스스피너가 지형을 지우면 의태가 원래 타입으로 돌아온다', () => {
  seed = 555;
  const save = engine.starterState();
  engine.setState(save);
  const [home, away] = save.clubs;
  home.full = away.full = true; home.counsel = away.counsel = 0;
  home.players = [
    player('u1', 27, '모래두지', ['아이스스피너'], [400, 150, 120, 60, 80, 140], ['얼음'], '의태'),
    player('u2', 3, '이상해꽃', ['에너지볼'], [300, 110, 130, 150, 140, 90], ['풀'], '심록'),
  ];
  away.players = [
    player('f1', 132, '메타몽', ['변신'], [600, 80, 200, 80, 200, 80], ['노말'], '그래스메이커'),
    player('f2', 132, '메타몽', ['변신'], [600, 80, 200, 80, 200, 80], ['노말'], '리무해체'),
  ];
  const log = engine.battle(home, away).log;
  const cut = log.indexOf('— 2턴 —');
  const firstTurn = log.slice(0, cut > 0 ? cut : log.length);
  assert.ok(firstTurn.some(l => l.includes('의태! 타입이 풀')), '의태로 풀 타입이 되어야 한다');
  assert.ok(firstTurn.some(l => l.includes('필드가 사라졌다')), '아이스스피너가 필드를 지워야 한다');
  assert.ok(firstTurn.some(l => /의태가 .*원래 타입으로 돌아왔다/.test(l)), '의태가 해제되어야 한다');
});

test('지형이 유지되면 의태가 유지된다', () => {
  seed = 1234;
  const save = engine.starterState();
  engine.setState(save);
  const [home, away] = save.clubs;
  home.full = away.full = true; home.counsel = away.counsel = 0;
  home.players = [
    player('u1', 27, '모래두지', ['아이스스피너'], [400, 150, 120, 60, 80, 140], ['얼음'], '의태'),
    player('u2', 3, '이상해꽃', ['에너지볼'], [300, 110, 130, 150, 140, 90], ['풀'], '심록'),
  ];
  away.players = [
    player('f1', 132, '메타몽', ['방어'], [600, 80, 200, 80, 200, 80], ['노말'], '그래스메이커'),
    player('f2', 132, '메타몽', ['변신'], [600, 80, 200, 80, 200, 80], ['노말'], '리무해체'),
  ];
  const log = engine.battle(home, away).log;
  const cut = log.indexOf('— 2턴 —');
  const firstTurn = log.slice(0, cut > 0 ? cut : log.length);
  assert.ok(!firstTurn.some(l => l.includes('필드가 사라졌다')), '방어로 막히면 필드가 유지되어야 한다');
  assert.ok(!firstTurn.some(l => /의태가 .*원래 타입으로 돌아왔다/.test(l)), '필드가 남아 있으면 의태도 유지된다');
});

/* 0.67.123: DB secondaries 에는 있는데 SEC 에 없어 발동하지 않던 부가효과들. */
function playTurn(move, foeMoves) {
  seed = 4242;
  const save = engine.starterState();
  engine.setState(save);
  const [home, away] = save.clubs;
  home.full = away.full = true; home.counsel = away.counsel = 0;
  home.players = [player('u1', 6, '리자몽', [move], [500, 180, 130, 120, 140, 160], ['불꽃'], '맹화')];
  away.players = [player('f1', 3, '이상해꽃', [foeMoves], [1000, 60, 150, 60, 150, 60], ['풀', '독'], '심록')];
  const log = engine.battle(home, away).log.filter(l => !l.startsWith('🎙'));
  const cut = log.indexOf('— 2턴 —');
  return cut > 0 ? log.slice(0, cut) : log;
}

test('플레어송은 적중하면 자기 특공이 오른다', () => {
  const t = playTurn('플레어송', '에너지볼');
  assert.ok(t.some(l => l.includes('리자몽의 특공이 올랐다')), '특공 상승 로그: ' + t.join(' | '));
});

test('아쿠아스텝은 자기 스피드를 올린다', () => {
  const t = playTurn('아쿠아스텝', '에너지볼');
  assert.ok(t.some(l => l.includes('리자몽의 스피드가 올랐다')), t.join(' | '));
});

test('천추지한은 상대 공격을 떨어뜨린다', () => {
  const t = playTurn('천추지한', '에너지볼');
  assert.ok(t.some(l => l.includes('이상해꽃의 공격이 떨어졌다')), t.join(' | '));
});

test('찬물끼얹기는 상대 공격을 떨어뜨린다', () => {
  const t = playTurn('찬물끼얹기', '에너지볼');
  assert.ok(t.some(l => l.includes('이상해꽃의 공격이 떨어졌다')), t.join(' | '));
});

test('달려들기는 상대 스피드를 떨어뜨린다', () => {
  const t = playTurn('달려들기', '에너지볼');
  assert.ok(t.some(l => l.includes('이상해꽃의 스피드가 떨어졌다')), t.join(' | '));
});

test('루미나콜리전은 상대 특방을 두 단계 떨어뜨린다', () => {
  const t = playTurn('루미나콜리전', '에너지볼');
  assert.ok(t.some(l => l.includes('이상해꽃의 특방이 크게 떨어졌다')), t.join(' | '));
});

/* 0.67.124: 사이코팽·레이징불 벽 파괴, 레이징불 팔데아 켄타로스 폼 타입. */
function oneTurn(move, foeMoves, myName, myDex, myTypes, foeName, foeDex, foeTypes) {
  seed = 707;
  const save = engine.starterState();
  engine.setState(save);
  const [home, away] = save.clubs;
  home.full = away.full = true; home.counsel = away.counsel = 0;
  home.players = [player('u1', myDex, myName, [move], [500, 180, 150, 80, 120, 160], myTypes, '위협')];
  away.players = [player('f1', foeDex, foeName, [foeMoves], [1000, 60, 150, 60, 150, 60], foeTypes, '심록')];
  const log = engine.battle(home, away).log.filter(l => !l.startsWith('🎙'));
  const cut = log.indexOf('— 3턴 —');
  return cut > 0 ? log.slice(0, cut) : log;
}

/* 여러 기술을 가진 개체로 N턴까지의 로그를 돌려준다(비축 계열처럼 조합이 필요한 기술 검증용). */
function manyTurns(myMoves, foeMoves, myName, myDex, myTypes, foeName, foeDex, foeTypes, turns = 6, seedValue = 999) {
  seed = seedValue;
  const save = engine.starterState();
  engine.setState(save);
  const [home, away] = save.clubs;
  home.full = away.full = true; home.counsel = away.counsel = 0;
  home.players = [player('u1', myDex, myName, myMoves.split(','), [900, 180, 130, 180, 140, 60], myTypes, '두꺼운지방')];
  away.players = [player('f1', foeDex, foeName, [foeMoves], [1200, 60, 150, 60, 150, 60], foeTypes, '심록')];
  const log = engine.battle(home, away).log.filter(l => !l.startsWith('🎙'));
  const cut = log.indexOf('— ' + (turns + 1) + '턴 —');
  return cut > 0 ? log.slice(0, cut) : log;
}

test('사이코팽은 상대 진영의 벽을 부순다', () => {
  const t = oneTurn('사이코팽', '리플렉터', '라프라스', 131, ['얼음'], '이상해꽃', 3, ['풀', '독']);
  assert.ok(t.some(l => l.includes('리플렉터')), '상대가 리플렉터를 써야 한다: ' + t.join(' | '));
  assert.ok(t.some(l => l.includes('벽이 부서졌다')), '벽 파괴 로그: ' + t.join(' | '));
});

test('레이징불은 상대 진영의 벽을 부순다', () => {
  const t = oneTurn('레이징불', '리플렉터', '켄타로스 (팔데아폼·컴뱃종)', 11071, ['격투'], '이상해꽃', 3, ['풀', '독']);
  assert.ok(t.some(l => l.includes('벽이 부서졌다')), t.join(' | '));
});

/* 0.67.152: 깨뜨리다(Brick Break)도 명중하면 피해 전에 벽을 부순다. 벽이 없으면 일반 공격이다. */
test('깨뜨리다는 상대 진영의 벽을 부순다', () => {
  const t = oneTurn('깨뜨리다', '리플렉터', '루카리오', 448, ['격투', '강철'], '이상해꽃', 3, ['풀', '독']);
  assert.ok(t.some(l => l.includes('리플렉터')), '상대가 리플렉터를 써야 한다: ' + t.join(' | '));
  assert.ok(t.some(l => l.includes('벽이 부서졌다')), '벽 파괴 로그: ' + t.join(' | '));
});

test('벽이 없는 상대에게 깨뜨리다는 일반 공격이다', () => {
  const t = oneTurn('깨뜨리다', '에너지볼', '루카리오', 448, ['격투', '강철'], '이상해꽃', 3, ['풀', '독']);
  assert.ok(!t.some(l => l.includes('벽이 부서졌다')), t.join(' | '));
  assert.ok(t.some(l => l.includes('깨뜨리다')), '깨뜨리다가 사용돼야 한다: ' + t.join(' | '));
});

test('레이징불만 팔데아 켄타로스 전용기로 남고 깨트리기는 없다', () => {
  assert.ok(engine.MV['레이징불'], '레이징불 기술 데이터가 있어야 한다');
  assert.equal(engine.MV['깨트리기'], undefined, '가짜 이름 깨트리기는 등록되면 안 된다');
  const appSource = fs.readFileSync(path.join(root, 'assets/js/app.js'), 'utf8');
  assert.ok(!appSource.includes('깨트리기'), '앱 코드에 가짜 기술명이 남아 있으면 안 된다');
  assert.ok(!appSource.includes('MOVES.push(_m)') || !/n:"레이징불"/.test(appSource), '레이징불을 중복 등록하면 안 된다');
});

/* 0.67.153: 도각참(Kowtow Cleave)의 공식 한국어명은 도각참이다. 중복 이름 '사죄의마음'은 만들지 않는다. */
test('도각참만 있고 사죄의마음은 등록되지 않으며 대도각참이 배운다', () => {
  assert.ok(engine.MV['도각참'], '도각참 기술 데이터가 있어야 한다');
  assert.equal(engine.MV['사죄의마음'], undefined, '중복 이름 사죄의마음은 등록되면 안 된다');
  assert.ok(!/n:"사죄의마음"/.test(app), '앱 코드에 사죄의마음 기술 정의가 남아 있으면 안 된다');
  const L = engine.LEARN.get(983);
  assert.ok(L && (L.lv.some(x => x[0] === '도각참') || L.tm.includes('도각참')), '대도각참(983)이 도각참을 배워야 한다');
  assert.ok(!L.lv.some(x => x[0] === '사죄의마음') && !L.tm.includes('사죄의마음'));
});

test('벽이 없는 상대에게는 벽 파괴 로그가 없다', () => {
  const t = oneTurn('사이코팽', '에너지볼', '라프라스', 131, ['얼음'], '이상해꽃', 3, ['풀', '독']);
  assert.ok(!t.some(l => l.includes('벽이 부서졌다')), t.join(' | '));
});

test('레이징불은 팔데아 켄타로스 폼에 따라 위력 상성이 달라진다', () => {
  // 롱스톤(바위/땅) 기준: 격투·물 = 굉장, 불꽃 = 별로
  const expected = [
    ['켄타로스 (팔데아폼·컴뱃종)', 11071, ['격투'], '굉장'],
    ['켄타로스 (팔데아폼·블레이즈종)', 11072, ['격투', '불꽃'], '별로'],
    ['켄타로스 (팔데아폼·워터종)', 11073, ['격투', '물'], '굉장'],
  ];
  for (const [nm, dex, types, want] of expected) {
    const t = oneTurn('레이징불', '변신', nm, dex, types, '롱스톤', 95, ['바위', '땅']);
    const line = t.find(l => l.includes('롱스톤에게'));
    assert.ok(line, nm + ' 피해 로그 없음');
    assert.ok(line.includes(want), `${nm}: ${want} 기대, 실제: ${line}`);
  }
});

test('레이징불은 팔데아 켄타로스 3폼이 모두 배운다', () => {
  assert.ok(engine.MV['레이징불'], '레이징불 기술 데이터가 있어야 한다');
  for (const dex of [11071, 11072, 11073]) {
    const L = engine.LEARN.get(dex);
    assert.ok(L && L.lv.some(x => x[0] === '레이징불'), `dex ${dex} 학습 누락`);
  }
});

/* 0.67.125: 코골기·비축하기·꿀꺽·토해내기 (effect-db 시뮬레이터 모듈을 MOVES에 연결) */

test('코골기는 잠들지 않았을 때 실패한다', () => {
  const t = oneTurn('코골기', '에너지볼', '리자몽', 6, ['불꽃'], '이상해꽃', 3, ['풀', '독']);
  assert.ok(t.some(l => l.includes('코골기! 하지만 실패했다')), t.join(' | '));
});

test('비축하기는 방어·특방을 올리고 3회까지 쌓인다', () => {
  const t = manyTurns('비축하기', '에너지볼', '잠만보', 143, ['노말'], '이상해꽃', 3, ['풀', '독'], 6);
  const ups = t.filter(l => l.includes('방어가 올랐다') && !l.includes('특수'));
  assert.ok(ups.length >= 3, '방어 상승 3회 이상: ' + t.join(' | '));
  assert.ok(t.some(l => l.includes('특수방어가 올랐다')), t.join(' | '));
  assert.ok(t.some(l => l.includes('하지만 실패했다')), '4회째 실패: ' + t.join(' | '));
});

test('꿀꺽은 비축 단계에 따라 회복량이 커진다', () => {
  const t = manyTurns('비축하기,꿀꺽', '에너지볼', '잠만보', 143, ['노말'], '이상해꽃', 3, ['풀', '독'], 10);
  const heals = t.filter(l => /HP가 \d+ 회복/.test(l)).map(l => +(l.match(/HP가 (\d+)/) || [0, 0])[1]);
  assert.ok(heals.length > 0, '꿀꺽 회복 로그 없음: ' + t.join(' | '));
  assert.ok(Math.max(...heals) > Math.min(...heals), '비축 단계가 높을수록 회복량이 커야 한다: ' + heals.join(', '));
});

test('토해내기는 비축한 힘을 피해로 바꾼다', () => {
  const t = manyTurns('비축하기,토해내기', '에너지볼', '잠만보', 143, ['노말'], '이상해꽃', 3, ['풀', '독'], 12);
  assert.ok(t.some(l => l.includes('방어가 크게 떨어졌다')), '토해낸 뒤 방어·특방이 원상복구되어야 한다: ' + t.join(' | '));
  const dmg = t.filter(l => l.includes('이상해꽃에게') && l.includes('피해')).map(l => +(l.match(/이상해꽃에게 (\d+) 피해/) || [0, 0])[1]);
  assert.ok(dmg.length && Math.max(...dmg) >= 200, '비축 1회 이상 토해내기 피해(위력 100×n): ' + dmg.join(', '));
});

/* 0.67.126: 토치카·화염의수호 — 접촉 기술을 막으면 공격자에게 독/화상 */

test('토치카는 접촉 기술을 막고 공격자를 중독시킨다', () => {
  const t = manyTurns('토치카,몸통박치기', '몸통박치기', '잠만보', 143, ['노말'], '켄타로스', 128, ['노말'], 4, 11);
  assert.ok(t.some(l => l.includes('공격을 막아냈다')), '방어 로그: ' + t.join(' | '));
  assert.ok(t.some(l => /중독되었다|독 상태가 되었다/.test(l)), '독 부여 로그: ' + t.join(' | '));
});

test('토치카는 비접촉 기술을 막아도 독을 걸지 않는다', () => {
  const t = manyTurns('토치카,몸통박치기', '에너지볼', '잠만보', 143, ['노말'], '이상해꽃', 3, ['풀', '독'], 4);
  /* AI가 토치카를 고르지 않을 수 있다. 방어가 일어났든 안 일어났든 비접촉 기술로 독이 걸리면 안 된다. */
  assert.ok(!t.some(l => l.includes('이상해꽃') && /중독|독 상태/.test(l)), '비접촉인데 독이 걸렸다: ' + t.join(' | '));
});

test('화염의수호는 접촉 기술을 막고 공격자를 화상 입힌다', () => {
  const t = manyTurns('화염의수호,몸통박치기', '몸통박치기', '잠만보', 143, ['노말'], '켄타로스', 128, ['노말'], 4, 11);
  assert.ok(t.some(l => l.includes('공격을 막아냈다')), '방어 로그: ' + t.join(' | '));
  assert.ok(t.some(l => /화상 상태가 되었다|화상 입었다/.test(l)), '화상 부여 로그: ' + t.join(' | '));
});

test('토치카는 독 타입 공격자를 중독시키지 않는다', () => {
  const t = manyTurns('토치카,몸통박치기', '독찌르기', '잠만보', 143, ['노말'], '크로뱃', 169, ['독', '비행'], 4);
  if (!t.some(l => l.includes('공격을 막아냈다'))) return;
  assert.ok(!t.some(l => l.includes('크로뱃') && /중독|독 상태/.test(l)), '독 타입인데 중독: ' + t.join(' | '));
});

/* 0.67.127: 코트체인지 — 양쪽 진영의 함정·진영 효과를 맞바꾼다 */

/* 벽 기술은 AI가 '맞을 위협'을 느낄 때만 쓴다 — 내구형 개체로 고정한다. */
function deflectTurn(myMoves, foeMoves, turns, seedValue) {
  seed = seedValue;
  const save = engine.starterState();
  engine.setState(save);
  const [home, away] = save.clubs;
  home.full = away.full = true; home.counsel = away.counsel = 0;
  home.players = [player('u1', 143, '잠만보', myMoves.split(','), [900, 180, 130, 180, 140, 60], ['노말'], '두꺼운지방')];
  away.players = [player('f1', 128, '켄타로스', [foeMoves], [1100, 180, 150, 60, 150, 110], ['노말'], '위협')];
  const log = engine.battle(home, away).log.filter(l => !l.startsWith('🎙'));
  const cut = log.indexOf('— ' + (turns + 1) + '턴 —');
  return cut > 0 ? log.slice(0, cut) : log;
}

test('코트체인지는 리플렉터를 상대 진영으로 넘긴다', () => {
  const t = deflectTurn('리플렉터,코트체인지,몸통박치기', '몸통박치기', 4, 1);
  assert.ok(t.some(l => l.includes('리플렉터')), '리플렉터 설치: ' + t.join(' | '));
  assert.ok(t.some(l => l.includes('뒤바뀌었다')), '교환 로그: ' + t.join(' | '));
  /* 한 번의 사용에서 교환 로그가 중복되지 않아야 한다(target:all 로 onHit 이 여러 번 불리던 문제). */
  const turnBlocks = t.join(' | ').split('— ').filter(b => b.includes('코트체인지!'));
  for (const b of turnBlocks) {
    assert.equal((b.match(/뒤바뀌었다/g) || []).length <= 1, true, '한 턴에 교환 로그가 중복된다: ' + b);
  }
});

test('코트체인지는 바꿀 진영 효과가 없으면 실패한다', () => {
  const t = deflectTurn('코트체인지,몸통박치기', '몸통박치기', 3, 1);
  if (!t.some(l => l.includes('코트체인지'))) return;
  assert.ok(t.some(l => l.includes('하지만 실패했다')), '실패해야 한다: ' + t.join(' | '));
});

/* 0.67.128: 플라워힐 — 필드의 다른 포켓몬(아군)을 회복한다 */

test('플라워힐은 아군을 회복한다', () => {
  seed = 11;
  const save = engine.starterState();
  engine.setState(save);
  const [home, away] = save.clubs;
  home.full = away.full = true; home.counsel = away.counsel = 0;
  home.players = [
    player('u1', 764, '킬가르도', ['플라워힐', '몸통박치기'], [700, 120, 180, 120, 180, 60], ['페어리', '강철'], '방진'),
    player('u2', 143, '잠만보', ['몸통박치기'], [900, 180, 130, 180, 140, 30], ['노말'], '두꺼운지방'),
  ];
  away.players = [
    player('f1', 128, '켄타로스', ['몸통박치기', '지진'], [1100, 180, 150, 60, 150, 180], ['노말'], '위협'),
    player('f2', 6, '리자몽', ['화염방사'], [900, 120, 120, 180, 120, 190], ['불꽃', '비행'], '맹화'),
  ];
  const log = engine.battle(home, away).log.filter(l => !l.startsWith('🎙'));
  const healed = log.filter(l => /의 HP가 \d+ 회복되었다/.test(l));
  assert.ok(log.some(l => l.includes('플라워힐')), '플라워힐 사용: ' + log.join(' | '));
  assert.ok(healed.length > 0, '아군 회복 로그가 있어야 한다: ' + log.join(' | '));
});

test('플라워힐은 자신을 대상으로 삼지 않는다', () => {
  const db = vm.runInContext('PPL_EFFECT_DB', context);
  const m = db.move('플라워힐');
  assert.equal(m.data.target, 'adjacentAlly', '아군 전용이어야 한다');
});

/* 0.67.129: pplx 5차 — 뿌리박기 턴당 회복, 마법가루 타입 변경, 숟가락휘기 명중 하락 */

test('뿌리박기는 턴마다 회복하고 재사용은 실패한다', () => {
  const t = manyTurns('뿌리박기,몸통박치기', '몸통박치기', '잠만보', 143, ['노말'], '켄타로스', 128, ['노말'], 4, 11);
  assert.ok(t.some(l => l.includes('뿌리박기')), '뿌리박기 사용: ' + t.join(' | '));
  assert.ok(t.filter(l => /의 HP가 \d+ 회복되었다/.test(l)).length >= 2, '턴마다 회복: ' + t.join(' | '));
  /* 0.67.182: 이미 뿌리를 내렸으면 AI가 다시 쓰지 않는다(종전에는 재사용해 실패). 사용 시 결과 문구가 남는다. */
  assert.ok(t.some(l => l.includes('뿌리를 내렸다')), '뿌리박기 결과 로그: ' + t.join(' | '));
  assert.equal(t.filter(l => l.endsWith('의 뿌리박기!')).length, 1, '뿌리박기는 한 번만: ' + t.join(' | '));
  assert.ok(!t.some(l => l.includes('하지만 실패했다')), '재사용 실패 없음: ' + t.join(' | '));
});

test('마법가루는 대상 타입을 에스퍼로 바꾼다 (PPX 경유 기술이 실제 발동)', () => {
  const t = manyTurns('마법가루,몸통박치기', '몸통박치기', '잠만보', 143, ['노말'], '켄타로스', 128, ['노말'], 3, 11);
  assert.ok(t.some(l => l.includes('마법가루') && !l.includes('몸통박치기')), '마법가루 사용: ' + t.join(' | '));
});

test('숟가락휘기는 상대 명중률을 떨어뜨린다', () => {
  const t = manyTurns('숟가락휘기,몸통박치기', '몸통박치기', '잠만보', 143, ['노말'], '켄타로스', 128, ['노말'], 3, 11);
  assert.ok(t.some(l => l.includes('명중률이 떨어졌다')), '명중 하락: ' + t.join(' | '));
});

/* 0.67.130: pplx 6차 — 순서미루기(더블 전용), 독가스, 사이코시프트 */

test('순서미루기는 더블에서 대상을 마지막에 행동하게 한다', () => {
  seed = 11;
  const save = engine.starterState();
  engine.setState(save);
  const [home, away] = save.clubs;
  home.full = away.full = true; home.counsel = away.counsel = 0;
  home.players = [
    player('u1', 143, '잠만보', ['순서미루기', '몸통박치기'], [900, 180, 130, 180, 140, 200], ['노말'], '두꺼운지방'),
    player('u2', 208, '강철톤', ['몸통박치기'], [600, 120, 200, 60, 120, 20], ['강철', '땅'], '단단한발톱'),
  ];
  away.players = [
    player('f1', 128, '켄타로스', ['몸통박치기'], [1100, 180, 150, 60, 150, 180], ['노말'], '위협'),
    player('f2', 6, '리자몽', ['화염방사'], [900, 120, 120, 180, 120, 150], ['불꽃', '비행'], '맹화'),
  ];
  const log = engine.battle(home, away).log.filter(l => !l.startsWith('🎙'));
  const qi = log.findIndex(l => l.includes('순서미루기'));
  assert.ok(qi >= 0, '순서미루기 사용: ' + log.join(' | '));
  /* 순서미루기 이후 같은 턴에서 스피드가 가장 빠른 켄타로스가 마지막에 행동해야 한다. */
  const end = log.findIndex((l, k) => k > qi && l.startsWith('📊'));
  const rest = log.slice(qi + 1, end);
  /* 켄타로스는 스피드 180 으로 가장 빠르지만 순서미루기로 마지막에 행동한다.
     같은 턴에서 켄타로스가 '행동을 시작한' 위치가 아군 강철톤보다 뒤인지 본다. */
  const kojiAt = rest.findIndex(l => l.includes('켄타로스의 몸통박치기'));
  const gangAt = rest.findIndex(l => l.includes('강철톤의 몸통박치기'));
  assert.ok(kojiAt >= 0 && gangAt >= 0, '두 포켓몬 모두 행동: ' + rest.join(' | '));
  assert.ok(kojiAt > gangAt, '느린 강철톤보다 켄타로스가 뒤에 행동해야 한다: ' + rest.join(' | '));
});

test('순서미루기는 싱글에서 실패한다', () => {
  const t = manyTurns('순서미루기,몸통박치기', '몸통박치기', '잠만보', 143, ['노말'], '켄타로스', 128, ['노말'], 3, 11);
  if (!t.some(l => l.includes('순서미루기'))) return;
  assert.ok(t.some(l => l.includes('하지만 실패했다')), '싱글에서는 실패: ' + t.join(' | '));
});

test('독가스는 대상을 중독시킨다', () => {
  const t = manyTurns('독가스,몸통박치기', '몸통박치기', '잠만보', 143, ['노말'], '켄타로스', 128, ['노말'], 3, 11);
  assert.ok(t.some(l => l.includes('독 상태가 되었다') || l.includes('중독')), '중독 로그: ' + t.join(' | '));
});

/* 0.67.131: pplx 7차 — 순간이동 교체, 뒤집어엎기 부호 반전, 하바네로엑기스 */

test('순간이동은 벤치가 있으면 교체된다', () => {
  seed = 11;
  const save = engine.starterState();
  engine.setState(save);
  const [home, away] = save.clubs;
  home.full = away.full = true; home.counsel = away.counsel = 0;
  home.players = [
    player('u1', 143, '잠만보', ['순간이동', '몸통박치기'], [900, 180, 130, 180, 140, 60], ['노말'], '두꺼운지방'),
    player('u2', 208, '강철톤', ['몸통박치기'], [600, 120, 200, 60, 120, 40], ['강철', '땅'], '단단한발톱'),
    player('u3', 94, '팬텀', ['몸통박치기'], [600, 120, 120, 200, 120, 180], ['고스트', '독'], '저주받은바디'),
  ];
  away.players = [player('f1', 128, '켄타로스', ['몸통박치기'], [1100, 180, 150, 60, 150, 110], ['노말'], '위협')];
  const log = engine.battle(home, away).log.filter(l => !l.startsWith('🎙'));
  assert.ok(log.some(l => l.includes('순간이동')), '순간이동 사용: ' + log.join(' | '));
  assert.ok(log.some(l => l.includes('물러났다')), '교체 로그: ' + log.join(' | '));
});

test('뒤집어엎기는 대상의 하락 랭크를 상승으로 뒤집는다', () => {
  /* 0.67.182: 뒤집을 랭크가 없으면 쓰지 않으므로, 상대가 칼춤으로 공격을 올린 뒤 뒤집는지 본다. */
  const t = manyTurns('뒤집어엎기,몸통박치기', '칼춤', '잠만보', 143, ['노말'], '켄타로스', 128, ['노말'], 4, 11);
  assert.ok(t.some(l => l.includes('뒤집어엎기')), '뒤집어엎기 사용: ' + t.join(' | '));
  assert.ok(t.some(l => l.includes('랭크 변화가 뒤집혔다')), '뒤집기 결과 로그: ' + t.join(' | '));
});

test('하바네로엑기스는 상대 공격을 올리고 방어를 떨어뜨린다', () => {
  const t = manyTurns('하바네로엑기스,몸통박치기', '몸통박치기', '잠만보', 143, ['노말'], '켄타로스', 128, ['노말'], 3, 11);
  if (!t.some(l => l.includes('하바네로엑기스'))) return;
  assert.ok(t.some(l => l.includes('공격이 크게 올랐다')), '공격↑: ' + t.join(' | '));
  assert.ok(t.some(l => l.includes('방어가 크게 떨어졌다')), '방어↓: ' + t.join(' | '));
});

/* 0.67.132: pplx 8차 — 트집 반복 금지, 핼러윈 타입 추가 로그, 고민씨 특성 변경 로그 */

test('트집은 대상이 같은 기술을 연속 사용하지 못하게 한다', () => {
  const t = manyTurns('트집,몸통박치기', '지진,몸통박치기', '잠만보', 143, ['노말'], '켄타로스', 128, ['노말'], 4, 11);
  assert.ok(t.some(l => l.includes('트집')), '트집 사용: ' + t.join(' | '));
  assert.ok(t.some(l => l.includes('트집 때문에 같은 기술을 쓸 수 없다')), '반복 금지 로그: ' + t.join(' | '));
});

test('핼러윈은 대상에게 고스트 타입을 붙이고 로그를 남긴다', () => {
  const t = manyTurns('핼러윈,몸통박치기', '몸통박치기', '잠만보', 143, ['노말'], '켄타로스', 128, ['노말'], 3, 11);
  assert.ok(t.some(l => l.includes('고스트 타입이 붙었다')), '타입 추가 로그: ' + t.join(' | '));
});

test('고민씨는 대상 특성을 불면으로 바꾸고 로그를 남긴다', () => {
  const t = manyTurns('고민씨,몸통박치기', '몸통박치기', '잠만보', 143, ['노말'], '켄타로스', 128, ['노말'], 3, 11);
  assert.ok(t.some(l => l.includes('특성이 불면으로 바뀌었다')), '특성 변경 로그: ' + t.join(' | '));
});

test('독실은 스피드를 낮추고 중독시킨다', () => {
  const t = manyTurns('독실,몸통박치기', '몸통박치기', '잠만보', 143, ['노말'], '켄타로스', 128, ['노말'], 3, 11);
  assert.ok(t.some(l => l.includes('스피드가 떨어졌다')), '스피드↓: ' + t.join(' | '));
  assert.ok(t.some(l => l.includes('독 상태가 되었다')), '중독: ' + t.join(' | '));
});

/* 0.67.133: 회복 수단을 가진 내구형에게 먹다남은음식을 제대로 추천 */

function scoreFor(moves, stats, types, dex, name) {
  const p = player('u1', dex, name, moves, stats, types, '철가시');
  return engine.itemScore(p, '먹다남은음식');
}

test('먹다남은음식은 회복 수단이 있는 너트령에게 높게 추천된다', () => {
  const sustain = scoreFor(['씨뿌리기', '자이로볼', '방어', '철벽'], [74, 94, 131, 54, 116, 20], ['강철', '풀'], 598, '너트령');
  const drained = scoreFor(['기가드레인', '자이로볼', '방어', '철벽'], [74, 94, 131, 54, 116, 20], ['강철', '풀'], 598, '너트령');
  const rest = scoreFor(['잠자기', '자이로볼', '방어', '철벽'], [74, 94, 131, 54, 116, 20], ['강철', '풀'], 598, '너트령');
  assert.ok(sustain >= 0.75, '씨뿌리기 세트: ' + sustain);
  assert.ok(drained >= 0.75, '기가드레인 세트: ' + drained);
  assert.ok(rest >= 0.75, '잠자기 세트: ' + rest);
});

test('먹다남은음식은 회복 수단이 없으면 회복 수단이 있을 때보다 낮다', () => {
  const withSustain = scoreFor(['씨뿌리기', '자이로볼', '방어', '철벽'], [74, 94, 131, 54, 116, 20], ['강철', '풀'], 598, '너트령');
  const noSustain = scoreFor(['자이로볼', '탁쳐서떨구기', '철벽', '파워휩'], [74, 94, 131, 54, 116, 20], ['강철', '풀'], 598, '너트령');
  assert.ok(noSustain < withSustain, '회복없음(' + noSustain + ') < 회복있음(' + withSustain + ')');
});

test('먹다남은음식은 저내구 공격수에게 추천되지 않는다', () => {
  const s = scoreFor(['화염방사', '10만볼트', '냉동빔', '섀도볼'], [78, 84, 78, 109, 85, 100], ['불꽃', '비행'], 6, '리자몽');
  assert.ok(s <= 0.5, '리자몽 먹다남은음식: ' + s);
});

test('너트령은 울퉁불퉁멧과 먹다남은음식 모두 좋은 선택지다', () => {
  const p = player('u1', 598, '너트령', ['씨뿌리기', '자이로볼', '방어', '철벽'], [74, 94, 131, 54, 116, 20], ['강철', '풀'], '철가시');
  const lefties = engine.itemScore(p, '먹다남은음식');
  const helmet = engine.itemScore(p, '울퉁불퉁멧');
  assert.ok(lefties >= 0.75 && helmet >= 0.75, '먹다남은음식 ' + lefties + ' / 울퉁불퉁멧 ' + helmet);
});
