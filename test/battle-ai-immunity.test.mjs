import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const root = process.cwd();
const source = fs.readFileSync(path.join(root, 'assets/js/battle-ai.js'), 'utf8');
const app = fs.readFileSync(path.join(root, 'assets/js/app.js'), 'utf8');

function loadAI() {
  const sandbox = { Math };
  vm.createContext(sandbox);
  vm.runInContext(source, sandbox);
  return sandbox.PPL_BATTLE_AI;
}

test('spread attacks are rejected when every opponent is immune', () => {
  const ai = loadAI();
  assert.equal(ai.skipSpreadMoveWhenNoEffectiveTargets([
    { eff: 0 }, { eff: 0 }
  ]), true);
  assert.equal(ai.skipSpreadMoveWhenNoEffectiveTargets([
    { eff: 0 }, { eff: 0.5 }
  ]), false);
  assert.equal(ai.skipSpreadMoveWhenNoEffectiveTargets([
    { eff: 2 }, { eff: 1 }
  ]), false);
});

test('single-target moves and missing target data are not incorrectly rejected', () => {
  const ai = loadAI();
  assert.equal(ai.skipSpreadMoveWhenNoEffectiveTargets([{ eff: 0 }]), true);
  assert.equal(ai.skipSpreadMoveWhenNoEffectiveTargets([]), false);
  assert.equal(ai.skipSpreadMoveWhenNoEffectiveTargets(null), false);
});

test('battle move selection skips an all-immune spread move before scoring it', () => {
  assert.match(app, /if\(spread&&globalThis\.PPL_BATTLE_AI\?\.skipSpreadMoveWhenNoEffectiveTargets\(vals\)\)continue/);
});

test('queued single-target actions follow the replacement in the original battle slot', () => {
  const ai = loadAI();
  const original = { hpNow: 0 };
  const replacement = { hpNow: 80 };
  const other = { hpNow: 70 };
  assert.equal(ai.resolveActionTarget(original, 0, [replacement, other]), replacement);
});

test('queued actions keep a living active target and safely fall back when its slot is gone', () => {
  const ai = loadAI();
  const target = { hpNow: 50 };
  const fallback = { hpNow: 60 };
  assert.equal(ai.resolveActionTarget(target, 0, [target, fallback]), target);
  assert.equal(ai.resolveActionTarget({ hpNow: 0 }, 8, [fallback]), fallback);
  assert.equal(ai.resolveActionTarget({ hpNow: 0 }, 0, []), null);
});

test('the action loop refreshes stale single-target references before resolving the move', () => {
  assert.match(app, /resolveActionTarget\(x\.c\.t,x\.c\._slot,foes\)/);
});

test('observed item and ability immunities are remembered for the same opponent', () => {
  const ai = loadAI();
  const env = {};
  const target = { id: 'opponent-1', hpNow: 100, ability: '부유', item: null, type: ['전기', '고스트'] };
  const move = { n: '지진', t: '땅' };
  assert.equal(ai.rememberImmunity(env, target, move), true);
  assert.equal(ai.knowsImmunity(env, target, move), true);
});

test('remembered immunity expires when the relevant item, ability, or typing changes', () => {
  const ai = loadAI();
  const env = {};
  const target = { id: 'opponent-2', ability: null, item: '풍선', type: ['물'] };
  const move = { n: '지진', t: '땅' };
  ai.rememberImmunity(env, target, move);
  assert.equal(ai.knowsImmunity(env, target, move), true);
  target.item = null;
  assert.equal(ai.knowsImmunity(env, target, move), false);
  target.item = '풍선';
  target.type = ['물', '비행'];
  assert.equal(ai.knowsImmunity(env, target, move), false);
});

test('move selection consults learned immunity and battle execution records observed immunity', () => {
  assert.match(app, /knowsImmunity\(env,t,m\)&&immune\(t,m\)/);
  assert.match(app, /rememberImmunity\(env,d,m\)/);
  assert.match(app, /_aiMemory:new Map\(\)/);
});

test('double-battle coordination checks for a likely KO before redirecting the partner', () => {
  assert.match(app, /function coordinateDoubleTarget\(A,foes,env,acts,s\)/);
  assert.match(app, /firstExpected<target\.hpNow\*1\.08/);
  assert.match(app, /if\(best\)second\.c\.t=best\.target/);
  assert.match(app, /coordinateFocusPunch\(A,foes,env,acts,s\);coordinateDoubleTarget\(A,foes,env,acts,s\)/);
});

test('double-battle target coordination avoids spread, forced, and locked actions', () => {
  assert.match(app, /!a\.c\.m\.a&&!a\.c\.forced&&!a\.u\.lock&&!a\.u\.chargeMove&&!a\.u\.rampage/);
  assert.match(app, /if\(first\.pr===second\.pr&&!!first\.qd===!!second\.qd&&!!first\.stl===!!second\.stl&&speed\(first\)===speed\(second\)\)return/);
});

test('weather setup is rewarded only when active allies can benefit from it', () => {
  const ai = loadAI();
  const move = { fx: 'wx,rain' };
  const team = [{ types: ['물'], moves: [{ type: '물', category: 's' }] }];
  const foes = [{ speed: 100 }];
  assert.ok(ai.teamSetupMoveBonus({ move, team, foes }) > 0);
  assert.equal(ai.teamSetupMoveBonus({ move, team, foes, weatherId: 'rain' }), -80);
  assert.ok(ai.teamSetupMoveBonus({ move, team: [{ types: [], moves: [{ type: '불꽃', category: 's' }] }], foes }) < 0);
});

test('sand and snow setup value reflects active allies defensive typing', () => {
  const ai = loadAI();
  const foes = [{ speed: 100 }];
  assert.ok(ai.teamSetupMoveBonus({ move: { fx: 'wx,sand' }, team: [{ types: ['바위'], moves: [] }], foes }) > 0);
  assert.ok(ai.teamSetupMoveBonus({ move: { fx: 'wx,snow' }, team: [{ types: ['얼음'], moves: [] }], foes }) > 0);
});

test('trick room is favored for slower allies and avoided when it would reverse a useful room', () => {
  const ai = loadAI();
  const move = { fx: 'tr' };
  const foes = [{ speed: 110 }, { speed: 120 }];
  assert.ok(ai.teamSetupMoveBonus({ move, team: [{ speed: 50 }, { speed: 60 }], foes }) > 0);
  assert.ok(ai.teamSetupMoveBonus({ move, team: [{ speed: 130 }, { speed: 140 }], foes }) < 0);
  assert.ok(ai.teamSetupMoveBonus({ move, team: [{ speed: 130 }, { speed: 140 }], foes, trickRoomActive: true }) > 0);
  assert.equal(ai.teamSetupMoveBonus({ move, team: [{ speed: 50 }, { speed: 60 }], foes, trickRoomActive: true }), -42);
});

test('move selection adds the team setup synergy score to weather and trick room choices', () => {
  assert.match(app, /teamSetupMoveBonus\(\{move:m,team:/);
  assert.match(app, /utility=moveUtility\(u,m,validTargets,env\)\+\(m\.n==="봉인"\?imprisonUtility\(u,foes\):0\)\+teamSetupBonus/);
});
