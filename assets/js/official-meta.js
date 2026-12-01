/* PPL 공식 메타 비교 — 공식 VGC 더블배틀 메타 리스트와 게임 내 기술 기록실(moveBook) 통계를 비교한다.
 * 순수 로직만 둔다(DOM·저장소 접근 없음). app.js의 기술 기록실 화면에서 사용한다.
 * 공식 리스트는 사용자가 제공한 공식 통계 기반 탑30+ 분류(5개 분류, 34종)를 그대로 옮겼다.
 * 공식명과 게임 내 이름이 다른 2종(속이다→속이기, 얼다바람→얼어붙은바람)은
 * 게임 내 이름으로 통계를 조회하고 화면에서는 두 이름을 함께 표기한다.
 * 0.67.140: 봉인(Imprison)은 앵콜(Encore)과 다른 기술이다. 이전 판은 둘을 같은 기술로 묶어
 * 앵콜 사용 횟수를 봉인 통계로 표시하고, 실제로는 게임에 없던 기술을 "보통" 채용으로 오판했다. */
globalThis.PPL_OFFICIAL_META = (() => {
  "use strict";
  /* [공식 이름, 게임 내 이름] */
  const CATS = [
    { id: "must", label: "필수의 영역", moves: [["방어", "방어"], ["판별", "판별"], ["속이다", "속이기"]] },
    { id: "control", label: "순위 제어·필드 전개", moves: [["순풍", "순풍"], ["트릭룸", "트릭룸"], ["날따름", "날따름"], ["분노가루", "분노가루"], ["사이드체인지", "사이드체인지"], ["도발", "도발"], ["봉인", "봉인"], ["와이드가드", "와이드가드"]] },
    { id: "debuff", label: "디버프·유틸리티", moves: [["얼다바람", "얼어붙은바람"], ["바크아웃", "바크아웃"], ["유턴", "유턴"], ["볼트체인지", "볼트체인지"], ["탁류", "탁류"], ["페인트", "페인트"], ["개척하기", "개척하기"]] },
    { id: "spread", label: "고위력 광역 공격", moves: [["스톤샤워", "스톤샤워"], ["열풍", "열풍"], ["골드러시", "골드러시"], ["눈보라", "눈보라"], ["지진", "지진"], ["분화", "분화"], ["해수스파우팅", "해수스파우팅"], ["하이퍼보이스", "하이퍼보이스"]] },
    { id: "support", label: "단일 견제·서포트", moves: [["버섯포자", "버섯포자"], ["탁쳐서떨구기", "탁쳐서떨구기"], ["도우미", "도우미"], ["꽃가루경단", "꽃가루경단"], ["수류연타", "수류연타"], ["암흑강타", "암흑강타"], ["신속", "신속"], ["도깨비불", "도깨비불"]] },
  ];
  const GAME_NAMES = new Set(CATS.flatMap(c => c.moves.map(m => m[1])));
  const FIELDS = ["uses", "hits", "misses", "damage", "kos", "battles", "wins"];

  /* 게임 내 사용 순위 기준 판정: 30위 이내=메타 일치, 100위 이내=보통, 그 아래=과소 채용 */
  function verdict(rank, uses) {
    if (!uses) return "미사용";
    if (rank <= 30) return "메타 일치";
    if (rank <= 100) return "보통";
    return "과소 채용";
  }

  /* bucket: moveBook의 all 또는 시즌별 버킷 {기술명: {uses,hits,misses,damage,kos,battles,wins}} */
  function compare(bucket) {
    const src = bucket || {};
    const entries = Object.entries(src).filter(([, z]) => z && (z.uses || 0) > 0)
      .sort((a, b) => (b[1].uses || 0) - (a[1].uses || 0));
    const tot = entries.reduce((n, [, z]) => n + (z.uses || 0), 0) || 1;
    const rankOf = new Map(entries.map(([n], i) => [n, i + 1]));
    const rows = [];
    for (const c of CATS) for (const [official, game] of c.moves) {
      const z = src[game] || {};
      const uses = z.uses || 0;
      const rank = rankOf.get(game) || null;
      rows.push({
        cat: c.label, official, game,
        uses, share: uses / tot * 100,
        rank, battles: z.battles || 0,
        winRate: (z.battles || 0) > 0 ? (z.wins || 0) / z.battles * 100 : null,
        verdict: verdict(rank || Infinity, uses),
      });
    }
    const outside = entries.filter(([n]) => !GAME_NAMES.has(n)).slice(0, 10)
      .map(([n, z], i) => ({
        rank: i + 1, name: n, uses: z.uses || 0, share: (z.uses || 0) / tot * 100,
        battles: z.battles || 0,
        winRate: (z.battles || 0) > 0 ? (z.wins || 0) / z.battles * 100 : null,
      }));
    return {
      rows, total: rows.length,
      inTop30: rows.filter(r => r.rank && r.rank <= 30).length,
      unused: rows.filter(r => !r.uses).length,
      under: rows.filter(r => r.verdict === "과소 채용").length,
      outside, totalUses: tot,
    };
  }

  /* 가져오기 파일 검증: 알려진 숫자 필드만 허용해 임의 객체 주입을 막는다 */
  function isValidBook(o) {
    if (!o || typeof o !== "object" || Array.isArray(o)) return false;
    const bucketOk = b => b && typeof b === "object" && !Array.isArray(b) &&
      Object.values(b).every(z => z && typeof z === "object" && !Array.isArray(z) &&
        FIELDS.every(f => z[f] === undefined || (typeof z[f] === "number" && Number.isFinite(z[f]) && z[f] >= 0)));
    if (!bucketOk(o.all)) return false;
    if (o.seasons !== undefined) {
      if (!o.seasons || typeof o.seasons !== "object" || Array.isArray(o.seasons)) return false;
      if (!Object.values(o.seasons).every(bucketOk)) return false;
    }
    return true;
  }

  /* 가져온 통계를 기존 기록에 합친다(숫자 필드만 더한다) */
  function mergeBook(target, incoming) {
    const mergeBucket = (dst, src) => {
      for (const [n, z] of Object.entries(src || {})) {
        const d = dst[n] || (dst[n] = { uses: 0, hits: 0, misses: 0, damage: 0, kos: 0, battles: 0, wins: 0 });
        for (const f of FIELDS) d[f] = (d[f] || 0) + (z[f] || 0);
      }
    };
    mergeBucket(target.all, incoming.all);
    target.seasons = target.seasons || {};
    for (const [s, b] of Object.entries(incoming.seasons || {})) {
      target.seasons[s] = target.seasons[s] || {};
      mergeBucket(target.seasons[s], b);
    }
    return target;
  }

  return { CATS, GAME_NAMES, FIELDS, compare, isValidBook, mergeBook, verdict };
})();
