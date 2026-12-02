/* Battle-action prediction helpers used by move-selection heuristics. */
globalThis.PPL_BATTLE_AI = Object.freeze({
  rememberImmunity(env, target, move) {
    if (!env || !target || !move || !move.n) return false;
    if (!(env._aiMemory instanceof Map)) env._aiMemory = new Map();
    const key = target.id ?? target;
    let learned = env._aiMemory.get(key);
    if (!learned) {
      learned = new Map();
      env._aiMemory.set(key, learned);
    }
    learned.set(move.n, {
      moveType: move.t,
      ability: target.ability || null,
      item: target.item || null,
      types: [...(target.type || [])]
    });
    return true;
  },
  knowsImmunity(env, target, move) {
    if (!env || !(env._aiMemory instanceof Map) || !target || !move) return false;
    const key = target.id ?? target;
    const learned = env._aiMemory.get(key);
    const fact = learned && learned.get(move.n);
    if (!fact || fact.moveType !== move.t) return false;
    if (fact.ability !== (target.ability || null) || fact.item !== (target.item || null)) return false;
    const currentTypes = target.type || [];
    return fact.types.length === currentTypes.length
      && fact.types.every((type, index) => type === currentTypes[index]);
  },
  skipSpreadMoveWhenNoEffectiveTargets(targetResults) {
    // Never spend a turn on a spread attack that cannot damage any opponent.
    // This also prevents repeated Earthquake into Flying / Levitate / Air Balloon teams.
    return Array.isArray(targetResults)
      && targetResults.length > 0
      && targetResults.every(result => !(Number(result?.eff) > 0));
  },
  resolveActionTarget(target, slot, activeTargets) {
    if (!Array.isArray(activeTargets)) return target || null;
    if (target && target.hpNow > 0 && activeTargets.includes(target)) return target;

    // A target may faint or switch after actions were queued at turn start.
    // Prefer the active replacement in the original battle slot, not an arbitrary first target.
    if (Number.isInteger(slot) && slot >= 0) {
      const replacement = activeTargets[slot];
      if (replacement && replacement.hpNow > 0) return replacement;
    }
    return activeTargets.find(pokemon => pokemon && pokemon.hpNow > 0) || null;
  },
  teamSetupMoveBonus({ move, team = [], foes = [], trickRoomActive = false, weatherId = null } = {}) {
    if (!move || !Array.isArray(team) || !Array.isArray(foes) || !foes.length) return 0;
    const [effect, setting] = String(move.fx || "").split(",");
    if (effect === "wx") {
      if (weatherId === setting) return -80;
      const valueByWeather = {
        sun: { "불꽃": 19, "물": -12 },
        rain: { "물": 19, "불꽃": -12 },
        sand: {},
        snow: {}
      };
      const values = valueByWeather[setting];
      if (!values) return 0;
      let score = 0;
      for (const member of team) {
        const types = Array.isArray(member?.types) ? member.types : [];
        const moves = Array.isArray(member?.moves) ? member.moves : [];
        if (setting === "sand") {
          if (types.some(type => ["바위", "땅", "강철"].includes(type))) score += 12;
          else score -= 5;
          continue;
        }
        if (setting === "snow") {
          if (types.includes("얼음")) score += 16;
          continue;
        }
        const counts = moves.filter(candidate => candidate && candidate.category !== "x");
        for (const candidate of counts) {
          score += values[candidate.type] || 0;
          if (setting === "sun" && ["솔라빔", "솔라블레이드"].includes(candidate.name)) score += 12;
          if (setting === "rain" && ["번개", "폭풍"].includes(candidate.name)) score += 7;
        }
      }
      return Math.max(-35, Math.min(55, score));
    }
    if (effect === "tr") {
      const ownSpeeds = team.map(member => Number(member?.speed)).filter(speed => Number.isFinite(speed) && speed > 0);
      const foeSpeeds = foes.map(member => Number(member?.speed)).filter(speed => Number.isFinite(speed) && speed > 0);
      if (!ownSpeeds.length || !foeSpeeds.length) return 0;
      const average = values => values.reduce((sum, speed) => sum + speed, 0) / values.length;
      const difference = average(ownSpeeds) - average(foeSpeeds);
      if (!trickRoomActive) return difference < -10 ? Math.min(42, 18 + Math.abs(difference) * 0.35) : difference > 10 ? -18 : 0;
      return difference > 10 ? Math.min(32, 14 + difference * 0.3) : -42;
    }
    return 0;
  },
  /* 0.67.100 트릭룸: 순풍은 턴 종료 때 1씩 줄어든다. 이번 턴이 마지막(남은 턴 1 이하)이면 트릭룸이 실제로 작동할 다음 턴에는 이미 사라져 있다. */
  tailwindSpeedFactor(turnsLeft, { upcoming = false } = {}) {
    const turns = Number(turnsLeft) || 0;
    return turns > (upcoming ? 1 : 0) ? 2 : 1;
  },
  speedEdge(friends = [], foes = [], { upcoming = false } = {}) {
    const factor = (entry) => (Number(entry?.tailwindTurns) || 0) > (upcoming ? 1 : 0) ? 2 : 1;
    const speedOf = (entry) => (Number(entry?.speed) || 0) * factor(entry);
    if (!Array.isArray(friends) || !Array.isArray(foes) || !friends.length || !foes.length) return 0;
    let total = 0;
    for (const friend of friends) {
      for (const foe of foes) {
        const own = speedOf(friend);
        const other = speedOf(foe);
        total += own > other ? 1 : own === other ? 0.5 : 0;
      }
    }
    return total / (friends.length * foes.length);
  },
  /* 트릭룸은 우선도 -7이라 항상 마지막에 움직인다. 설치자가 먼저 쓰러질 것 같거나, 순풍·날씨가 정리된 뒤의 속도로도 이미 선공이 우세하면 켜지 않는다. */
  trickRoomSetupBlocked({ trickRoomActive = false, upcomingEdge = 0, setterKoThreat = false } = {}) {
    if (trickRoomActive) return false;
    return Boolean(setterKoThreat) || Number(upcomingEdge) >= 0.55;
  },
  preferSecondaryAttack(statusMoveChance, attackStatusChance, damageFraction = 0) {
    const direct = Math.max(0, Math.min(1, Number(statusMoveChance) || 0));
    const proc = Math.max(0, Math.min(1, Number(attackStatusChance) || 0));
    const damage = Math.max(0, Math.min(1, Number(damageFraction) || 0));
    // Compare both choices on expected status value; the damaging move adds chip value too.
    return proc * (1 + damage) >= direct;
  },
  preferStatusAction(statusUtility, attackUtility, margin = 1.05) {
    const status = Math.max(0, Number(statusUtility) || 0);
    const attack = Math.max(0, Number(attackUtility) || 0);
    const required = Math.max(1, Number(margin) || 1.05);
    // Status moves must beat the best legal attack by a small margin to avoid overly passive turns.
    return status >= attack * required;
  },
  expectedRecoveryValue({ maxHp = 1, currentHp = maxHp, healAmount = 0, incomingDamage = 0, accuracy = 1, actionBeforeDamage = true, stayProbability = 1, valuePerHp = 0.4 } = {}) {
    const hp = Math.max(1, Number(maxHp) || 1);
    const current = Math.max(0, Math.min(hp, Number(currentHp) || 0));
    const heal = Math.max(0, Number(healAmount) || 0);
    const incoming = Math.max(0, Number(incomingDamage) || 0);
    const hit = Math.max(0, Math.min(1, Number(accuracy) || 0));
    const stay = Math.max(0, Math.min(1, Number(stayProbability) || 0));
    const scale = Math.max(0, Number(valuePerHp) || 0);
    if (current >= hp || heal <= 0 || (!actionBeforeDamage && incoming >= current)) return 0;
    const withoutHeal = Math.max(0, current - incoming);
    const withHeal = actionBeforeDamage ? Math.max(0, Math.min(hp, current + heal) - incoming) : Math.min(hp, current - incoming + heal);
    return Math.max(0, withHeal - withoutHeal) * hit * stay * scale;
  },
  expectedSwitchValue({ outgoingDamage = 0, incomingDamage = 0, currentHp = 0, maxHp = 1, entryDamage = 0, tacticalBonus = 0 } = {}) {
    const hp = Math.max(1, Number(maxHp) || 1);
    const ratio = Math.max(0, Math.min(1, Number(currentHp) / hp || 0));
    return (Number(outgoingDamage) || 0) - (Number(incomingDamage) || 0) * 0.92 + ratio * 18
      - (Number(entryDamage) || 0) * 0.72 + (Number(tacticalBonus) || 0);
  },
  expectedSetupValue({ boostValue = 0, currentHp = 1, maxHp = 1, incomingDamage = 0, horizon = 2, discount = 0.5 } = {}) {
    const value = Math.max(0, Number(boostValue) || 0);
    const hp = Math.max(1, Number(maxHp) || 1);
    const current = Math.max(0, Number(currentHp) || 0);
    const incoming = Math.max(0, Number(incomingDamage) || 0);
    const turns = Math.max(1, Math.min(4, Math.floor(Number(horizon) || 2)));
    const decay = Math.max(0, Math.min(1, Number(discount) || 0));
    const ratio = current / hp;
    if (!value || ratio < 0.25 || incoming >= current * 1.25) return 0;
    const survival = ratio > 0.78 ? 1 : ratio > 0.58 ? 0.82 : ratio > 0.4 ? 0.48 : 0.1;
    const pressure = incoming > current * 0.72 ? 0.22 : incoming > current * 0.48 ? 0.56 : 1;
    const horizonValue = Array.from({ length: turns }, (_, turn) => Math.pow(decay, turn)).reduce((sum, weight) => sum + weight, 0);
    return value * survival * pressure * horizonValue;
  },
  expectedAilmentValue({ status, outgoingDamage = 0, maxHp = 1, currentHp = maxHp, physical = false, speedOrderShift = 0, toxic = false, sleepTalk = false, earlyBird = false, fireThaw = false, burnBoostsAttack = false, poisonHeals = false, residualBlocked = false, accuracy = 1, strategicFactor = 1, stayProbability = 1, horizon = 3, discount = 0.85 } = {}) {
    const threat = Math.max(0, Number(outgoingDamage) || 0);
    const hp = Math.max(1, Number(maxHp) || 1);
    const hit = Math.max(0, Math.min(1, Number(accuracy) || 0));
    const strategy = Math.max(0.5, Math.min(1.75, Number(strategicFactor) || 1));
    const stay = Math.max(0, Math.min(1, Number(stayProbability) || 0));
    const turns = Math.max(1, Math.min(5, Math.floor(Number(horizon) || 3)));
    const decay = Math.max(0, Math.min(1, Number(discount) || 0));
    const orderShift = Math.max(-1, Math.min(1, Number(speedOrderShift) || 0));
    let value = 0, remainingHp = Math.max(0, Number(currentHp) || hp);
    const sleepDurations = earlyBird ? [0, 1, 1] : [1, 2, 3];
    const confusionDurations = [2, 3, 4, 5];
    for (let turn = 0; turn < turns; turn++) {
      const weight = Math.pow(decay, turn) * Math.pow(stay, turn + 1);
      if (status === "slp") {
        const blocked = sleepDurations.filter(duration => duration > turn).length / sleepDurations.length;
        value += threat * blocked * (sleepTalk ? 0.55 : 1) * weight;
      } else if (status === "frz") {
        if (!fireThaw) value += threat * Math.pow(0.8, turn + 1) * weight;
      } else if (status === "par") {
        value += threat * Math.max(0, 0.25 + orderShift * 0.18) * weight;
      } else if (status === "brn") {
        value += (physical ? threat * (burnBoostsAttack ? -0.5 : 0.5) : 0) * weight;
        const residual = residualBlocked ? 0 : Math.min(remainingHp, hp / 16);
        value += residual * weight;
        remainingHp -= residual;
      } else if (status === "psn") {
        const residual = residualBlocked ? 0 : hp * (toxic ? (turn + 1) / 16 : 1 / 8);
        if (poisonHeals) value -= Math.min(Math.max(0, hp - remainingHp), residual) * weight;
        else {
          const damage = Math.min(remainingHp, residual);
          value += damage * weight;
          remainingHp -= damage;
        }
      } else if (status === "cnf") {
        const confused = confusionDurations.filter(duration => duration > turn).length / confusionDurations.length;
        value += (threat / 3 + hp * 0.12 / 3) * confused * weight;
      }
    }
    return Math.max(0, value * hit * strategy);
  },
  encoreLocksStatusMove(target, moveDex) {
    if (!target?.encore || target.encore.t <= 0) return false;
    return moveDex[target.encore.n]?.c === "x";
  },
  applyAilWithFeedback(target, status, log, terrain, bad, applyAil) {
    const previousLength = log.length;
    const applied = applyAil(target, status, log, terrain, bad);
    if (!applied && log.length === previousLength) {
      log.push(target.name + "에게는 효과가 없었다!");
    }
    return applied;
  },
  recordStatDropThisTurn(pokemon, env) {
    if (pokemon && env?.turn) pokemon.lowTurn = env.turn;
  },
  resolveRedirectTarget(move, target, foes, followMe, noRedirect, hasAbility) {
    if (!Array.isArray(foes)) return target;
    if (!noRedirect && followMe && followMe.hpNow > 0 && foes.includes(followMe)) return followMe;
    if (!noRedirect && move && move.c !== "x") {
      const ability = move.t === "전기" ? "피뢰침" : move.t === "물" ? "마중물" : null;
      const redirector = ability && foes.find(p => p && p.hpNow > 0 && typeof hasAbility === "function" && hasAbility(p, ability));
      if (redirector) return redirector;
    }
    return target;
  },
  schoolingFormBaseStats(baseStats, school) {
    const base = { ...(baseStats || { hp: 45, atk: 20, def: 20, spa: 25, spd: 25, spe: 40 }) };
    return school ? { ...base, atk: 140, def: 130, spa: 140, spd: 135, spe: 30 } : base;
  },
  drainMoveBonus(user, targets, projectedDamage, hitChances, drainRate, bigRoot = false, liquidOoze = []) {
    if (!user || !Array.isArray(targets) || !drainRate) return 0;

    const multiplier = drainRate * (bigRoot ? 1.3 : 1);
    let missingHp = Math.max(0, user.stats.hp - user.hpNow);
    let value = 0;
    targets.forEach((target, index) => {
      if (!target || target.hpNow <= 0) return;
      const damage = Math.min(target.hpNow, Math.max(0, Number(projectedDamage[index]) || 0));
      const accuracy = Math.max(0, Math.min(1, Number(hitChances[index]) || 0));
      const amount = damage * multiplier * accuracy;
      if (liquidOoze[index]) {
        value -= amount * 0.75;
      } else {
        const healing = Math.min(missingHp, amount);
        // Recovery is useful, but should not routinely outweigh a substantially stronger attack.
        value += healing * 0.75;
        missingHp -= healing;
      }
    });
    return value;
  },
  compoundStatusMove(pokemon, moveDex) {
    const priority = { slp: 3, par: 2, psn: 1 };
    return (pokemon.learned || []).map(name => moveDex[name])
      .filter(move => move && move.c === "x" && priority[move.fx] && move.q < 100)
      .sort((a, b) => (priority[b.fx] - priority[a.fx]) || (b.q - a.q))[0] || null;
  },
  filterAllowedMoves(moveNames, allowedMoves) {
    if (!allowedMoves) return moveNames;
    const allowed = new Set(allowedMoves);
    return moveNames.filter(name => allowed.has(name));
  },
  retainLegalMoves(pokemon, allowedMoves) {
    const allowed = new Set(allowedMoves);
    let changed = false;
    for (const key of ["moves", "learned", "lockedMoves"]) {
      if (!Array.isArray(pokemon[key])) continue;
      const retained = pokemon[key].filter(move => allowed.has(move));
      if (retained.length !== pokemon[key].length) changed = true;
      pokemon[key] = retained;
    }
    return changed;
  },
  /* 앵콜로 묶인 방어/가드 기술이 이번 턴 공격을 막을 확률(0~1).
     - 방어 계열(prot)에 묶임: 연속 방어(prot2)면 이번 턴 실패하므로 0, 아니면 1.
       관통 기술(페인트 등)은 호출 쪽에서 제외한다.
     - 와이드가드(wg)에 묶임: 범위기만 1, 단일 대상은 0(단일 대상은 와이드가드를 뚫는다).
     - 퀵가드(qg)에 묶임: 우선도 기술만 1.
     앵콜이 없으면 0을 반환한다. 일반적인 "방어를 쓸지도 모른다"는 예측은 하지 않는다.
     과잉 할인으로 AI가 공격을 포기하는 것을 막기 위함이다. */
  protectBlockChance(target, moveDex, { spread = false, priority = 0 } = {}) {
    if (!target?.encore || target.encore.t <= 0 || !moveDex) return 0;
    const locked = moveDex[target.encore.n];
    if (!locked) return 0;
    const fx = String(locked.fx || "").split(",")[0];
    const isProtect = fx === "prot" || locked.n === "토치카";
    if (isProtect) return target.prot2 ? 0 : 1;
    if (fx === "wg") return spread ? 1 : 0;
    if (fx === "qg") return Number(priority) > 0 ? 1 : 0;
    return 0;
  }
});
