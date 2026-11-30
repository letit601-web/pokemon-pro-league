/* Keep one explicit faint notice per combatant, without hiding replacement details. */
globalThis.PPL_BATTLE_LOG = Object.freeze({
  dedupeFaints(entries, combatants) {
    const names = [...new Set(combatants.map(p => p?.name).filter(Boolean))]
      .sort((a, b) => b.length - a.length);
    const announced = new Set();
    const result = [];
    for (const entry of entries) {
      let line = String(entry);
      let matched = false;
      for (const name of names) {
        const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        const prefix = new RegExp("^" + escaped + "(?:은\\(는\\)|이\\(가\\))? 전투불능!\\s*");
        const match = line.match(prefix);
        if (!match) continue;
        matched = true;
        if (announced.has(name)) {
          line = line.slice(match[0].length);
          if (!line.includes("빈자리에 나왔다.")) break;
        } else {
          announced.add(name);
        }
        break;
      }
      if (!matched || line) result.push(line);
    }
    return result;
  }
});
