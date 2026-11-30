/* Battle-action prediction helpers used by move-selection heuristics. */
globalThis.PPL_BATTLE_AI = Object.freeze({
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
  }
});
