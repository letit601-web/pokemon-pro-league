import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const root = process.cwd();
const aiSource = fs.readFileSync(path.join(root, 'assets/js/battle-ai.js'), 'utf8');
const appSource = fs.readFileSync(path.join(root, 'assets/js/app.js'), 'utf8');
const context = vm.createContext({});
vm.runInContext(aiSource, context);

test('status-causing attacks and status moves are compared by expected status plus chip value', () => {
  const chooseAttack = context.PPL_BATTLE_AI.preferSecondaryAttack;
  // Nuzzle: guaranteed paralysis on a 100%-accurate hit beats 90%-accurate Thunder Wave,
  // and contributes damage on top.
  assert.equal(chooseAttack(0.9, 1, 0.05), true);
  // A weak secondary chance should not displace a reliable status move by itself.
  assert.equal(chooseAttack(0.9, 0.3, 0.2), false);
  // Strong damage can justify a somewhat lower status chance.
  assert.equal(chooseAttack(0.9, 0.65, 0.4), true);
  // Equal status reliability is a tie; the app separately requires the attack to deal damage.
  assert.equal(chooseAttack(0.9, 0.9, 0.1), true);
  assert.equal(chooseAttack(0.9, 0.9, 0), true);
});

test('recovery and setup utilities value effective HP and safe future turns', () => {
  const { expectedRecoveryValue, expectedSetupValue, expectedSwitchValue } = context.PPL_BATTLE_AI;
  assert.equal(expectedRecoveryValue({ maxHp: 100, currentHp: 50, healAmount: 50 }), 20);
  assert.equal(expectedRecoveryValue({ maxHp: 100, currentHp: 95, healAmount: 50 }), 2);
  assert.equal(expectedRecoveryValue({ maxHp: 100, currentHp: 50, healAmount: 50, incomingDamage: 80 }), 8);
  assert.equal(expectedRecoveryValue({ maxHp: 100, currentHp: 20, healAmount: 50, incomingDamage: 20, actionBeforeDamage: false }), 0);
  assert.equal(expectedRecoveryValue({ maxHp: 100, currentHp: 100, healAmount: 50 }), 0);
  assert.ok(expectedSetupValue({ boostValue: 30, currentHp: 100, maxHp: 100 }) > 30);
  assert.equal(expectedSetupValue({ boostValue: 30, currentHp: 20, maxHp: 100 }), 0);
  assert.equal(expectedSetupValue({ boostValue: 30, currentHp: 100, maxHp: 100, incomingDamage: 130 }), 0);
  assert.ok(expectedSetupValue({ boostValue: 30, currentHp: 100, maxHp: 100, incomingDamage: 80 }) < expectedSetupValue({ boostValue: 30, currentHp: 100, maxHp: 100 }));
  assert.equal(expectedSwitchValue({ outgoingDamage: 50, incomingDamage: 100, currentHp: 50, maxHp: 100, entryDamage: 20, tacticalBonus: 5 }), -42.4);
  assert.ok(expectedSwitchValue({ outgoingDamage: 70, incomingDamage: 0, currentHp: 100, maxHp: 100 }) > expectedSwitchValue({ outgoingDamage: 40, incomingDamage: 100, currentHp: 50, maxHp: 100 }));
});

test('ailment value forecasts a short discounted horizon using battle status mechanics', () => {
  const value = context.PPL_BATTLE_AI.expectedAilmentValue;
  const exact = args => Math.round(value({ ...args, discount: 1 }) * 100) / 100;
  assert.equal(exact({ status: 'slp', outgoingDamage: 40 }), 80);
  assert.equal(exact({ status: 'slp', outgoingDamage: 40, earlyBird: true }), 26.67);
  assert.equal(exact({ status: 'slp', outgoingDamage: 40, sleepTalk: true }), 44);
  assert.equal(exact({ status: 'frz', outgoingDamage: 40 }).toFixed(2), '78.08');
  assert.equal(exact({ status: 'frz', outgoingDamage: 40, fireThaw: true }), 0);
  assert.equal(exact({ status: 'par', outgoingDamage: 40, speedOrderShift: 1 }), 51.6);
  assert.equal(exact({ status: 'par', outgoingDamage: 40, speedOrderShift: -1 }), 8.4);
  assert.equal(exact({ status: 'brn', outgoingDamage: 40, maxHp: 100, physical: true }), 78.75);
  assert.equal(exact({ status: 'brn', outgoingDamage: 40, maxHp: 100, physical: false }), 18.75);
  assert.equal(exact({ status: 'brn', outgoingDamage: 40, maxHp: 100, physical: true, burnBoostsAttack: true }), 0);
  assert.equal(exact({ status: 'brn', outgoingDamage: 40, maxHp: 100, physical: true, residualBlocked: true }), 60);
  assert.equal(exact({ status: 'psn', maxHp: 100 }), 37.5);
  assert.equal(exact({ status: 'psn', maxHp: 100, poisonHeals: true }), 0);
  assert.equal(exact({ status: 'psn', maxHp: 100, residualBlocked: true }), 0);
  assert.equal(exact({ status: 'psn', maxHp: 100, toxic: true, horizon: 4 }), 62.5);
  assert.equal(exact({ status: 'psn', maxHp: 100, currentHp: 10 }), 10);
  assert.equal(exact({ status: 'psn', maxHp: 100, accuracy: 0.5 }), 18.75);
  assert.equal(exact({ status: 'cnf', outgoingDamage: 40, maxHp: 100 }).toFixed(2), '47.67');
  assert.ok(value({ status: 'slp', outgoingDamage: 40, stayProbability: 0.5 }) < value({ status: 'slp', outgoingDamage: 40, stayProbability: 1 }));
});

test('direct status actions only beat attacks when their tactical utility is higher', () => {
  const preferStatus = context.PPL_BATTLE_AI.preferStatusAction;
  assert.equal(preferStatus(90, 80), true);
  assert.equal(preferStatus(90, 90), false);
  assert.equal(preferStatus(90, 100), false);
  assert.equal(preferStatus(110, 100), true);
});

test('status picker yields to a usable damaging move with a comparable secondary status', () => {
  assert.match(appSource, /function secondaryAttackCoversStatus\(u,statusMove,target,foes,env\)/);
  assert.match(appSource, /sc\.a!==status/);
  assert.match(appSource, /statusBlocked\(status,target\)/);
  assert.match(appSource, /preferSecondaryAttack\(directChance,attackChance,damageFraction\)/);
  assert.match(appSource, /secondaryAttackCoversStatus\(u,best\.m,target,foes,env\)\)return null/);
  assert.match(appSource, /expectedAilmentValue\(\{/);
  assert.match(appSource, /expectedRecoveryValue\(\{/);
  assert.match(appSource, /expectedSetupValue\(\{/);
  assert.match(appSource, /expectedSwitchValue\(\{outgoingDamage:currentOut/);
  assert.match(appSource, /expectedSwitchValue\(\{outgoingDamage:out,incomingDamage:risk/);
  assert.match(appSource, /MV\[n\]\.fx\.split\("[,]"\)\.slice\(1\)\.every/);
  assert.match(appSource, /const hasBench=!!\(targetTeam/);
  assert.match(appSource, /accuracy,strategicFactor,stayProbability/);
  assert.match(appSource, /preferStatusAction\(statusUtility,ownChoice&&ownChoice\.v\|\|0\)/);
  // 0.67.138: 도발은 강공격이 가능해도 상대 전개를 끊는 선택지로 남긴다(강제 스킵 목록에서 제외)
  assert.match(appSource, /\["hazard","seed","b","t","wx","tn","ctr","baton","yawn","attract","substitute"\]\.includes\(f\)&&getStrongAtk\(\)/);
  assert.doesNotMatch(appSource, /\["hazard","seed","b","t","taunt","wx"/);
  assert.match(appSource, /"볼부비부비":\{"a":"par","c":100\}/);
});
