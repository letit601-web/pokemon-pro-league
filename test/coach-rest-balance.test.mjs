import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';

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
  'move-info.js', 'battle-log.js', 'battle-ai.js', 'official-env-learnsets.js', 'battle-damage.js',
]) {
  vm.runInContext(fs.readFileSync(path.join(root, 'assets/js', file), 'utf8'), context, { filename: file });
}
const app = fs.readFileSync(path.join(root, 'assets/js/app.js'), 'utf8');
const boot = 'PPX.install();const autoSaveToggle=$("autoSaveToggle");if(autoSaveToggle)autoSaveToggle.checked=autoSaveEnabled;if(!load()){state=starterState();save()}fixRosters();save();render();';
assert.ok(app.includes(boot), 'test harness must intercept the browser-only app bootstrap');
vm.runInContext(app.replace(boot,
  'PPX.install();globalThis.__PPL_COACH_TEST__={DEX,MV,makePlayer,evolvePlayer,toSpec,levelStats,coachBrief,coachClub,starterState,setState(s){state=s}};'),
context, { filename: 'app.js' });
const engine = context.__PPL_COACH_TEST__;
const baseDexIds = [...engine.DEX.keys()].filter(id => id <= 1025 && !engine.DEX.get(id).from);

function buildSeededLeague(seedValue) {
  seed = seedValue;
  const save = engine.starterState();
  engine.setState(save);
  for (const club of save.clubs) {
    for (let i = 0; i < 6; i++) {
      const id = baseDexIds[Math.floor(seededMath.random() * baseDexIds.length)];
      const player = engine.makePlayer(engine.toSpec(engine.DEX.get(id), club.generation), club, 50);
      let guard = 0;
      while (guard++ < 4 && engine.evolvePlayer(player, 1)) {}
      club.players.push(player);
    }
  }
  return save;
}

test('coach avoids bare Rest without wake/Sleep Talk synergy and keeps league-wide Rest rate low', () => {
  let totalPlayers = 0;
  let restCount = 0;
  let bareRestWithoutWake = 0;
  let bareSleepTalk = 0;

  for (let trial = 1; trial <= 8; trial++) {
    const save = buildSeededLeague(100 + trial * 17);
    for (const club of save.clubs) engine.coachBrief(club, 1);

    for (const club of save.clubs) {
      const hasRainTeam = club.players.some(q =>
        q.ability === '잔비' || (q.moves || []).includes('비바라기')
      );
      for (const p of club.players) {
        totalPlayers++;
        const hasRest = p.moves.includes('잠자기');
        const hasStalk = p.moves.includes('잠꼬대');
        if (hasRest) restCount++;
        if (hasStalk && !hasRest) bareSleepTalk++;
        if (hasRest && !hasStalk) {
          const wakeSynergy = p.ability === '탈피' || p.ability === '일찍기상'
            || (p.ability === '촉촉바디' && hasRainTeam)
            || p.item === '리샘열매';
          if (!wakeSynergy) bareRestWithoutWake++;
        }
      }
    }
  }

  assert.equal(bareSleepTalk, 0, '잠꼬대 should never be assigned without 잠자기');
  assert.equal(bareRestWithoutWake, 0, '잠자기 should never be assigned solo without wake synergy');
  assert.ok(restCount / totalPlayers <= 0.03, `league-wide 잠자기 rate (${restCount}/${totalPlayers}) should stay realistic`);
});

test('Ferrothorn prioritizes Leech Seed + dual-type coverage instead of RestTalk + redundant Steel moves', () => {
  const save = buildSeededLeague(777);
  const unova = save.clubs.find(c => c.generation === 5);
  const ferro = engine.makePlayer(engine.toSpec(engine.DEX.get(597), 5), unova, 1);
  ferro.nature = { n: '장난꾸러기', up: 'def', dn: 'spa' };
  ferro.level = 50;
  ferro.stats = engine.levelStats(ferro.baseStats, 50, ferro.nature);
  engine.evolvePlayer(ferro, 2);
  unova.players[0] = ferro;

  for (const club of save.clubs) engine.coachBrief(club, 1);

  assert.ok(ferro.moves.includes('씨뿌리기'), `Ferrothorn should equip 씨뿌리기, got ${ferro.moves.join(', ')}`);
  assert.ok(!ferro.moves.includes('잠자기') && !ferro.moves.includes('잠꼬대'), `Ferrothorn should not fall back to RestTalk, got ${ferro.moves.join(', ')}`);

  const attackTypes = ferro.moves
    .map(n => engine.MV[n])
    .filter(m => m && m.c !== 'x')
    .map(m => m.t);
  assert.ok(attackTypes.length >= 2, `Ferrothorn should carry at least 2 attacks, got ${ferro.moves.join(', ')}`);
  assert.equal(new Set(attackTypes).size, attackTypes.length, `Ferrothorn should diversify attack types instead of stacking duplicate Steel attacks: ${ferro.moves.join(', ')}`);
});

test('physical fortress tanks evaluate Iron Defense (+2 Def) and Body Press using Defense stat', () => {
  const save = buildSeededLeague(909);
  const sinnoh = save.clubs.find(c => c.generation === 4);
  sinnoh.coachName = '동관';
  // Bastiodon (바리톱스, dex 411): base Atk 52 / Spa 47 / Def 168 — pure Defense-scaling Body Press user
  const bast = engine.makePlayer(engine.toSpec(engine.DEX.get(410), 4), sinnoh, 1);
  bast.nature = { n: '장난꾸러기', up: 'def', dn: 'spa' };
  bast.level = 50;
  bast.stats = engine.levelStats(bast.baseStats, 50, bast.nature);
  engine.evolvePlayer(bast, 2);
  sinnoh.players[0] = bast;

  // First pass coaches the rest of the league so META_RATE moves settle near realistic league usage, then coaches Sinnoh
  for (const club of save.clubs) {
    if (club !== sinnoh) engine.coachBrief(club, 1);
  }
  engine.coachBrief(sinnoh, 1);

  assert.ok(!bast.moves.includes('단단해지기'), `Bastiodon should not pick +1 단단해지기 when +2 철벽 exists, got ${bast.moves.join(', ')}`);
  assert.ok(bast.moves.includes('바디프레스'), `Bastiodon (base Atk 52, Def 168) should equip Defense-scaled 바디프레스, got ${bast.moves.join(', ')}`);

  // Also verify Garganacl never loses its signature Salt Cure (소금절이) even when assigned Wide Guard
  const paldea = save.clubs.find(c => c.generation === 9);
  const garg = engine.makePlayer(engine.toSpec(engine.DEX.get(932), 9), paldea, 1);
  garg.nature = { n: '장난꾸러기', up: 'def', dn: 'spa' };
  garg.level = 50;
  garg.stats = engine.levelStats(garg.baseStats, 50, garg.nature);
  while (engine.evolvePlayer(garg, 1)) {}
  paldea.players[0] = garg;
  engine.coachBrief(paldea, 1);
  assert.ok(garg.moves.includes('소금절이'), `Garganacl should always retain signature 소금절이, got ${garg.moves.join(', ')}`);
  assert.ok(!garg.moves.includes('단단해지기'), `Garganacl should prefer +2 철벽 over +1 단단해지기, got ${garg.moves.join(', ')}`);
});
