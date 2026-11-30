import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const context = vm.createContext({});
vm.runInContext(readFileSync(new URL("../assets/js/battle-log.js", import.meta.url), "utf8"), context);
const dedupeFaints = context.PPL_BATTLE_LOG.dedupeFaints;

test("faint log is announced once while preserving damage and replacement details", () => {
  const log = [
    "찌르호크은(는) 울퉁불퉁멧에 닿아 31 피해를 입었다.",
    "찌르호크 전투불능!",
    "찌르호크은(는) 이판사판태클의 반동으로 45 피해를 입었다.",
    "찌르호크 전투불능!",
    "찌르호크은(는) 전투불능! 파이어로이(가) 빈자리에 나왔다.",
  ];
  assert.deepEqual(
    Array.from(dedupeFaints(log, [{ name: "찌르호크" }, { name: "파이어로" }])),
    [
      "찌르호크은(는) 울퉁불퉁멧에 닿아 31 피해를 입었다.",
      "찌르호크 전투불능!",
      "찌르호크은(는) 이판사판태클의 반동으로 45 피해를 입었다.",
      "파이어로이(가) 빈자리에 나왔다.",
    ],
  );
});

test("keeps faint notices for distinct combatants and first replacement faint", () => {
  const log = [
    "찌르호크은(는) 전투불능! 파이어로이(가) 빈자리에 나왔다.",
    "루카리오 전투불능!",
  ];
  assert.deepEqual(
    Array.from(dedupeFaints(log, [{ name: "찌르호크" }, { name: "루카리오" }, { name: "파이어로" }])),
    log,
  );
});
