import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

/* 0.67.163: 우파 진화 무한 반복으로 시즌 1 종료 처리에서 화면이 멈추던 버그.
 * 성도 구단의 우파(194)·팔데아 구단의 팔데아 우파(11074)는 진화 후에도 baseDex가 우파로 남는다. 지역별 진화 경로
 * 고정 코드가 매번 "우파 → 누오/토오" 경로를 처음부터(evoIndex 0) 다시 잡아, Lv.20 이상이면 이미 누오/토오인데도
 * 같은 종으로 계속 "진화"했다. while(evolvePlayer(p,sn)){} 루프가 끝나지 않고(진화 배율 누적, 진화 기록 무한 증가)
 * 시즌 경험치 지급 단계에서 브라우저가 멈췄다. 메모리가 적은 모바일에서 특히 빨리 멈춘다. */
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
  'PPX.install();globalThis.__PPL_TEST__={grantExperience,starterState,setState(s){state=s},coachClub,coachBrief,makePlayer,toSpec,evolvePlayer,levelStats,ensureAbility,learnByLevel,moveAccessFor,roleSetPlan,roleSetOf,roleSetItemPref,ROLE_SETS,sigFor,bodyPressSetupWeight,calcDmg,statusPick,chooseMove,PPX,setBattleEnv(e){CUR_ENV=e},setWeather(id){WEATHER=WEATHERS.find(w=>w.id===id)},ITM,DEX,MV,LEARN,EGG,battle};'),
context, { filename: 'app.js' });
const E = context.__PPL_TEST__;


function wooper(gen, dex, level) {
  const save = E.starterState();
  E.setState(save);
  const club = save.clubs.find(c => c.generation === gen);
  const p = E.makePlayer(E.toSpec(E.DEX.get(dex), gen), club, level);
  club.players = [p];
  return { save, club, p };
}
/* 루프가 끝나지 않아도 테스트가 멈추지 않도록 횟수를 제한해 센다. */
function evolveAll(p, cap = 10) {
  let n = 0;
  while (n < cap && E.evolvePlayer(p, 1)) n++;
  return n;
}

for (const [gen, dex, to, name] of [[2, 194, 195, '누오'], [9, 11074, 11109, '토오']]) {
  test(`${gen}세대 구단의 우파(${dex})는 Lv.20 이상에서 ${name}(으)로 딱 한 번만 진화한다`, () => {
    const { p } = wooper(gen, dex, 50);
    assert.equal(evolveAll(p), 1);
    assert.equal(+p.dex, to);
    assert.equal(p.evolutionHistory.length, 1);
    const target = E.DEX.get(to).b;
    const expected = { hp: target[0] + 55, atk: target[1] + 35, def: target[2] + 35, spa: target[3] + 35, spd: target[4] + 35, spe: target[5] + 35 };
    for (const [stat, value] of Object.entries(expected)) {
      assert.equal(p.baseStats[stat], value, `${name}의 ${stat} 종족값이 실제 종족 데이터와 다르다`);
    }
    assert.equal(E.evolvePlayer(p, 2), false, '이미 진화한 개체는 다음 시즌에도 다시 진화하지 않는다');
  });

  test(`${gen}세대 우파가 시즌 경험치로 Lv.20이 되어도 진화 루프가 끝난다`, () => {
    const { p } = wooper(gen, dex, 19);
    p.xp = 0;
    /* 수정 전에는 이 호출이 끝나지 않았다. vm 시간 제한으로 테스트 자체가 멈추지 않게 한다. */
    context.__wooper = p;
    vm.runInContext('__PPL_TEST__.grantExperience(__wooper, 400, 1)', context, { timeout: 5000 });
    assert.ok(p.level >= 20, `Lv.${p.level}`);
    assert.equal(+p.dex, to);
    assert.equal(p.evolutionHistory.length, 1);
  });
}

test('어떤 종·구단 세대에서도 같은 종으로 "진화"하거나 3번 이상 연속 진화하지 않는다', () => {
  const save = E.starterState();
  E.setState(save);
  const bad = [];
  for (const club of save.clubs) {
    for (const [id, o] of E.DEX) {
      let p;
      try { p = E.makePlayer(E.toSpec(o, club.generation), club, 50); } catch (e) { continue; }
      club.players = [p];
      const seen = [+p.dex];
      let k = 0;
      while (k < 6 && E.evolvePlayer(p, 1)) { k++; seen.push(+p.dex); }
      if (k >= 3 || new Set(seen).size !== seen.length) bad.push(`${club.generation}세대 ${o.name}(${id}): ${seen.join('>')}`);
    }
    club.players = [];
  }
  assert.equal(bad.join('\n'), '');
});
