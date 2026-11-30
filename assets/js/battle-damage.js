/* Generation 9 integer damage helpers (Pokémon Showdown-style 12-bit modifier math). */
globalThis.PPL_BATTLE_DAMAGE = Object.freeze({
  modify(value, multiplier) {
    const mod = Math.trunc(multiplier * 4096);
    return Math.floor((Math.trunc(value * mod) + 2048) / 4096);
  },
  chain(previous, next) {
    const prev = Math.trunc(previous * 4096);
    const mod = Math.trunc(next * 4096);
    return Math.floor((prev * mod + 2048) / 4096) / 4096;
  },
  applyModifiers(value, multipliers) {
    let chained = 1;
    for (const multiplier of multipliers) {
      if (multiplier !== 1) chained = this.chain(chained, multiplier);
    }
    return this.modify(value, chained);
  },
  randomRoll(random = Math.random) {
    return 85 + Math.floor(random() * 16);
  },
  applyRandomRoll(damage, roll) {
    return Math.floor(damage * roll / 100);
  },
  spreadTargetCount(attacker, move, env, allAdjacentMoves, hasAbility = (pokemon, ability) => pokemon.ability === ability) {
    if (!env || !env.teams || !attacker || !move) return 1;
    const active = side => (env.teams[side] || []).slice(0, 2).filter(p => p && p.hpNow > 0);
    let count = active(1 - attacker.s).length;
    if (allAdjacentMoves && allAdjacentMoves.has(move.n)) {
      count += active(attacker.s).filter(p => p !== attacker && !hasAbility(p, "텔레파시")).length;
    }
    return count;
  },
});
