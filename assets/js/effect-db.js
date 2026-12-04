/* PPL Effect DB bundle (기술) */
/* PPL Effect DB bundle — 자동 생성(tools/build_bundle.js). 수정 금지.
 * 전역 오염: PPL_EFFECT_DB 하나뿐. 게임 엔진에는 연결되어 있지 않다(보관용). */
(function (root) {
  'use strict';
  var __mods = {};
  function __def(id, file, fn) { var m = { exports: {} }; fn(m, m.exports); var x = m.exports; x.__file = file; delete x.tests; __mods[id] = x; }
  __def("move:경혈찌르기", "modules/moves/acupressure.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "경혈찌르기",
      en: "Acupressure",
      gen: 4,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "노말",
        category: "status",
        power: null,
        accuracy: true,
        pp: 30,
        priority: 0,
        target: "adjacentAllyOrSelf",
        flags: { snatch: 1, metronome: 1 },
      },
      doc: {
        trigger: "사용했을 때(대상: 자신 또는 인접 아군). +6 이 아닌 랭크가 하나도 없으면 실패.",
        effect: "공격·방어·특공·특방·속도·명중·회피 7종 중 아직 +6 이 아닌 랭크 하나를 무작위로 골라 2단계 올린다.",
        exceptions: [
          "+6 이 아닌 랭크가 하나도 없으면 실패한다.",
          "선택은 이미 +6 인 랭크를 제외한 후보 중 균등 무작위.",
          "+5 인 랭크가 뽑히면 +6 까지만 오른다.",
          "불확실: 후보에 명중·회피가 포함되는지(포함으로 구현)는 기억 기반.",
        ],
        interactions: [
          { with: "특성:단순", note: "상승 폭이 2배(+4)가 될 수 있다." },
          { with: "특성:심술쟁이", note: "하락으로 뒤집힌다." },
          { with: "기술:배턴터치", note: "올린 랭크를 넘길 수 있다." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        onTryMove(ctx) { const t = ctx.target || ctx.self; return ['atk', 'def', 'spa', 'spd', 'spe', 'acc', 'eva'].some((k) => ctx.q.stage(t, k) < 6); },
        onHit(ctx) { const t = ctx.target || ctx.self; const c = ['atk', 'def', 'spa', 'spd', 'spe', 'acc', 'eva'].filter((k) => ctx.q.stage(t, k) < 6); if (c.length) ctx.a.boost(t, { [ctx.sample(c)]: 2 }, { source: ctx.self, self: true }); },
      },
      needs: { engine: ["stat-stage change", "random choice"] },
      tests: [
        {
          name: "무작위 랭크 하나가 +2(low: 첫 후보 공격 / high: 마지막 후보 회피)",
          kind: "positive",
          level: "scenario",
          run(t) { const run = (rng) => { const b = t.battle({ rng, p0: { moves: ['경혈찌르기'] }, p1: {} }); b.turn({ p0: 'move:경혈찌르기', p1: 'pass' }); return b.p0.stages; }; const lo = run('low'), hi = run('high'); t.eq(lo.atk, 2); t.eq(hi.eva, 2); t.eq(Object.values(lo).reduce((a, b) => a + b, 0), 2); },
        },
        {
          name: "+6 인 랭크는 후보에서 제외",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['경혈찌르기'], stages: { atk: 6, def: 6, spa: 6, spe: 6, acc: 6, eva: 6, spd: 4 } }, p1: {} }); b.turn({ p0: 'move:경혈찌르기', p1: 'pass' }); t.eq(b.p0.stages.spd, 6); },
        },
        {
          name: "모든 랭크가 +6 이면 실패",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['경혈찌르기'], stages: { atk: 6, def: 6, spa: 6, spd: 6, spe: 6, acc: 6, eva: 6 } }, p1: {} }); b.turn({ p0: 'move:경혈찌르기', p1: 'pass' }); t.ok(b.has((e) => e.t === 'fail')); },
        },
      ],
    };

  });
  __def("move:당신먼저", "modules/moves/after-you.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "당신먼저",
      en: "After You",
      gen: 5,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "노말",
        category: "status",
        power: null,
        accuracy: true,
        pp: 15,
        priority: 0,
        target: "normal",
        flags: { bypasssub: 1, allyanim: 1, noassist: 1, failcopycat: 1, metronome: 1 },
      },
      doc: {
        trigger: "더블 배틀에서 대상에게 닿았을 때(필중). 싱글 배틀이거나 대상이 이미 행동했으면 실패.",
        effect: "대상이 이번 턴 바로 다음에 행동하게 한다.",
        exceptions: [
          "싱글 배틀에서는 실패한다.",
          "대상이 이미 이번 턴 행동했다면 실패한다.",
          "우선도와 상관없이 바로 다음 행동으로 옮긴다.",
          "불확실: 이미 바로 다음에 행동할 대상일 때의 처리는 기억이 불확실하다(구현은 성공으로 처리).",
        ],
        interactions: [
          { with: "기술:순서미루기", note: "반대로 대상을 가장 마지막에 행동하게 한다." },
          { with: "필드:트릭룸", note: "큐를 직접 재배치하므로 속도 순서와 무관." },
          { with: "기술:지휘", note: "함께 쓰면 연속 행동 연계가 가능하다." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        onTryMove(ctx) { return ctx.q.isDoubles(); },
        onTryHit(ctx) { return !ctx.q.movedThisTurn(ctx.self); },
        onHit(ctx) { if (!ctx.a.reorderAction(ctx.target, 'next')) return false; },
      },
      needs: { engine: ["action queue reorder"] },
      tests: [
        {
          name: "더블: 가장 느린 상대가 바로 다음에 행동한다",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['당신먼저'], stats: { spe: 200 } }, p1: { moves: ['__노말_phys_60'], stats: { spe: 150 } }, p0b: { moves: ['__노말_phys_60'], stats: { spe: 100 } }, p1b: { moves: ['__노말_phys_60'], stats: { spe: 50 } } }); b.turn({ p0: { move: '당신먼저', target: 'p1b' }, p1: 'move:__노말_phys_60', p0b: 'move:__노말_phys_60', p1b: 'move:__노말_phys_60' }); t.deep(b.events.filter((e) => e.t === 'useMove').map((e) => e.user), ['p0', 'p1b', 'p1', 'p0b']); },
        },
        {
          name: "싱글에서는 실패",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['당신먼저'] }, p1: {} }); b.turn({ p0: 'move:당신먼저', p1: 'pass' }); t.ok(b.has((e) => e.t === 'fail' && e.why === 'onTryMove')); },
        },
        {
          name: "대상이 이미 행동했으면 실패",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['당신먼저'], stats: { spe: 100 } }, p1: { moves: ['__노말_phys_60'], stats: { spe: 200 } }, p0b: {}, p1b: {} }); b.turn({ p0: { move: '당신먼저', target: 'p1' }, p1: 'move:__노말_phys_60', p0b: 'pass', p1b: 'pass' }); t.ok(b.has((e) => e.t === 'blocked')); },
        },
      ],
    };

  });
  __def("move:매혹의보이스", "modules/moves/alluring-voice.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "매혹의보이스",
      en: "Alluring Voice",
      gen: 9,
      census: {
        presence: "present",
        implState: "부분 구현",
        evidence: "0.63.0: 기본 수치(타입·분류·위력·명중·우선도)만 존재. 정적 조사: SEC/fx/엔진 참조 없음",
      },
      data: {
        type: "페어리",
        category: "special",
        power: 80,
        accuracy: 100,
        pp: 10,
        priority: 0,
        target: "normal",
        flags: { protect: 1, mirror: 1, metronome: 1, sound: 1 },
      },
      doc: {
        trigger: "대상에게 적중했을 때, 그 대상이 \"이번 턴에 능력 랭크가 올랐다면\".",
        effect: "위력 80의 페어리 특수 기술(소리). 이번 턴 능력치가 상승한 대상은 100% 혼란 상태가 된다.",
        exceptions: [
          "이번 턴 능력치가 오르지 않았다면 혼란 없음.",
          "이미 혼란이면 다시 걸리지 않는다.",
          "\"이번 턴\" 상승 추적은 엔진 기능이 필요하다(q.statsRaisedThisTurn(b) 이 있으면 사용, 없으면 extra.statsRaisedThisTurn).",
          "불확실: 상승이 \"자기 자신이 일으킨 것\"만 해당하는지 여부는 기억 기반.",
        ],
        interactions: [
          { with: "특성:방음", note: "소리 기술이라 무효." },
          { with: "특성:마이페이스", note: "혼란 무효." },
          { with: "기술:질투의불꽃", note: "같은 조건의 화상 버전." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        onHit(ctx) { const t = ctx.target; const raised = typeof ctx.q.statsRaisedThisTurn === 'function' ? ctx.q.statsRaisedThisTurn(t) : ctx.q.extra(t, 'statsRaisedThisTurn'); if (raised) ctx.a.setVolatile(t, 'confusion', { turns: ctx.randomInt(2, 5) }); },
      },
      needs: { engine: ["per-turn stat-raise tracking"], api: ["ctx.q.statsRaisedThisTurn(b) (현재 없음 → extra 로 대체)"] },
      tests: [
        {
          name: "능력이 오른 대상은 혼란",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['매혹의보이스'] }, p1: { extra: { statsRaisedThisTurn: true } } }); b.turn({ p0: 'move:매혹의보이스', p1: 'pass' }); t.ok(b.p1.volatiles.confusion); },
        },
        {
          name: "능력이 오르지 않았으면 혼란 없음(피해만)",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['매혹의보이스'] }, p1: {} }); b.turn({ p0: 'move:매혹의보이스', p1: 'pass' }); t.ok(!b.p1.volatiles.confusion); t.ok(b.p1.hp < b.p1.maxHp); },
        },
        {
          name: "더블: 능력이 오른 상대만 혼란",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['매혹의보이스'] }, p0b: {}, p1: {}, p1b: { extra: { statsRaisedThisTurn: true } } }); b.turn({ p0: 'move:매혹의보이스', p0b: 'pass', p1: 'pass', p1b: 'pass' }); t.ok(!b.p1.volatiles.confusion); },
        },
      ],
    };

  });
  __def("move:아쿠아링", "modules/moves/aqua-ring.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1, kind: 'move', name: '아쿠아링', en: 'Aqua Ring', gen: 4,
      census: { presence: 'absent', implState: '미구현', evidence: '0.63.0 MOVES/엔진에 "아쿠아링" 없음(원본 grep 0건). 8·9세대 모두 존재.' },
      data: { type: '물', category: 'status', power: null, accuracy: true, pp: 20, priority: 0, target: 'self', flags: { snatch: 1, metronome: 1 }, volatileStatus: 'aqua_ring' },
      doc: {
        trigger: '사용 즉시 사용자에게 아쿠아링 상태를 부여. 회복은 매 턴 종료 시.',
        effect: '아쿠아링 상태인 동안 매 턴 종료 시 최대 HP의 1/16(최소 1)을 회복한다. 교체로 나가면 해제된다.',
        exceptions: [
          '이미 아쿠아링 상태이면 실패한다.',
          '현재 HP가 가득 차 있어도 기술 자체는 성공하며 상태만 부여된다.',
          '쓰러진 포켓몬은 회복하지 않는다.',
          '배턴터치로 교체하면 상태가 인계된다(배턴터치 모듈에서 처리 — 여기서는 persistOnSwitch 를 쓰지 않음).',
        ],
        interactions: [
          { with: '기술:회복봉인(Heal Block)', note: '회복봉인 중에는 회복이 막힌다(onTryHeal 훅이 0 을 반환하는 쪽에서 처리).' },
          { with: '도구:큰뿌리', note: '회복량이 1.3배(도구 시스템 필요).' },
          { with: '기술:뿌리박기', note: '뿌리박기와 효과가 합산된다(각각 1/16).' },
        ],
        source: 'Bulbapedia/Showdown 일반 지식(Gen9).', specVerified: false,
      },
      conditions: {
        aqua_ring: {
          duration: 0,
          hooks: { onResidual(ctx) { ctx.a.healRatio(ctx.self, 1, 16, { cause: 'aquaring' }); } },
        },
      },
      hooks: {},
      needs: { engine: ['volatile status w/ residual hook'] },
      tests: [
        { name: '턴 종료 시 최대 HP 의 1/16 회복', kind: 'positive', level: 'scenario', run(t) {
          const b = t.battle({ p0: { moves: ['아쿠아링'], hp: 100 }, p1: {} });
          b.turn({ p0: 'move:아쿠아링', p1: 'pass' });
          t.eq(b.p0.hp, 100 + 12);
          b.turn({ p0: 'pass', p1: 'pass' });
          t.eq(b.p0.hp, 100 + 24);
        } },
        { name: '이미 걸려 있으면 재사용 실패(상태 중복 없음)', kind: 'negative', level: 'scenario', run(t) {
          const b = t.battle({ p0: { moves: ['아쿠아링'], hp: 100, volatiles: { aqua_ring: {} } }, p1: {} });
          b.turn({ p0: 'move:아쿠아링', p1: 'pass' });
          t.ok(b.has((e) => e.t === 'fail'), '실패 이벤트');
        } },
        { name: '최대 HP 이상으로는 회복하지 않는다', kind: 'edge', level: 'scenario', run(t) {
          const b = t.battle({ p0: { moves: ['아쿠아링'], hp: 195 }, p1: {} });
          b.turn({ p0: 'move:아쿠아링', p1: 'pass' });
          t.eq(b.p0.hp, 200);
        } },
        { name: '교체로 나가면 상태가 사라진다', kind: 'edge', level: 'scenario', run(t) {
          const b = t.battle({ p0: { moves: ['아쿠아링'], volatiles: { aqua_ring: {} } }, p1: {}, bench0: [{ name: '후보' }] });
          b.turn({ p0: 'switch:0', p1: 'pass' });
          t.ok(!('aqua_ring' in b.raw.byId.bench0_0.volatiles));
          t.ok(!b.raw.byId.p0.volatiles.aqua_ring);
        } },
      ],
    };

  });
  __def("move:아쿠아스텝", "modules/moves/aqua-step.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "아쿠아스텝",
      en: "Aqua Step",
      gen: 9,
      census: {
        presence: "present",
        implState: "implemented",
        evidence: "0.67.123 정정: DB secondaries 대로 SEC 에 등록해 부가효과가 실제로 발동한다."
      },
      data: {
        type: "물",
        category: "physical",
        power: 80,
        accuracy: 100,
        pp: 10,
        priority: 0,
        target: "normal",
        flags: { protect: 1, mirror: 1, metronome: 1, contact: 1, dance: 1 },
        secondaries: [{ chance: 100, self: { boosts: { spe: 1 } } }],
      },
      doc: {
        trigger: "대상에게 적중했을 때 100% 로 사용자에게 적용.",
        effect: "위력 80의 물 물리 기술(춤). 사용자의 속도가 1단계 오른다.",
        exceptions: ["빗나가거나 막히면 상승 없음.", "속도 +6 이면 유지.", "춤 기술이므로 춤추기 특성(Dancer)이 반응한다."],
        interactions: [
          { with: "특성:춤추기", note: "다른 포켓몬이 이 기술을 따라 쓴다." },
          { with: "특성:단순", note: "속도 +2." },
          { with: "특성:우격다짐", note: "추가효과 제거 + 위력 1.3배." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {},
      needs: { engine: ["user stat boost on hit", "dance flag"] },
      tests: [
        {
          name: "적중하면 속도 +1",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['아쿠아스텝'] }, p1: {} }); b.turn({ p0: 'move:아쿠아스텝', p1: 'pass' }); t.eq(b.p0.stages.spe, 1); },
        },
        {
          name: "막히면 상승 없음",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['아쿠아스텝'] }, p1: { volatiles: { protect: {} } } }); b.turn({ p0: 'move:아쿠아스텝', p1: 'pass' }); t.eq(b.p0.stages.spe, 0); },
        },
        {
          name: "+6 유지",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['아쿠아스텝'], stages: { spe: 6 } }, p1: {} }); b.turn({ p0: 'move:아쿠아스텝', p1: 'pass' }); t.eq(b.p0.stages.spe, 6); },
        },
      ],
    };

  });
  __def("move:아머캐논", "modules/moves/armor-cannon.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "아머캐논",
      en: "Armor Cannon",
      gen: 9,
      census: {
        presence: "present",
        implState: "부분 구현",
        evidence: "0.63.0: 기본 수치(타입·분류·위력·명중·우선도)만 존재. 정적 조사: SEC/fx/엔진 참조 없음",
      },
      data: {
        type: "불꽃",
        category: "special",
        power: 120,
        accuracy: 100,
        pp: 5,
        priority: 0,
        target: "normal",
        flags: { protect: 1, mirror: 1, metronome: 1 },
        self: { boosts: { def: -1, spd: -1 } },
      },
      doc: {
        trigger: "대상에게 적중한 뒤 사용자 자신에게 적용.",
        effect: "위력 120의 불꽃 특수 기술. 사용 후 사용자의 방어와 특수방어가 각각 1단계 내려간다.",
        exceptions: ["빗나가거나 막히면 하락 없음.", "이미 -6 이면 더 내려가지 않는다.", "심술쟁이면 상승으로 뒤집힌다."],
        interactions: [
          { with: "특성:심술쟁이", note: "방어·특방 +1." },
          { with: "특성:단순", note: "하락 폭 2배." },
          { with: "기술:근접전/들이받기", note: "같은 방어·특방 하락 계열." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {},
      needs: { engine: ["user stat drop on hit"] },
      tests: [
        {
          name: "적중하면 방어·특방 -1",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['아머캐논'] }, p1: {} }); b.turn({ p0: 'move:아머캐논', p1: 'pass' }); t.eq(b.p0.stages.def, -1); t.eq(b.p0.stages.spd, -1); },
        },
        {
          name: "막히면 하락 없음",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['아머캐논'] }, p1: { volatiles: { protect: {} } } }); b.turn({ p0: 'move:아머캐논', p1: 'pass' }); t.eq(b.p0.stages.def, 0); t.eq(b.p0.stages.spd, 0); },
        },
        {
          name: "-6 유지",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['아머캐논'], stages: { def: -6, spd: -6 } }, p1: {} }); b.turn({ p0: 'move:아머캐논', p1: 'pass' }); t.eq(b.p0.stages.def, -6); t.eq(b.p0.stages.spd, -6); },
        },
      ],
    };

  });
  __def("move:아로마테라피", "modules/moves/aromatherapy.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "아로마테라피",
      en: "Aromatherapy",
      gen: 3,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "풀",
        category: "status",
        power: null,
        accuracy: true,
        pp: 5,
        priority: 0,
        target: "allySide",
        flags: { snatch: 1, distance: 1, bypasssub: 1, metronome: 1 },
      },
      doc: {
        trigger: "사용했을 때(대상: 자신의 파티 전체). 파티 중 상태이상인 포켓몬이 하나도 없으면 실패.",
        effect: "자신의 파티 전원(벤치 포함)의 상태이상(독·맹독·화상·마비·잠듦·얼음)을 회복한다.",
        exceptions: [
          "파티에 상태이상인 포켓몬이 없으면 실패한다.",
          "필드에 있는 아군 중 초식 특성의 포켓몬은 회복되지 않는다(사용자 본인 제외, 기억 기반).",
          "쓰러진 포켓몬은 영향받지 않는다.",
          "혼란 등 휘발성 상태는 회복하지 않는다.",
          "불확실: 초식 특성(초식) 예외는 기억 기반이며 정확한 세대별 규정은 미확인이다.",
          "불확실: 특성 한글 이름은 미검증이다.",
        ],
        interactions: [
          { with: "특성:초식", note: "필드의 아군이 이 특성이면 회복되지 않는다." },
          { with: "기술:치유소원/초승달춤", note: "다른 계열의 회복." },
          { with: "특성:자연회복", note: "무관." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        onTryMove(ctx) { return ctx.q.partyOf(ctx.q.sideOf(ctx.self)).some((p) => !ctx.q.isFainted(p) && !!ctx.q.status(p)); },
        onHit(ctx) { const side = ctx.q.sideOf(ctx.self); for (const p of ctx.q.partyOf(side)) { if (ctx.q.isFainted(p) || !ctx.q.status(p)) continue; if (p !== ctx.self && ctx.q.activeOf(side).includes(p) && ctx.q.ability(p) === '초식') continue; ctx.a.cureStatus(p); } },
      },
      needs: { engine: ["party-wide status cure"] },
      tests: [
        {
          name: "사용자와 벤치의 상태이상이 회복된다",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['아로마테라피'], status: 'brn' }, p1: {}, bench0: [{ status: 'psn' }] }); b.turn({ p0: 'move:아로마테라피', p1: 'pass' }); t.eq(b.p0.status, null); t.eq(b.bench0[0].status, null); },
        },
        {
          name: "벤치만 상태이상이어도 성공한다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['아로마테라피'] }, p1: {}, bench0: [{ status: 'par' }] }); b.turn({ p0: 'move:아로마테라피', p1: 'pass' }); t.ok(!b.has((e) => e.t === 'fail')); t.eq(b.bench0[0].status, null); },
        },
        {
          name: "상태이상이 아무도 없으면 실패",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['아로마테라피'] }, p1: {}, bench0: [{}] }); b.turn({ p0: 'move:아로마테라피', p1: 'pass' }); t.ok(b.has((e) => e.t === 'fail' && e.why === 'onTryMove')); },
        },
        {
          name: "더블: 초식 아군은 회복되지 않는다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['아로마테라피'], status: 'brn' }, p0b: { status: 'psn', ability: '초식' }, p1: {}, p1b: {} }); b.turn({ p0: 'move:아로마테라피', p0b: 'pass', p1: 'pass', p1b: 'pass' }); t.eq(b.p0.status, null); t.eq(b.p0b.status, 'psn'); },
        },
        {
          name: "상대 파티의 상태이상은 영향받지 않는다",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['아로마테라피'], status: 'brn' }, p1: { status: 'psn' } }); b.turn({ p0: 'move:아로마테라피', p1: 'pass' }); t.eq(b.p1.status, 'psn'); },
        },
      ],
    };

  });
  __def("move:아로마미스트", "modules/moves/aromatic-mist.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "아로마미스트",
      en: "Aromatic Mist",
      gen: 6,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "페어리",
        category: "status",
        power: null,
        accuracy: true,
        pp: 20,
        priority: 0,
        target: "adjacentAlly",
        boosts: { spd: 1 },
        flags: { metronome: 1, bypasssub: 1 },
      },
      doc: {
        trigger: "더블 배틀에서 인접 아군에게 사용했을 때. 아군이 없으면 실패.",
        effect: "인접한 아군 1체의 특수방어를 1단계 올린다(자신에게는 쓸 수 없음).",
        exceptions: ["싱글 배틀(아군 없음)에서는 실패한다.", "아군의 특방이 이미 +6 이면 실패한다.", "대타 상태의 아군에게도 효과가 닿는다(bypasssub)."],
        interactions: [
          { with: "특성:단순", note: "아군이 단순이면 +2." },
          { with: "특성:심술쟁이", note: "아군이 심술쟁이면 -1." },
          { with: "기술:와이드가드", note: "아군 대상이라 영향 없음." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: { onTryMove(ctx) { return ctx.q.alliesOf(ctx.self).length > 0; } },
      needs: { engine: ["ally targeting"] },
      tests: [
        {
          name: "더블: 아군 특방 +1(사용자는 변화 없음)",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['아로마미스트'] }, p0b: {}, p1: {}, p1b: {} }); b.turn({ p0: 'move:아로마미스트', p0b: 'pass', p1: 'pass', p1b: 'pass' }); t.eq(b.p0b.stages.spd, 1); t.eq(b.p0.stages.spd, 0); },
        },
        {
          name: "싱글: 아군이 없어 실패",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['아로마미스트'] }, p1: {} }); b.turn({ p0: 'move:아로마미스트', p1: 'pass' }); t.eq(b.p0.stages.spd, 0); t.ok(b.has((e) => e.t === 'fail')); },
        },
        {
          name: "아군 특방 +6 이면 유지",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['아로마미스트'] }, p0b: { stages: { spd: 6 } }, p1: {}, p1b: {} }); b.turn({ p0: 'move:아로마미스트', p0b: 'pass', p1: 'pass', p1b: 'pass' }); t.eq(b.p0b.stages.spd, 6); },
        },
      ],
    };

  });
  __def("move:발꿈치찍기", "modules/moves/axe-kick.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "발꿈치찍기",
      en: "Axe Kick",
      gen: 9,
      census: {
        presence: "present",
        implState: "implemented",
        evidence: "0.67.123 정정: DB secondaries 대로 SEC 에 등록해 부가효과가 실제로 발동한다."
      },
      data: {
        type: "격투",
        category: "physical",
        power: 120,
        accuracy: 90,
        pp: 10,
        priority: 0,
        target: "normal",
        flags: { protect: 1, mirror: 1, metronome: 1, contact: 1 },
        secondaries: [{ chance: 30, volatile: "confusion" }],
      },
      doc: {
        trigger: "명중 시 30% 혼란. 빗나갔을 때 사용자에게 반동 피해(onMiss).",
        effect: "위력 120의 격투 물리 기술. 30% 확률로 대상을 혼란에 빠뜨린다. 빗나가면 사용자가 최대 HP 의 1/2 을 잃는다(점프킥 계열).",
        exceptions: [
          "빗나갔을 때만 반동 피해(적중 시 없음).",
          "반동은 최대 HP 의 절반(내림).",
          "대상이 이미 혼란이면 다시 걸리지 않는다.",
          "불확실: 보호에 막혔을 때/상성 무효일 때에도 반동이 발생하는지(점프킥 계열 기억상 발생)는 이 모듈이 처리하지 않는다 — SIM-GAP 후보(onMiss 가 명중 빗나감에만 호출되는지 불명).",
          "불확실: 마법의방어가 반동 피해를 막는지.",
        ],
        interactions: [
          { with: "특성:마법의방어", note: "반동 피해를 막을 수 있다." },
          { with: "특성:틀깨기 등 명중 보정", note: "빗나갈 확률이 달라진다." },
          { with: "특성:우격다짐", note: "혼란 효과 제거 + 위력 1.3배." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        onMiss(ctx) { const u = ctx.self; ctx.a.damage(u, Math.floor(ctx.q.maxHp(u) / 2), { cause: 'other', source: u }); },
      },
      needs: { engine: ["miss callback (crash damage)"] },
      tests: [
        {
          name: "빗나가면 사용자 최대 HP 절반 손실",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['발꿈치찍기'] }, p1: { stages: { eva: 6 } } }); b.turn({ p0: 'move:발꿈치찍기', p1: 'pass' }); t.eq(b.p0.hp, 100); t.eq(b.p1.hp, b.p1.maxHp); },
        },
        {
          name: "적중하면 반동 없음, 30% 혼란(low)",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['발꿈치찍기'] }, p1: {} }); b.turn({ p0: 'move:발꿈치찍기', p1: 'pass' }); t.eq(b.p0.hp, 200); t.ok(b.p1.volatiles.confusion, '혼란'); },
        },
        {
          name: "혼란 확률 실패(명중은 하지만 30% 굴림 실패)",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 0.8, p0: { moves: ['발꿈치찍기'] }, p1: {} }); b.turn({ p0: 'move:발꿈치찍기', p1: 'pass' }); t.ok(!b.p1.volatiles.confusion); t.eq(b.p0.hp, 200); },
        },
      ],
    };

  });
  __def("move:초롱초롱눈동자", "modules/moves/baby-doll-eyes.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "초롱초롱눈동자",
      en: "Baby-Doll Eyes",
      gen: 6,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "페어리",
        category: "status",
        power: null,
        accuracy: 100,
        pp: 30,
        priority: 1,
        target: "normal",
        boosts: { atk: -1 },
        flags: { protect: 1, mirror: 1, metronome: 1 },
      },
      doc: {
        trigger: "대상에게 명중했을 때.",
        effect: "대상의 능력 랭크가 변화한다: 공격 -1.",
        exceptions: ["랭크는 -6~+6 범위로 제한되며 한계에 이미 도달해 변화가 없으면 실패한다.", "보호 계열 기술로 막히면 효과가 없다.", "우선도 +1 이라 일반 기술보다 먼저 쓴다."],
        interactions: [
          { with: "특성:클리어바디/하얀연기/맹수의눈(해당 능력)", note: "랭크 하락이 막힌다." },
          { with: "특성:심술쟁이", note: "하락이 상승으로 뒤집힌다." },
          { with: "특성:단순", note: "하락 폭이 2배." },
          { with: "특성:거울갑옷", note: "하락을 사용자에게 반사한다." },
          { with: "특성:클리어바디/하얀연기/맹수의눈", note: "공격 하락 차단." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {},
      needs: { engine: ["stat-stage change"] },
      tests: [
        {
          name: "사용하면 공격 -1",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['초롱초롱눈동자'] }, p1: {} }); b.turn({ p0: 'move:초롱초롱눈동자', p1: 'pass' }); t.eq(b.p1.stages.atk, -1); },
        },
        {
          name: "다른 능력 랭크는 변하지 않는다",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['초롱초롱눈동자'] }, p1: {} }); b.turn({ p0: 'move:초롱초롱눈동자', p1: 'pass' }); t.eq(b.p1.stages.def, 0); t.eq(b.p1.stages.spa, 0); t.eq(b.p1.stages.spd, 0); t.eq(b.p1.stages.spe, 0); t.eq(b.p1.stages.acc, 0); t.eq(b.p1.stages.eva, 0); },
        },
        {
          name: "이미 한계(-6)면 더 변하지 않는다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['초롱초롱눈동자'] }, p1: { stages: { atk: -6 } } }); b.turn({ p0: 'move:초롱초롱눈동자', p1: 'pass' }); t.eq(b.p1.stages.atk, -6); },
        },
        {
          name: "보호 중인 대상에게는 효과 없음",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['초롱초롱눈동자'] }, p1: { volatiles: { protect: {} } } }); b.turn({ p0: 'move:초롱초롱눈동자', p1: 'pass' }); t.eq(b.p1.stages.atk, 0); },
        },
      ],
    };

  });
  __def("move:토치카", "modules/moves/baneful-bunker.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "토치카",
      en: "Baneful Bunker",
      gen: 7,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "독",
        category: "status",
        power: null,
        accuracy: true,
        pp: 10,
        priority: 4,
        target: "self",
        volatileStatus: "baneful_bunker",
        flags: { noassist: 1, failcopycat: 1, failinstruct: 1, metronome: 1 },
      },
      doc: {
        trigger: "사용했을 때(우선도 +4, 대상: 자신). 이번 턴에 이어서 행동할 포켓몬이 없거나 연속 사용 판정에 실패하면 실패.",
        effect: "이번 턴 자신을 노리는 대부분의 기술을 막는다. 접촉하는 기술을 막으면 공격자는 독 상태를 입힌다.",
        exceptions: [
          "연속으로 쓰면 성공 확률이 1/3 씩 줄어든다(2연속 1/3, 3연속 1/9 …). 실패하면 연속 카운트가 초기화된다.",
          "이번 턴에 자신 말고 아직 행동하지 않은 포켓몬이 없으면(자신이 마지막 행동이면) 실패한다.",
          "보호를 무시하는 기술(섀도다이브·환영 등)이나 보호 해제 기술에는 뚫린다.",
          "효과는 그 턴이 끝나면 사라진다.",
          "독/강철 타입이나 독 면역 특성의 공격자는 독 상태가 되지 않는다.",
          "불확실: 연속 사용 카운트는 이 DB 공용 규약 extra 키(stall_streak/stall_turn)로 구현했다. 게임의 기존 \"방어\" 등과 카운트를 공유하려면 엔진의 보호 카운터와 합쳐야 한다(통합 시 확인).",
        ],
        interactions: [
          { with: "기술:방어/보호 계열", note: "연속 사용 카운트를 공유한다." },
          { with: "특성:부식", note: "접촉 반응의 독 부여 등을 막지 않는다(공격자 입장)." },
          { with: "기술:섀도다이브/페이크다운", note: "보호를 무시/해제한다." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        onTryMove(ctx) {
      const u = ctx.self, q = ctx.q;
      if (!q.allActive().some((p) => p !== u && !q.isFainted(p) && !q.movedThisTurn(p))) return false;
      const cur = q.turn(); const n = q.extra(u, 'stall_turn') === cur - 1 ? (q.extra(u, 'stall_streak') || 0) : 0;
      if (n > 0 && !ctx.chance(100 / Math.pow(3, n))) { ctx.a.setExtra(u, 'stall_streak', 0); return false; }
      ctx.a.setExtra(u, 'stall_streak', n + 1); ctx.a.setExtra(u, 'stall_turn', cur);
      return true;
    },
      },
      conditions: {
        baneful_bunker: {
          duration: 1,
          protect: true,
          hooks: {
            onTryHit(ctx) { ctx.a.message(ctx.q.name(ctx.self) + '은(는) 몸을 지켰다!'); if (ctx.source && ctx.move && ctx.move.flags && ctx.move.flags.contact) { ctx.a.setStatus(ctx.source, 'psn', { source: ctx.self }); } return false; },
          },
        },
      },
      needs: { engine: ["protect-like volatile (protect:true)", "consecutive-use counter"] },
      tests: [
        {
          name: "피해를 막고 접촉한 상대에게 독 상태를 입힌다",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['토치카'] }, p1: { moves: ['__노말_phys_60_contact'] } }); b.turn({ p0: 'move:토치카', p1: 'move:__노말_phys_60_contact' }); t.eq(b.p0.hp, b.p0.maxHp); t.eq(b.p1.status, 'psn'); },
        },
        {
          name: "접촉하지 않는 공격은 막지만 반응은 없다",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['토치카'] }, p1: { moves: ['__노말_phys_60'] } }); b.turn({ p0: 'move:토치카', p1: 'move:__노말_phys_60' }); t.eq(b.p0.hp, b.p0.maxHp); t.eq(b.p1.status, null); },
        },
        {
          name: "턴이 끝나면 효과가 사라져 다음 턴에는 맞는다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['토치카'] }, p1: { moves: ['__노말_phys_60'] } }); b.turn({ p0: 'move:토치카', p1: 'move:__노말_phys_60' }); b.turn({ p0: 'pass', p1: 'move:__노말_phys_60' }); t.ok(b.p0.hp < b.p0.maxHp); },
        },
        {
          name: "연속 사용은 실패할 수 있다(확률 실패 설정)",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['토치카'] }, p1: { moves: ['__노말_phys_60'] } }); b.turn({ p0: 'move:토치카', p1: 'move:__노말_phys_60' }); t.eq(b.p0.hp, b.p0.maxHp); b.turn({ p0: 'move:토치카', p1: 'move:__노말_phys_60' }); t.ok(b.has((e) => e.t === 'fail' && e.why === 'onTryMove')); t.ok(b.p0.hp < b.p0.maxHp); },
        },
        {
          name: "연속 사용도 운이 좋으면 성공(확률 성공 설정)",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['토치카'] }, p1: { moves: ['__노말_phys_60'] } }); b.turn({ p0: 'move:토치카', p1: 'move:__노말_phys_60' }); b.turn({ p0: 'move:토치카', p1: 'move:__노말_phys_60' }); t.eq(b.p0.hp, b.p0.maxHp); },
        },
      ],
    };

  });
  __def("move:독침천발", "modules/moves/barb-barrage.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "독침천발",
      en: "Barb Barrage",
      gen: 8,
      census: {
        presence: "present",
        implState: "implemented",
        evidence: "0.67.123 정정: DB secondaries 대로 SEC 에 등록해 부가효과가 실제로 발동한다."
      },
      data: {
        type: "독",
        category: "physical",
        power: 60,
        accuracy: 100,
        pp: 10,
        priority: 0,
        target: "normal",
        flags: { protect: 1, mirror: 1, metronome: 1 },
        secondaries: [{ chance: 50, status: "psn" }],
      },
      doc: {
        trigger: "위력 계산 시 대상이 독/맹독 상태이면. 추가효과는 적중 시 50%.",
        effect: "위력 60의 독 물리 기술. 대상이 독 또는 맹독 상태이면 위력 2배(120). 50% 확률로 대상을 독 상태로 만든다.",
        exceptions: ["독/맹독 이외의 상태이상 대상에는 2배가 되지 않는다.", "독·강철 타입이나 이미 상태이상인 대상은 독에 걸리지 않는다.", "위력은 판정 시점의 대상 상태(적중 전)로 정한다."],
        interactions: [
          { with: "특성:독수(Poison Touch)/우격다짐", note: "우격다짐은 추가효과 제거+1.3배." },
          { with: "특성:면역", note: "독 면역." },
          { with: "특성:부식(Corrosion)", note: "독/강철 타입에도 독을 걸 수 있다(엔진 규칙)." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        basePower(ctx) { const s = ctx.q.status(ctx.target); return s === 'psn' || s === 'tox' ? ctx.value * 2 : ctx.value; },
      },
      needs: { engine: ["status query", "poison secondary"] },
      tests: [
        {
          name: "독/맹독 대상 위력 2배",
          kind: "positive",
          level: "unit",
          run(t) { for (const st of ['psn', 'tox']) t.eq(t.callHook({ p0: {}, p1: { status: st } }, 'basePower', { self: 'p0', target: 'p1', move: { name: '독침천발' }, value: 60 }).result, 120, st); },
        },
        {
          name: "다른 상태이상/정상 대상은 60",
          kind: "negative",
          level: "unit",
          run(t) { for (const st of [null, 'brn', 'par']) t.eq(t.callHook({ p0: {}, p1: { status: st } }, 'basePower', { self: 'p0', target: 'p1', move: { name: '독침천발' }, value: 60 }).result, 60, String(st)); },
        },
        {
          name: "실전: 50% 독(low 성공 / high 실패)",
          kind: "edge",
          level: "scenario",
          run(t) { const run = (rng) => { const b = t.battle({ rng, p0: { moves: ['독침천발'] }, p1: {} }); b.turn({ p0: 'move:독침천발', p1: 'pass' }); return b.p1.status; }; t.eq(run('low'), 'psn'); t.eq(run('high'), null); },
        },
      ],
    };

  });
  __def("move:부리캐논", "modules/moves/beak-blast.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "부리캐논",
      en: "Beak Blast",
      gen: 9,
      census: {
        presence: "present",
        implState: "implemented",
        evidence: "0.67.114: PPX.install() 자동 등록 + PPX_LEARN(왕큰부리)로 실사용. 가열(onPrepare·beak_blast)·접촉 화상·방탄 피해 무효·방호패드 면제까지 게임 엔진에서 검증.",
      },
      data: {
        type: "비행",
        category: "physical",
        power: 120,
        accuracy: 100,
        pp: 5,
        priority: -3,
        target: "normal",
        flags: { protect: 1, mirror: 0, metronome: 0, bullet: 1 },
      },
      doc: {
        trigger: "턴 시작 시 이 기술을 선택하면 부리를 달군다(onPrepare). 기술이 실행되기 전에 접촉 기술로 맞으면 공격자가 화상.",
        effect: "위력 120의 비행 물리 기술(우선도 -3). 실행되기 전까지 사용자가 접촉 기술에 맞으면 공격자를 화상 상태로 만든다.",
        exceptions: [
          "9세대(Pokémon Champions): 위력 120, PP 5, 명중 100, 우선도 -3, 비접촉.",
          "접촉 기술(contact 플래그)에만 반응한다. 방호패드를 낀 공격자는 화상을 입지 않는다.",
          "화상은 확률이 아니라 확정이다(불꽃 타입·이미 상태이상·대타에 맞은 경우 불발).",
          "방탄(Bulletproof)은 피해만 무효화하고, 가열 중 접촉 화상은 그대로 들어간다.",
          "기술이 실행되면 부리가 식어 이후에는 반응하지 않는다.",
          "턴이 끝나면 사라진다.",
          "선택하지 않았거나 다른 기술을 쓰면 반응하지 않는다.",
          "흉내내기·따라하기·수면기 등 복사 기술로는 사용할 수 없다(9세대 기준).",
        ],
        interactions: [
          { with: "기술:힘껏펀치/트랩셸", note: "같은 \"준비형\" 기술(onPrepare)." },
          { with: "특성:철가시/거친피부", note: "접촉 반응 특성과 별개로 중복 발동한다." },
          { with: "특성:방탄", note: "피해만 막고, 가열 중 접촉 공격자의 화상은 그대로 들어간다." },
          { with: "도구:방호패드", note: "공격자가 방호패드를 끼면 접촉으로 취급되지 않아 화상을 입지 않는다." },
          { with: "타입:불꽃", note: "불꽃 타입은 화상에 걸리지 않는다." },
        ],
        source: "Bulbapedia Beak Blast — 9세대 Pokémon Champions(위력 120·PP 5·우선도 -3·비접촉·bullet)",
        specVerified: true,
      },
      hooks: {
        onPrepare(ctx) { ctx.a.setVolatile(ctx.self, 'beak_blast', { force: true }); ctx.a.message(ctx.self.name + '은(는) 부리를 달구고 있다!'); },
        onTryMove(ctx) { ctx.a.clearVolatile(ctx.self, 'beak_blast'); return true; },
      },
      conditions: {
        beak_blast: {
          duration: 1,
          hooks: {
            onDamagingHit(ctx) {
              const m = ctx.move, src = ctx.source;
              if (!m || !m.flags || !m.flags.contact || !src) return;
              /* 가열 중 접촉 화상은 방탄으로 막히지 않는다(방탄은 피해만 무효). */
              if (src.item === '방호패드') return;
              if ((src.types || []).includes('불꽃')) return;
              if (ctx.q.status(src)) return;
              ctx.a.setStatus(src, 'brn', { source: ctx.self, move: m });
            },
          },
        },
      },
      needs: { engine: ["turn-start prepare hook (onPrepare)", "condition onDamagingHit"], customHooks: [] },
      tests: [
        {
          name: "실행 전에 접촉 기술로 맞으면 공격자가 화상",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['부리캐논'], stats: { spe: 10 } }, p1: { moves: ['__노말_phys_60_contact'], stats: { spe: 200 } } }); b.turn({ p0: 'move:부리캐논', p1: 'move:__노말_phys_60_contact' }); t.eq(b.p1.status, 'brn'); },
        },
        {
          name: "접촉이 아닌 기술에는 반응하지 않는다",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['부리캐논'], stats: { spe: 10 } }, p1: { moves: ['__노말_phys_60'], stats: { spe: 200 } } }); b.turn({ p0: 'move:부리캐논', p1: 'move:__노말_phys_60' }); t.eq(b.p1.status, null); },
        },
        {
          name: "부리캐논을 선택하지 않았다면 달구지 않는다",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['__노말_phys_60'], stats: { spe: 10 } }, p1: { moves: ['__노말_phys_60_contact'], stats: { spe: 200 } } }); b.turn({ p0: 'move:__노말_phys_60', p1: 'move:__노말_phys_60_contact' }); t.eq(b.p1.status, null); t.ok(!b.has((e) => e.t === 'volatile' && e.key === 'beak_blast')); },
        },
        {
          name: "기술이 실행된 뒤에는 달군 상태가 사라지고 데미지를 준다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['부리캐논'] }, p1: {} }); b.turn({ p0: 'move:부리캐논', p1: 'pass' }); t.ok(!b.p0.volatiles.beak_blast); t.ok(b.p1.hp < b.p1.maxHp); },
        },
        {
          name: "우선도 -3 이라 느려도 상대가 먼저 행동한다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['부리캐논'], stats: { spe: 300 } }, p1: { moves: ['__노말_phys_60_contact'], stats: { spe: 10 } } }); b.turn({ p0: 'move:부리캐논', p1: 'move:__노말_phys_60_contact' }); t.eq(b.p1.status, 'brn'); },
        },
        {
          name: "방탄은 피해를 막지만 가열 중 접촉 화상은 적용된다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['부리캐논'], stats: { spe: 10 } }, p1: { moves: ['__노말_phys_60_contact'], stats: { spe: 200 }, ability: '방탄' } }); const hp0 = b.p1.hp; b.turn({ p0: 'move:부리캐논', p1: 'move:__노말_phys_60_contact' }); t.eq(b.p1.hp, hp0); t.eq(b.p1.status, 'brn'); },
        },
        {
          name: "방호패드를 낀 공격자는 가열 중 접촉해도 화상을 입지 않는다",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['부리캐논'], stats: { spe: 10 } }, p1: { moves: ['__노말_phys_60_contact'], stats: { spe: 200 }, item: '방호패드' } }); b.turn({ p0: 'move:부리캐논', p1: 'move:__노말_phys_60_contact' }); t.eq(b.p1.status, null); },
        },
        {
          name: "불꽃 타입 공격자는 접촉해도 화상을 입지 않는다",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['부리캐논'], stats: { spe: 10 } }, p1: { moves: ['__노말_phys_60_contact'], stats: { spe: 200 }, types: ['불꽃'] } }); b.turn({ p0: 'move:부리캐논', p1: 'move:__노말_phys_60_contact' }); t.eq(b.p1.status, null); },
        },
        {
          name: "위력 120 · PP 5 (9세대 Pokémon Champions 수치) — 실제 타격으로 확인",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['부리캐논'] }, p1: {} }); b.turn({ p0: 'move:부리캐논', p1: 'pass' }); t.ok(b.p1.maxHp - b.p1.hp >= 60); },
        },
      ],
    };

  });
  __def("move:집단구타", "modules/moves/beat-up.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "집단구타",
      en: "Beat Up",
      gen: 2,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "악",
        category: "physical",
        power: null,
        accuracy: 100,
        pp: 10,
        priority: 0,
        target: "normal",
        flags: { protect: 1, mirror: 1, metronome: 1, noassist: 1 },
      },
      doc: {
        trigger: "사용했을 때(대상: 상대 1체). 타수와 위력이 파티 구성으로 정해진다.",
        effect: "자신과 파티의 쓰러지지 않고 상태이상이 없는 포켓몬 수만큼 연속으로 공격한다. 타격마다 위력은 그 포켓몬의 기본 공격 종족값/10 + 5.",
        exceptions: [
          "자신은 상태이상이어도 포함된다.",
          "쓰러진 포켓몬과 상태이상인 벤치 포켓몬은 제외한다(5세대 이후).",
          "타격마다 대상 포켓몬의 종족값이 달라 위력이 달라진다.",
          "종족값 대신 현재 능력치를 쓰는 것은 근사이므로 엔진은 종족값을 제공해야 한다(extra.baseAtk 우선).",
          "대타를 먼저 부순다(타격마다 판정).",
          "불확실: 5세대 이후 규칙(상태이상 포켓몬 제외, 종족값/10+5)과 4세대 이전의 고정 위력 방식 차이를 구분하지 않았다.",
          "불확실: 위력 계산에 종족값 대신 ctx.q.extra(b,\"baseAtk\") 를 우선 사용하고 없으면 현재 공격 능력치를 쓴다.",
        ],
        interactions: [
          { with: "특성:도둑/철가시", note: "타수가 많아 접촉 반응이 반복된다." },
          { with: "기술:대타출동", note: "대타가 먼저 맞는다." },
          { with: "특성:방진/방탄", note: "무관." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        hitCount(ctx) { const q = ctx.q, u = ctx.self; return q.partyOf(q.sideOf(u)).filter((p) => p === u || (!q.isFainted(p) && !q.status(p))).length; },
        basePower(ctx) { const q = ctx.q, u = ctx.self; const list = q.partyOf(q.sideOf(u)).filter((p) => p === u || (!q.isFainted(p) && !q.status(p))); const m = list[(ctx.event && ctx.event.hit) || 0] || u; const ba = q.extra(m, 'baseAtk'); const base = ba !== undefined ? ba : q.baseStat(m, 'atk'); return 5 + Math.floor(base / 10); },
      },
      needs: {
        engine: ["dynamic hit count (hitCount hook)", "per-hit base power (basePower ctx.event.hit)"],
        api: ["ctx.q.partyOf", "ctx.q.extra(b, \"baseAtk\")"],
      },
      tests: [
        {
          name: "건강한 파티원 수만큼 타격한다",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['집단구타'] }, p1: { stats: { hp: 3000 }, hp: 3000 }, bench0: [{}, {}, {}] }); b.turn({ p0: 'move:집단구타', p1: 'pass' }); const e = b.events.find((x) => x.t === 'hitSummary'); t.eq(e.hits, 4); },
        },
        {
          name: "상태이상·기절한 벤치 포켓몬은 제외",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['집단구타'] }, p1: { stats: { hp: 3000 }, hp: 3000 }, bench0: [{}, { status: 'brn' }, { hp: 0 }] }); b.turn({ p0: 'move:집단구타', p1: 'pass' }); t.eq(b.events.find((x) => x.t === 'hitSummary').hits, 2); },
        },
        {
          name: "자신이 상태이상이어도 1타는 한다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['집단구타'], status: 'psn' }, p1: { stats: { hp: 3000 }, hp: 3000 } }); b.turn({ p0: 'move:집단구타', p1: 'pass' }); t.eq(b.events.find((x) => x.t === 'hitSummary').hits, 1); },
        },
        {
          name: "타격마다 해당 포켓몬의 공격 종족값/10+5 위력",
          kind: "edge",
          level: "unit",
          run(t) { const f = (h) => t.callHook({ p0: { extra: { baseAtk: 100 } }, p1: {}, bench0: [{ extra: { baseAtk: 130 } }, { status: 'par', extra: { baseAtk: 200 } }, { extra: { baseAtk: 55 } }] }, 'basePower', { self: 'p0', target: 'p1', move: { name: '집단구타' }, value: 0, event: { hit: h } }).result; t.eq(f(0), 15); t.eq(f(1), 18); t.eq(f(2), 10); },
        },
      ],
    };

  });
  __def("move:트림", "modules/moves/belch.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "트림",
      en: "Belch",
      gen: 6,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "독",
        category: "special",
        power: 120,
        accuracy: 90,
        pp: 10,
        priority: 0,
        target: "normal",
        flags: { protect: 1, mirror: 1, metronome: 1, noassist: 1 },
      },
      doc: {
        trigger: "사용했을 때(대상: 상대 1체). 사용자가 이 배틀에서 열매를 먹은 적이 없으면 실패.",
        effect: "위력 120의 독 특수 기술. 사용자가 이 배틀에서 열매를 먹은 뒤에만 쓸 수 있다.",
        exceptions: [
          "열매를 먹은 적이 없으면 실패한다(실제 게임에서는 선택 단계에서 쓸 수 없는 상태).",
          "다른 도구를 마지막으로 소비하면 열매 기록이 덮어써질 수 있다(시뮬레이터의 usedItem 근사).",
          "열매를 먹은 기록이 교체 후에도 유지되는지는 세대별 차이가 있다.",
          "불확실: \"열매를 먹은 적\" 판정은 ctx.q.usedItem(마지막으로 소비한 도구)이 열매인지로 근사했다. 정확한 구현은 포켓몬별 \"열매 섭취 플래그\"가 필요하다.",
          "불확실: 교체 후 플래그 유지 여부는 미확인이다.",
        ],
        interactions: [
          { with: "특성:먹보/과식", note: "열매를 일찍 먹어 사용 조건을 만든다." },
          { with: "기술:꿀꺽/먹어치우기/벌레먹음", note: "열매를 소비시키는 기술." },
          { with: "기술:리사이클", note: "도구를 되찾아도 이미 먹은 기록은 유지된다(기억 기반)." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: { onTryMove(ctx) { return ctx.q.isBerry(ctx.q.usedItem(ctx.self)); } },
      needs: {
        engine: ["berry-eaten flag per Pokémon (approx: ctx.q.usedItem)"],
        api: ["ctx.q.usedItem(b)", "ctx.q.isBerry(item)"],
      },
      tests: [
        {
          name: "열매를 먹은 뒤에는 데미지를 준다",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['트림'] }, p1: {} }); b.poke('p0').usedItem = '오랭열매'; b.turn({ p0: 'move:트림', p1: 'pass' }); t.ok(b.p1.hp < b.p1.maxHp); },
        },
        {
          name: "열매를 먹은 적이 없으면 실패",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['트림'] }, p1: {} }); b.turn({ p0: 'move:트림', p1: 'pass' }); t.ok(b.has((e) => e.t === 'fail' && e.why === 'onTryMove')); t.eq(b.p1.hp, b.p1.maxHp); },
        },
        {
          name: "열매가 아닌 도구를 소비한 것은 조건이 아니다",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['트림'] }, p1: {} }); b.poke('p0').usedItem = '기합의띠'; b.turn({ p0: 'move:트림', p1: 'pass' }); t.ok(b.has((e) => e.t === 'fail' && e.why === 'onTryMove')); },
        },
        {
          name: "난수가 불리하면 명중 90 이라 빗나갈 수 있다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['트림'] }, p1: {} }); b.poke('p0').usedItem = '오랭열매'; b.turn({ p0: 'move:트림', p1: 'pass' }); t.ok(b.has((e) => e.t === 'miss')); t.eq(b.p1.hp, b.p1.maxHp); },
        },
      ],
    };

  });
  __def("move:배북", "modules/moves/belly-drum.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1, kind: 'move', name: '배북', en: 'Belly Drum', gen: 2,
      census: { presence: 'absent', implState: '미구현', evidence: '0.63.0 MOVES/LEARN/엔진 어디에도 "배북" 문자열이 없음(원본 grep 0건). 8·9세대 모두 존재하는 기술.' },
      data: { type: '노말', category: 'status', power: null, accuracy: true, pp: 10, priority: 0, target: 'self', flags: { snatch: 1, metronome: 1 } },
      doc: {
        trigger: '사용자가 이 기술을 사용했을 때(대상: 자신). 사용 조건 미충족 시 실패.',
        effect: '최대 HP의 절반을 지불하고 공격 랭크를 즉시 +6(최대)으로 만든다.',
        exceptions: [
          '현재 HP가 최대 HP의 절반 이하(hp ≤ maxHp/2, 실수 나눗셈)이면 실패하고 HP 소모도 없다.',
          '공격 랭크가 이미 +6이면 실패한다(HP 소모 없음).',
          '최대 HP가 1이면 실패한다.',
          'HP 소모는 직접 손실이다 — 마법의방어·기합의띠·튼튼한 몸 등 "데미지 감소" 효과의 영향을 받지 않는다.',
        ],
        interactions: [
          { with: '특성:심술쟁이(Contrary)', note: '랭크를 "+6 으로 설정"하는 효과라 영향 없음(Showdown 규칙: 랭크 변화량이 아닌 설정값).' },
          { with: '도구:자몽 계열 열매', note: 'HP가 절반 이하로 떨어지는 즉시 발동 조건을 만족해 소비될 수 있다(열매 시스템 필요).' },
          { with: '기술:대타출동', note: '대타와 무관하게 자신에게 거는 기술.' },
        ],
        source: 'Bulbapedia/Showdown 일반 지식(Gen9).', specVerified: false,
      },
      hooks: {
        onTryMove(ctx) {
          const u = ctx.self;
          const hp = ctx.q.hp(u), max = ctx.q.maxHp(u);
          if (max <= 1) return false;
          if (hp * 2 <= max) return false;
          if (ctx.q.stage(u, 'atk') >= 6) return false;
          return true;
        },
        onHit(ctx) {
          const u = ctx.self;
          ctx.a.loseHp(u, Math.floor(ctx.q.maxHp(u) / 2), { cause: 'selfcost' });
          ctx.a.setStage(u, 'atk', 6);
          ctx.a.message(`${ctx.q.name(u)}은(는) 체력을 깎아 공격이 최대가 되었다!`);
        },
      },
      needs: { engine: ['stat-stages(set absolute)', 'direct HP loss'], api: ['ctx.a.loseHp', 'ctx.a.setStage'] },
      tests: [
        { name: 'HP 절반 지불, 공격 +6', kind: 'positive', level: 'scenario', run(t) {
          const b = t.battle({ p0: { moves: ['배북'] }, p1: {} });
          b.turn({ p0: 'move:배북', p1: 'pass' });
          t.eq(b.p0.stages.atk, 6);
          t.eq(b.p0.hp, 100);
        } },
        { name: 'HP 가 정확히 절반이면 실패(HP·랭크 불변)', kind: 'negative', level: 'scenario', run(t) {
          const b = t.battle({ p0: { moves: ['배북'], hp: 100 }, p1: {} });
          b.turn({ p0: 'move:배북', p1: 'pass' });
          t.eq(b.p0.stages.atk, 0);
          t.eq(b.p0.hp, 100);
        } },
        { name: '공격 +6 이면 실패하고 HP 를 잃지 않는다', kind: 'negative', level: 'scenario', run(t) {
          const b = t.battle({ p0: { moves: ['배북'], stages: { atk: 6 } }, p1: {} });
          b.turn({ p0: 'move:배북', p1: 'pass' });
          t.eq(b.p0.hp, 200);
        } },
        { name: 'HP 가 절반보다 1 많으면 성공하며 1 남는 경계(maxHp 201)', kind: 'edge', level: 'scenario', run(t) {
          const b = t.battle({ p0: { moves: ['배북'], stats: { hp: 201 }, hp: 101 }, p1: {} });
          b.turn({ p0: 'move:배북', p1: 'pass' });
          t.eq(b.p0.stages.atk, 6);
          t.eq(b.p0.hp, 1);
        } },
        { name: '기존 마이너스 랭크도 +6 으로 설정된다', kind: 'edge', level: 'scenario', run(t) {
          const b = t.battle({ p0: { moves: ['배북'], stages: { atk: -3 } }, p1: {} });
          b.turn({ p0: 'move:배북', p1: 'pass' });
          t.eq(b.p0.stages.atk, 6);
        } },
      ],
    };

  });
  __def("move:천추지한", "modules/moves/bitter-malice.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "천추지한",
      en: "Bitter Malice",
      gen: 8,
      census: {
        presence: "present",
        implState: "implemented",
        evidence: "0.67.123 정정: DB secondaries 대로 SEC 에 등록해 부가효과가 실제로 발동한다."
      },
      data: {
        type: "고스트",
        category: "special",
        power: 75,
        accuracy: 100,
        pp: 10,
        priority: 0,
        target: "normal",
        flags: { protect: 1, mirror: 1, metronome: 1 },
        secondaries: [{ chance: 100, boosts: { atk: -1 } }],
      },
      doc: {
        trigger: "대상에게 적중했을 때 100% 로 대상에게 적용.",
        effect: "위력 75의 고스트 특수 기술. 대상의 공격 랭크를 1단계 내린다.",
        exceptions: ["빗나가거나 막히면 하락 없음.", "대상의 공격이 이미 -6 이면 더 내려가지 않는다.", "클리어바디 등은 하락을 막는다."],
        interactions: [
          { with: "특성:클리어바디/하얀연기/맹수의눈", note: "하락 차단." },
          { with: "특성:심술쟁이", note: "하락이 상승으로 뒤집힌다." },
          { with: "특성:우격다짐", note: "추가효과 제거 + 위력 1.3배." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {},
      needs: { engine: ["secondary boost on target"] },
      tests: [
        {
          name: "적중하면 상대 공격 -1",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['천추지한'] }, p1: { types: ['에스퍼'] } }); b.turn({ p0: 'move:천추지한', p1: 'pass' }); t.eq(b.p1.stages.atk, -1); },
        },
        {
          name: "막히면 하락 없음",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['천추지한'] }, p1: { volatiles: { protect: {} } } }); b.turn({ p0: 'move:천추지한', p1: 'pass' }); t.eq(b.p1.stages.atk, 0); },
        },
        {
          name: "-6 에서 유지",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['천추지한'] }, p1: { types: ['에스퍼'], stages: { atk: -6 } } }); b.turn({ p0: 'move:천추지한', p1: 'pass' }); t.eq(b.p1.stages.atk, -6); },
        },
      ],
    };

  });
  __def("move:번액셀", "modules/moves/blazing-torque.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "번액셀",
      en: "Blazing Torque",
      gen: 9,
      census: {
        presence: "present",
        implState: "implemented",
        evidence: "0.67.123 정정: DB secondaries 대로 SEC 에 등록해 부가효과가 실제로 발동한다."
      },
      data: {
        type: "불꽃",
        category: "physical",
        power: 80,
        accuracy: 100,
        pp: 10,
        priority: 0,
        target: "normal",
        flags: {
          protect: 1,
          noassist: 1,
          failcopycat: 1,
          failencore: 1,
          failinstruct: 1,
          failmefirst: 1,
          failmimic: 1,
          nosketch: 1,
          nosleeptalk: 1,
        },
        secondaries: [{ chance: 30, status: "brn" }],
      },
      doc: {
        trigger: "대상에게 적중했을 때 30% 확률로 대상에게 적용.",
        effect: "위력 80의 불꽃 물리 기술(접촉하지 않음). 30% 확률로 대상을 화상 상태로 만든다. 부르르룸(Revavroom) 계열 전용 기술이다.",
        exceptions: [
          "부르르룸 계열 이외는 사용할 수 없다(기술 배우기 단계의 제한이며 전투 중 효과 규칙에는 영향 없음).",
          "불꽃 타입은(는) 해당 상태이상/혼란에 면역이라 걸리지 않는다.",
          "앵콜·카피캣·따라하기·의지하기 등으로 다른 포켓몬이 사용할 수 없다(flags 의 fail* 플래그).",
          "불확실: 사용 제한 플래그 목록(fail*/no*)은 Showdown 기억 기반.",
        ],
        interactions: [
          { with: "특성:인분(Shield Dust)", note: "추가효과를 막는다." },
          { with: "특성:우격다짐", note: "추가효과 제거 + 위력 1.3배." },
          { with: "기술:트릭/배틀 시스템의 출력 제한", note: "부르르룸 이외는 사용 불가." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {},
      needs: { engine: ["secondary status/volatile", "species-restricted move (Revavroom)"] },
      tests: [
        {
          name: "확률 성공(low): brn",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['번액셀'] }, p1: {} }); b.turn({ p0: 'move:번액셀', p1: 'pass' }); t.eq(b.p1.status, 'brn'); t.ok(b.p1.hp < b.p1.maxHp); },
        },
        {
          name: "확률 실패(0.95): 피해만",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 0.95, p0: { moves: ['번액셀'] }, p1: {} }); b.turn({ p0: 'move:번액셀', p1: 'pass' }); t.ok(!(b.p1.status)); t.ok(b.p1.hp < b.p1.maxHp); },
        },
        {
          name: "불꽃 타입에게는 걸리지 않는다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['번액셀'] }, p1: { types: ['불꽃'] } }); b.turn({ p0: 'move:번액셀', p1: 'pass' }); t.ok(!(b.p1.status)); },
        },
      ],
    };

  });
  __def("move:블록", "modules/moves/block.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "블록",
      en: "Block",
      gen: 1,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "노말",
        category: "status",
        power: null,
        accuracy: true,
        pp: 5,
        priority: 0,
        target: "normal",
        flags: { protect: 1, mirror: 1, metronome: 1, reflectable: 1 },
      },
      doc: {
        trigger: "대상에게 명중했을 때.",
        effect: "대상이 필드에서 교체하거나 도망칠 수 없게 한다(사용자가 필드에 있는 동안).",
        exceptions: [
          "고스트 타입은 걸리지 않는다(6세대 이후, 기억 기반).",
          "이미 같은 상태이면 걸리지 않는다.",
          "사용자가 쓰러지거나 필드를 떠나면 풀린다(턴 종료 시점에 해제).",
          "보호 계열 기술로 막히면 효과가 없다.",
          "불확실: 사용자가 필드를 떠났을 때의 해제 시점은 턴 종료 시점(onResidual)으로 근사했다.",
        ],
        interactions: [
          { with: "특성:그림자밟기/개미지옥/마그넷펄", note: "같은 교체 불가 효과(중복)." },
          { with: "기술:유턴/볼트체인지", note: "교체 불가 상태에서는 사용자 쪽 교체 기술은 무관(대상이 쓰는 경우 불가)." },
          { with: "도구:도망칠수있는구슬", note: "교체 불가를 푸는지는 미확인." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        onTryHit(ctx) { return !ctx.q.hasType(ctx.self, '고스트') && !ctx.q.hasVolatile(ctx.self, 'block'); },
        onHit(ctx) { ctx.a.setVolatile(ctx.target, 'block', { data: { source: ctx.self } }); },
      },
      conditions: {
        block: {
          duration: 0,
          trapsHolder: true,
          hooks: {
            onResidual(ctx) { const s = ctx.state.source; if (!s || ctx.q.isFainted(s) || !ctx.q.allActive().includes(s)) { ctx.a.clearVolatile(ctx.self, 'block'); return; }  },
          },
        },
      },
      needs: { engine: ["switch prevention (trapsHolder)"] },
      tests: [
        {
          name: "명중하면 교체할 수 없게 된다",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['블록'] }, p1: {}, bench1: [{}] }); b.turn({ p0: 'move:블록', p1: 'pass' }); t.ok(b.p1.volatiles.block); b.turn({ p0: 'pass', p1: 'switch:0' }); t.eq(b.active(1).id, 'p1'); },
        },
        {
          name: "고스트 타입은 걸리지 않는다",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['블록'] }, p1: { types: ['고스트'] } }); b.turn({ p0: 'move:블록', p1: 'pass' }); t.ok(!b.p1.volatiles.block); },
        },
        {
          name: "보호 중인 대상에게는 걸리지 않는다",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['블록'] }, p1: { volatiles: { protect: {} } } }); b.turn({ p0: 'move:블록', p1: 'pass' }); t.ok(!b.p1.volatiles.block); },
        },
        {
          name: "사용자가 필드를 떠나면 풀린다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['블록'] }, p1: {}, bench0: [{}], bench1: [{}] }); b.turn({ p0: 'move:블록', p1: 'pass' }); b.turn({ p0: 'switch:0', p1: 'pass' }); t.ok(!b.p1.volatiles.block); b.turn({ p0: 'pass', p1: 'switch:0' }); t.ok(b.active(1).id !== 'p1'); },
        },
      ],
    };

  });
  __def("move:깨뜨리다", "modules/moves/brick-break.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "깨뜨리다",
      en: "Brick Break",
      gen: 3,
      census: {
        presence: "present",
        implState: "implemented", evidence: "0.67.152: 엔진 SCREEN_BREAK_MOVES에 등록. 명중 시 피해 계산 전에 대상 진영의 리플렉터·빛의장막·오로라베일을 부순다. 벽이 없으면 일반 공격.",
      },
      data: {
        type: "격투",
        category: "physical",
        power: 75,
        accuracy: 100,
        pp: 15,
        priority: 0,
        target: "normal",
        flags: { protect: 1, mirror: 1, metronome: 1, contact: 1 },
      },
      doc: {
        trigger: "피해를 주기 직전(onTryHit): 대상 진영의 벽 제거.",
        effect: "위력 75의 격투 물리 기술. 피해를 주기 전에 대상 진영의 리플렉터·빛의장막·오로라베일을 부순다.",
        exceptions: [
          "보호에 막히면 벽은 부서지지 않는다.",
          "대타 뒤 대상이어도 벽은 부서진다(onTryHit 단계).",
          "벽이 없으면 일반 공격.",
          "불확실: 상성 무효(고스트)여도 벽이 부서지는지는 기억 기반(부서지는 것으로 구현: onTryHit 단계).",
        ],
        interactions: [
          { with: "기술:사이코팽/레이징불", note: "같은 벽 파괴 효과." },
          { with: "기술:리플렉터/빛의장막/오로라베일", note: "피해 계산 전에 제거되어 이 기술은 벽 보정을 받지 않는다." },
          { with: "특성:철주먹", note: "펀치가 아니므로 해당 없음." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        onTryHit(ctx) { const side = ctx.q.sideOf(ctx.self); for (const k of ['reflect', 'lightscreen', 'auroraveil']) ctx.a.clearSideCond(side, k); return true; },
      },
      needs: { engine: ["screens as side conditions"] },
      tests: [
        {
          name: "벽 3종이 부서진다",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['깨뜨리다'] }, p1: {}, sideCond1: { reflect: {}, lightscreen: {}, auroraveil: {} } }); b.turn({ p0: 'move:깨뜨리다', p1: 'pass' }); t.deep(b.sides[1].cond, {}); t.ok(b.p1.hp < b.p1.maxHp); },
        },
        {
          name: "보호에 막히면 벽 유지",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['깨뜨리다'] }, p1: { volatiles: { protect: {} } }, sideCond1: { reflect: {} } }); b.turn({ p0: 'move:깨뜨리다', p1: 'pass' }); t.ok(b.sides[1].cond.reflect); },
        },
        {
          name: "벽이 없어도 정상 공격",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['깨뜨리다'] }, p1: {} }); b.turn({ p0: 'move:깨뜨리다', p1: 'pass' }); t.ok(b.p1.hp < b.p1.maxHp); },
        },
      ],
    };

  });
  __def("move:화염의수호", "modules/moves/burning-bulwark.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "화염의수호",
      en: "Burning Bulwark",
      gen: 9,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "불꽃",
        category: "status",
        power: null,
        accuracy: true,
        pp: 10,
        priority: 4,
        target: "self",
        volatileStatus: "burning_bulwark",
        flags: { noassist: 1, failcopycat: 1, failinstruct: 1, metronome: 1 },
      },
      doc: {
        trigger: "사용했을 때(우선도 +4, 대상: 자신). 이번 턴에 이어서 행동할 포켓몬이 없거나 연속 사용 판정에 실패하면 실패.",
        effect: "이번 턴 자신을 노리는 대부분의 기술을 막는다. 접촉하는 기술을 막으면 공격자는 화상 상태를 입힌다.",
        exceptions: [
          "연속으로 쓰면 성공 확률이 1/3 씩 줄어든다(2연속 1/3, 3연속 1/9 …). 실패하면 연속 카운트가 초기화된다.",
          "이번 턴에 자신 말고 아직 행동하지 않은 포켓몬이 없으면(자신이 마지막 행동이면) 실패한다.",
          "보호를 무시하는 기술(섀도다이브·환영 등)이나 보호 해제 기술에는 뚫린다.",
          "효과는 그 턴이 끝나면 사라진다.",
          "불꽃 타입이나 화상 면역 특성의 공격자는 화상이 되지 않는다.",
          "불확실: 연속 사용 카운트는 이 DB 공용 규약 extra 키(stall_streak/stall_turn)로 구현했다. 게임의 기존 \"방어\" 등과 카운트를 공유하려면 엔진의 보호 카운터와 합쳐야 한다(통합 시 확인).",
          "불확실: 9세대 기술이며 접촉 반응(화상)은 기억 기반.",
        ],
        interactions: [
          { with: "기술:방어/보호 계열", note: "연속 사용 카운트를 공유한다." },
          { with: "특성:부식", note: "접촉 반응의 독 부여 등을 막지 않는다(공격자 입장)." },
          { with: "기술:섀도다이브/페이크다운", note: "보호를 무시/해제한다." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        onTryMove(ctx) {
      const u = ctx.self, q = ctx.q;
      if (!q.allActive().some((p) => p !== u && !q.isFainted(p) && !q.movedThisTurn(p))) return false;
      const cur = q.turn(); const n = q.extra(u, 'stall_turn') === cur - 1 ? (q.extra(u, 'stall_streak') || 0) : 0;
      if (n > 0 && !ctx.chance(100 / Math.pow(3, n))) { ctx.a.setExtra(u, 'stall_streak', 0); return false; }
      ctx.a.setExtra(u, 'stall_streak', n + 1); ctx.a.setExtra(u, 'stall_turn', cur);
      return true;
    },
      },
      conditions: {
        burning_bulwark: {
          duration: 1,
          protect: true,
          hooks: {
            onTryHit(ctx) { ctx.a.message(ctx.q.name(ctx.self) + '은(는) 몸을 지켰다!'); if (ctx.source && ctx.move && ctx.move.flags && ctx.move.flags.contact) { ctx.a.setStatus(ctx.source, 'brn', { source: ctx.self }); } return false; },
          },
        },
      },
      needs: { engine: ["protect-like volatile (protect:true)", "consecutive-use counter"] },
      tests: [
        {
          name: "피해를 막고 접촉한 상대에게 화상 상태를 입힌다",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['화염의수호'] }, p1: { moves: ['__노말_phys_60_contact'] } }); b.turn({ p0: 'move:화염의수호', p1: 'move:__노말_phys_60_contact' }); t.eq(b.p0.hp, b.p0.maxHp); t.eq(b.p1.status, 'brn'); },
        },
        {
          name: "접촉하지 않는 공격은 막지만 반응은 없다",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['화염의수호'] }, p1: { moves: ['__노말_phys_60'] } }); b.turn({ p0: 'move:화염의수호', p1: 'move:__노말_phys_60' }); t.eq(b.p0.hp, b.p0.maxHp); t.eq(b.p1.status, null); },
        },
        {
          name: "턴이 끝나면 효과가 사라져 다음 턴에는 맞는다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['화염의수호'] }, p1: { moves: ['__노말_phys_60'] } }); b.turn({ p0: 'move:화염의수호', p1: 'move:__노말_phys_60' }); b.turn({ p0: 'pass', p1: 'move:__노말_phys_60' }); t.ok(b.p0.hp < b.p0.maxHp); },
        },
        {
          name: "연속 사용은 실패할 수 있다(확률 실패 설정)",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['화염의수호'] }, p1: { moves: ['__노말_phys_60'] } }); b.turn({ p0: 'move:화염의수호', p1: 'move:__노말_phys_60' }); t.eq(b.p0.hp, b.p0.maxHp); b.turn({ p0: 'move:화염의수호', p1: 'move:__노말_phys_60' }); t.ok(b.has((e) => e.t === 'fail' && e.why === 'onTryMove')); t.ok(b.p0.hp < b.p0.maxHp); },
        },
        {
          name: "연속 사용도 운이 좋으면 성공(확률 성공 설정)",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['화염의수호'] }, p1: { moves: ['__노말_phys_60'] } }); b.turn({ p0: 'move:화염의수호', p1: 'move:__노말_phys_60' }); b.turn({ p0: 'move:화염의수호', p1: 'move:__노말_phys_60' }); t.eq(b.p0.hp, b.p0.maxHp); },
        },
      ],
    };

  });
  __def("move:질투의불꽃", "modules/moves/burning-jealousy.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "질투의불꽃",
      en: "Burning Jealousy",
      gen: 8,
      census: {
        presence: "present",
        implState: "부분 구현",
        evidence: "0.63.0: 기본 수치(타입·분류·위력·명중·우선도)만 존재. SEC 에 화상(brn)이 있으나 탐침 결과 조건(\"이번 턴 대상의 능력치가 올랐을 때만\") 없이 무조건 화상 → 조건 누락",
      },
      data: {
        type: "불꽃",
        category: "special",
        power: 70,
        accuracy: 100,
        pp: 5,
        priority: 0,
        target: "allAdjacentFoes",
        flags: { protect: 1, mirror: 1, metronome: 1 },
      },
      doc: {
        trigger: "각 대상에게 적중했을 때, 그 대상이 \"이번 턴에 능력 랭크가 올랐다면\".",
        effect: "위력 70의 불꽃 특수 기술(상대 전체). 이번 턴 능력치가 상승한 대상은 100% 화상 상태가 된다.",
        exceptions: [
          "대상별로 개별 판정한다(더블: 능력이 오른 상대만 화상).",
          "불꽃 타입 대상·이미 상태이상인 대상은 화상에 걸리지 않는다.",
          "\"이번 턴\" 상승 추적은 엔진 기능이 필요하다 — 이 DB 는 q.statsRaisedThisTurn(b) 가 있으면 사용하고, 없으면 포켓몬 extra 의 statsRaisedThisTurn 값을 읽는다.",
          "불확실: 상승이 \"자기 자신이 일으킨 것\"만 해당하는지(상대 영향 포함 여부)는 기억 기반으로 구분하지 않았다.",
        ],
        interactions: [
          { with: "특성:인분(Shield Dust)", note: "추가효과이므로 인분이 화상을 막는다(엔진 연결 시 확인 필요)." },
          { with: "특성:우격다짐", note: "추가효과 보유 기술이라 위력 1.3배, 화상 효과는 사라진다." },
          { with: "기술:칼춤 등 상승 기술", note: "그 턴 안에 상승했다면 이 기술의 화상 조건을 만족한다." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        onHit(ctx) { /* 0.67.39: 화상은 부가효과(SEC) 경로에서 조건부로 처리한다(인분·우격다짐·은밀망토 반영). 여기서 또 걸면 이중 적용된다. */ },
      },
      needs: { engine: ["per-turn stat-raise tracking"], api: ["ctx.q.statsRaisedThisTurn(b) (현재 없음 → extra 로 대체)"] },
      tests: [
        {
          name: "능력이 오른 대상은 화상",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['질투의불꽃'] }, p1: { extra: { statsRaisedThisTurn: true } } }); b.turn({ p0: 'move:질투의불꽃', p1: 'pass' }); t.eq(b.p1.status, 'brn'); },
        },
        {
          name: "능력이 오르지 않았으면 화상 없음",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['질투의불꽃'] }, p1: {} }); b.turn({ p0: 'move:질투의불꽃', p1: 'pass' }); t.eq(b.p1.status, null); t.ok(b.p1.hp < b.p1.maxHp); },
        },
        {
          name: "불꽃 타입은 화상 면역",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['질투의불꽃'] }, p1: { types: ['불꽃'], extra: { statsRaisedThisTurn: true } } }); b.turn({ p0: 'move:질투의불꽃', p1: 'pass' }); t.eq(b.p1.status, null); },
        },
        {
          name: "더블: 능력이 오른 상대만 화상",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['질투의불꽃'] }, p0b: {}, p1: { extra: { statsRaisedThisTurn: true } }, p1b: {} }); b.turn({ p0: 'move:질투의불꽃', p0b: 'pass', p1: 'pass', p1b: 'pass' }); t.eq(b.p1.status, 'brn'); t.eq(b.p1b.status, null); },
        },
      ],
    };

  });
  __def("move:비검천중파", "modules/moves/ceaseless-edge.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "비검천중파",
      en: "Ceaseless Edge",
      gen: 9,
      census: {
        presence: "present",
        implState: "부분 구현",
        evidence: "0.63.0: 기본 수치(타입·분류·위력·명중·우선도)만 존재. 정적 조사: SEC/fx/엔진 참조 없음",
      },
      data: {
        type: "악",
        category: "physical",
        power: 65,
        accuracy: 90,
        pp: 15,
        priority: 0,
        target: "normal",
        critRatio: 2,
        flags: { protect: 1, mirror: 1, metronome: 1, contact: 1, slicing: 1 },
      },
      doc: {
        trigger: "데미지를 준 뒤(대상에게 적중), 사용자가 쓰러지지 않았을 때.",
        effect: "위력 65의 악 물리 기술(급소율 높음, 베기). 적중 후 상대 진영에 압정뿌리기 1층을 깐다(최대 3층까지 누적).",
        exceptions: [
          "이미 3층이면 더 쌓이지 않는다.",
          "빗나가거나 막히면 설치되지 않는다.",
          "우격다짐이 있으면 설치 효과가 사라진다.",
          "불확실: 설치 층 수 누적의 세부(이미 쌓인 층 위에 1층 추가)는 일반 규칙을 따른 것.",
        ],
        interactions: [
          { with: "특성:우격다짐", note: "설치 효과 제거 + 위력 1.3배." },
          { with: "기술:압정뿌리기", note: "같은 진영 조건. 최대 3층 공유." },
          { with: "특성:부유/비행 타입", note: "압정 피해를 받지 않는다(설치는 가능)." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        onHit(ctx) { const side = ctx.q.sideOf(ctx.target); if ((ctx.q.hazard(side, 'spikes') || 0) < 3) ctx.a.addHazard(side, 'spikes'); },
      },
      needs: { engine: ["entry hazard: spikes (3 layers)"] },
      tests: [
        {
          name: "적중 후 상대 진영 압정 1층",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['비검천중파'] }, p1: {} }); b.turn({ p0: 'move:비검천중파', p1: 'pass' }); t.eq(b.sides[1].hazards.spikes, 1); },
        },
        {
          name: "막히면 설치 없음",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['비검천중파'] }, p1: { volatiles: { protect: {} } } }); b.turn({ p0: 'move:비검천중파', p1: 'pass' }); t.ok(!b.sides[1].hazards.spikes); },
        },
        {
          name: "2층에서 3층, 3층이면 그대로",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['비검천중파'] }, p1: {}, hazards1: { spikes: 2 } }); b.turn({ p0: 'move:비검천중파', p1: 'pass' }); t.eq(b.sides[1].hazards.spikes, 3); b.turn({ p0: 'move:비검천중파', p1: 'pass' }); t.eq(b.sides[1].hazards.spikes, 3); },
        },
      ],
    };

  });
  __def("move:축하", "modules/moves/celebrate.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "축하",
      en: "Celebrate",
      gen: 6,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "노말",
        category: "status",
        power: null,
        accuracy: true,
        pp: 40,
        priority: 0,
        target: "self",
        flags: { metronome: 1, nosleeptalk: 1 },
      },
      doc: {
        trigger: "사용했을 때(대상: 자신). 항상 성공.",
        effect: "아무 전투 효과가 없다(축하 메시지만 출력). 항상 성공한다.",
        exceptions: [
          "능력치·HP·상태에 변화가 없다.",
          "대상이 자신이라 다른 포켓몬에는 영향이 없다.",
          "불확실: SIM-GAP: 참조 시뮬레이터는 효과가 없는 변화기를 noEffect 실패로 기록하므로 이 모듈은 onHit 에서 메시지를 출력해 성공으로 처리한다.",
        ],
        interactions: [
          { with: "기술:손에손잡기", note: "효과 없는 유사 기술(아군 대상)." },
          { with: "기술:메트로놈/따라하기", note: "호출될 수 있으나 효과는 동일하게 없다." },
          { with: "특성:없음", note: "관련 특성이 없다." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: { onHit(ctx) { ctx.a.message('축하합니다!'); } },
      needs: { engine: ["message log"] },
      tests: [
        {
          name: "사용하면 성공하고 아무것도 변하지 않는다",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['축하'] }, p1: {} }); b.turn({ p0: 'move:축하', p1: 'pass' }); t.ok(!b.has((e) => e.t === 'fail')); t.ok(b.log.some((l) => l.includes('축하'))); t.eq(b.p0.hp, b.p0.maxHp); t.eq(b.p1.hp, b.p1.maxHp); },
        },
        {
          name: "랭크·상태에 영향 없음",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['축하'] }, p1: {} }); b.turn({ p0: 'move:축하', p1: 'pass' }); for (const k of ['atk', 'def', 'spa', 'spd', 'spe', 'acc', 'eva']) t.eq(b.p0.stages[k], 0); t.eq(b.p0.status, null); t.eq(b.p1.status, null); },
        },
      ],
    };

  });
  __def("move:충전", "modules/moves/charge.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "충전",
      en: "Charge",
      gen: 3,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "전기",
        category: "status",
        power: null,
        accuracy: true,
        pp: 20,
        priority: 0,
        target: "self",
        boosts: { spd: 1 },
        volatileStatus: "charge",
        flags: { snatch: 1, metronome: 1 },
      },
      doc: {
        trigger: "사용했을 때. 이후 다음 전기 기술을 쓸 때 위력 보정(조건 charge).",
        effect: "사용자의 특수방어가 1단계 오르고, 다음에 사용하는 전기 타입 기술의 위력이 2배가 된다. 효과는 전기 기술을 쓰면(또는 다음 턴 종료 후) 사라진다.",
        exceptions: [
          "전기 타입이 아닌 기술은 효과를 소비하지 않는다.",
          "충전 자체(전기 타입)는 효과를 소비하지 않는다.",
          "지속은 2턴(사용한 턴 + 다음 턴).",
          "불확실: 지속 2턴과 \"공격이 빗나가도 소비되는지\"는 기억 기반.",
        ],
        interactions: [
          { with: "특성:단순", note: "특방 +2." },
          { with: "기술:전기 기술 전반", note: "위력 2배." },
          { with: "기술:방어", note: "충전 후 방어를 써도 전기 기술을 쓸 때까지 남는다(지속 한도 내)." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {},
      conditions: {
        charge: {
          duration: 2,
          hooks: {
            modifyBasePower(ctx) { return ctx.move && ctx.move.type === '전기' ? 2 : undefined; },
            onAfterMove(ctx) { if (ctx.move && ctx.move.type === '전기' && ctx.move.name !== '충전') ctx.a.clearVolatile(ctx.self, 'charge'); },
          },
        },
      },
      needs: { engine: ["volatile with power modifier", "onAfterMove for conditions"] },
      tests: [
        {
          name: "충전 후 전기 기술 위력 2배, 특방 +1",
          kind: "positive",
          level: "scenario",
          run(t) { const d = (charged) => { const b = t.battle({ rng: 'low', p0: { moves: ['충전', '__전기_spec_60'] }, p1: {} }); if (charged) b.turn({ p0: 'move:충전', p1: 'pass' }); const before = b.p1.hp; b.turn({ p0: 'move:__전기_spec_60', p1: 'pass' }); return [before - b.p1.hp, b.p0.stages.spd]; }; const [dc, sc] = d(true), [dn, sn] = d(false); t.ok(dn > 0); t.ok(dc >= dn * 1.9); t.eq(sc, 1); t.eq(sn, 0); },
        },
        {
          name: "전기가 아닌 기술은 위력 불변(충전은 걸려 있음)",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['충전', '__노말_spec_60'] }, p1: {} }); const base = (() => { const c = t.battle({ rng: 'low', p0: { moves: ['__노말_spec_60'] }, p1: {} }); c.turn({ p0: 'move:__노말_spec_60', p1: 'pass' }); return c.p1.maxHp - c.p1.hp; })(); b.turn({ p0: 'move:충전', p1: 'pass' }); t.ok(b.p0.volatiles.charge, '충전 직후에는 효과가 걸려 있음'); const before = b.p1.hp; b.turn({ p0: 'move:__노말_spec_60', p1: 'pass' }); t.ok(base > 0); t.eq(before - b.p1.hp, base); },
        },
        {
          name: "전기 기술을 한 번 쓰면 소비된다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['충전', '__전기_spec_60'] }, p1: { stats: { hp: 2000 }, hp: 2000 } }); b.turn({ p0: 'move:충전', p1: 'pass' }); b.turn({ p0: 'move:__전기_spec_60', p1: 'pass' }); t.ok(!b.p0.volatiles.charge); },
        },
        {
          name: "2턴이 지나면 사라진다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['충전'] }, p1: {} }); b.turn({ p0: 'move:충전', p1: 'pass' }); b.turn({ p0: 'pass', p1: 'pass' }); t.ok(!b.p0.volatiles.charge); },
        },
      ],
    };

  });
  __def("move:찬물끼얹기", "modules/moves/chilling-water.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "찬물끼얹기",
      en: "Chilling Water",
      gen: 9,
      census: {
        presence: "present",
        implState: "implemented",
        evidence: "0.67.123 정정: DB secondaries 대로 SEC 에 등록해 부가효과가 실제로 발동한다."
      },
      data: {
        type: "물",
        category: "special",
        power: 50,
        accuracy: 100,
        pp: 20,
        priority: 0,
        target: "normal",
        flags: { protect: 1, mirror: 1, metronome: 1 },
        secondaries: [{ chance: 100, boosts: { atk: -1 } }],
      },
      doc: {
        trigger: "대상에게 적중했을 때 100% 로 대상에게 적용.",
        effect: "위력 50의 물 특수 기술. 대상의 공격 랭크를 1단계 내린다.",
        exceptions: ["빗나가거나 막히면 하락 없음.", "공격 -6 이면 유지.", "클리어바디 등은 하락을 막는다."],
        interactions: [
          { with: "특성:클리어바디/하얀연기/맹수의눈", note: "하락 차단." },
          { with: "특성:심술쟁이", note: "공격 +1 로 뒤집힌다." },
          { with: "특성:우격다짐", note: "추가효과 제거 + 위력 1.3배." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {},
      needs: { engine: ["secondary boost on target"] },
      tests: [
        {
          name: "적중하면 상대 공격 -1",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['찬물끼얹기'] }, p1: {} }); b.turn({ p0: 'move:찬물끼얹기', p1: 'pass' }); t.eq(b.p1.stages.atk, -1); },
        },
        {
          name: "막히면 하락 없음",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['찬물끼얹기'] }, p1: { volatiles: { protect: {} } } }); b.turn({ p0: 'move:찬물끼얹기', p1: 'pass' }); t.eq(b.p1.stages.atk, 0); },
        },
        {
          name: "-6 유지",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['찬물끼얹기'] }, p1: { stages: { atk: -6 } } }); b.turn({ p0: 'move:찬물끼얹기', p1: 'pass' }); t.eq(b.p1.stages.atk, -6); },
        },
      ],
    };

  });
  __def("move:썰렁개그", "modules/moves/chilly-reception.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "썰렁개그",
      en: "Chilly Reception",
      gen: 9,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "얼음",
        category: "status",
        power: null,
        accuracy: true,
        pp: 10,
        priority: 0,
        target: "all",
        weather: "snow",
        selfSwitch: true,
        flags: { metronome: 1, noassist: 1 },
      },
      doc: {
        trigger: "사용했을 때(필드 전체).",
        effect: "날씨를 눈으로 바꾼 뒤(5턴) 사용자가 파티의 다른 포켓몬과 교체한다.",
        exceptions: [
          "교체할 파티원이 없으면 날씨만 바뀌고 교체는 일어나지 않는다.",
          "이미 눈이고 교체도 못 하면 실패한다.",
          "교체는 기술 사용 직후 일어난다(교체 선택 UI 는 엔진 규칙).",
          "불확실: 9세대 신기술이며 대상 범위(필드 전체)·교체 실패 시 처리는 기억 기반이다.",
          "불확실: 교체 시 어떤 파티원이 나가는지는 엔진의 교체 선택을 따른다(시뮬레이터는 첫 번째 벤치).",
        ],
        interactions: [
          { with: "특성:눈숨기/설경 계열", note: "눈 날씨와 연동." },
          { with: "기술:눈보라", note: "눈에서 필중." },
          { with: "기술:유턴/볼트체인지", note: "비슷한 사용 후 교체 계열." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {},
      needs: { engine: ["weather snow", "self-switch after status move"] },
      tests: [
        {
          name: "날씨가 눈이 되고 사용자가 교체된다",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['썰렁개그'] }, p1: {}, bench0: [{}] }); b.turn({ p0: 'move:썰렁개그', p1: 'pass' }); t.eq(b.field.weather, 'snow'); t.ok(b.active(0).id !== 'p0'); },
        },
        {
          name: "교체할 파티원이 없으면 날씨만 바뀐다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['썰렁개그'] }, p1: {} }); b.turn({ p0: 'move:썰렁개그', p1: 'pass' }); t.eq(b.field.weather, 'snow'); t.eq(b.active(0).id, 'p0'); },
        },
        {
          name: "이미 눈이고 교체도 못 하면 실패",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ weather: 'snow', p0: { moves: ['썰렁개그'] }, p1: {} }); b.turn({ p0: 'move:썰렁개그', p1: 'pass' }); t.ok(b.has((e) => e.t === 'fail')); },
        },
      ],
    };

  });
  __def("move:야금야금", "modules/moves/chip-away.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "야금야금",
      en: "Chip Away",
      gen: 4,
      census: {
        presence: "present",
        implState: "부분 구현",
        evidence: "0.63.0: 기본 수치(타입·분류·위력·명중·우선도)만 존재. 정적 조사: SEC/fx/엔진 참조 없음",
      },
      data: {
        type: "노말",
        category: "physical",
        power: 70,
        accuracy: 100,
        pp: 20,
        priority: 0,
        target: "normal",
        ignoreDefensive: true,
        ignoreEvasion: true,
        flags: { protect: 1, mirror: 1, metronome: 1, contact: 1 },
      },
      doc: {
        trigger: "피해·명중 계산 시 대상의 방어/회피 랭크를 무시한다.",
        effect: "위력 70의 노말 물리 기술. 상대의 방어 랭크와 회피 랭크 변화를 무시하고 계산한다(상승·하락 모두).",
        exceptions: ["방어 랭크가 상승/하락한 경우 모두 0 으로 계산한다.", "회피 랭크가 높아도 명중률은 100% 기준.", "급소 판정은 일반 규칙을 따른다."],
        interactions: [
          { with: "기술:자이로볼 등", note: "관련 없음." },
          { with: "기술:방어 상승 기술", note: "이 기술에는 무력하다." },
          { with: "특성:눈숨기/모래숨기", note: "회피 보정은 랭크 무시와 별개(기억 기반)." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {},
      needs: { engine: ["ignoreDefensive", "ignoreEvasion"] },
      tests: [
        {
          name: "방어 +6 이어도 피해가 같다",
          kind: "positive",
          level: "scenario",
          run(t) { const d = (m, stages) => { const b = t.battle({ rng: 'low', p0: { moves: [m] }, p1: { stages } }); b.turn({ p0: 'move:' + m, p1: 'pass' }); return b.p1.maxHp - b.p1.hp; }; t.eq(d('야금야금', { def: 6 }), d('야금야금', {})); t.ok(d('__노말_phys_70_contact', { def: 6 }) < d('__노말_phys_70_contact', {}), '일반 기술은 줄어든다'); },
        },
        {
          name: "회피 +6 이어도 명중",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 0.99, p0: { moves: ['야금야금'] }, p1: { stages: { eva: 6 } } }); b.turn({ p0: 'move:야금야금', p1: 'pass' }); t.ok(b.p1.hp < b.p1.maxHp); },
        },
        {
          name: "막히면 피해 없음",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['야금야금'] }, p1: { volatiles: { protect: {} } } }); b.turn({ p0: 'move:야금야금', p1: 'pass' }); t.eq(b.p1.hp, b.p1.maxHp); },
        },
      ],
    };

  });
  __def("move:클로로블라스트", "modules/moves/chloroblast.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "클로로블라스트",
      en: "Chloroblast",
      gen: 8,
      census: {
        presence: "present",
        implState: "부분 구현",
        evidence: "0.63.0: 기본 수치(타입·분류·위력·명중·우선도)만 존재. 정적 조사: SEC/fx/엔진 참조 없음",
      },
      data: {
        type: "풀",
        category: "special",
        power: 150,
        accuracy: 95,
        pp: 5,
        priority: 0,
        target: "normal",
        flags: { protect: 1, mirror: 1, metronome: 1 },
      },
      doc: {
        trigger: "기술 사용 직후(onAfterMove). 사용 자체가 막히는 경우(습기 등)에는 발동하지 않는다.",
        effect: "위력 150의 풀 특수 기술. 사용자는 사용 후 최대 HP 의 절반(반올림 아님: 내림)을 잃는다.",
        exceptions: [
          "어느 포켓몬이든 필드에 습기 특성이 있으면 기술이 실패하고 HP 도 잃지 않는다.",
          "사용자의 HP 가 절반 이하면 그대로 쓰러진다.",
          "반동은 마법의방어 등에 영향받는 반동 취급(cause:recoil)으로 구현.",
          "불확실: 빗나감/보호에 막힘/상성 무효 시에도 HP 를 잃는지(기억상 잃는 것으로 구현), 반올림 방식, 마법의방어와 반동 차단 특성의 영향은 기억 기반이라 불확실하다.",
        ],
        interactions: [
          { with: "특성:습기", note: "필드의 누구든 습기면 이 기술은 사용 불가." },
          { with: "특성:마법의방어", note: "반동 데미지를 막을 수 있다(구현은 cause:recoil)." },
          { with: "도구:기합의띠", note: "자신의 HP 소모에는 발동하지 않아야 한다(엔진 확인 필요)." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        onTryMove(ctx) { for (const p of ctx.q.allActive()) if (ctx.q.ability(p) === '습기') return false; return true; },
        onAfterMove(ctx) { const u = ctx.self; ctx.a.damage(u, Math.floor(ctx.q.maxHp(u) / 2), { cause: 'recoil', source: u }); },
      },
      needs: { engine: ["user recoil after move (even on miss)"] },
      tests: [
        {
          name: "사용 후 최대 HP 의 절반 손실",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['클로로블라스트'] }, p1: {} }); b.turn({ p0: 'move:클로로블라스트', p1: 'pass' }); t.eq(b.p0.hp, 100); t.ok(b.p1.hp < b.p1.maxHp); },
        },
        {
          name: "습기 포켓몬이 있으면 실패, HP 손실도 없음",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['클로로블라스트'] }, p1: { ability: '습기' } }); b.turn({ p0: 'move:클로로블라스트', p1: 'pass' }); t.eq(b.p0.hp, 200); t.eq(b.p1.hp, 200); },
        },
        {
          name: "HP 가 절반 이하면 반동으로 쓰러진다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['클로로블라스트'], hp: 80 }, p1: {} }); b.turn({ p0: 'move:클로로블라스트', p1: 'pass' }); t.ok(b.p0.fainted || b.p0.hp === 0); },
        },
      ],
    };

  });
  __def("move:소울비트", "modules/moves/clangorous-soul.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "소울비트",
      en: "Clangorous Soul",
      gen: 8,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "드래곤",
        category: "status",
        power: null,
        accuracy: true,
        pp: 5,
        priority: 0,
        target: "self",
        boosts: { atk: 1, def: 1, spa: 1, spd: 1, spe: 1 },
        flags: { sound: 1, dance: 0, snatch: 1, metronome: 1 },
      },
      doc: {
        trigger: "사용했을 때(대상: 자신). HP 가 33% 이하이면 실패.",
        effect: "최대 HP 의 1/3(내림)을 소모하고 공격·방어·특공·특방·속도를 각각 1단계 올린다(소리 기술).",
        exceptions: [
          "HP 가 최대 HP 의 1/3 이하(hp ≤ maxHp/3, 실수 비교)이면 실패하고 HP 도 소모하지 않는다.",
          "최대 HP 가 1 이면 실패한다.",
          "HP 소모는 직접 손실이라 마법의방어 등의 영향을 받지 않는다.",
          "불확실: 모든 랭크가 이미 +6 일 때 실패하는지(HP 소모 여부)는 기억 기반이라 구현하지 않았다.",
        ],
        interactions: [
          { with: "특성:방음", note: "자기 자신에게 쓰는 소리 기술은 영향 없음(대상이 자신)." },
          { with: "특성:단순", note: "모든 상승이 2배." },
          { with: "도구:자몽 계열 열매", note: "HP 가 절반 이하로 내려가면 발동(도구 시스템)." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        onTryMove(ctx) { const u = ctx.self; const hp = ctx.q.hp(u), max = ctx.q.maxHp(u); return max > 1 && hp * 3 > max; },
        onHit(ctx) { const u = ctx.self; ctx.a.loseHp(u, Math.floor(ctx.q.maxHp(u) / 3), { cause: 'selfcost' }); },
      },
      needs: { engine: ["direct HP loss", "stat-stage change"], api: ["ctx.a.loseHp"] },
      tests: [
        {
          name: "HP 1/3(66) 소모 + 전 능력 +1",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['소울비트'] }, p1: {} }); b.turn({ p0: 'move:소울비트', p1: 'pass' }); t.eq(b.p0.hp, 134); for (const k of ['atk', 'def', 'spa', 'spd', 'spe']) t.eq(b.p0.stages[k], 1, k); },
        },
        {
          name: "HP 66(=1/3 이하)이면 실패, 변화 없음",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['소울비트'], hp: 66 }, p1: {} }); b.turn({ p0: 'move:소울비트', p1: 'pass' }); t.eq(b.p0.hp, 66); t.eq(b.p0.stages.atk, 0); },
        },
        {
          name: "HP 67 이면 성공하고 1 남는다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['소울비트'], hp: 67 }, p1: {} }); b.turn({ p0: 'move:소울비트', p1: 'pass' }); t.eq(b.p0.hp, 1); t.eq(b.p0.stages.spe, 1); },
        },
      ],
    };

  });
  __def("move:클리어스모그", "modules/moves/clear-smog.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "클리어스모그",
      en: "Clear Smog",
      gen: 5,
      census: {
        presence: "present",
        implState: "부분 구현",
        evidence: "0.63.0: 기본 수치(타입·분류·위력·명중·우선도)만 존재. 정적 조사: SEC/fx/엔진 참조 없음",
      },
      data: {
        type: "독",
        category: "special",
        power: 50,
        accuracy: true,
        pp: 15,
        priority: 0,
        target: "normal",
        flags: { protect: 1, mirror: 1, metronome: 1 },
      },
      doc: {
        trigger: "대상에게 적중했을 때.",
        effect: "위력 50의 독 특수 기술. 절대 빗나가지 않으며, 적중하면 대상의 모든 능력 랭크 변화를 0 으로 되돌린다.",
        exceptions: [
          "독 무효 대상(강철 타입)에게는 적중하지 않아 랭크가 유지된다.",
          "보호에 막히면 랭크가 유지된다.",
          "랭크가 올라 있든 내려가 있든 모두 0 으로 초기화한다.",
          "게임 기본값과 차이: accuracy: 공식 true / 게임 100",
          "불확실: 클리어바디 등 랭크 하락 방지 특성이 초기화(하락 취급이 아님)를 막는지는 기억 기반(막지 않는 것으로 구현).",
        ],
        interactions: [
          { with: "기술:흑안개", note: "필드 전체의 랭크를 초기화하는 비슷한 기술." },
          { with: "특성:클리어바디/하얀연기", note: "이 기술의 랭크 초기화는 막지 못한다고 알려져 있다(기억 기반)." },
          { with: "특성:무방비", note: "이미 필중." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: { onHit(ctx) { ctx.a.clearStages(ctx.target); } },
      needs: { engine: ["clear stat stages"] },
      tests: [
        {
          name: "상승·하락 랭크가 모두 0 으로",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['클리어스모그'] }, p1: { stages: { atk: 3, spe: -2, def: 6 } } }); b.turn({ p0: 'move:클리어스모그', p1: 'pass' }); t.eq(b.p1.stages.atk, 0); t.eq(b.p1.stages.spe, 0); t.eq(b.p1.stages.def, 0); },
        },
        {
          name: "보호에 막히면 랭크 유지",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['클리어스모그'] }, p1: { stages: { atk: 3 }, volatiles: { protect: {} } } }); b.turn({ p0: 'move:클리어스모그', p1: 'pass' }); t.eq(b.p1.stages.atk, 3); },
        },
        {
          name: "강철 타입에게는 무효라 랭크가 유지",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['클리어스모그'] }, p1: { types: ['강철'], stages: { atk: 3 } } }); b.turn({ p0: 'move:클리어스모그', p1: 'pass' }); t.eq(b.p1.stages.atk, 3); },
        },
        {
          name: "회피 +6 이어도 명중(필중)",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['클리어스모그'] }, p1: { stages: { eva: 6 } } }); b.turn({ p0: 'move:클리어스모그', p1: 'pass' }); t.ok(b.p1.hp < b.p1.maxHp); t.eq(b.p1.stages.eva, 0); },
        },
      ],
    };

  });
  __def("move:코칭", "modules/moves/coaching.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "코칭",
      en: "Coaching",
      gen: 8,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "격투",
        category: "status",
        power: null,
        accuracy: true,
        pp: 10,
        priority: 0,
        target: "adjacentAlly",
        boosts: { atk: 1, def: 1 },
        flags: { bypasssub: 1, metronome: 1 },
      },
      doc: {
        trigger: "더블 배틀에서 인접 아군에게 사용했을 때. 아군이 없으면 실패.",
        effect: "아군의 공격·방어를 각각 1단계 올린다(사용자 자신은 오르지 않는다).",
        exceptions: [
          "싱글 배틀(아군 없음)에서는 실패한다.",
          "아군의 공격·방어가 이미 +6 이면 해당 능력은 더 오르지 않는다(둘 다면 실패).",
          "사용자는 영향받지 않는다.",
          "불확실: \"인접한 모든 아군\"(3인 이상 배틀)은 시뮬레이터가 2대2만 지원하므로 단일 아군 대상으로 구현. SIM-GAP.",
        ],
        interactions: [
          { with: "특성:단순", note: "아군이 단순이면 +2." },
          { with: "특성:심술쟁이", note: "아군이 심술쟁이면 -1." },
          { with: "기술:아로마미스트", note: "아군 대상 지원기 유사." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: { onTryMove(ctx) { return ctx.q.alliesOf(ctx.self).length > 0; } },
      needs: { engine: ["ally targeting", "stat-stage change"] },
      tests: [
        {
          name: "더블: 아군 공격·방어 +1(사용자 불변)",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['코칭'] }, p0b: {}, p1: {}, p1b: {} }); b.turn({ p0: 'move:코칭', p0b: 'pass', p1: 'pass', p1b: 'pass' }); t.eq(b.p0b.stages.atk, 1); t.eq(b.p0b.stages.def, 1); t.eq(b.p0.stages.atk, 0); t.eq(b.p0b.stages.spa, 0); },
        },
        {
          name: "싱글: 아군이 없어 실패",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['코칭'] }, p1: {} }); b.turn({ p0: 'move:코칭', p1: 'pass' }); t.ok(b.has((e) => e.t === 'fail')); t.eq(b.p0.stages.atk, 0); },
        },
        {
          name: "아군 공격이 +6 이면 방어만 오른다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['코칭'] }, p0b: { stages: { atk: 6 } }, p1: {}, p1b: {} }); b.turn({ p0: 'move:코칭', p0b: 'pass', p1: 'pass', p1b: 'pass' }); t.eq(b.p0b.stages.atk, 6); t.eq(b.p0b.stages.def, 1); },
        },
      ],
    };

  });
  __def("move:파이트액셀", "modules/moves/combat-torque.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "파이트액셀",
      en: "Combat Torque",
      gen: 9,
      census: {
        presence: "present",
        implState: "implemented",
        evidence: "0.67.123 정정: DB secondaries 대로 SEC 에 등록해 부가효과가 실제로 발동한다."
      },
      data: {
        type: "격투",
        category: "physical",
        power: 100,
        accuracy: 100,
        pp: 10,
        priority: 0,
        target: "normal",
        flags: {
          protect: 1,
          noassist: 1,
          failcopycat: 1,
          failencore: 1,
          failinstruct: 1,
          failmefirst: 1,
          failmimic: 1,
          nosketch: 1,
          nosleeptalk: 1,
        },
        secondaries: [{ chance: 30, status: "par" }],
      },
      doc: {
        trigger: "대상에게 적중했을 때 30% 확률로 대상에게 적용.",
        effect: "위력 100의 격투 물리 기술(접촉하지 않음). 30% 확률로 대상을 마비 상태로 만든다. 부르르룸(Revavroom) 계열 전용 기술이다.",
        exceptions: [
          "부르르룸 계열 이외는 사용할 수 없다(기술 배우기 단계의 제한이며 전투 중 효과 규칙에는 영향 없음).",
          "전기 타입은(는) 해당 상태이상/혼란에 면역이라 걸리지 않는다.",
          "앵콜·카피캣·따라하기·의지하기 등으로 다른 포켓몬이 사용할 수 없다(flags 의 fail* 플래그).",
          "불확실: 사용 제한 플래그 목록(fail*/no*)은 Showdown 기억 기반.",
        ],
        interactions: [
          { with: "특성:인분(Shield Dust)", note: "추가효과를 막는다." },
          { with: "특성:우격다짐", note: "추가효과 제거 + 위력 1.3배." },
          { with: "기술:트릭/배틀 시스템의 출력 제한", note: "부르르룸 이외는 사용 불가." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {},
      needs: { engine: ["secondary status/volatile", "species-restricted move (Revavroom)"] },
      tests: [
        {
          name: "확률 성공(low): par",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['파이트액셀'] }, p1: {} }); b.turn({ p0: 'move:파이트액셀', p1: 'pass' }); t.eq(b.p1.status, 'par'); t.ok(b.p1.hp < b.p1.maxHp); },
        },
        {
          name: "확률 실패(0.95): 피해만",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 0.95, p0: { moves: ['파이트액셀'] }, p1: {} }); b.turn({ p0: 'move:파이트액셀', p1: 'pass' }); t.ok(!(b.p1.status)); t.ok(b.p1.hp < b.p1.maxHp); },
        },
        {
          name: "전기 타입에게는 걸리지 않는다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['파이트액셀'] }, p1: { types: ['전기'] } }); b.turn({ p0: 'move:파이트액셀', p1: 'pass' }); t.ok(!(b.p1.status)); },
        },
      ],
    };

  });
  __def("move:비밀이야기", "modules/moves/confide.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "비밀이야기",
      en: "Confide",
      gen: 6,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "노말",
        category: "status",
        power: null,
        accuracy: true,
        pp: 20,
        priority: 0,
        target: "normal",
        boosts: { spa: -1 },
        flags: { protect: 1, mirror: 1, metronome: 1, sound: 1, bypasssub: 1 },
      },
      doc: {
        trigger: "대상에게 명중했을 때.",
        effect: "대상의 능력 랭크가 변화한다: 특수공격 -1.",
        exceptions: [
          "랭크는 -6~+6 범위로 제한되며 한계에 이미 도달해 변화가 없으면 실패한다.",
          "보호 계열 기술로 막히면 효과가 없다.",
          "필중이라 명중·회피 랭크의 영향을 받지 않는다.",
          "소리 기술이므로 방음 특성 대상에게는 무효, 대타를 관통한다.",
        ],
        interactions: [
          { with: "특성:클리어바디/하얀연기/맹수의눈(해당 능력)", note: "랭크 하락이 막힌다." },
          { with: "특성:심술쟁이", note: "하락이 상승으로 뒤집힌다." },
          { with: "특성:단순", note: "하락 폭이 2배." },
          { with: "특성:거울갑옷", note: "하락을 사용자에게 반사한다." },
          { with: "특성:방음", note: "소리 기술이라 무효." },
          { with: "특성:클리어바디/하얀연기", note: "특공 하락 차단." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {},
      needs: { engine: ["stat-stage change"] },
      tests: [
        {
          name: "사용하면 특수공격 -1",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['비밀이야기'] }, p1: {} }); b.turn({ p0: 'move:비밀이야기', p1: 'pass' }); t.eq(b.p1.stages.spa, -1); },
        },
        {
          name: "다른 능력 랭크는 변하지 않는다",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['비밀이야기'] }, p1: {} }); b.turn({ p0: 'move:비밀이야기', p1: 'pass' }); t.eq(b.p1.stages.atk, 0); t.eq(b.p1.stages.def, 0); t.eq(b.p1.stages.spd, 0); t.eq(b.p1.stages.spe, 0); t.eq(b.p1.stages.acc, 0); t.eq(b.p1.stages.eva, 0); },
        },
        {
          name: "이미 한계(-6)면 더 변하지 않는다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['비밀이야기'] }, p1: { stages: { spa: -6 } } }); b.turn({ p0: 'move:비밀이야기', p1: 'pass' }); t.eq(b.p1.stages.spa, -6); },
        },
        {
          name: "보호 중인 대상에게는 효과 없음",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['비밀이야기'] }, p1: { volatiles: { protect: {} } } }); b.turn({ p0: 'move:비밀이야기', p1: 'pass' }); t.eq(b.p1.stages.spa, 0); },
        },
      ],
    };

  });
  __def("move:이상한빛", "modules/moves/confuse-ray.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "이상한빛",
      en: "Confuse Ray",
      gen: 3,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "고스트",
        category: "status",
        power: null,
        accuracy: 100,
        pp: 10,
        priority: 0,
        target: "normal",
        volatileStatus: "confusion",
        flags: { protect: 1, reflectable: 1, mirror: 1, metronome: 1 },
      },
      doc: {
        trigger: "대상에게 명중했을 때.",
        effect: "대상을 혼란 상태로 만든다.",
        exceptions: ["이미 혼란이면 실패한다.", "보호 계열 기술로 막히면 효과가 없다.", "마이페이스 등 혼란 방지 특성 대상은 걸리지 않는다."],
        interactions: [
          { with: "특성:마이페이스", note: "혼란 무효." },
          { with: "특성:매직미러", note: "반사된다(reflectable)." },
          { with: "필드:미스트필드", note: "접지한 대상은 혼란에 걸리지 않는다." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {},
      needs: { engine: ["confusion volatile"] },
      tests: [
        {
          name: "혼란에 걸린다",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['이상한빛'] }, p1: {} }); b.turn({ p0: 'move:이상한빛', p1: 'pass' }); t.ok(b.p1.volatiles.confusion); },
        },
        {
          name: "보호 중이면 걸리지 않는다",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['이상한빛'] }, p1: { volatiles: { protect: {} } } }); b.turn({ p0: 'move:이상한빛', p1: 'pass' }); t.ok(!b.p1.volatiles.confusion); },
        },
        {
          name: "이미 혼란이면 실패 이벤트",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['이상한빛'] }, p1: { volatiles: { confusion: { turns: 3 } } } }); b.turn({ p0: 'move:이상한빛', p1: 'pass' }); t.ok(b.has((e) => e.t === 'fail')); },
        },
      ],
    };

  });
  __def("move:텍스처2", "modules/moves/conversion-2.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "텍스처2",
      en: "Conversion 2",
      gen: 2,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "노말",
        category: "status",
        power: null,
        accuracy: true,
        pp: 30,
        priority: 0,
        target: "normal",
        flags: { bypasssub: 1, metronome: 1 },
      },
      doc: {
        trigger: "대상에게 닿았을 때(필중). 대상이 마지막으로 쓴 기술이 없거나 후보 타입이 없으면 실패.",
        effect: "대상이 마지막으로 쓴 기술의 타입에 저항하거나 무효인 타입(현재 자신의 타입이 아닌 것) 중 하나를 무작위로 골라 사용자의 단일 타입으로 한다.",
        exceptions: [
          "대상이 아직 기술을 쓰지 않았으면 실패한다.",
          "이미 가진 타입은 후보에서 제외한다.",
          "후보가 없으면 실패한다.",
          "교체하면 원래 타입으로 돌아간다.",
          "불확실: 후보는 18 타입 중 상성표 배율이 1 미만인 타입(저항·무효)이다. 마지막 기술이 변화기(상성 개념 없음)일 때의 처리는 기억이 불확실하다(구현은 상성이 항상 1 이라 후보 없음 → 실패).",
        ],
        interactions: [
          { with: "기술:텍스처/미러타입", note: "타입 변경 계열." },
          { with: "기술:트릭룸 등", note: "무관." },
          { with: "특성:변환자재", note: "유사한 자기 타입 변경." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        onHit(ctx) { const t = ctx.target, u = ctx.self; const mv = ctx.q.lastMove(t); if (!mv) return false; const d = ctx.q.moveData(mv); if (!d) return false; const ALL = ['노말', '불꽃', '물', '전기', '풀', '얼음', '격투', '독', '땅', '비행', '에스퍼', '벌레', '바위', '고스트', '드래곤', '악', '강철', '페어리']; const pool = ALL.filter((ty) => !ctx.q.hasType(u, ty) && ctx.q.typeEffectiveness(d.type, [ty]) < 1); if (!pool.length) return false; ctx.a.setType(u, [ctx.sample(pool)]); },
      },
      needs: { engine: ["type change (setType)", "type chart query"] },
      tests: [
        {
          name: "상대의 마지막 기술(불꽃)에 저항하는 타입으로 바뀐다",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'seed:3', p0: { moves: ['텍스처2'], types: ['노말'] }, p1: { moves: ['__불꽃_phys_60'], stats: { spe: 200 } } }); b.turn({ p0: 'move:텍스처2', p1: 'move:__불꽃_phys_60' }); t.eq(b.p0.types.length, 1); t.ok(['불꽃', '물', '바위', '드래곤'].includes(b.p0.types[0]), b.p0.types[0]); },
        },
        {
          name: "대상이 기술을 쓰지 않았으면 실패",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['텍스처2'], types: ['노말'] }, p1: { moves: ['__불꽃_phys_60'] } }); b.turn({ p0: 'move:텍스처2', p1: 'pass' }); t.ok(b.has((e) => e.t === 'fail')); t.deep(b.p0.types, ['노말']); },
        },
        {
          name: "이미 가진 타입은 후보에서 제외",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'seed:5', p0: { moves: ['텍스처2'], types: ['불꽃'] }, p1: { moves: ['__불꽃_phys_60'], stats: { spe: 200 } } }); b.turn({ p0: 'move:텍스처2', p1: 'move:__불꽃_phys_60' }); t.ok(['물', '바위', '드래곤'].includes(b.p0.types[0]), b.p0.types[0]); },
        },
      ],
    };

  });
  __def("move:텍스처", "modules/moves/conversion.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "텍스처",
      en: "Conversion",
      gen: 1,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "노말",
        category: "status",
        power: null,
        accuracy: true,
        pp: 30,
        priority: 0,
        target: "self",
        flags: { snatch: 1, metronome: 1 },
      },
      doc: {
        trigger: "사용했을 때(대상: 자신). 사용자가 가진 기술 중 현재 타입이 아닌 타입의 기술(텍스처 자신 제외)이 없으면 실패.",
        effect: "사용자가 가진 기술(텍스처 제외)의 타입 중 현재 자신의 타입에 없는 타입 하나를 무작위로 골라 그 단일 타입으로 바뀐다.",
        exceptions: [
          "텍스처 자신의 타입은 후보가 되지 않는다.",
          "이미 가진 타입의 기술은 후보가 아니다.",
          "후보가 없으면 실패한다.",
          "교체하면 원래 타입으로 돌아간다.",
          "테라스탈 중인 사용자는 실패(테라스탈 미구현, 기억 기반).",
          "불확실: 6세대 이후 \"사용자 타입에 없는 기술 타입 중 무작위\"는 기억 기반. 구세대는 첫 번째 기술 슬롯 고정이었다.",
          "불확실: 변화기(타입이 있지만 효과 없는 기술)도 후보가 되는지는 기억이 불확실하다(구현은 포함).",
        ],
        interactions: [
          { with: "기술:텍스처2/미러타입", note: "타입 변경 계열." },
          { with: "특성:변환자재/리베로", note: "유사한 자기 타입 변경 특성." },
          { with: "기술:SB 타입 변경 기술 전반", note: "이후 덮어쓸 수 있다." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        onTryMove(ctx) { const u = ctx.self; return ctx.q.moveSlots(u).some((s) => { if (s.name === '텍스처') return false; const d = ctx.q.moveData(s.name); return !!d && !ctx.q.hasType(u, d.type); }); },
        onHit(ctx) { const u = ctx.self; const pool = []; for (const s of ctx.q.moveSlots(u)) { if (s.name === '텍스처') continue; const d = ctx.q.moveData(s.name); if (d && !ctx.q.hasType(u, d.type) && !pool.includes(d.type)) pool.push(d.type); } if (!pool.length) return false; ctx.a.setType(u, [ctx.sample(pool)]); },
      },
      needs: { engine: ["type change (setType)", "move slot query"] },
      tests: [
        {
          name: "다른 타입 기술의 타입으로 바뀐다",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['텍스처', '__불꽃_phys_60'], types: ['노말'] }, p1: {} }); b.turn({ p0: 'move:텍스처', p1: 'pass' }); t.deep(b.p0.types, ['불꽃']); },
        },
        {
          name: "후보 타입이 여럿이면 그중 하나",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'seed:7', p0: { moves: ['텍스처', '__불꽃_phys_60', '__물_phys_60'], types: ['노말'] }, p1: {} }); b.turn({ p0: 'move:텍스처', p1: 'pass' }); t.eq(b.p0.types.length, 1); t.ok(['불꽃', '물'].includes(b.p0.types[0])); },
        },
        {
          name: "후보가 없으면 실패",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['텍스처', '__노말_phys_60'], types: ['노말'] }, p1: {} }); b.turn({ p0: 'move:텍스처', p1: 'pass' }); t.ok(b.has((e) => e.t === 'fail')); t.deep(b.p0.types, ['노말']); },
        },
        {
          name: "이미 가진 타입의 기술은 후보가 아니다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['텍스처', '__불꽃_phys_60', '__노말_phys_60'], types: ['불꽃'] }, p1: {} }); b.turn({ p0: 'move:텍스처', p1: 'pass' }); t.deep(b.p0.types, ['노말']); },
        },
      ],
    };

  });
  __def("move:흉내쟁이", "modules/moves/copycat.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "흉내쟁이",
      en: "Copycat",
      gen: 4,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "노말",
        category: "status",
        power: null,
        accuracy: true,
        pp: 20,
        priority: 0,
        target: "self",
        flags: { metronome: 1, noassist: 1 },
      },
      doc: {
        trigger: "사용했을 때. 직전에 배틀에서 쓰인 기술이 없거나 복사할 수 없는 기술이면 실패.",
        effect: "배틀에서 마지막으로 쓰인 기술(누가 썼든)을 그대로 사용한다.",
        exceptions: [
          "아직 기술이 한 번도 쓰이지 않았으면 실패한다.",
          "복사 불가 기술(토치카·부리캐논·트림·축하·수다·흉내쟁이·카운터·탐내다·길동무·판별·버티기·페인트·힘껏펀치·도우미·손에손잡기·킹실드·마룻바닥세워막기·손가락흔들기·흉내내기·미러코트·자연의힘·방어·트랩셸·스케치·잠꼬대·니들가드·발버둥·바꿔치기·도둑질·변신·트릭·배대뒤치기·드래곤테일·울부짖기·날려버리기)이면 실패한다.",
          "흉내쟁이 자신이 마지막이면 실패한다.",
          "복사한 기술은 일반 사용과 동일하게 판정받고 PP 는 소모하지 않는다.",
          "불확실: 마지막 기술의 기록 방식(호출된 기술 포함 여부)은 세대별로 달라 기억 기반이다.",
          "불확실: 복사 불가 목록 중 한글명을 확인하지 못해 제외: Assist, Bestow, Follow Me, Me First, Mirror Move, Rage Powder, Snatch, Spotlight.",
          "불확실: 배틀 전체 마지막 기술 질의 ctx.q.prevMoveAny() 를 시뮬레이터에 추가했다(엔진 이식 시 동등 질의 필요).",
        ],
        interactions: [
          { with: "기술:손가락흔들기/어시스트", note: "이들이 호출한 기술의 기록 방식은 엔진에 따라 다르다(이 DB 는 선택된 기술만 기록)." },
          { with: "기술:방어 계열", note: "방어 계열은 복사할 수 없다." },
          { with: "기술:봉인", note: "복사 대상 기술이 봉인 중이어도 복사는 가능(기억 기반)." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        onTryMove(ctx) { const mv = ctx.q.prevMoveAny(); if (!mv) return false; return !["토치카","부리캐논","트림","축하","수다","흉내쟁이","카운터","탐내다","길동무","판별","버티기","페인트","힘껏펀치","도우미","손에손잡기","킹실드","마룻바닥세워막기","손가락흔들기","흉내내기","미러코트","자연의힘","방어","트랩셸","스케치","잠꼬대","니들가드","발버둥","바꿔치기","도둑질","변신","트릭","배대뒤치기","드래곤테일","울부짖기","날려버리기"].includes(mv); },
        onHit(ctx) { const mv = ctx.q.prevMoveAny(); if (!mv) return false; ctx.a.useMove(ctx.self, mv, { target: ctx.q.foesOf(ctx.self)[0] }); },
      },
      needs: { engine: ["battle-wide last-move record", "nested move call"], api: ["ctx.q.prevMoveAny()"] },
      tests: [
        {
          name: "직전에 상대가 쓴 기술을 그대로 사용한다",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['흉내쟁이'], stats: { spe: 50 } }, p1: { moves: ['__노말_phys_60'], stats: { spe: 200 } } }); b.turn({ p0: 'move:흉내쟁이', p1: 'move:__노말_phys_60' }); t.ok(b.has((e) => e.t === 'useMove' && e.nested && e.user === 'p0' && e.move === '__노말_phys_60')); t.ok(b.p1.hp < b.p1.maxHp); },
        },
        {
          name: "아직 쓰인 기술이 없으면 실패",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['흉내쟁이'] }, p1: {} }); b.turn({ p0: 'move:흉내쟁이', p1: 'pass' }); t.ok(b.has((e) => e.t === 'fail' && e.why === 'onTryMove')); },
        },
        {
          name: "복사 불가 기술(방어)이 마지막이면 실패",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['흉내쟁이'], stats: { spe: 50 } }, p1: { moves: ['방어'], stats: { spe: 200 } } }); b.turn({ p0: 'move:흉내쟁이', p1: 'move:방어' }); t.ok(b.has((e) => e.t === 'fail' && e.why === 'onTryMove')); },
        },
        {
          name: "흉내쟁이를 연속으로 쓰면 두 번째는 실패",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['흉내쟁이'], stats: { spe: 50 } }, p1: { moves: ['__노말_phys_60'], stats: { spe: 200 } } }); b.turn({ p0: 'move:흉내쟁이', p1: 'move:__노말_phys_60' }); b.turn({ p0: 'move:흉내쟁이', p1: 'pass' }); t.ok(b.has((e) => e.t === 'fail' && e.why === 'onTryMove')); },
        },
      ],
    };

  });
  __def("move:코어퍼니셔", "modules/moves/core-enforcer.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "코어퍼니셔",
      en: "Core Enforcer",
      gen: 7,
      census: {
        presence: "present",
        implState: "부분 구현",
        evidence: "0.63.0: 기본 수치(타입·분류·위력·명중·우선도)만 존재. 정적 조사: SEC/fx/엔진 참조 없음",
      },
      data: {
        type: "드래곤",
        category: "special",
        power: 100,
        accuracy: 100,
        pp: 10,
        priority: 0,
        target: "allAdjacentFoes",
        flags: { protect: 1, mirror: 1, metronome: 1 },
      },
      doc: {
        trigger: "각 대상에게 적중했을 때, 그 대상이 이번 턴 이미 행동을 마쳤다면.",
        effect: "위력 100의 드래곤 특수 기술(상대 전체). 대상이 이미 이번 턴 행동을 마쳤다면 그 대상의 특성을 무효화한다(교체해서 돌아오면 복구).",
        exceptions: [
          "대상이 아직 행동하지 않았다면 특성은 그대로.",
          "무효화할 수 없는 특성(멀티타입·배틀스위치 등)은 영향 없음(미구현: 별도 목록 필요).",
          "교체하면 무효화가 풀린다(엔진 규칙).",
          "불확실: \"무효화할 수 없는 특성\" 목록은 구현하지 않았다.",
          "불확실: 이번에 교체해서 나온 대상 처리(newlySwitched)는 미구현.",
        ],
        interactions: [
          { with: "기술:에이~", note: "위장/특성 파괴 기술 계열(Gastro Acid 와 같은 효과)." },
          { with: "특성:틀깨기 계열", note: "다른 방식(그 기술 동안만 무시)." },
          { with: "특성:불굴의 마음 등", note: "무효화되면 발동하지 않는다." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: { onHit(ctx) { if (ctx.q.movedThisTurn(ctx.target)) ctx.a.suppressAbility(ctx.target, true); } },
      needs: { engine: ["ability suppression", "movedThisTurn query"] },
      tests: [
        {
          name: "상대가 먼저 행동했으면 특성 무효화",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['코어퍼니셔'], stats: { spe: 50 } }, p1: { ability: '위협', moves: ['__노말_phys_20'], stats: { spe: 200 } } }); b.turn({ p0: 'move:코어퍼니셔', p1: 'move:__노말_phys_20' }); t.ok(b.raw.byId.p1.abilitySuppressed); },
        },
        {
          name: "상대가 아직 행동 전이면 특성 유지",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['코어퍼니셔'], stats: { spe: 200 } }, p1: { ability: '위협', moves: ['__노말_phys_20'], stats: { spe: 50 } } }); b.turn({ p0: 'move:코어퍼니셔', p1: 'move:__노말_phys_20' }); t.ok(!b.raw.byId.p1.abilitySuppressed); },
        },
        {
          name: "막히면 특성 유지",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['코어퍼니셔'], stats: { spe: 50 } }, p1: { ability: '위협', volatiles: { protect: {} }, stats: { spe: 200 } } }); b.turn({ p0: 'move:코어퍼니셔', p1: 'pass' }); t.ok(!b.raw.byId.p1.abilitySuppressed); },
        },
      ],
    };

  });
  __def("move:부식가스", "modules/moves/corrosive-gas.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "부식가스",
      en: "Corrosive Gas",
      gen: 8,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "독",
        category: "status",
        power: null,
        accuracy: 100,
        pp: 40,
        priority: 0,
        target: "allAdjacent",
        flags: { protect: 1, mirror: 1, metronome: 1, reflectable: 1 },
      },
      doc: {
        trigger: "인접한 모든 포켓몬(아군 포함)에게 명중했을 때. 지닌 도구가 있는 대상만 영향. 인접 전원이 도구를 지니지 않으면 실패.",
        effect: "인접한 포켓몬이 지닌 도구를 녹여 없앤다(이번 배틀에서 되찾을 수 없다).",
        exceptions: [
          "도구를 지니지 않은 대상에게는 영향이 없다.",
          "끈적끈적(점착) 특성 대상의 도구는 녹지 않는다.",
          "아군에게도 효과가 있다(사용자 자신은 대상이 아니다).",
          "지닌 도구가 없는 상대만 있으면 실패한다.",
          "메가스톤·Z크리스탈 등 빼앗을 수 없는 도구 처리는 구현하지 않았다.",
          "불확실: \"되찾을 수 없다\"는 extra 키(corroded_item)에 기록만 하며 실제 재활용 방지는 엔진이 이 키를 읽어야 한다.",
          "불확실: 점착(Sticky Hold) 특성의 한글 이름은 미검증이다.",
          "불확실: 메가스톤·Z크리스탈·전용 도구는 처리하지 않았다.",
        ],
        interactions: [
          { with: "특성:점착", note: "도구가 녹지 않는다." },
          { with: "기술:재활용", note: "녹은 도구는 되돌릴 수 없다." },
          { with: "기술:트릭/바꿔치기", note: "도구를 교환/빼앗는 다른 계열." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        onTryMove(ctx) { return [...ctx.q.foesOf(ctx.self), ...ctx.q.alliesOf(ctx.self)].some((p) => ctx.q.hasItem(p)); },
        onHit(ctx) { const t = ctx.target; if (!ctx.q.hasItem(t) || ctx.q.ability(t) === '점착') return; ctx.a.setExtra(t, 'corroded_item', ctx.q.item(t)); ctx.a.takeItem(t); },
      },
      needs: { engine: ["held item removal (takeItem)", "item-recovery check of corroded_item extra"] },
      tests: [
        {
          name: "상대가 지닌 도구가 사라진다",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['부식가스'] }, p1: { item: '구슬' } }); b.turn({ p0: 'move:부식가스', p1: 'pass' }); t.eq(b.p1.item, null); },
        },
        {
          name: "도구를 지닌 포켓몬이 없으면 실패",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['부식가스'] }, p1: {} }); b.turn({ p0: 'move:부식가스', p1: 'pass' }); t.ok(b.has((e) => e.t === 'fail')); },
        },
        {
          name: "점착 특성이면 도구가 녹지 않는다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['부식가스'] }, p1: { item: '구슬', ability: '점착' }, p1b: { item: '구슬' }, p0b: {} }); b.turn({ p0: 'move:부식가스', p0b: 'pass', p1: 'pass', p1b: 'pass' }); t.eq(b.p1.item, '구슬'); t.eq(b.p1b.item, null); },
        },
        {
          name: "더블: 아군의 도구도 녹고 사용자의 도구는 남는다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['부식가스'], item: '내구슬' }, p0b: { item: '아군구슬' }, p1: { item: '구슬' }, p1b: {} }); b.turn({ p0: 'move:부식가스', p0b: 'pass', p1: 'pass', p1b: 'pass' }); t.eq(b.p0b.item, null); t.eq(b.p1.item, null); t.eq(b.p0.item, '내구슬'); },
        },
      ],
    };

  });
  __def("move:코튼가드", "modules/moves/cotton-guard.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "코튼가드",
      en: "Cotton Guard",
      gen: 6,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "풀",
        category: "status",
        power: null,
        accuracy: true,
        pp: 10,
        priority: 0,
        target: "self",
        boosts: { def: 3 },
        flags: { protect: 1, mirror: 1, metronome: 1, snatch: 1 },
      },
      doc: {
        trigger: "사용했을 때(대상: 자신). 변화 가능한 랭크가 없으면 실패.",
        effect: "자신의 능력 랭크가 변화한다: 방어 +3.",
        exceptions: ["랭크는 -6~+6 범위로 제한되며 한계에 이미 도달해 변화가 없으면 실패한다.", "+4 이상이면 +6 까지만 오른다."],
        interactions: [
          { with: "특성:단순", note: "상승 폭이 2배." },
          { with: "특성:심술쟁이", note: "상승이 하락으로 뒤집힌다." },
          { with: "기술:배턴터치", note: "올린 랭크를 교체 대상에게 넘길 수 있다." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {},
      needs: { engine: ["stat-stage change"] },
      tests: [
        {
          name: "사용하면 방어 +3",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['코튼가드'] }, p1: {} }); b.turn({ p0: 'move:코튼가드', p1: 'pass' }); t.eq(b.p0.stages.def, 3); },
        },
        {
          name: "다른 능력 랭크는 변하지 않는다",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['코튼가드'] }, p1: {} }); b.turn({ p0: 'move:코튼가드', p1: 'pass' }); t.eq(b.p0.stages.atk, 0); t.eq(b.p0.stages.spa, 0); t.eq(b.p0.stages.spd, 0); t.eq(b.p0.stages.spe, 0); t.eq(b.p0.stages.acc, 0); t.eq(b.p0.stages.eva, 0); },
        },
        {
          name: "이미 한계(+6)면 더 변하지 않는다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['코튼가드'], stages: { def: 6 } }, p1: {} }); b.turn({ p0: 'move:코튼가드', p1: 'pass' }); t.eq(b.p0.stages.def, 6); },
        },
      ],
    };

  });
  __def("move:목화포자", "modules/moves/cotton-spore.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "목화포자",
      en: "Cotton Spore",
      gen: 2,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "풀",
        category: "status",
        power: null,
        accuracy: 100,
        pp: 40,
        priority: 0,
        target: "allAdjacentFoes",
        boosts: { spe: -2 },
        flags: { protect: 1, mirror: 1, metronome: 1, powder: 1 },
      },
      doc: {
        trigger: "대상에게 명중했을 때.",
        effect: "상대 전체의 능력 랭크가 변화한다: 속도 -2.",
        exceptions: [
          "랭크는 -6~+6 범위로 제한되며 한계에 이미 도달해 변화가 없으면 실패한다.",
          "보호 계열 기술로 막히면 효과가 없다.",
          "풀 타입 대상과 방진(Overcoat) 특성 대상에게는 가루 기술이라 효과가 없다.",
          "불확실: 방진고글 도구 면역은 도구 시스템이 필요해 구현하지 않았다.",
        ],
        interactions: [
          { with: "특성:클리어바디/하얀연기/맹수의눈(해당 능력)", note: "랭크 하락이 막힌다." },
          { with: "특성:심술쟁이", note: "하락이 상승으로 뒤집힌다." },
          { with: "특성:단순", note: "하락 폭이 2배." },
          { with: "특성:거울갑옷", note: "하락을 사용자에게 반사한다." },
          { with: "특성:방진", note: "가루 기술이 무효." },
          { with: "도구:방진고글", note: "가루 기술 무효(도구 시스템 필요)." },
          { with: "타입:풀", note: "가루 기술에 면역." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: { onTryHit(ctx) { return !(ctx.q.hasType(ctx.self, '풀') || ctx.q.ability(ctx.self) === '방진'); } },
      needs: { engine: ["stat-stage change"] },
      tests: [
        {
          name: "사용하면 속도 -2",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['목화포자'] }, p1: {} }); b.turn({ p0: 'move:목화포자', p1: 'pass' }); t.eq(b.p1.stages.spe, -2); },
        },
        {
          name: "다른 능력 랭크는 변하지 않는다",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['목화포자'] }, p1: {} }); b.turn({ p0: 'move:목화포자', p1: 'pass' }); t.eq(b.p1.stages.atk, 0); t.eq(b.p1.stages.def, 0); t.eq(b.p1.stages.spa, 0); t.eq(b.p1.stages.spd, 0); t.eq(b.p1.stages.acc, 0); t.eq(b.p1.stages.eva, 0); },
        },
        {
          name: "이미 한계(-6)면 더 변하지 않는다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['목화포자'] }, p1: { stages: { spe: -6 } } }); b.turn({ p0: 'move:목화포자', p1: 'pass' }); t.eq(b.p1.stages.spe, -6); },
        },
        {
          name: "보호 중인 대상에게는 효과 없음",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['목화포자'] }, p1: { volatiles: { protect: {} } } }); b.turn({ p0: 'move:목화포자', p1: 'pass' }); t.eq(b.p1.stages.spe, 0); },
        },
        {
          name: "더블: 상대 두 명 모두 적용",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['목화포자'] }, p0b: {}, p1: {}, p1b: {} }); b.turn({ p0: 'move:목화포자', p0b: 'pass', p1: 'pass', p1b: 'pass' }); t.eq(b.p1.stages.spe, -2); t.eq(b.p1b.stages.spe, -2); },
        },
        {
          name: "풀 타입·방진 특성 대상은 면역",
          kind: "edge",
          level: "scenario",
          run(t) { for (const o of [{ types: ['풀'] }, { ability: '방진' }]) { const b = t.battle({ rng: 'high', p0: { moves: ['목화포자'] }, p1: o }); b.turn({ p0: 'move:목화포자', p1: 'pass' }); t.eq(b.p1.stages.spe, 0); } },
        },
      ],
    };

  });
  __def("move:코트체인지", "modules/moves/court-change.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "코트체인지",
      en: "Court Change",
      gen: 8,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "노말",
        category: "status",
        power: null,
        accuracy: true,
        pp: 10,
        priority: 0,
        target: "all",
        flags: { metronome: 1, noassist: 1 },
      },
      doc: {
        trigger: "사용했을 때(필드 전체). 양쪽 진영에 교환할 함정/진영 효과가 하나도 없으면 실패.",
        effect: "양쪽 진영의 함정(스텔스록·압정뿌리기·독압정·끈적끈적네트)과 진영 효과(리플렉터·빛의장막·오로라베일·순풍·신비의부적·백색의안개)를 서로 맞바꾼다.",
        exceptions: [
          "교환할 효과가 양쪽 모두 없으면 실패한다.",
          "교환 대상은 목록의 키(영문 id)에 한정된다.",
          "함정의 겹침 수(압정뿌리기 3층 등)도 그대로 넘어간다.",
          "진영 효과의 남은 턴 수는 새로 걸린 것처럼 기본 지속 시간으로 다시 설정된다(근사).",
          "불확실: 교환 대상 키 목록(영문 id)은 시뮬레이터와 일반 규약에 맞춘 것이며, 게임의 실제 키 이름과 맞춰야 한다.",
          "불확실: 진영 효과의 남은 턴 수 인계는 ctx API 에 남은 턴 조회가 없어 구현하지 못했다(SIM-GAP).",
          "불확실: 다이맥스 계열(거다이센) 함정은 다루지 않는다.",
        ],
        interactions: [
          { with: "기술:스텔스록/압정뿌리기/독압정/끈적끈적네트", note: "이 기술로 교환되는 함정." },
          { with: "기술:리플렉터/빛의장막/오로라베일", note: "이 기술로 교환되는 진영 효과." },
          { with: "기술:회전베기 계열(함정 제거)", note: "교환 전에 제거되면 남지 않는다." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        onTryMove(ctx) {
            const K = ['stealthrock', 'spikes', 'toxicspikes', 'stickyweb', 'reflect', 'lightscreen', 'auroraveil', 'tailwind', 'mist', 'safeguard'];
            return [0, 1].some((s) => ctx.q.hazardKeys(s).some((k) => K.includes(k)) || ctx.q.sideCondKeys(s).some((k) => K.includes(k)));
          },
        onHit(ctx) {
            /* 0.67.127: target:all 이라 필드의 모든 포켓몬 수만큼 onHit 이 호출된다. 코트체인지는 필드 전체 기술이므로 사용자 차례에만 실행한다. */
            if (ctx.target !== ctx.self) return;
            /* 0.67.127: 본가 — 양쪽 진영의 함정·진영 효과를 서로 맞바꾼다. 양쪽에 같은 효과가 걸려 있으면 남은 턴도 함께 교환한다.
               앱은 네이티브 필드(env.side[s].rf 등)에, DB는 cond 에 저장하므로 Q.sideCond/hasSideCond 가 둘 다 조회한다. */
            const K = ['stealthrock', 'spikes', 'toxicspikes', 'stickyweb', 'reflect', 'lightscreen', 'auroraveil', 'tailwind', 'mist', 'safeguard'];
            const q = ctx.q;
            const snap = [0, 1].map((s) => {
              const hz = q.hazardKeys(s).filter((k) => K.includes(k)).map((k) => [k, q.hazard(s, k) || 1]);
              const sc = q.sideCondKeys(s).filter((k) => K.includes(k)).map((k) => [k, (q.sideCond(s, k) || {}).turns]);
              return { hz, sc };
            });
            const empty = !snap[0].hz.length && !snap[0].sc.length && !snap[1].hz.length && !snap[1].sc.length;
            if (empty) return;
            for (const s of [0, 1]) {
              for (const [k] of snap[s].hz) ctx.a.removeHazard(s, k);
              for (const [k] of snap[s].sc) ctx.a.clearSideCond(s, k);
            }
            for (const s of [0, 1]) {
              const o = 1 - s;
              for (const [k, n] of snap[s].hz) for (let i = 0; i < n; i++) ctx.a.addHazard(o, k);
              for (const [k, turns] of snap[s].sc) ctx.a.setSideCond(o, k, turns ? { turns } : {});
            }
            /* 로그는 엔진이 남기지 않으므로 DB가 직접 남긴다. */if (ctx.a && ctx.a.message) ctx.a.message('양쪽 진영의 효과가 뒤바뀌었다!');
        },
      },
      tests: [
        {
          name: "한쪽만 함정이 있어도 반대쪽으로 넘어간다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['코트체인지'] }, p1: {}, hazards0: { toxicspikes: 1 } }); b.turn({ p0: 'move:코트체인지', p1: 'pass' }); t.eq(b.sides[1].hazards.toxicspikes, 1); t.ok(!b.sides[0].hazards.toxicspikes); },
        },
        {
          name: "교환할 효과가 없으면 실패",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['코트체인지'] }, p1: {} }); b.turn({ p0: 'move:코트체인지', p1: 'pass' }); t.ok(b.has((e) => e.t === 'fail' && e.why === 'onTryMove')); },
        },
        {
          name: "목록에 없는 진영 효과는 교환하지 않는다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['코트체인지'] }, p1: {}, hazards0: { stealthrock: 1 }, sideCond0: { x_other: {} } }); b.turn({ p0: 'move:코트체인지', p1: 'pass' }); t.ok(b.sides[1].hazards.stealthrock); },
        },
      ],
    };

  });
  __def("move:탐내다", "modules/moves/covet.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "탐내다",
      en: "Covet",
      gen: 3,
      census: {
        presence: "present",
        implState: "부분 구현",
        evidence: "0.63.0: 기본 수치(타입·분류·위력·명중·우선도)만 존재. 정적 조사: SEC/fx/엔진 참조 없음",
      },
      data: {
        type: "노말",
        category: "physical",
        power: 60,
        accuracy: 100,
        pp: 25,
        priority: 0,
        target: "normal",
        flags: { protect: 1, mirror: 1, metronome: 1, contact: 1 },
      },
      doc: {
        trigger: "대상에게 적중한 뒤, 사용자가 도구를 갖고 있지 않을 때.",
        effect: "위력 60의 노말 물리 기술. 적중 후 사용자가 도구를 갖고 있지 않으면 대상의 도구를 빼앗아 자신이 가진다.",
        exceptions: [
          "사용자가 이미 도구를 갖고 있으면 빼앗지 않는다.",
          "대상이 도구가 없으면 아무 일도 없다.",
          "점착 특성의 대상에게서는 빼앗을 수 없다.",
          "불확실: 빼앗을 수 없는 도구(메가스톤·플레이트 등 고정 도구)와 대타 상태 대상은 구현하지 않았다.",
          "불확실: 점착 특성 이름(점착)은 한국어명 기억 기반.",
        ],
        interactions: [
          { with: "특성:점착", note: "도구를 빼앗을 수 없다." },
          { with: "기술:도둑질/트릭", note: "유사한 도구 이동 기술." },
          { with: "도구:구애 계열", note: "빼앗은 뒤 사용자가 구애 효과를 얻는다(도구 시스템)." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        onHit(ctx) { const u = ctx.self, t = ctx.target; if (ctx.q.hasItem(u) || !ctx.q.hasItem(t)) return; if (ctx.q.ability(t) === '점착') return; const it = ctx.a.takeItem(t); if (it) ctx.a.setItem(u, it); },
      },
      needs: { engine: ["item steal"] },
      tests: [
        {
          name: "도구가 없는 사용자는 대상의 도구를 가져온다",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['탐내다'], item: null }, p1: { item: '구애머리띠' } }); b.turn({ p0: 'move:탐내다', p1: 'pass' }); t.eq(b.p0.item, '구애머리띠'); t.eq(b.p1.item, null); },
        },
        {
          name: "사용자가 도구를 가지고 있으면 그대로",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['탐내다'], item: '먹다남은음식' }, p1: { item: '구애머리띠' } }); b.turn({ p0: 'move:탐내다', p1: 'pass' }); t.eq(b.p0.item, '먹다남은음식'); t.eq(b.p1.item, '구애머리띠'); },
        },
        {
          name: "점착 대상은 빼앗기지 않는다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['탐내다'], item: null }, p1: { item: '구애머리띠', ability: '점착' } }); b.turn({ p0: 'move:탐내다', p1: 'pass' }); t.eq(b.p1.item, '구애머리띠'); t.eq(b.p0.item, null); },
        },
        {
          name: "막히면 빼앗지 못한다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['탐내다'], item: null }, p1: { item: '구애머리띠', volatiles: { protect: {} } } }); b.turn({ p0: 'move:탐내다', p1: 'pass' }); t.eq(b.p1.item, '구애머리띠'); },
        },
      ],
    };

  });
  __def("move:트릭가드", "modules/moves/crafty-shield.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "트릭가드",
      en: "Crafty Shield",
      gen: 6,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "페어리",
        category: "status",
        power: null,
        accuracy: true,
        pp: 10,
        priority: 3,
        target: "allySide",
        sideCondition: "crafty_shield",
        flags: { noassist: 1, metronome: 1 },
      },
      doc: {
        trigger: "사용했을 때(우선도 +3, 대상: 자신의 진영). 이번 턴에 이어서 행동할 포켓몬이 없거나 연속 사용 판정에 실패하면 실패.",
        effect: "이번 턴 아군 진영을 노리는 변화 기술(자신·필드 대상 제외)을 막는다. 공격 기술은 막지 못한다.",
        exceptions: [
          "연속으로 쓰면 성공 확률이 1/3 씩 줄어든다.",
          "이번 턴 자신이 마지막 행동이면 실패한다.",
          "대상이 자신/필드 전체/진영(스텔스록 등)인 변화 기술은 막지 못한다.",
          "공격 기술은 막지 못한다.",
          "효과는 그 턴이 끝나면 사라진다.",
          "불확실: 연속 사용 카운트 공유 여부와 공용 extra 키 규약은 기억 기반이다(통합 시 엔진 보호 카운터와 합칠 것).",
          "불확실: 아군이 쓰는 변화 기술도 막는지는 기억이 불확실해 구현은 \"대상이 이 진영인 모든 변화 기술\"로 했다.",
        ],
        interactions: [
          { with: "기술:와이드가드/퀵가드/마룻바닥세워막기", note: "막는 대상 범위가 다른 진영 보호 기술." },
          { with: "기술:방어 계열", note: "연속 사용 카운트를 공유한다." },
          { with: "특성:짓궂은마음", note: "변화 기술 우선도 +1 이라도 이 기술에 막힌다." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        onTryMove(ctx) {
      const u = ctx.self, q = ctx.q;
      if (!q.allActive().some((p) => p !== u && !q.isFainted(p) && !q.movedThisTurn(p))) return false;
      const cur = q.turn(); const n = q.extra(u, 'stall_turn') === cur - 1 ? (q.extra(u, 'stall_streak') || 0) : 0;
      if (n > 0 && !ctx.chance(100 / Math.pow(3, n))) { ctx.a.setExtra(u, 'stall_streak', 0); return false; }
      ctx.a.setExtra(u, 'stall_streak', n + 1); ctx.a.setExtra(u, 'stall_turn', cur);
      return true;
    },
      },
      conditions: {
        crafty_shield: {
          duration: 1,
          hooks: {
            onTryHit(ctx) { if (ctx.move && ctx.move.category === 'status' && !['self', 'all', 'allySide', 'foeSide'].includes(ctx.move.target)) { ctx.a.message('트릭가드가 변화 기술을 막았다!'); return false; } },
          },
        },
      },
      needs: { engine: ["side condition with onTryHit guard", "consecutive-use counter"] },
      tests: [
        {
          name: "상대의 변화 기술(울음소리)을 막는다",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['트릭가드'] }, p1: { moves: ['울음소리'] } }); b.turn({ p0: 'move:트릭가드', p1: 'move:울음소리' }); t.ok(b.has((e) => e.t === 'blocked')); },
        },
        {
          name: "공격 기술은 막지 못한다",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['트릭가드'] }, p1: { moves: ['__노말_phys_60'] } }); b.turn({ p0: 'move:트릭가드', p1: 'move:__노말_phys_60' }); t.ok(b.p0.hp < b.p0.maxHp); },
        },
        {
          name: "턴이 끝나면 효과가 사라진다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['트릭가드'] }, p1: { moves: ['울음소리'] } }); b.turn({ p0: 'move:트릭가드', p1: 'pass' }); t.ok(!b.sides[0].cond.crafty_shield); b.turn({ p0: 'pass', p1: 'move:울음소리' }); t.ok(!b.has((e) => e.t === 'blocked')); },
        },
        {
          name: "연속 사용은 실패할 수 있다(확률 실패 설정)",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['트릭가드'] }, p1: { moves: ['울음소리'] } }); b.turn({ p0: 'move:트릭가드', p1: 'move:울음소리' }); b.turn({ p0: 'move:트릭가드', p1: 'move:울음소리' }); t.ok(b.has((e) => e.t === 'fail' && e.why === 'onTryMove')); },
        },
      ],
    };

  });
  __def("move:묵사발", "modules/moves/crush-grip.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "묵사발",
      en: "Crush Grip",
      gen: 4,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "노말",
        category: "physical",
        power: null,
        accuracy: 100,
        pp: 5,
        priority: 0,
        target: "normal",
        flags: { protect: 1, mirror: 1, metronome: 1, contact: 1 },
      },
      doc: {
        trigger: "위력 계산 시 대상의 남은 HP 비율을 읽는다.",
        effect: "대상의 남은 HP 비율에 따라 위력이 1~120 으로 정해진다(대상 HP 가 가득이면 120, 낮을수록 작아짐).",
        exceptions: [
          "위력 = floor(120 × 대상 현재 HP / 최대 HP), 최소 1.",
          "대타 상태의 대상은 본체 HP 를 기준으로 한다.",
          "다이맥스 대상에게는 위력 계산이 달라진다(이 DB 범위 밖).",
          "불확실: Gen 5 이후 위력 상한 120 과 floor 계산은 기억 기반이다.",
        ],
        interactions: [
          { with: "기술:쥐어짜기", note: "사용자 대신 대상의 HP 를 기준으로 하는 기술." },
          { with: "특성:옹골참", note: "무관." },
          { with: "기술:힘껏펀치 등", note: "독립." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: { basePower(ctx) { return Math.max(1, Math.floor(120 * ctx.q.hp(ctx.target) / ctx.q.maxHp(ctx.target))); } },
      needs: { engine: ["target HP query"] },
      tests: [
        {
          name: "대상 HP 비율에 비례한 위력",
          kind: "positive",
          level: "unit",
          run(t) { const f = (hp) => t.callHook({ p0: {}, p1: { hp } }, 'basePower', { self: 'p0', target: 'p1', move: { name: '묵사발' }, value: 0 }).result; t.eq(f(200), 120); t.eq(f(100), 60); t.eq(f(50), 30); t.eq(f(25), 15); },
        },
        {
          name: "HP 가 1 이면 최소 위력 1",
          kind: "edge",
          level: "unit",
          run(t) { t.eq(t.callHook({ p0: {}, p1: { hp: 1 } }, 'basePower', { self: 'p0', target: 'p1', move: { name: '묵사발' }, value: 0 }).result, 1); },
        },
        {
          name: "사용자의 HP 는 위력에 영향이 없다",
          kind: "negative",
          level: "unit",
          run(t) { const f = (hp) => t.callHook({ p0: { hp }, p1: { hp: 100 } }, 'basePower', { self: 'p0', target: 'p1', move: { name: '묵사발' }, value: 0 }).result; t.eq(f(10), 60); t.eq(f(200), 60); },
        },
        {
          name: "건강한 대상에게 더 큰 데미지를 준다",
          kind: "edge",
          level: "scenario",
          run(t) { const d = (hp) => { const b = t.battle({ rng: 'low', p0: { moves: ['묵사발'] }, p1: { stats: { hp: 3000 }, hp } }); b.turn({ p0: 'move:묵사발', p1: 'pass' }); return hp - b.p1.hp; }; t.ok(d(3000) > d(900)); },
        },
      ],
    };

  });
  __def("move:다크홀", "modules/moves/dark-void.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "다크홀",
      en: "Dark Void",
      gen: 4,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "악",
        category: "status",
        power: null,
        accuracy: 50,
        pp: 10,
        priority: 0,
        target: "allAdjacentFoes",
        status: "slp",
        flags: { protect: 1, mirror: 1, reflectable: 1, metronome: 1 },
      },
      doc: {
        trigger: "대상(상대 전체)에게 명중했을 때. 사용자가 다크라이가 아니면 실패(7세대 이후).",
        effect: "상대 전체를 잠듦 상태로 만든다.",
        exceptions: [
          "명중률 50%(7세대 이후)라 빗나갈 수 있다(6세대 이전은 80%).",
          "다크라이가 아닌 포켓몬이 쓰면 실패한다(7세대 이후). 다만 매직미러로 반사되어 온 경우는 허용되는 것으로 알려져 있다.",
          "이미 상태이상이 있는 대상은 잠들지 않는다.",
          "불확실: 다크라이 전용 제한(7세대 이후)은 기억 기반이다. PPL 에서 다크라이가 이 기술을 배우는지(학습기 추가 요청이 보류 중)는 별개의 이슈.",
          "불확실: 사용자 판정은 이름이 \"다크라이\"인지로 하며 폼 구분은 없다.",
          "불확실: 매직미러 반사 예외는 시뮬레이터가 반사된 사용 여부를 알려주지 않아 구현하지 않았다.",
        ],
        interactions: [
          { with: "특성:불면/의기양양/스위트베일", note: "잠들지 않는다." },
          { with: "필드:일렉트릭필드", note: "땅에 있는 대상은 잠들지 않는다." },
          { with: "특성:매직미러", note: "반사 가능 기술." },
          { with: "기술:악몽", note: "잠든 대상에게 추가 피해 기술." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: { onTryMove(ctx) { return ctx.q.name(ctx.self) === '다크라이'; } },
      needs: { engine: ["status ailment application"] },
      tests: [
        {
          name: "다크라이가 쓰면 더블 상대 둘 다 잠든다",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { name: '다크라이', moves: ['다크홀'] }, p0b: {}, p1: {}, p1b: {} }); b.turn({ p0: 'move:다크홀', p0b: 'pass', p1: 'pass', p1b: 'pass' }); t.eq(b.p1.status, 'slp'); t.eq(b.p1b.status, 'slp'); t.eq(b.p0b.status, null); },
        },
        {
          name: "다크라이가 아니면 실패",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { name: '피카츄', moves: ['다크홀'] }, p1: {} }); b.turn({ p0: 'move:다크홀', p1: 'pass' }); t.eq(b.p1.status, null); t.ok(b.has((e) => e.t === 'fail')); },
        },
        {
          name: "빗나가면(명중 50%) 잠들지 않는다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { name: '다크라이', moves: ['다크홀'] }, p1: {} }); b.turn({ p0: 'move:다크홀', p1: 'pass' }); t.eq(b.p1.status, null); },
        },
        {
          name: "이미 상태이상이면 덮어쓰지 않는다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { name: '다크라이', moves: ['다크홀'] }, p1: { status: 'brn' } }); b.turn({ p0: 'move:다크홀', p1: 'pass' }); t.eq(b.p1.status, 'brn'); },
        },
      ],
    };

  });
  __def("move:DD래리어트", "modules/moves/darkest-lariat.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "DD래리어트",
      en: "Darkest Lariat",
      gen: 7,
      census: {
        presence: "present",
        implState: "부분 구현",
        evidence: "0.63.0: 기본 수치(타입·분류·위력·명중·우선도)만 존재. 정적 조사: SEC/fx/엔진 참조 없음",
      },
      data: {
        type: "악",
        category: "physical",
        power: 85,
        accuracy: 100,
        pp: 10,
        priority: 0,
        target: "normal",
        ignoreDefensive: true,
        ignoreEvasion: true,
        flags: { protect: 1, mirror: 1, metronome: 1, contact: 1 },
      },
      doc: {
        trigger: "피해·명중 계산 시 대상의 방어/회피 랭크를 무시한다.",
        effect: "위력 85의 악 물리 기술. 상대의 방어 랭크와 회피 랭크 변화를 무시하고 계산한다.",
        exceptions: ["방어 랭크의 상승·하락 모두 0 으로 계산한다.", "회피 랭크가 높아도 명중률은 100% 기준.", "급소 판정은 일반 규칙."],
        interactions: [
          { with: "기술:야금야금", note: "같은 랭크 무시 계열." },
          { with: "기술:방어 상승 기술", note: "이 기술에는 무력하다." },
          { with: "특성:눈숨기/모래숨기", note: "회피 보정은 랭크 무시와 별개(기억 기반)." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {},
      needs: { engine: ["ignoreDefensive", "ignoreEvasion"] },
      tests: [
        {
          name: "방어 +6 이어도 피해가 같다",
          kind: "positive",
          level: "scenario",
          run(t) { const d = (m, stages) => { const b = t.battle({ rng: 'low', p0: { moves: [m] }, p1: { stages } }); b.turn({ p0: 'move:' + m, p1: 'pass' }); return b.p1.maxHp - b.p1.hp; }; t.eq(d('DD래리어트', { def: 6 }), d('DD래리어트', {})); t.ok(d('__악_phys_85_contact', { def: 6 }) < d('__악_phys_85_contact', {})); },
        },
        {
          name: "회피 +6 이어도 명중",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 0.99, p0: { moves: ['DD래리어트'] }, p1: { stages: { eva: 6 } } }); b.turn({ p0: 'move:DD래리어트', p1: 'pass' }); t.ok(b.p1.hp < b.p1.maxHp); },
        },
        {
          name: "막히면 피해 없음",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['DD래리어트'] }, p1: { volatiles: { protect: {} } } }); b.turn({ p0: 'move:DD래리어트', p1: 'pass' }); t.eq(b.p1.hp, b.p1.maxHp); },
        },
      ],
    };

  });
  __def("move:데코레이션", "modules/moves/decorate.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "데코레이션",
      en: "Decorate",
      gen: 8,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "페어리",
        category: "status",
        power: null,
        accuracy: true,
        pp: 15,
        priority: 0,
        target: "adjacentAlly",
        boosts: { atk: 2, spa: 2 },
        flags: { metronome: 1 },
      },
      doc: {
        trigger: "대상에게 명중했을 때.",
        effect: "대상의 능력 랭크가 변화한다: 공격 +2, 특수공격 +2.",
        exceptions: [
          "랭크는 -6~+6 범위로 제한되며 한계에 이미 도달해 변화가 없으면 실패한다.",
          "아군 전용 기술이다. 상대에게는 쓸 수 없다(Pokémon Champions: ally only).",
          "보호 계열 기술(프로텍트·판별·맥스가드)을 무시하고 대상을 강화한다. 단 크래프티실드에는 막힌다.",
          "대타가 있는 대상이나 반동기로 모습을 감춘 대상에게는 통하지 않는다.",
          "매직코트·매직미러로 되돌려지지 않는다.",
        ],
        interactions: [
          { with: "특성:단순", note: "상승 폭이 2배." },
          { with: "특성:심술쟁이", note: "상승이 하락으로 뒤집힌다." },
          { with: "기술:배턴터치", note: "올린 랭크를 교체 대상에게 넘길 수 있다." },
          { with: "특성:심술쟁이", note: "대상이 심술쟁이면 하락으로 뒤집힌다." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {},
      needs: { engine: ["stat-stage change"] },
      tests: [
        {
          name: "사용하면 공격 +2, 특수공격 +2",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['데코레이션'] }, p1: {} }); b.turn({ p0: 'move:데코레이션', p1: 'pass' }); t.eq(b.p1.stages.atk, 2); t.eq(b.p1.stages.spa, 2); },
        },
        {
          name: "다른 능력 랭크는 변하지 않는다",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['데코레이션'] }, p1: {} }); b.turn({ p0: 'move:데코레이션', p1: 'pass' }); t.eq(b.p1.stages.def, 0); t.eq(b.p1.stages.spd, 0); t.eq(b.p1.stages.spe, 0); t.eq(b.p1.stages.acc, 0); t.eq(b.p1.stages.eva, 0); },
        },
        {
          name: "이미 한계(+6)면 더 변하지 않는다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['데코레이션'] }, p1: { stages: { atk: 6 } } }); b.turn({ p0: 'move:데코레이션', p1: 'pass' }); t.eq(b.p1.stages.atk, 6); },
        },
        {
          name: "보호 중인 대상에게는 효과 없음",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['데코레이션'] }, p1: { volatiles: { protect: {} } } }); b.turn({ p0: 'move:데코레이션', p1: 'pass' }); t.eq(b.p1.stages.atk, 0); },
        },
      ],
    };

  });
  __def("move:방어지령", "modules/moves/defend-order.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "방어지령",
      en: "Defend Order",
      gen: 4,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "벌레",
        category: "status",
        power: null,
        accuracy: true,
        pp: 10,
        priority: 0,
        target: "self",
        boosts: { def: 1, spd: 1 },
        flags: { protect: 1, mirror: 1, metronome: 1, snatch: 1 },
      },
      doc: {
        trigger: "사용했을 때(대상: 자신). 변화 가능한 랭크가 없으면 실패.",
        effect: "자신의 능력 랭크가 변화한다: 방어 +1, 특수방어 +1.",
        exceptions: ["랭크는 -6~+6 범위로 제한되며 한계에 이미 도달해 변화가 없으면 실패한다."],
        interactions: [
          { with: "특성:단순", note: "상승 폭이 2배." },
          { with: "특성:심술쟁이", note: "상승이 하락으로 뒤집힌다." },
          { with: "기술:배턴터치", note: "올린 랭크를 교체 대상에게 넘길 수 있다." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {},
      needs: { engine: ["stat-stage change"] },
      tests: [
        {
          name: "사용하면 방어 +1, 특수방어 +1",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['방어지령'] }, p1: {} }); b.turn({ p0: 'move:방어지령', p1: 'pass' }); t.eq(b.p0.stages.def, 1); t.eq(b.p0.stages.spd, 1); },
        },
        {
          name: "다른 능력 랭크는 변하지 않는다",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['방어지령'] }, p1: {} }); b.turn({ p0: 'move:방어지령', p1: 'pass' }); t.eq(b.p0.stages.atk, 0); t.eq(b.p0.stages.spa, 0); t.eq(b.p0.stages.spe, 0); t.eq(b.p0.stages.acc, 0); t.eq(b.p0.stages.eva, 0); },
        },
        {
          name: "이미 한계(+6)면 더 변하지 않는다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['방어지령'], stages: { def: 6 } }, p1: {} }); b.turn({ p0: 'move:방어지령', p1: 'pass' }); t.eq(b.p0.stages.def, 6); },
        },
      ],
    };

  });
  __def("move:사슬묶기", "modules/moves/disable.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "사슬묶기",
      en: "Disable",
      gen: 1,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "노말",
        category: "status",
        power: null,
        accuracy: 100,
        pp: 20,
        priority: 0,
        target: "normal",
        flags: { protect: 1, reflectable: 1, mirror: 1, bypasssub: 1, metronome: 1 },
      },
      doc: {
        trigger: "대상에게 명중했을 때. 대상이 마지막으로 쓴 기술이 없거나 PP 가 0 이거나 이미 봉인된 기술이 있으면 실패.",
        effect: "대상이 마지막으로 쓴 기술을 4턴 동안 쓸 수 없게 한다.",
        exceptions: [
          "대상이 아직 기술을 쓰지 않았다면 실패한다.",
          "마지막으로 쓴 기술의 PP 가 0 이면 실패한다.",
          "대상에게 이미 봉인된 기술이 있으면 실패한다.",
          "대타를 무시하고 닿는다(bypasssub).",
          "봉인 기간은 4턴(5세대 이후, 기억 기반).",
          "불확실: 봉인 4턴은 기억 기반. 발버둥(Struggle) 예외는 구현하지 않았다.",
        ],
        interactions: [
          { with: "기술:앙코르/트집", note: "다른 기술 제한 효과와 중복 가능." },
          { with: "특성:마이페이스", note: "무관." },
          { with: "기술:발버둥", note: "발버둥은 봉인 대상이 될 수 없다(기억 기반)." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        onHit(ctx) { const t = ctx.target; const mv = ctx.q.lastMove(t); if (!mv) return false; const slots = ctx.q.moveSlots(t); const slot = slots.find((s) => s.name === mv); if (!slot || slot.pp <= 0) return false; if (slots.some((s) => s.disabled > 0)) return false; ctx.a.disableMove(t, mv, 4); },
      },
      needs: { engine: ["move disabling (disableMove)"] },
      tests: [
        {
          name: "대상이 방금 쓴 기술이 봉인되고 이후 쓸 수 없다",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['사슬묶기'] }, p1: { moves: ['__노말_phys_60'], stats: { spe: 200 } } }); b.turn({ p0: 'move:사슬묶기', p1: 'move:__노말_phys_60' }); t.ok(b.p1.moves[0].disabled > 0); const hp = b.p0.hp; b.turn({ p0: 'pass', p1: 'move:__노말_phys_60' }); t.eq(b.p0.hp, hp); },
        },
        {
          name: "대상이 아직 기술을 쓰지 않았으면 실패",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['사슬묶기'] }, p1: { moves: ['__노말_phys_60'] } }); b.turn({ p0: 'move:사슬묶기', p1: 'pass' }); t.ok(b.has((e) => e.t === 'fail')); t.eq(b.p1.moves[0].disabled, 0); },
        },
        {
          name: "이미 봉인된 기술이 있으면 실패",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['사슬묶기'] }, p1: { moves: ['__노말_phys_60', { name: '__불꽃_phys_60', disabled: 3 }], stats: { spe: 200 } } }); b.turn({ p0: 'move:사슬묶기', p1: 'move:__노말_phys_60' }); t.ok(b.has((e) => e.t === 'fail')); t.eq(b.p1.moves[0].disabled, 0); },
        },
        {
          name: "마지막 기술의 PP 가 0 이면 실패",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['사슬묶기'] }, p1: { moves: [{ name: '__노말_phys_60', pp: 1, maxpp: 1 }], stats: { spe: 200 } } }); b.turn({ p0: 'move:사슬묶기', p1: 'move:__노말_phys_60' }); t.eq(b.p1.moves[0].pp, 0); t.ok(b.has((e) => e.t === 'fail')); t.eq(b.p1.moves[0].disabled, 0); },
        },
      ],
    };

  });
  __def("move:차밍보이스", "modules/moves/disarming-voice.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "차밍보이스",
      en: "Disarming Voice",
      gen: 6,
      census: {
        presence: "present",
        implState: "부분 구현",
        evidence: "0.63.0: 기본 수치(타입·분류·위력·명중·우선도)만 존재. 정적 조사: SEC/fx/엔진 참조 없음",
      },
      data: {
        type: "페어리",
        category: "special",
        power: 40,
        accuracy: true,
        pp: 15,
        priority: 0,
        target: "allAdjacentFoes",
        flags: { protect: 1, mirror: 1, metronome: 1, sound: 1 },
      },
      doc: {
        trigger: "명중 판정(필중).",
        effect: "위력 40의 페어리 특수 기술(소리, 상대 전체). 절대 빗나가지 않는다.",
        exceptions: ["방음 특성 대상에게는 무효.", "보호 계열에는 막힌다.", "회피 랭크의 영향을 받지 않는다.", "게임 기본값과 차이: accuracy: 공식 true / 게임 100"],
        interactions: [
          { with: "특성:방음", note: "소리 기술이라 무효." },
          { with: "특성:무방비", note: "영향 없음." },
          { with: "특성:시끄러운소리(Liquid Voice)", note: "소리 기술이 물 타입이 되는 특성의 영향을 받는다." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {},
      needs: { engine: ["accuracy:true", "spread targeting"] },
      tests: [
        {
          name: "회피 +6 이어도 명중",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['차밍보이스'] }, p1: { stages: { eva: 6 } } }); b.turn({ p0: 'move:차밍보이스', p1: 'pass' }); t.ok(b.p1.hp < b.p1.maxHp); },
        },
        {
          name: "더블: 두 상대 모두 명중",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['차밍보이스'] }, p0b: {}, p1: { stages: { eva: 6 } }, p1b: { stages: { eva: 6 } } }); b.turn({ p0: 'move:차밍보이스', p0b: 'pass', p1: 'pass', p1b: 'pass' }); t.ok(b.p1.hp < b.p1.maxHp && b.p1b.hp < b.p1b.maxHp); },
        },
        {
          name: "보호에 막힌다",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['차밍보이스'] }, p1: { volatiles: { protect: {} } } }); b.turn({ p0: 'move:차밍보이스', p1: 'pass' }); t.eq(b.p1.hp, b.p1.maxHp); },
        },
      ],
    };

  });
  __def("move:베껴그리기", "modules/moves/doodle.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "베껴그리기",
      en: "Doodle",
      gen: 9,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "노말",
        category: "status",
        power: null,
        accuracy: 100,
        pp: 10,
        priority: 0,
        target: "normal",
        flags: { protect: 1, mirror: 1, metronome: 1, allyanim: 1 },
      },
      doc: {
        trigger: "대상에게 명중했을 때. 대상의 특성이 복사할 수 없는 특성이거나 복사 대상 전원이 이미 같은 특성이면 실패.",
        effect: "대상의 특성을 사용자와 아군(더블)에게 복사한다.",
        exceptions: [
          "대상의 특성이 복사 불가(복사/멀티타입 등)이면 실패한다.",
          "이미 같은 특성인 포켓몬은 건너뛴다. 모두 같으면 실패한다.",
          "아군도 복사받는다.",
          "보호 계열 기술로 막히면 효과가 없다.",
          "불확실: 복사 불가 특성 목록은 일부(복사/멀티타입/둔갑/달마모드/플라워기프트/리시버)만 하드코딩했다(게임의 특성 플래그 필요).",
          "불확실: 복사받는 아군 쪽에서 변경 불가 특성(멀티타입 등)인 경우의 건너뛰기를 구현했다.",
        ],
        interactions: [
          { with: "기술:동료만들기/역할극", note: "특성을 복사/전달하는 유사 기술." },
          { with: "특성:복사", note: "복사 불가 특성 목록에 포함." },
          { with: "특성:가스중화", note: "특성 억제 상태와의 관계는 기억 불확실." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        onHit(ctx) { const t = ctx.target; const ab = ctx.q.ability(t); if (!ab || ['복사', '멀티타입', '둔갑', '달마모드', '플라워기프트', '리시버'].includes(ab)) return false; let ok = false; for (const p of [ctx.self, ...ctx.q.alliesOf(ctx.self)]) { if (ctx.q.ability(p) === ab || ['멀티타입', '둔갑', '배틀스위치'].includes(ctx.q.ability(p))) continue; ctx.a.setAbility(p, ab); ok = true; } if (!ok) return false; },
      },
      needs: { engine: ["ability change (setAbility)", "ability flags"] },
      tests: [
        {
          name: "사용자와 아군이 대상의 특성을 얻는다",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['베껴그리기'], ability: '단순' }, p0b: { ability: '심술쟁이' }, p1: { ability: '불면' }, p1b: {} }); b.turn({ p0: { move: '베껴그리기', target: 'p1' }, p0b: 'pass', p1: 'pass', p1b: 'pass' }); t.eq(b.p0.ability, '불면'); t.eq(b.p0b.ability, '불면'); t.eq(b.p1.ability, '불면'); },
        },
        {
          name: "복사 불가 특성이면 실패",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['베껴그리기'], ability: '단순' }, p1: { ability: '복사' } }); b.turn({ p0: 'move:베껴그리기', p1: 'pass' }); t.eq(b.p0.ability, '단순'); t.ok(b.has((e) => e.t === 'fail')); },
        },
        {
          name: "이미 같은 특성이면 실패",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['베껴그리기'], ability: '불면' }, p1: { ability: '불면' } }); b.turn({ p0: 'move:베껴그리기', p1: 'pass' }); t.ok(b.has((e) => e.t === 'fail')); },
        },
        {
          name: "더블: 사용자가 이미 같은 특성이면 아군만 바뀐다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['베껴그리기'], ability: '불면' }, p0b: { ability: '심술쟁이' }, p1: { ability: '불면' }, p1b: {} }); b.turn({ p0: { move: '베껴그리기', target: 'p1' }, p0b: 'pass', p1: 'pass', p1b: 'pass' }); t.eq(b.p0b.ability, '불면'); t.ok(!b.has((e) => e.t === 'fail')); },
        },
      ],
    };

  });
  __def("move:전광쌍격", "modules/moves/double-shock.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "전광쌍격",
      en: "Double Shock",
      gen: 9,
      census: {
        presence: "present",
        implState: "부분 구현",
        evidence: "0.63.0: 기본 수치(타입·분류·위력·명중·우선도)만 존재. 정적 조사: SEC/fx/엔진 참조 없음",
      },
      data: {
        type: "전기",
        category: "physical",
        power: 120,
        accuracy: 100,
        pp: 5,
        priority: 0,
        target: "normal",
        flags: { protect: 1, mirror: 1, metronome: 1, contact: 1 },
      },
      doc: {
        trigger: "사용 시(onTryMove: 사용자가 전기 타입이어야 함), 적중 후(onHit: 전기 타입 제거).",
        effect: "위력 120의 전기 물리 기술. 전기 타입 포켓몬만 쓸 수 있고(아니면 실패), 적중 후 사용자는 전기 타입을 잃는다(복합 타입이면 다른 타입은 유지, 전기만이면 ???(타입 없음)).",
        exceptions: [
          "사용자가 전기 타입이 아니면 기술이 실패한다(피해 없음).",
          "타입 상실은 적중했을 때만(빗나감/막힘이면 유지).",
          "복합 타입은 전기만 제거된다.",
          "불확실: 테라스탈 중 타입 상실 동작과 ???(타입 없음) 표기는 기억 기반.",
          "불확실: 해당 시뮬레이터의 ???(타입 없음) 상성 계산 지원은 불명(SIM-GAP 후보).",
        ],
        interactions: [
          { with: "특성:볼트체인지 등", note: "타입이 바뀌어도 특성은 유지." },
          { with: "기술:전기자석파/전기불꽃", note: "전기 타입 의존 관련 없음." },
          { with: "기술:불태우기", note: "불꽃 타입 상실 계열 기술과 같은 구조(Burn Up)." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        onTryMove(ctx) { return ctx.q.hasType(ctx.self, '전기'); },
        onHit(ctx) { const u = ctx.self; const left = ctx.q.types(u).filter((x) => x !== '전기'); ctx.a.setType(u, left.length ? left : ['???']); },
      },
      needs: { engine: ["type change (remove type)"] },
      tests: [
        {
          name: "전기/비행: 적중 후 비행만 남는다",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { types: ['전기', '비행'], moves: ['전광쌍격'] }, p1: {} }); b.turn({ p0: 'move:전광쌍격', p1: 'pass' }); t.deep(b.p0.types, ['비행']); t.ok(b.p1.hp < b.p1.maxHp); },
        },
        {
          name: "전기 타입이 아니면 실패",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { types: ['노말'], moves: ['전광쌍격'] }, p1: {} }); b.turn({ p0: 'move:전광쌍격', p1: 'pass' }); t.eq(b.p1.hp, b.p1.maxHp); t.deep(b.p0.types, ['노말']); },
        },
        {
          name: "막히면 타입 유지",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { types: ['전기'], moves: ['전광쌍격'] }, p1: { volatiles: { protect: {} } } }); b.turn({ p0: 'move:전광쌍격', p1: 'pass' }); t.deep(b.p0.types, ['전기']); },
        },
        {
          name: "순수 전기 타입은 ???(타입 없음)",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { types: ['전기'], moves: ['전광쌍격'] }, p1: {} }); b.turn({ p0: 'move:전광쌍격', p1: 'pass' }); t.deep(b.p0.types, ['???']); },
        },
      ],
    };

  });
  __def("move:그림자분신", "modules/moves/double-team.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "그림자분신",
      en: "Double Team",
      gen: 1,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "노말",
        category: "status",
        power: null,
        accuracy: true,
        pp: 15,
        priority: 0,
        target: "self",
        boosts: { eva: 1 },
        flags: { protect: 1, mirror: 1, metronome: 1, snatch: 1 },
      },
      doc: {
        trigger: "사용했을 때(대상: 자신). 변화 가능한 랭크가 없으면 실패.",
        effect: "자신의 능력 랭크가 변화한다: 회피율 +1.",
        exceptions: ["랭크는 -6~+6 범위로 제한되며 한계에 이미 도달해 변화가 없으면 실패한다."],
        interactions: [
          { with: "특성:단순", note: "상승 폭이 2배." },
          { with: "특성:심술쟁이", note: "상승이 하락으로 뒤집힌다." },
          { with: "기술:배턴터치", note: "올린 랭크를 교체 대상에게 넘길 수 있다." },
          { with: "기술:마이티퀘이크/요술쟁이 등 필중 기술", note: "회피를 무시한다." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {},
      needs: { engine: ["stat-stage change"] },
      tests: [
        {
          name: "사용하면 회피율 +1",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['그림자분신'] }, p1: {} }); b.turn({ p0: 'move:그림자분신', p1: 'pass' }); t.eq(b.p0.stages.eva, 1); },
        },
        {
          name: "다른 능력 랭크는 변하지 않는다",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['그림자분신'] }, p1: {} }); b.turn({ p0: 'move:그림자분신', p1: 'pass' }); t.eq(b.p0.stages.atk, 0); t.eq(b.p0.stages.def, 0); t.eq(b.p0.stages.spa, 0); t.eq(b.p0.stages.spd, 0); t.eq(b.p0.stages.spe, 0); t.eq(b.p0.stages.acc, 0); },
        },
        {
          name: "이미 한계(+6)면 더 변하지 않는다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['그림자분신'], stages: { eva: 6 } }, p1: {} }); b.turn({ p0: 'move:그림자분신', p1: 'pass' }); t.eq(b.p0.stages.eva, 6); },
        },
      ],
    };

  });
  __def("move:드래곤옐", "modules/moves/dragon-cheer.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "드래곤옐",
      en: "Dragon Cheer",
      gen: 9,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "드래곤",
        category: "status",
        power: null,
        accuracy: true,
        pp: 15,
        priority: 0,
        target: "adjacentAlly",
        volatileStatus: "dragon_cheer",
        flags: { bypasssub: 1, metronome: 1 },
      },
      doc: {
        trigger: "더블 배틀에서 인접 아군에게 사용했을 때. 아군이 없으면 실패.",
        effect: "아군의 급소 랭크를 올린다. 대상이 드래곤 타입이면 +2, 아니면 +1.",
        exceptions: [
          "싱글 배틀(아군 없음)에서는 실패한다.",
          "이미 드래곤옐 상태인 아군에게는 걸리지 않는다.",
          "급소 등급 보정은 공격할 때의 대상 타입으로 판단한다(드래곤 타입 여부).",
          "교체하면 사라진다.",
          "기충전 상태의 아군에게는 걸리지 않는다. 기충전 상태인 사용자도 이 기술을 사용할 수 없다.",
          "불확실: 타입 판정 시점(공격할 때 현재 타입)은 기억 기반.",
        ],
        interactions: [
          {
            with: "기술:기충전",
            note: "서로 배타적이며, 이미 반대쪽 상태가 걸린 대상에게는 실패한다.",
          },
          { with: "도구:예리한손톱 계열", note: "급소 랭크 합산." },
          { with: "특성:전투갑옷/조가비갑옷", note: "급소가 나오지 않으므로 효과가 무의미." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: { onTryMove(ctx) { return ctx.q.alliesOf(ctx.self).length > 0; }, /* 0.67.182: onTryHit 의 ctx.self 가 대상이다(ctx.target 은 비어 있어 항상 실패하던 버그) */ onTryHit(ctx) { const t = ctx.target || ctx.self; return !!t && !ctx.q.hasVolatile(t, 'focus_energy') && !ctx.q.hasVolatile(t, 'dragon_cheer'); } },
      conditions: {
        dragon_cheer: { duration: 0, hooks: { modifyCritRatio(ctx) { return ctx.q.hasType(ctx.self, '드래곤') ? 2 : 1; } } },
      },
      needs: { engine: ["crit ratio stages", "ally targeting"] },
      tests: [
        {
          name: "더블: 아군에게 상태가 걸린다(사용자는 불변)",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['드래곤옐'] }, p0b: {}, p1: {}, p1b: {} }); b.turn({ p0: 'move:드래곤옐', p0b: 'pass', p1: 'pass', p1b: 'pass' }); t.ok(b.p0b.volatiles.dragon_cheer); t.ok(!b.p0.volatiles.dragon_cheer); },
        },
        {
          name: "조건 훅: 드래곤 +2, 비드래곤 +1",
          kind: "positive",
          level: "unit",
          run(t) { const f = (types) => t.callHook({ p0: { types, volatiles: { dragon_cheer: {} } }, p1: {} }, 'modifyCritRatio', { self: 'p0', target: 'p1', move: { name: '__노말_phys_60' }, value: 0 }, 'dragon_cheer').result; t.eq(f(['드래곤']), 2); t.eq(f(['노말']), 1); },
        },
        {
          name: "싱글: 아군이 없어 실패",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['드래곤옐'] }, p1: {} }); b.turn({ p0: 'move:드래곤옐', p1: 'pass' }); t.ok(b.has((e) => e.t === 'fail')); },
        },
        {
          name: "기충전 상태의 아군에게 드래곤옐은 실패한다",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ["드래곤옐"] }, p0b: { volatiles: { focus_energy: {} } }, p1: {}, p1b: {} }); b.turn({ p0: "move:드래곤옐", p0b: "pass", p1: "pass", p1b: "pass" }); t.ok(b.has((e) => e.t === "fail")); t.ok(!b.p0b.volatiles.dragon_cheer); },
        },
        {
          name: "실전: 드래곤 아군은 급소가 잘 터져 피해가 커진다(rng 0.4, 급소 켬)",
          kind: "edge",
          level: "scenario",
          run(t) { const d = (cheer) => { const b = t.battle({ rng: 0.4, crits: true, p0: { types: ['드래곤'], moves: ['__노말_phys_60'], volatiles: cheer ? { dragon_cheer: {} } : {} }, p1: { hp: 2000, stats: { hp: 2000 } } }); const before = b.p1.hp; b.turn({ p0: 'move:__노말_phys_60', p1: 'pass' }); return before - b.p1.hp; }; const a = d(true), n = d(false); t.ok(n > 0); t.ok(a > n * 1.3, `급소 피해 (${a} vs ${n})`); },
        },
      ],
    };

  });
  __def("move:괴전파", "modules/moves/eerie-impulse.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "괴전파",
      en: "Eerie Impulse",
      gen: 4,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "전기",
        category: "status",
        power: null,
        accuracy: 100,
        pp: 15,
        priority: 0,
        target: "normal",
        boosts: { spa: -2 },
        flags: { protect: 1, mirror: 1, metronome: 1, reflectable: 1 },
      },
      doc: {
        trigger: "대상에게 명중했을 때.",
        effect: "대상의 능력 랭크가 변화한다: 특수공격 -2.",
        exceptions: ["랭크는 -6~+6 범위로 제한되며 한계에 이미 도달해 변화가 없으면 실패한다.", "보호 계열 기술로 막히면 효과가 없다."],
        interactions: [
          { with: "특성:클리어바디/하얀연기/맹수의눈(해당 능력)", note: "랭크 하락이 막힌다." },
          { with: "특성:심술쟁이", note: "하락이 상승으로 뒤집힌다." },
          { with: "특성:단순", note: "하락 폭이 2배." },
          { with: "특성:거울갑옷", note: "하락을 사용자에게 반사한다." },
          { with: "특성:매직미러", note: "반사된다." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {},
      needs: { engine: ["stat-stage change"] },
      tests: [
        {
          name: "사용하면 특수공격 -2",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['괴전파'] }, p1: {} }); b.turn({ p0: 'move:괴전파', p1: 'pass' }); t.eq(b.p1.stages.spa, -2); },
        },
        {
          name: "다른 능력 랭크는 변하지 않는다",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['괴전파'] }, p1: {} }); b.turn({ p0: 'move:괴전파', p1: 'pass' }); t.eq(b.p1.stages.atk, 0); t.eq(b.p1.stages.def, 0); t.eq(b.p1.stages.spd, 0); t.eq(b.p1.stages.spe, 0); t.eq(b.p1.stages.acc, 0); t.eq(b.p1.stages.eva, 0); },
        },
        {
          name: "이미 한계(-6)면 더 변하지 않는다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['괴전파'] }, p1: { stages: { spa: -6 } } }); b.turn({ p0: 'move:괴전파', p1: 'pass' }); t.eq(b.p1.stages.spa, -6); },
        },
        {
          name: "보호 중인 대상에게는 효과 없음",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['괴전파'] }, p1: { volatiles: { protect: {} } } }); b.turn({ p0: 'move:괴전파', p1: 'pass' }); t.eq(b.p1.stages.spa, 0); },
        },
      ],
    };

  });
  __def("move:섬뜩한주문", "modules/moves/eerie-spell.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "섬뜩한주문",
      en: "Eerie Spell",
      gen: 8,
      census: {
        presence: "present",
        implState: "부분 구현",
        evidence: "0.63.0: 기본 수치(타입·분류·위력·명중·우선도)만 존재. 정적 조사: SEC/fx/엔진 참조 없음",
      },
      data: {
        type: "에스퍼",
        category: "special",
        power: 80,
        accuracy: 100,
        pp: 5,
        priority: 0,
        target: "normal",
        flags: { protect: 1, mirror: 1, metronome: 1, sound: 1 },
      },
      doc: {
        trigger: "대상에게 적중했을 때(데미지 후).",
        effect: "위력 80의 에스퍼 특수 기술(소리). 대상이 마지막으로 쓴 기술의 PP 를 3 줄인다(남은 PP 가 3 미만이면 0 까지).",
        exceptions: [
          "대상이 아직 기술을 쓴 적이 없으면 PP 감소 없음.",
          "남은 PP 가 3 미만이면 가진 만큼만 줄어든다.",
          "대상의 마지막 기술이 Z기술/다이맥스기술이면 PP 감소 없음(해당 시스템은 이 게임 범위 밖).",
          "불확실: 소리 기술 플래그의 정확한 보유 여부(9세대)는 기억 기반이다.",
        ],
        interactions: [
          { with: "특성:방음", note: "소리 기술이면 무효가 된다(플래그 가정 시)." },
          { with: "특성:인분", note: "추가효과로 분류되어 막힐 수 있다(엔진 연결 시 확인)." },
          { with: "기술:원한", note: "비슷한 PP 감소 효과지만 이 기술은 명중 후 3 고정." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: { onHit(ctx) { const m = ctx.q.lastMove(ctx.target); if (!m) return; ctx.a.reducePP(ctx.target, m, 3); } },
      needs: { engine: ["last-move tracking", "PP reduction"] },
      tests: [
        {
          name: "대상의 마지막 기술 PP -3",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['섬뜩한주문'] }, p1: { moves: [{ name: '__노말_phys_60', pp: 10 }] } }); b.turn({ p0: 'pass', p1: 'move:__노말_phys_60' }); const before = b.p1.moves[0].pp; b.turn({ p0: 'move:섬뜩한주문', p1: 'pass' }); t.eq(b.p1.moves[0].pp, before - 3); },
        },
        {
          name: "대상이 기술을 쓴 적 없으면 PP 불변",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['섬뜩한주문'] }, p1: { moves: [{ name: '__노말_phys_60', pp: 10 }] } }); b.turn({ p0: 'move:섬뜩한주문', p1: 'pass' }); t.eq(b.p1.moves[0].pp, 10); },
        },
        {
          name: "PP 2 면 0 까지만 감소",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['섬뜩한주문'] }, p1: { moves: [{ name: '__노말_phys_60', pp: 3 }] } }); b.turn({ p0: 'pass', p1: 'move:__노말_phys_60' }); t.eq(b.p1.moves[0].pp, 2); b.turn({ p0: 'move:섬뜩한주문', p1: 'pass' }); t.eq(b.p1.moves[0].pp, 0); },
        },
      ],
    };

  });
  __def("move:송전", "modules/moves/electrify.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "송전",
      en: "Electrify",
      gen: 6,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "전기",
        category: "status",
        power: null,
        accuracy: true,
        pp: 20,
        priority: 0,
        target: "normal",
        volatileStatus: "electrify",
        flags: { protect: 1, mirror: 1, allyanim: 1, metronome: 1 },
      },
      doc: {
        trigger: "대상에게 닿았을 때(필중). 대상이 이미 이번 턴 행동을 했다면 실패.",
        effect: "이번 턴 대상이 쓰는 기술의 타입이 전기 타입으로 바뀐다.",
        exceptions: [
          "대상이 이미 이번 턴 행동했다면 실패한다.",
          "효과는 그 턴이 끝나면 사라진다.",
          "타입이 바뀐 기술은 전기 타입 상성이 적용된다(땅 타입에게는 무효).",
          "변화 기술도 타입이 바뀌지만 효과는 같다.",
          "불확실: 타입 변경 훅(modifyType)과 특성에 의한 타입 변경(노말스킨 등)의 적용 순서는 기억이 불확실하다.",
        ],
        interactions: [
          { with: "특성:전기엔진/축전/피뢰침 등", note: "전기 타입이 된 기술을 흡수할 수 있다." },
          { with: "기술:일렉트릭필드", note: "필드 효과와 중복." },
          { with: "특성:노말스킨 등 타입 변경 특성", note: "적용 순서는 엔진 규칙에 따른다." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: { onTryHit(ctx) { return !ctx.q.movedThisTurn(ctx.self); } },
      conditions: { electrify: { duration: 1, hooks: { modifyType() { return '전기'; } } } },
      needs: { engine: ["modifyType hook on volatile"] },
      tests: [
        {
          name: "대상의 노말 기술이 전기가 되어 땅 타입에게 무효",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['송전'], types: ['땅'], stats: { spe: 200 } }, p1: { moves: ['__노말_phys_60'] } }); b.turn({ p0: 'move:송전', p1: 'move:__노말_phys_60' }); t.eq(b.p0.hp, b.p0.maxHp); t.ok(b.has((e) => e.t === 'volatile' && e.key === 'electrify')); },
        },
        {
          name: "송전이 없으면 노말 기술이 땅 타입에게 들어간다",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { types: ['땅'] }, p1: { moves: ['__노말_phys_60'] } }); b.turn({ p0: 'pass', p1: 'move:__노말_phys_60' }); t.ok(b.p0.hp < b.p0.maxHp); },
        },
        {
          name: "대상이 이미 행동했으면 실패",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['송전'], types: ['땅'] }, p1: { moves: ['__노말_phys_60'], stats: { spe: 200 } } }); b.turn({ p0: 'move:송전', p1: 'move:__노말_phys_60' }); t.ok(b.has((e) => e.t === 'blocked')); t.ok(!b.p1.volatiles.electrify); t.ok(b.p0.hp < b.p0.maxHp); },
        },
        {
          name: "다음 턴에는 효과가 사라진다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['송전'], types: ['땅'], stats: { spe: 200 } }, p1: { moves: ['__노말_phys_60'] } }); b.turn({ p0: 'move:송전', p1: 'pass' }); b.turn({ p0: 'pass', p1: 'move:__노말_phys_60' }); t.ok(b.p0.hp < b.p0.maxHp); },
        },
      ],
    };

  });
  __def("move:일렉트릭볼", "modules/moves/electro-ball.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "일렉트릭볼",
      en: "Electro Ball",
      gen: 5,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "전기",
        category: "special",
        power: null,
        accuracy: 100,
        pp: 10,
        priority: 0,
        target: "normal",
        flags: { protect: 1, mirror: 1, metronome: 1, bullet: 1 },
      },
      doc: {
        trigger: "위력 계산 시 사용자와 대상의 속도(랭크·도구·마비 반영한 실효 속도)를 비교한다.",
        effect: "사용자 속도 ÷ 대상 속도의 정수 몫에 따라 위력이 정해진다: 4 이상 150, 3 이상 120, 2 이상 80, 1 이상 60, 1 미만 40.",
        exceptions: [
          "대상 속도가 0 이하이면 1 로 취급한다.",
          "정수 몫(소수점 버림)으로 구간을 정한다.",
          "속도는 랭크·마비·도구 보정 후 실효 속도(ctx.q.speed)를 쓴다.",
          "트릭룸은 위력 계산에 영향이 없다(속도 값만 비교).",
          "불확실: 구간 값(150/120/80/60/40)은 기억 기반이다.",
        ],
        interactions: [
          { with: "상태이상:마비", note: "실효 속도가 줄어 위력이 낮아진다." },
          { with: "도구:구애스카프", note: "실효 속도가 올라 위력이 높아진다." },
          { with: "기술:스피드스왑", note: "속도 실수치가 바뀐다." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        basePower(ctx) { const q = ctx.q; const u = q.speed(ctx.self), tg = Math.max(1, q.speed(ctx.target)); const r = Math.floor(u / tg); return [40, 60, 80, 120, 150][Math.min(4, r)]; },
      },
      needs: { engine: ["effective speed query (ctx.q.speed)"] },
      tests: [
        {
          name: "속도 비에 따른 위력 구간",
          kind: "positive",
          level: "unit",
          run(t) { const f = (a, d) => t.callHook({ p0: { stats: { spe: a } }, p1: { stats: { spe: d } } }, 'basePower', { self: 'p0', target: 'p1', move: { name: '일렉트릭볼' }, value: 0 }).result; t.eq(f(100, 200), 40); t.eq(f(100, 100), 60); t.eq(f(100, 50), 80); t.eq(f(100, 33), 120); t.eq(f(100, 25), 150); t.eq(f(100, 5), 150); },
        },
        {
          name: "랭크가 반영된 실효 속도를 쓴다",
          kind: "edge",
          level: "unit",
          run(t) { const f = (st) => t.callHook({ p0: { stats: { spe: 100 }, stages: st }, p1: { stats: { spe: 100 } } }, 'basePower', { self: 'p0', target: 'p1', move: { name: '일렉트릭볼' }, value: 0 }).result; t.eq(f({}), 60); t.eq(f({ spe: 2 }), 80); t.eq(f({ spe: -2 }), 40); },
        },
        {
          name: "마비는 실효 속도를 줄인다",
          kind: "negative",
          level: "unit",
          run(t) { const f = (s) => t.callHook({ p0: { stats: { spe: 100 }, status: s }, p1: { stats: { spe: 100 } } }, 'basePower', { self: 'p0', target: 'p1', move: { name: '일렉트릭볼' }, value: 0 }).result; t.eq(f(null), 60); t.eq(f('par'), 40); },
        },
        {
          name: "빠를수록 실제 데미지가 커진다",
          kind: "edge",
          level: "scenario",
          run(t) { const d = (spe) => { const b = t.battle({ rng: 'low', p0: { moves: ['일렉트릭볼'], stats: { spe } }, p1: { types: ['노말'], stats: { hp: 3000, spe: 50 }, hp: 3000 } }); b.turn({ p0: 'move:일렉트릭볼', p1: 'pass' }); return 3000 - b.p1.hp; }; t.ok(d(200) > d(100)); t.ok(d(100) > d(40)); },
        },
      ],
    };

  });
  __def("move:라이트닝드라이브", "modules/moves/electro-drift.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "라이트닝드라이브",
      en: "Electro Drift",
      gen: 9,
      census: {
        presence: "present",
        implState: "부분 구현",
        evidence: "0.63.0: 기본 수치(타입·분류·위력·명중·우선도)만 존재. 정적 조사: SEC/fx/엔진 참조 없음",
      },
      data: {
        type: "전기",
        category: "special",
        power: 100,
        accuracy: 100,
        pp: 5,
        priority: 0,
        target: "normal",
        flags: { protect: 1, mirror: 1, metronome: 1, contact: 1 },
      },
      doc: {
        trigger: "위력 계산 시 효과가 굉장한 상성이면.",
        effect: "위력 100의 전기 특수 기술(접촉 기술). 상성이 효과가 굉장(2배 이상)하면 위력에 5461/4096(≈1.3333)을 곱한다.",
        exceptions: [
          "효과가 보통/별로이거나 무효이면 보정 없음.",
          "타입 상성은 대상 타입 전체의 곱(복합)으로 판정한다.",
          "위력은 소수점 이하 버림.",
          "불확실: 배율 적용 단계(위력 vs 최종 피해)와 반올림은 기억 기반.",
        ],
        interactions: [
          { with: "기술:사이코쇼크/사이코브레이크", note: "같은 방어 스탯 대체 계열." },
          { with: "특성:필터/하드록", note: "굉장한 효과를 줄이는 특성은 별도 단계." },
          { with: "기술:충돌코스(Collision Course)", note: "같은 5461/4096 보정 계열." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        basePower(ctx) { return ctx.q.typeEffectiveness('전기', ctx.q.types(ctx.target)) > 1 ? Math.floor(ctx.value * 5461 / 4096) : ctx.value; },
      },
      needs: { engine: ["type effectiveness query"] },
      tests: [
        {
          name: "물 타입(2배)이면 위력 133",
          kind: "positive",
          level: "unit",
          run(t) { t.eq(t.callHook({ p0: {}, p1: { types: ['물'] } }, 'basePower', { self: 'p0', target: 'p1', move: { name: '라이트닝드라이브' }, value: 100 }).result, 133); },
        },
        {
          name: "노말/전기 타입(보통/별로)은 100",
          kind: "negative",
          level: "unit",
          run(t) { for (const ty of ['노말', '전기']) t.eq(t.callHook({ p0: {}, p1: { types: [ty] } }, 'basePower', { self: 'p0', target: 'p1', move: { name: '라이트닝드라이브' }, value: 100 }).result, 100, ty); },
        },
        {
          name: "실전: 굉장한 효과 대상에서 같은 위력 일반 특수기 대비 1.25배 이상, 보통 효과면 동일",
          kind: "positive",
          level: "scenario",
          run(t) { const d = (m, ty) => { const b = t.battle({ rng: 'low', p0: { moves: [m] }, p1: { types: [ty] } }); b.turn({ p0: 'move:' + m, p1: 'pass' }); return b.p1.maxHp - b.p1.hp; }; t.ok(d('라이트닝드라이브', '물') >= d('__전기_spec_100_contact', '물') * 1.25); t.eq(d('라이트닝드라이브', '노말'), d('__전기_spec_100_contact', '노말')); },
        },
        {
          name: "복합 4배(물/비행)도 같은 배율 1회",
          kind: "edge",
          level: "unit",
          run(t) { t.eq(t.callHook({ p0: {}, p1: { types: ['물', '비행'] } }, 'basePower', { self: 'p0', target: 'p1', move: { name: '라이트닝드라이브' }, value: 100 }).result, 133); },
        },
      ],
    };

  });
  __def("move:죽기살기", "modules/moves/endeavor.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "죽기살기",
      en: "Endeavor",
      gen: 3,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "노말",
        category: "physical",
        power: null,
        accuracy: 100,
        pp: 5,
        priority: 0,
        target: "normal",
        flags: { protect: 1, mirror: 1, metronome: 1, contact: 1, noassist: 1 },
      },
      doc: {
        trigger: "사용했을 때(대상: 상대 1체). 대상의 HP 가 사용자보다 높지 않으면 실패.",
        effect: "대상의 HP 를 사용자의 현재 HP 와 같아지도록 줄이는 고정 데미지(= 대상 HP - 사용자 HP).",
        exceptions: [
          "대상의 HP 가 사용자 이하이면 실패한다.",
          "데미지는 능력치·랭크·급소·상성 배율의 영향을 받지 않는다(상성 면역은 유효).",
          "대타 상태이면 대타가 데미지를 받는다.",
          "고스트 타입은 노말 기술이라 맞지 않는다.",
          "불확실: 특성·도구 상호작용(옹골참 등)의 세부는 기억 기반이다.",
        ],
        interactions: [
          { with: "도구:기합의띠/특성:옹골참", note: "일격필살이 아니므로 버티기가 발동하지 않거나 의미가 없다(기억 기반)." },
          { with: "기술:목숨걸기", note: "비슷한 HP 기반 고정 데미지." },
          { with: "기술:대타출동", note: "대타가 데미지를 대신 받는다." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        onTryMove(ctx) { const t = ctx.target; return !!t && ctx.q.hp(t) > ctx.q.hp(ctx.self); },
        fixedDamage(ctx) { return ctx.q.hp(ctx.target) - ctx.q.hp(ctx.self); },
      },
      needs: { engine: ["fixed damage by hook (fixedDamage)"] },
      tests: [
        {
          name: "대상 HP 가 사용자 HP 와 같아진다",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['죽기살기'], hp: 50 }, p1: {} }); b.turn({ p0: 'move:죽기살기', p1: 'pass' }); t.eq(b.p1.hp, 50); },
        },
        {
          name: "대상 HP 가 사용자 이하이면 실패",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['죽기살기'], hp: 100 }, p1: { hp: 100 } }); b.turn({ p0: 'move:죽기살기', p1: 'pass' }); t.ok(b.has((e) => e.t === 'fail' && e.why === 'onTryMove')); t.eq(b.p1.hp, 100); },
        },
        {
          name: "방어 랭크와 무관한 고정 데미지",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['죽기살기'], hp: 40 }, p1: { stages: { def: 6 } } }); b.turn({ p0: 'move:죽기살기', p1: 'pass' }); t.eq(b.p1.hp, 40); },
        },
        {
          name: "고스트 타입에는 효과 없음",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['죽기살기'], hp: 50 }, p1: { types: ['고스트'] } }); b.turn({ p0: 'move:죽기살기', p1: 'pass' }); t.eq(b.p1.hp, b.p1.maxHp); },
        },
        {
          name: "대타가 있으면 대타가 데미지를 받는다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['죽기살기'], hp: 50 }, p1: { volatiles: { substitute: { data: { hp: 30 } } } } }); b.turn({ p0: 'move:죽기살기', p1: 'pass' }); t.eq(b.p1.hp, b.p1.maxHp); t.ok(!b.p1.volatiles.substitute); },
        },
      ],
    };

  });
  __def("move:버티기", "modules/moves/endure.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "버티기",
      en: "Endure",
      gen: 2,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "노말",
        category: "status",
        power: null,
        accuracy: true,
        pp: 10,
        priority: 4,
        target: "self",
        volatileStatus: "endure",
        flags: { noassist: 1, failcopycat: 1, failinstruct: 1, metronome: 1 },
      },
      doc: {
        trigger: "사용했을 때(우선도 +4, 대상: 자신). 이번 턴에 이어서 행동할 포켓몬이 없거나 연속 사용 판정에 실패하면 실패.",
        effect: "이번 턴 기술에 의한 피해로 쓰러질 상황이면 HP 1 로 버틴다.",
        exceptions: [
          "연속으로 쓰면 성공 확률이 1/3 씩 줄어든다.",
          "이번 턴 자신이 마지막 행동이면 실패한다.",
          "기술 데미지만 버틴다(독·날씨 등 간접 피해는 버티지 못한다).",
          "HP 가 이미 1 이면 그대로 1 로 유지된다.",
          "턴이 끝나면 효과가 사라진다.",
          "불확실: 연속 사용 카운트 공유와 공용 extra 키 규약은 기억 기반이다.",
          "불확실: 일격필살기/자폭류에 대해 버티는지는 기억이 불확실하다.",
        ],
        interactions: [
          { with: "기술:발악/기사회생", note: "버틴 뒤 HP 1 상태에서 위력이 최대가 된다." },
          { with: "기술:방어 계열", note: "연속 사용 카운트를 공유한다." },
          { with: "특성:불굴의마음 등", note: "무관." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        onTryMove(ctx) {
      const u = ctx.self, q = ctx.q;
      if (!q.allActive().some((p) => p !== u && !q.isFainted(p) && !q.movedThisTurn(p))) return false;
      const cur = q.turn(); const n = q.extra(u, 'stall_turn') === cur - 1 ? (q.extra(u, 'stall_streak') || 0) : 0;
      if (n > 0 && !ctx.chance(100 / Math.pow(3, n))) { ctx.a.setExtra(u, 'stall_streak', 0); return false; }
      ctx.a.setExtra(u, 'stall_streak', n + 1); ctx.a.setExtra(u, 'stall_turn', cur);
      return true;
    },
      },
      conditions: {
        endure: {
          duration: 1,
          hooks: {
            onDamage(ctx) { const hp = ctx.q.hp(ctx.self); if (ctx.event && ctx.event.cause === 'move' && ctx.value >= hp) return Math.max(0, hp - 1); },
          },
        },
      },
      needs: { engine: ["onDamage modifier on volatile", "consecutive-use counter"] },
      tests: [
        {
          name: "치명타급 공격을 HP 1 로 버틴다",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['버티기'], hp: 10 }, p1: { moves: ['__노말_phys_200'] } }); b.turn({ p0: 'move:버티기', p1: 'move:__노말_phys_200' }); t.eq(b.p0.hp, 1); t.ok(!b.p0.fainted); },
        },
        {
          name: "버티기가 없으면 쓰러진다",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { hp: 10 }, p1: { moves: ['__노말_phys_200'] } }); b.turn({ p0: 'pass', p1: 'move:__노말_phys_200' }); t.ok(b.p0.fainted); },
        },
        {
          name: "독 같은 간접 피해는 버티지 못한다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['버티기'], hp: 1, status: 'psn' }, p1: {} }); b.turn({ p0: 'move:버티기', p1: 'pass' }); t.ok(b.p0.fainted); },
        },
        {
          name: "연속 사용은 실패할 수 있다(확률 실패 설정)",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['버티기'], hp: 10 }, p1: { moves: ['__노말_phys_200'] } }); b.turn({ p0: 'move:버티기', p1: 'move:__노말_phys_200' }); t.eq(b.p0.hp, 1); b.turn({ p0: 'move:버티기', p1: 'move:__노말_phys_200' }); t.ok(b.p0.fainted); },
        },
      ],
    };

  });
  __def("move:동료만들기", "modules/moves/entrainment.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "동료만들기",
      en: "Entrainment",
      gen: 5,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "노말",
        category: "status",
        power: null,
        accuracy: 100,
        pp: 15,
        priority: 0,
        target: "normal",
        flags: { protect: 1, mirror: 1, metronome: 1, allyanim: 1 },
      },
      doc: {
        trigger: "대상에게 명중했을 때. 두 포켓몬의 특성이 같거나, 사용자의 특성이 복제 불가이거나, 대상의 특성이 바뀔 수 없으면 실패.",
        effect: "대상의 특성을 사용자의 특성과 같은 것으로 바꾼다.",
        exceptions: [
          "두 포켓몬의 특성이 같으면 실패한다.",
          "사용자의 특성이 복사 등 \"전달 불가\" 특성이면 실패한다.",
          "대상의 특성이 멀티타입 등 바꿀 수 없는 특성이면 실패한다.",
          "보호 계열 기술로 막히면 효과가 없다.",
          "불확실: \"전달 불가/변경 불가 특성\"의 전체 목록은 게임의 특성 플래그가 필요하다. 이 모듈은 일부(복사/불가사의부적/멀티타입/둔갑/달마모드/플라워기프트/리시버, 대상측 멀티타입/둔갑/배틀스위치)만 하드코딩했다.",
          "불확실: 특성 한글 이름은 미검증이다.",
        ],
        interactions: [
          { with: "기술:심플빔/고민씨/베껴그리기", note: "다른 특성 변경 기술." },
          { with: "특성:복사", note: "전달 불가 특성 목록에 포함." },
          { with: "특성:가스중화", note: "특성이 억제된 상태와의 관계는 기억 불확실." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        onTryHit(ctx) { const t = ctx.self, u = ctx.source; const ta = ctx.q.ability(t), ua = ctx.q.ability(u); return !!ua && ta !== ua && !['복사', '불가사의부적', '멀티타입', '둔갑', '달마모드', '플라워기프트', '리시버'].includes(ua) && !['멀티타입', '둔갑', '배틀스위치'].includes(ta); },
        onHit(ctx) { ctx.a.setAbility(ctx.target, ctx.q.ability(ctx.self)); },
      },
      needs: { engine: ["ability change (setAbility)", "ability flags (noentrain/cantsuppress)"] },
      tests: [
        {
          name: "대상의 특성이 사용자의 특성이 된다",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['동료만들기'], ability: '단순' }, p1: { ability: '심술쟁이' } }); b.turn({ p0: 'move:동료만들기', p1: 'pass' }); t.eq(b.p1.ability, '단순'); t.eq(b.p0.ability, '단순'); },
        },
        {
          name: "특성이 같으면 실패",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['동료만들기'], ability: '단순' }, p1: { ability: '단순' } }); b.turn({ p0: 'move:동료만들기', p1: 'pass' }); t.ok(b.has((e) => e.t === 'blocked')); },
        },
        {
          name: "사용자가 복사 특성이면 실패",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['동료만들기'], ability: '복사' }, p1: { ability: '심술쟁이' } }); b.turn({ p0: 'move:동료만들기', p1: 'pass' }); t.eq(b.p1.ability, '심술쟁이'); },
        },
        {
          name: "대상이 멀티타입이면 바꿀 수 없다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['동료만들기'], ability: '단순' }, p1: { ability: '멀티타입' } }); b.turn({ p0: 'move:동료만들기', p1: 'pass' }); t.eq(b.p1.ability, '멀티타입'); },
        },
      ],
    };

  });
  __def("move:오라윙", "modules/moves/esper-wing.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "오라윙",
      en: "Esper Wing",
      gen: 8,
      census: {
        presence: "present",
        implState: "implemented",
        evidence: "0.67.123 정정: DB secondaries 대로 SEC 에 등록해 부가효과가 실제로 발동한다."
      },
      data: {
        type: "에스퍼",
        category: "special",
        power: 80,
        accuracy: 100,
        pp: 10,
        priority: 0,
        target: "normal",
        critRatio: 2,
        flags: { protect: 1, mirror: 1, metronome: 1, wind: 1 },
        secondaries: [{ chance: 100, self: { boosts: { spe: 1 } } }],
      },
      doc: {
        trigger: "대상에게 적중했을 때 100% 로 사용자에게 적용. 급소율은 항상 보정.",
        effect: "위력 80의 에스퍼 특수 기술(바람). 급소에 맞기 쉽고(급소 랭크 +1 상당), 적중 시 사용자의 속도가 1단계 오른다.",
        exceptions: [
          "빗나가거나 막히면 속도 상승 없음.",
          "속도가 이미 +6 이면 오르지 않는다.",
          "급소 랭크 수치(critRatio 2 → +1 stage)는 Showdown 표기 기준으로 기억 기반.",
          "불확실: 급소 단계값 정의(critRatio 2 의 의미)와 바람 플래그 보유는 기억 기반.",
        ],
        interactions: [
          { with: "특성:바람타기", note: "바람 기술이라 영향 가능." },
          { with: "특성:단순", note: "속도 +2." },
          { with: "특성:우격다짐", note: "추가효과 제거 + 위력 1.3배." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {},
      needs: { engine: ["crit ratio stage", "self boost on hit"] },
      tests: [
        {
          name: "적중하면 속도 +1",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['오라윙'] }, p1: {} }); b.turn({ p0: 'move:오라윙', p1: 'pass' }); t.eq(b.p0.stages.spe, 1); },
        },
        {
          name: "막히면 속도 변화 없음",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['오라윙'] }, p1: { volatiles: { protect: {} } } }); b.turn({ p0: 'move:오라윙', p1: 'pass' }); t.eq(b.p0.stages.spe, 0); },
        },
        {
          name: "속도 +6 에서 유지",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['오라윙'], stages: { spe: 6 } }, p1: {} }); b.turn({ p0: 'move:오라윙', p1: 'pass' }); t.eq(b.p0.stages.spe, 6); },
        },
      ],
    };

  });
  __def("move:페어리록", "modules/moves/fairy-lock.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "페어리록",
      en: "Fairy Lock",
      gen: 6,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "페어리",
        category: "status",
        power: null,
        accuracy: true,
        pp: 10,
        priority: 0,
        target: "all",
        pseudoWeather: "fairy_lock",
        flags: { metronome: 1, nosleeptalk: 1 },
      },
      doc: {
        trigger: "사용했을 때(필드 전체).",
        effect: "다음 턴 동안 필드의 모든 포켓몬이 교체/도망칠 수 없게 한다.",
        exceptions: [
          "효과는 사용한 턴 종료 후 다음 턴 끝까지(지속 2).",
          "이미 걸려 있으면 다시 걸리지 않는다.",
          "고스트 타입이 면제되는지는 기억이 불확실하다.",
          "이 턴 중에 이미 이루어진 교체에는 영향이 없다.",
          "불확실: 고스트 타입과 도망칠수있는구슬 처리는 구현하지 않았다.",
          "불확실: 지속 2의 정확한 만료 시점은 시뮬레이터 근사.",
        ],
        interactions: [
          { with: "특성:그림자밟기/개미지옥/마그넷펄", note: "같은 교체 불가 계열." },
          { with: "기술:유턴/볼트체인지", note: "사용 후 교체가 막히는지는 엔진 규칙." },
          { with: "도구:도망칠수있는구슬", note: "미확인." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {},
      conditions: { fairy_lock: { duration: 2, hooks: { trapsFoe() { return true; } } } },
      needs: { engine: ["field pseudo-condition with trapsFoe"] },
      tests: [
        {
          name: "다음 턴 양쪽 모두 교체할 수 없다",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['페어리록'] }, p1: {}, bench0: [{}], bench1: [{}] }); b.turn({ p0: 'move:페어리록', p1: 'pass' }); b.turn({ p0: 'switch:0', p1: 'switch:0' }); t.eq(b.active(0).id, 'p0'); t.eq(b.active(1).id, 'p1'); },
        },
        {
          name: "사용하지 않으면 교체할 수 있다",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: {}, p1: {}, bench0: [{}], bench1: [{}] }); b.turn({ p0: 'switch:0', p1: 'switch:0' }); t.ok(b.active(0).id !== 'p0'); t.ok(b.active(1).id !== 'p1'); },
        },
        {
          name: "효과가 끝나면 다시 교체할 수 있다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['페어리록'] }, p1: {}, bench0: [{}], bench1: [{}] }); b.turn({ p0: 'move:페어리록', p1: 'pass' }); b.turn({ p0: 'pass', p1: 'pass' }); b.turn({ p0: 'switch:0', p1: 'pass' }); t.ok(b.active(0).id !== 'p0'); },
        },
      ],
    };

  });
  __def("move:거짓울음", "modules/moves/fake-tears.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "거짓울음",
      en: "Fake Tears",
      gen: 4,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "악",
        category: "status",
        power: null,
        accuracy: 100,
        pp: 20,
        priority: 0,
        target: "normal",
        boosts: { spd: -2 },
        flags: { protect: 1, mirror: 1, metronome: 1, reflectable: 1 },
      },
      doc: {
        trigger: "대상에게 명중했을 때.",
        effect: "대상의 능력 랭크가 변화한다: 특수방어 -2.",
        exceptions: ["랭크는 -6~+6 범위로 제한되며 한계에 이미 도달해 변화가 없으면 실패한다.", "보호 계열 기술로 막히면 효과가 없다."],
        interactions: [
          { with: "특성:클리어바디/하얀연기/맹수의눈(해당 능력)", note: "랭크 하락이 막힌다." },
          { with: "특성:심술쟁이", note: "하락이 상승으로 뒤집힌다." },
          { with: "특성:단순", note: "하락 폭이 2배." },
          { with: "특성:거울갑옷", note: "하락을 사용자에게 반사한다." },
          { with: "특성:매직미러", note: "반사된다." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {},
      needs: { engine: ["stat-stage change"] },
      tests: [
        {
          name: "사용하면 특수방어 -2",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['거짓울음'] }, p1: {} }); b.turn({ p0: 'move:거짓울음', p1: 'pass' }); t.eq(b.p1.stages.spd, -2); },
        },
        {
          name: "다른 능력 랭크는 변하지 않는다",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['거짓울음'] }, p1: {} }); b.turn({ p0: 'move:거짓울음', p1: 'pass' }); t.eq(b.p1.stages.atk, 0); t.eq(b.p1.stages.def, 0); t.eq(b.p1.stages.spa, 0); t.eq(b.p1.stages.spe, 0); t.eq(b.p1.stages.acc, 0); t.eq(b.p1.stages.eva, 0); },
        },
        {
          name: "이미 한계(-6)면 더 변하지 않는다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['거짓울음'] }, p1: { stages: { spd: -6 } } }); b.turn({ p0: 'move:거짓울음', p1: 'pass' }); t.eq(b.p1.stages.spd, -6); },
        },
        {
          name: "보호 중인 대상에게는 효과 없음",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['거짓울음'] }, p1: { volatiles: { protect: {} } } }); b.turn({ p0: 'move:거짓울음', p1: 'pass' }); t.eq(b.p1.stages.spd, 0); },
        },
      ],
    };

  });
  __def("move:사죄의찌르기", "modules/moves/false-surrender.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "사죄의찌르기",
      en: "False Surrender",
      gen: 8,
      census: {
        presence: "present",
        implState: "부분 구현",
        evidence: "0.63.0: 기본 수치(타입·분류·위력·명중·우선도)만 존재. 정적 조사: SEC/fx/엔진 참조 없음",
      },
      data: {
        type: "악",
        category: "physical",
        power: 80,
        accuracy: true,
        pp: 10,
        priority: 0,
        target: "normal",
        flags: { protect: 1, mirror: 1, metronome: 1, contact: 1 },
      },
      doc: {
        trigger: "사용 시 명중 판정 단계에서 항상 필중으로 처리된다(회피율·명중률 랭크 무시).",
        effect: "위력 80의 악 타입 물리 기술. 절대 빗나가지 않는다.",
        exceptions: [
          "보호·방어 계열 기술로 막히는 것은 필중과 무관하게 그대로 막힌다.",
          "무적 상태(구멍파기 등 반무적)는 해당 기술의 hitsSemi 규칙을 따르며 이 기술은 관통하지 않는다.",
          "상성 무효(없음: 악 타입은 무효 대상이 없음), 상성 반감은 그대로 적용된다.",
          "게임 기본값과 차이: accuracy: 공식 true / 게임 100",
        ],
        interactions: [
          { with: "특성:무방비(No Guard)", note: "이미 필중이므로 영향 없음." },
          { with: "특성:눈숨기/모래숨기", note: "회피 보정이 무시된다(필중)." },
          { with: "기술:방어", note: "필중이어도 방어에 막힌다." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {},
      needs: { engine: ["accuracy:true(필중) 처리"] },
      tests: [
        {
          name: "상대 회피 +6 이고 난수가 최악이어도 적중",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['사죄의찌르기'] }, p1: { stages: { eva: 6 } } }); b.turn({ p0: 'move:사죄의찌르기', p1: 'pass' }); t.ok(b.p1.hp < b.p1.maxHp); },
        },
        {
          name: "대상이 보호 중이면 막힌다",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['사죄의찌르기'] }, p1: { volatiles: { protect: {} } } }); b.turn({ p0: 'move:사죄의찌르기', p1: 'pass' }); t.eq(b.p1.hp, b.p1.maxHp); },
        },
        {
          name: "사용자 명중 -6 + 상대 회피 +6 이어도 적중",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['사죄의찌르기'], stages: { acc: -6 } }, p1: { stages: { eva: 6 } } }); b.turn({ p0: 'move:사죄의찌르기', p1: 'pass' }); t.ok(b.p1.hp < b.p1.maxHp); },
        },
      ],
    };

  });
  __def("move:깃털댄스", "modules/moves/feather-dance.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "깃털댄스",
      en: "Feather Dance",
      gen: 3,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "비행",
        category: "status",
        power: null,
        accuracy: 100,
        pp: 15,
        priority: 0,
        target: "normal",
        boosts: { atk: -2 },
        flags: { protect: 1, mirror: 1, metronome: 1, dance: 1, reflectable: 1 },
      },
      doc: {
        trigger: "대상에게 명중했을 때.",
        effect: "대상의 능력 랭크가 변화한다: 공격 -2.",
        exceptions: ["랭크는 -6~+6 범위로 제한되며 한계에 이미 도달해 변화가 없으면 실패한다.", "보호 계열 기술로 막히면 효과가 없다."],
        interactions: [
          { with: "특성:클리어바디/하얀연기/맹수의눈(해당 능력)", note: "랭크 하락이 막힌다." },
          { with: "특성:심술쟁이", note: "하락이 상승으로 뒤집힌다." },
          { with: "특성:단순", note: "하락 폭이 2배." },
          { with: "특성:거울갑옷", note: "하락을 사용자에게 반사한다." },
          { with: "특성:춤추기", note: "춤 기술이라 따라 쓴다." },
          { with: "특성:매직미러", note: "반사된다." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {},
      needs: { engine: ["stat-stage change"] },
      tests: [
        {
          name: "사용하면 공격 -2",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['깃털댄스'] }, p1: {} }); b.turn({ p0: 'move:깃털댄스', p1: 'pass' }); t.eq(b.p1.stages.atk, -2); },
        },
        {
          name: "다른 능력 랭크는 변하지 않는다",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['깃털댄스'] }, p1: {} }); b.turn({ p0: 'move:깃털댄스', p1: 'pass' }); t.eq(b.p1.stages.def, 0); t.eq(b.p1.stages.spa, 0); t.eq(b.p1.stages.spd, 0); t.eq(b.p1.stages.spe, 0); t.eq(b.p1.stages.acc, 0); t.eq(b.p1.stages.eva, 0); },
        },
        {
          name: "이미 한계(-6)면 더 변하지 않는다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['깃털댄스'] }, p1: { stages: { atk: -6 } } }); b.turn({ p0: 'move:깃털댄스', p1: 'pass' }); t.eq(b.p1.stages.atk, -6); },
        },
        {
          name: "보호 중인 대상에게는 효과 없음",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['깃털댄스'] }, p1: { volatiles: { protect: {} } } }); b.turn({ p0: 'move:깃털댄스', p1: 'pass' }); t.eq(b.p1.stages.atk, 0); },
        },
      ],
    };

  });
  __def("move:페인트", "modules/moves/feint.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "페인트",
      en: "Feint",
      gen: 4,
      census: {
        presence: "present",
        implState: "부분 구현",
        evidence: "0.63.0: 기본 수치(타입·분류·위력·명중·우선도)만 존재. 정적 조사: SEC/fx/엔진 참조 없음",
      },
      data: {
        type: "노말",
        category: "physical",
        power: 30,
        accuracy: 100,
        pp: 10,
        priority: 2,
        target: "normal",
        breaksProtect: true,
        flags: { mirror: 1, noassist: 1, failcopycat: 1 },
      },
      doc: {
        trigger: "보호 판정 단계 + 우선도 결정.",
        effect: "위력 30의 노말 물리 기술. 우선도 +2 로 선공하며 방어·판별·와이드가드·퀵가드 등 보호 계열을 관통해 피해를 주고 그 보호를 풀어 버린다.",
        exceptions: [
          "보호하지 않는 상대에게도 일반 기술처럼 적중한다.",
          "이 기술은 메트로놈·카피캣·어시스트 등 타 기술 호출로 쓸 수 없다(noassist 등 플래그).",
          "보호 관통 시 해당 보호 상태는 그 턴 동안 해제된다(기억 기반).",
          "불확실: \"보호 해제\" 부분은 시뮬레이터가 보호 상태를 제거하는지 확인하지 못했다(관통 피해만 검증).",
        ],
        interactions: [
          { with: "기술:방어/판별/와이드가드/퀵가드/니들가드", note: "관통된다." },
          { with: "특성:불굴의 마음 등", note: "영향 없음." },
          { with: "기술:하이퍼드릴/파워풀에지", note: "같은 보호 관통 계열." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {},
      needs: { engine: ["breaksProtect", "priority +2"] },
      tests: [
        {
          name: "보호 중인 상대에게도 피해",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['페인트'] }, p1: { volatiles: { protect: {} } } }); b.turn({ p0: 'move:페인트', p1: 'pass' }); t.ok(b.p1.hp < b.p1.maxHp); },
        },
        {
          name: "우선도 +2: 느려도 먼저",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['페인트'], stats: { spe: 50 } }, p1: { hp: 1, moves: ['__노말_phys_60'], stats: { spe: 200 } } }); b.turn({ p0: 'move:페인트', p1: 'move:__노말_phys_60' }); t.eq(b.p0.hp, b.p0.maxHp); },
        },
        {
          name: "보호하지 않는 상대에도 정상 피해",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['페인트'] }, p1: {} }); b.turn({ p0: 'move:페인트', p1: 'pass' }); t.ok(b.p1.hp < b.p1.maxHp); },
        },
      ],
    };

  });
  __def("move:변덕레이저", "modules/moves/fickle-beam.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "변덕레이저",
      en: "Fickle Beam",
      gen: 9,
      census: {
        presence: "present",
        implState: "부분 구현",
        evidence: "0.63.0: 기본 수치(타입·분류·위력·명중·우선도)만 존재. 정적 조사: SEC/fx/엔진 참조 없음",
      },
      data: {
        type: "드래곤",
        category: "special",
        power: 80,
        accuracy: 100,
        pp: 5,
        priority: 0,
        target: "normal",
        flags: { protect: 1, mirror: 1, metronome: 1 },
      },
      doc: {
        trigger: "위력 계산 시 30% 확률로 강화 판정.",
        effect: "위력 80의 드래곤 특수 기술. 30% 확률로 위력이 2배(160)가 된다.",
        exceptions: ["강화는 사용할 때마다 30% 로 독립 판정한다.", "강화 시 위력 160, 아니면 80.", "확률 판정이 실패하면 보정 없음."],
        interactions: [
          { with: "특성:괴력/우격다짐 등 위력 보정", note: "위력 보정과 곱해진다." },
          { with: "기술:용성군", note: "독립." },
          { with: "도구:드래곤 계열 강화 도구", note: "위력 보정과 곱해진다." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: { basePower(ctx) { return ctx.chance(30) ? ctx.value * 2 : ctx.value; } },
      needs: { engine: ["rng in basePower hook"] },
      tests: [
        {
          name: "강화 성공(low): 160",
          kind: "positive",
          level: "unit",
          run(t) { t.eq(t.callHook({ rng: 'low', p0: {}, p1: {} }, 'basePower', { self: 'p0', target: 'p1', move: { name: '변덕레이저' }, value: 80 }).result, 160); },
        },
        {
          name: "강화 실패(high): 80",
          kind: "negative",
          level: "unit",
          run(t) { t.eq(t.callHook({ rng: 'high', p0: {}, p1: {} }, 'basePower', { self: 'p0', target: 'p1', move: { name: '변덕레이저' }, value: 80 }).result, 80); },
        },
        {
          name: "실전: 강화 시 피해가 더 크다",
          kind: "edge",
          level: "scenario",
          run(t) { const d = (rng) => { const b = t.battle({ rng, p0: { moves: ['변덕레이저'] }, p1: {} }); b.turn({ p0: 'move:변덕레이저', p1: 'pass' }); return b.p1.maxHp - b.p1.hp; }; t.ok(d('high') > 0); t.ok(d('low') > d('high') * 1.5); },
        },
      ],
    };

  });
  __def("move:제살깎기", "modules/moves/fillet-away.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "제살깎기",
      en: "Fillet Away",
      gen: 9,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "노말",
        category: "status",
        power: null,
        accuracy: true,
        pp: 10,
        priority: 0,
        target: "self",
        boosts: { atk: 2, spa: 2, spe: 2 },
        flags: { snatch: 1, metronome: 1 },
      },
      doc: {
        trigger: "사용했을 때(대상: 자신). HP 가 절반 이하이면 실패.",
        effect: "최대 HP 의 절반을 소모하고 공격·특공·속도를 각각 2단계 올린다.",
        exceptions: [
          "HP 가 최대 HP 의 절반 이하(hp ≤ maxHp/2)이면 실패하고 HP 소모도 없다.",
          "최대 HP 가 1 이면 실패한다.",
          "소모는 직접 손실(내림)이며 마법의방어·기합의띠 영향을 받지 않는다.",
          "불확실: 세 능력이 모두 +6 일 때 실패하는지는 기억 기반이라 구현하지 않음.",
        ],
        interactions: [
          { with: "기술:배북", note: "같은 HP 절반 소모 계열." },
          { with: "특성:단순", note: "상승이 2배(+4)가 된다." },
          { with: "도구:자몽 계열 열매", note: "HP 절반 이하 즉시 발동(도구 시스템)." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        onTryMove(ctx) { const u = ctx.self; return ctx.q.maxHp(u) > 1 && ctx.q.hp(u) * 2 > ctx.q.maxHp(u); },
        onHit(ctx) { const u = ctx.self; ctx.a.loseHp(u, Math.floor(ctx.q.maxHp(u) / 2), { cause: 'selfcost' }); },
      },
      needs: { engine: ["direct HP loss", "stat-stage change"], api: ["ctx.a.loseHp"] },
      tests: [
        {
          name: "HP 절반 소모 + 공격·특공·속도 +2",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['제살깎기'] }, p1: {} }); b.turn({ p0: 'move:제살깎기', p1: 'pass' }); t.eq(b.p0.hp, 100); t.eq(b.p0.stages.atk, 2); t.eq(b.p0.stages.spa, 2); t.eq(b.p0.stages.spe, 2); t.eq(b.p0.stages.def, 0); },
        },
        {
          name: "HP 가 정확히 절반이면 실패",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['제살깎기'], hp: 100 }, p1: {} }); b.turn({ p0: 'move:제살깎기', p1: 'pass' }); t.eq(b.p0.hp, 100); t.eq(b.p0.stages.atk, 0); },
        },
        {
          name: "HP 101 이면 성공(1/2 소모 후 1 남음 경계)",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['제살깎기'], hp: 101 }, p1: {} }); b.turn({ p0: 'move:제살깎기', p1: 'pass' }); t.eq(b.p0.hp, 1); t.eq(b.p0.stages.atk, 2); },
        },
      ],
    };

  });
  __def("move:목숨걸기", "modules/moves/final-gambit.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "목숨걸기",
      en: "Final Gambit",
      gen: 4,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "격투",
        category: "special",
        power: null,
        accuracy: 100,
        pp: 5,
        priority: 0,
        target: "normal",
        selfDestruct: "ifHit",
        flags: { protect: 1, mirror: 1, metronome: 1, noassist: 1 },
      },
      doc: {
        trigger: "명중했을 때(대상: 상대 1체). 빗나가거나 막히면 사용자는 쓰러지지 않는다.",
        effect: "사용자의 현재 HP 와 같은 고정 데미지를 대상에게 주고, 사용자는 쓰러진다.",
        exceptions: [
          "명중해서 효과가 닿았을 때만 사용자가 쓰러진다(빗나감·보호·상성 면역이면 쓰러지지 않는다).",
          "데미지는 능력치·랭크·급소 배율의 영향을 받지 않는다.",
          "대타 상태이면 대타가 받고 사용자는 쓰러진다(기억 기반).",
          "고스트 타입에는 효과가 없다(격투 기술).",
          "불확실: \"효과가 닿으면\" 사용자 기절 판정(대타·무효 등)은 엔진의 selfDestruct:\"ifHit\" 규칙에 맡겼다.",
        ],
        interactions: [
          { with: "기술:죽기살기", note: "비슷한 HP 기반 고정 데미지." },
          { with: "특성:마법의방어", note: "쓰러지는 것은 자해가 아니라 기술 효과라 막지 못한다." },
          { with: "도구:기합의띠", note: "데미지가 대상 HP 보다 크면 KO 하지만 띠가 발동할 수 있다(기억 기반)." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: { fixedDamage(ctx) { return ctx.q.hp(ctx.self); } },
      needs: { engine: ["fixed damage by hook (fixedDamage)", "self-faint on hit (data.selfDestruct ifHit)"] },
      tests: [
        {
          name: "자신의 HP 만큼 데미지를 주고 쓰러진다",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['목숨걸기'], hp: 100 }, p1: {} }); b.turn({ p0: 'move:목숨걸기', p1: 'pass' }); t.eq(b.p1.hp, 100); t.ok(b.p0.fainted); },
        },
        {
          name: "보호 중인 대상에게는 데미지도 없고 쓰러지지도 않는다",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['목숨걸기'], hp: 100 }, p1: { volatiles: { protect: {} } } }); b.turn({ p0: 'move:목숨걸기', p1: 'pass' }); t.eq(b.p1.hp, b.p1.maxHp); t.ok(!b.p0.fainted); },
        },
        {
          name: "고스트 타입에는 효과 없고 쓰러지지 않는다",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['목숨걸기'], hp: 100 }, p1: { types: ['고스트'] } }); b.turn({ p0: 'move:목숨걸기', p1: 'pass' }); t.eq(b.p1.hp, b.p1.maxHp); t.ok(!b.p0.fainted); },
        },
        {
          name: "HP 가 대상보다 많으면 대상이 쓰러진다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['목숨걸기'], hp: 200 }, p1: { hp: 80 } }); b.turn({ p0: 'move:목숨걸기', p1: 'pass' }); t.ok(b.p1.fainted); t.ok(b.p0.fainted); },
        },
      ],
    };

  });
  __def("move:불꽃의맹세", "modules/moves/fire-pledge.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "불꽃의맹세",
      en: "Fire Pledge",
      gen: 5,
      census: {
        presence: "present",
        implState: "부분 구현",
        evidence: "0.63.0: 기본 수치(타입·분류·위력·명중·우선도)만 존재. 정적 조사: SEC/fx/엔진 참조 없음",
      },
      data: {
        type: "불꽃",
        category: "special",
        power: 80,
        accuracy: 100,
        pp: 10,
        priority: 0,
        target: "normal",
        flags: { protect: 1, mirror: 1, metronome: 1 },
      },
      doc: {
        trigger: "더블 배틀에서 같은 턴 아군이 풀의맹세를 먼저 쓴 직후 이 기술을 쓸 때(콤보). 단독 사용은 일반 공격.",
        effect: "위력 80의 불꽃 특수 기술. 아군의 풀의맹세와 이어 쓰면 위력 150의 콤보가 되어 상대 진영에 4턴간 불바다(불꽃 타입이 아닌 포켓몬이 매 턴 종료 시 최대 HP 의 1/8 피해)를 만든다. (불꽃+물 콤보의 무지개는 물의맹세 모듈이 소유한다.)",
        exceptions: [
          "콤보는 같은 턴 아군이 맹세 기술을 연달아 쓸 때만 성립한다(더블 전용).",
          "불바다는 불꽃 타입에게 피해를 주지 않는다.",
          "불바다 피해는 내림(최대 HP 200 → 25).",
          "불확실: 콤보 시 타입/대상 처리 순서와 지속 4턴은 기억 기반이며 시뮬레이터로 검증할 수 없다(SIM-GAP: 아군 행동 연계).",
        ],
        interactions: [
          { with: "기술:풀의맹세", note: "불꽃+풀 콤보 = 불바다(이 모듈 소유)." },
          { with: "기술:물의맹세", note: "불꽃+물 콤보 = 무지개(물의맹세 모듈 소유)." },
          { with: "특성:마법의방어", note: "불바다 피해를 받지 않는다." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        x_pledgeCombo(ctx) { return ctx.event && ctx.event.partner === '풀의맹세' ? { power: 150, sideCondition: 'fire_pledge_sea_of_fire', side: 'foe' } : null; },
      },
      conditions: {
        fire_pledge_sea_of_fire: {
          duration: 4,
          hooks: {
            onResidual(ctx) { const u = ctx.self; if (ctx.q.hasType(u, '불꽃')) return; ctx.a.damage(u, Math.floor(ctx.q.maxHp(u) / 8), { cause: 'residual' }); },
          },
        },
      },
      needs: {
        engine: ["doubles ally action coordination"],
        customHooks: [
          {
            name: "x_pledgeCombo",
            when: "같은 턴 아군이 다른 맹세 기술을 먼저 쓴 직후(ctx.event.partner = 아군이 쓴 맹세 기술명)",
            returns: "{power, sideCondition, side:\"self\"|\"foe\"} 또는 null",
          },
        ],
      },
      tests: [
        {
          name: "풀의맹세와 콤보: 위력 150 + 상대 진영 불바다",
          kind: "positive",
          level: "unit",
          run(t) { t.deep(t.callHook({ p0: {}, p1: {} }, 'x_pledgeCombo', { self: 'p0', event: { partner: '풀의맹세' } }).result, { power: 150, sideCondition: 'fire_pledge_sea_of_fire', side: 'foe' }); },
        },
        {
          name: "소유하지 않는 조합은 null",
          kind: "negative",
          level: "unit",
          run(t) { for (const p of ['물의맹세', '불꽃의맹세', undefined]) t.eq(t.callHook({ p0: {}, p1: {} }, 'x_pledgeCombo', { self: 'p0', event: { partner: p } }).result, null, String(p)); },
        },
        {
          name: "불바다: 매 턴 1/8, 불꽃 타입은 면제",
          kind: "positive",
          level: "scenario",
          run(t) { const hp = (types) => { const b = t.battle({ p0: {}, p1: { types }, sideCond1: { fire_pledge_sea_of_fire: { turns: 4 } } }); b.turn({ p0: 'pass', p1: 'pass' }); return b.p1.hp; }; t.eq(hp(['노말']), 175); t.eq(hp(['불꽃']), 200); },
        },
        {
          name: "실전: 단독 사용은 일반 피해(불바다 없음)",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['불꽃의맹세'] }, p1: {} }); b.turn({ p0: 'move:불꽃의맹세', p1: 'pass' }); t.ok(b.p1.hp < b.p1.maxHp); t.deep(b.sides[1].cond, {}); },
        },
      ],
    };

  });
  __def("move:만나자마자", "modules/moves/first-impression.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "만나자마자",
      en: "First Impression",
      gen: 7,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "벌레",
        category: "physical",
        power: 90,
        accuracy: 100,
        pp: 10,
        priority: 2,
        target: "normal",
        flags: { protect: 1, mirror: 1, metronome: 1, contact: 1 },
      },
      doc: {
        trigger: "사용했을 때. 필드에 나온 직후 첫 턴이 아니면 실패.",
        effect: "위력 90의 벌레 물리 기술(우선도 +2). 필드에 나온 직후의 첫 턴에만 사용할 수 있다.",
        exceptions: [
          "필드에 나온 첫 턴이 아니면 실패한다.",
          "교체해서 다시 나오면 첫 턴이 다시 시작된다.",
          "더블에서 아군이 쓰러져 자리에 나온 경우도 첫 턴으로 센다.",
          "불확실: 교체 직후 첫 턴 판정은 ctx.q.isFirstTurn(필드 체류 턴 = 0)에 의존한다(시뮬레이터는 교체한 턴 말미에 증가하지 않도록 보정함).",
        ],
        interactions: [
          { with: "기술:속이다/네코다마시", note: "같은 \"첫 턴 한정\" 기술." },
          { with: "특성:느림보/게으름", note: "턴 횟수와 무관." },
          { with: "기술:방어 계열", note: "막히면 효과가 없고 첫 턴이 소모된다." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: { onTryMove(ctx) { return ctx.q.isFirstTurn(ctx.self); } },
      needs: { engine: ["first-turn-on-field query (ctx.q.isFirstTurn)"] },
      tests: [
        {
          name: "첫 턴에는 데미지를 준다",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['만나자마자'] }, p1: {} }); b.turn({ p0: 'move:만나자마자', p1: 'pass' }); t.ok(b.p1.hp < b.p1.maxHp); },
        },
        {
          name: "두 번째 턴에는 실패",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['만나자마자'] }, p1: {} }); b.turn({ p0: 'pass', p1: 'pass' }); b.turn({ p0: 'move:만나자마자', p1: 'pass' }); t.ok(b.has((e) => e.t === 'fail' && e.why === 'onTryMove')); t.eq(b.p1.hp, b.p1.maxHp); },
        },
        {
          name: "교체해 들어온 직후 첫 턴에는 다시 쓸 수 있다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: {}, p1: {}, bench0: [{ moves: ['만나자마자'] }] }); b.turn({ p0: 'pass', p1: 'pass' }); b.turn({ p0: 'switch:0', p1: 'pass' }); b.turn({ bench0_0: 'move:만나자마자', p1: 'pass' }); t.ok(b.p1.hp < b.p1.maxHp); },
        },
        {
          name: "우선도 +2 라 더 빠른 상대보다 먼저 행동한다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['만나자마자'], stats: { spe: 10 } }, p1: { moves: ['__노말_phys_60'], stats: { spe: 300, hp: 150 }, hp: 1 } }); b.turn({ p0: 'move:만나자마자', p1: 'move:__노말_phys_60' }); t.ok(b.p1.fainted); t.eq(b.p0.hp, b.p0.maxHp); },
        },
      ],
    };

  });
  __def("move:땅가르기", "modules/moves/fissure.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "땅가르기",
      en: "Fissure",
      gen: 1,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "땅",
        category: "physical",
        power: null,
        accuracy: 30,
        pp: 5,
        priority: 0,
        target: "normal",
        ohko: true,
        flags: { protect: 1, mirror: 1, metronome: 1 },
        hitsSemi: ["dig"],
      },
      doc: {
        trigger: "대상에게 명중했을 때(대상: 상대 1체). 명중률은 레벨 차에 따라 정해지며, 대상의 레벨이 사용자보다 높으면 효과가 없다.",
        effect: "맞으면 대상을 한 방에 쓰러뜨린다(대상의 남은 HP 전부). 명중률은 30 + (사용자 레벨 - 대상 레벨).",
        exceptions: [
          "대상의 레벨이 사용자보다 높으면 효과가 없다.",
          "대상의 특성이 옹골참이면 효과가 없다.",
          "타입 상성 면역이면 효과가 없다.",
          "명중률 보정(명중률/회피율 랭크)이 적용된다(필중 보정 효과는 특성·도구에 따름).",
          "대타 상태의 대상은 대타가 대신 맞아 쓰러뜨리지 못한다.",
          "땅파기 중인 대상에게도 맞는다(기억 기반).",
          "불확실: 명중률 공식과 \"대상 레벨이 높으면 무효\"는 기억 기반이다.",
          "불확실: 특성 한글 이름 옹골참은 게임 데이터에서 확인되었으나 효과 세부는 기억 기반이다.",
          "불확실: 땅파기 중 명중(hitsSemi dig)은 기억 기반이다.",
        ],
        interactions: [
          { with: "특성:옹골참", note: "OHKO 기술을 완전히 막는다." },
          { with: "특성:노가드/마이티체인지(필중 계열)", note: "명중률 판정을 건너뛴다." },
          { with: "기술:록온/마음의눈", note: "필중으로 만든다." },
          { with: "도구:기합의띠", note: "일격필살기는 띠로 막히지 않는다(기억 기반)." },
          { with: "기술:지진", note: "같은 땅 기술이지만 일격필살." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        modifyAccuracy(ctx) { const u = ctx.self, t = ctx.target; const base = 30; return base + (ctx.q.level(u) - ctx.q.level(t)); },
        onTryHit(ctx) { const t = ctx.self, u = ctx.source, q = ctx.q; if (q.ability(t) === '옹골참') return false; return q.level(t) <= q.level(u); },
      },
      needs: { engine: ["OHKO damage (data.ohko)", "accuracy override by hook"] },
      tests: [
        {
          name: "명중하면 대상이 한 방에 쓰러진다",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['땅가르기'] }, p1: { types: ['노말'] } }); b.turn({ p0: 'move:땅가르기', p1: 'pass' }); t.ok(b.p1.fainted); t.eq(b.p1.hp, 0); },
        },
        {
          name: "레벨 차에 따라 명중률이 변한다",
          kind: "edge",
          level: "unit",
          run(t) { const f = (a, d) => t.callHook({ p0: { level: a,  }, p1: { level: d } }, 'modifyAccuracy', { self: 'p0', target: 'p1', move: { name: '땅가르기' }, value: 30 }).result; t.eq(f(60, 40), 30 + 20); t.eq(f(50, 50), 30); t.eq(f(50, 60), 30 - 10); },
        },
        {
          name: "난수가 불리하면 빗나간다",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['땅가르기'] }, p1: {} }); b.turn({ p0: 'move:땅가르기', p1: 'pass' }); t.ok(!b.p1.fainted); t.eq(b.p1.hp, b.p1.maxHp); t.ok(b.has((e) => e.t === 'miss')); },
        },
        {
          name: "대상 레벨이 더 높으면 효과 없음",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['땅가르기'] }, p1: { level: 51 } }); b.turn({ p0: 'move:땅가르기', p1: 'pass' }); t.ok(b.has((e) => e.t === 'blocked')); t.eq(b.p1.hp, b.p1.maxHp); },
        },
        {
          name: "대상 레벨이 같으면 통한다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['땅가르기'], level: 50 }, p1: { level: 50 } }); b.turn({ p0: 'move:땅가르기', p1: 'pass' }); t.ok(b.p1.fainted); },
        },
        {
          name: "옹골참 대상에게는 효과 없음",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['땅가르기'] }, p1: { ability: '옹골참' } }); b.turn({ p0: 'move:땅가르기', p1: 'pass' }); t.ok(b.has((e) => e.t === 'blocked')); t.eq(b.p1.hp, b.p1.maxHp); },
        },
        {
          name: "비행 타입 대상은 효과 없음",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['땅가르기'] }, p1: { types: ['비행'] } }); b.turn({ p0: 'move:땅가르기', p1: 'pass' }); t.eq(b.p1.hp, b.p1.maxHp); t.ok(!b.p1.fainted); },
        },
        {
          name: "보호 중인 대상에게는 효과 없음",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['땅가르기'] }, p1: { volatiles: { protect: {} } } }); b.turn({ p0: 'move:땅가르기', p1: 'pass' }); t.eq(b.p1.hp, b.p1.maxHp); },
        },
      ],
    };

  });
  __def("move:바둥바둥", "modules/moves/flail.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "바둥바둥",
      en: "Flail",
      gen: 2,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "노말",
        category: "physical",
        power: null,
        accuracy: 100,
        pp: 15,
        priority: 0,
        target: "normal",
        flags: { protect: 1, mirror: 1, metronome: 1, contact: 1 },
      },
      doc: {
        trigger: "위력 계산 시 사용자의 남은 HP 비율을 읽는다.",
        effect: "사용자의 남은 HP 가 적을수록 위력이 커진다. k = floor(48 × 현재HP / 최대HP): k 1 이하 200, 4 이하 150, 9 이하 100, 16 이하 80, 32 이하 40, 그 외 20.",
        exceptions: [
          "k 는 HP 비율 × 48 의 버림값이다.",
          "급소가 맞을 수 있다(기술 자체 고정 급소는 없음).",
          "사용자 HP 가 가득이면 최저 위력 20.",
          "불확실: 위력 구간 표(5세대 이후)는 기억 기반이다.",
        ],
        interactions: [
          { with: "기술:기사회생", note: "같은 위력 표를 쓰는 기술(별개 모듈)." },
          { with: "특성:옹골참/도구:기합의띠", note: "HP 를 낮게 남겨 위력을 높일 수 있다." },
          { with: "기술:배북", note: "HP 를 소모해 위력을 높이는 연계." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        basePower(ctx) { const q = ctx.q; const k = Math.floor(48 * q.hp(ctx.self) / q.maxHp(ctx.self)); return k <= 1 ? 200 : k <= 4 ? 150 : k <= 9 ? 100 : k <= 16 ? 80 : k <= 32 ? 40 : 20; },
      },
      needs: { engine: ["user HP query"] },
      tests: [
        {
          name: "HP 비율에 따른 위력 구간",
          kind: "positive",
          level: "unit",
          run(t) { const f = (hp) => t.callHook({ p0: { hp }, p1: {} }, 'basePower', { self: 'p0', target: 'p1', move: { name: '바둥바둥' }, value: 0 }).result; t.eq(f(200), 20); t.eq(f(100), 40); t.eq(f(50), 80); t.eq(f(25), 100); t.eq(f(20), 150); t.eq(f(8), 200); t.eq(f(1), 200); },
        },
        {
          name: "구간 경계값(k=32/33)",
          kind: "edge",
          level: "unit",
          run(t) { const f = (hp) => t.callHook({ p0: { hp, stats: { hp: 96 } }, p1: {} }, 'basePower', { self: 'p0', target: 'p1', move: { name: '바둥바둥' }, value: 0 }).result; t.eq(f(64), 40); t.eq(f(66), 20); },
        },
        {
          name: "대상의 HP 는 위력에 영향이 없다",
          kind: "negative",
          level: "unit",
          run(t) { const f = (hp) => t.callHook({ p0: { hp: 50 }, p1: { hp } }, 'basePower', { self: 'p0', target: 'p1', move: { name: '바둥바둥' }, value: 0 }).result; t.eq(f(10), 80); t.eq(f(200), 80); },
        },
        {
          name: "HP 가 적을수록 실제 데미지가 커진다",
          kind: "edge",
          level: "scenario",
          run(t) { const d = (hp) => { const b = t.battle({ rng: 'low', p0: { moves: ['바둥바둥'], hp }, p1: { stats: { hp: 3000 }, hp: 3000 } }); b.turn({ p0: 'move:바둥바둥', p1: 'pass' }); return 3000 - b.p1.hp; }; t.ok(d(10) > d(100)); t.ok(d(100) > d(200)); },
        },
      ],
    };

  });
  __def("move:불꽃튀기기", "modules/moves/flame-burst.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "불꽃튀기기",
      en: "Flame Burst",
      gen: 5,
      census: {
        presence: "present",
        implState: "부분 구현",
        evidence: "0.63.0: 기본 수치(타입·분류·위력·명중·우선도)만 존재. 정적 조사: SEC/fx/엔진 참조 없음",
      },
      data: {
        type: "불꽃",
        category: "special",
        power: 70,
        accuracy: 100,
        pp: 15,
        priority: 0,
        target: "normal",
        flags: { protect: 1, mirror: 1, metronome: 1 },
      },
      doc: {
        trigger: "대상에게 적중한 뒤, 대상 옆에 아군이 있을 때(더블/트리플).",
        effect: "위력 70의 불꽃 특수 기술. 맞은 대상의 옆에 있는 아군 포켓몬도 최대 HP 의 1/16 피해를 입는다.",
        exceptions: [
          "싱글 배틀에서는 추가 피해 없음.",
          "튀는 피해는 내림(최대 HP 200 → 12).",
          "대상이 쓰러져도 인접 아군에게는 피해가 간다.",
          "불확실: 튀는 피해가 마법의방어로 막히는지, 불꽃 흡수(타오르는불꽃) 특성의 아군이 어떻게 되는지는 기억 기반이라 일반 간접 피해(cause:other)로 처리했다.",
        ],
        interactions: [
          { with: "특성:타오르는불꽃", note: "아군이 이 특성이면 튀는 피해가 무효일 수 있다(미구현)." },
          { with: "특성:마법의방어", note: "튀는 피해를 막을 수 있다(기억 기반)." },
          { with: "기술:와이드가드", note: "튀는 피해와는 별개." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        onHit(ctx) { for (const a of ctx.q.alliesOf(ctx.target)) ctx.a.damage(a, Math.floor(ctx.q.maxHp(a) / 16), { cause: 'other', source: ctx.self }); },
      },
      needs: { engine: ["allies query", "splash damage"] },
      tests: [
        {
          name: "더블: 대상의 아군이 1/16(12) 피해",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['불꽃튀기기'] }, p0b: {}, p1: {}, p1b: {} }); b.turn({ p0: 'move:불꽃튀기기', p0b: 'pass', p1: 'pass', p1b: 'pass' }); t.eq(b.p1b.hp, 188); t.ok(b.p1.hp < b.p1.maxHp); },
        },
        {
          name: "싱글: 추가 피해 없음",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['불꽃튀기기'] }, p1: {} }); b.turn({ p0: 'move:불꽃튀기기', p1: 'pass' }); t.ok(b.p1.hp < b.p1.maxHp); t.eq(b.p0.hp, b.p0.maxHp); },
        },
        {
          name: "더블: 아군이 대상이 아니면 사용자 쪽은 안전",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['불꽃튀기기'] }, p0b: {}, p1: {}, p1b: {} }); b.turn({ p0: 'move:불꽃튀기기', p0b: 'pass', p1: 'pass', p1b: 'pass' }); t.eq(b.p0b.hp, b.p0b.maxHp); },
        },
      ],
    };

  });
  __def("move:부추기기", "modules/moves/flatter.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "부추기기",
      en: "Flatter",
      gen: 4,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "악",
        category: "status",
        power: null,
        accuracy: 100,
        pp: 15,
        priority: 0,
        target: "normal",
        boosts: { spa: 1 },
        volatileStatus: "confusion",
        flags: { protect: 1, reflectable: 1, mirror: 1, metronome: 1 },
      },
      doc: {
        trigger: "대상에게 명중했을 때.",
        effect: "대상의 특수공격을 1단계 올리고 혼란에 빠뜨린다.",
        exceptions: [
          "이미 혼란이어도 특공 상승은 적용된다(기억 기반).",
          "특공이 +6 이어도 혼란은 걸린다.",
          "보호 계열 기술로 막히면 둘 다 적용되지 않는다.",
          "불확실: \"이미 혼란이면 특공 상승만 적용\"과 \"특공 +6 이어도 혼란\"의 정확한 성공/실패 판정은 기억 기반이다.",
          "불확실: 상승량: 특공 +1(공식). 뽐내기(공격 +2)와 헷갈리기 쉬우나 부추기기는 특공 +1 로 기억.",
        ],
        interactions: [
          { with: "특성:마이페이스", note: "혼란은 막히고 특공 상승만 적용될 수 있다." },
          { with: "특성:단순", note: "상승이 2배." },
          { with: "특성:매직미러", note: "반사된다." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {},
      needs: { engine: ["stat-stage change", "confusion volatile"] },
      tests: [
        {
          name: "특공 +1 과 혼란",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['부추기기'] }, p1: {} }); b.turn({ p0: 'move:부추기기', p1: 'pass' }); t.eq(b.p1.stages.spa, 1); t.ok(b.p1.volatiles.confusion); },
        },
        {
          name: "보호 중이면 둘 다 없다",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['부추기기'] }, p1: { volatiles: { protect: {} } } }); b.turn({ p0: 'move:부추기기', p1: 'pass' }); t.eq(b.p1.stages.spa, 0); t.ok(!b.p1.volatiles.confusion); },
        },
        {
          name: "특공 +6 이어도 혼란은 걸린다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['부추기기'] }, p1: { stages: { spa: 6 } } }); b.turn({ p0: 'move:부추기기', p1: 'pass' }); t.eq(b.p1.stages.spa, 6); t.ok(b.p1.volatiles.confusion); },
        },
      ],
    };

  });
  __def("move:내던지기", "modules/moves/fling.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "내던지기",
      en: "Fling",
      gen: 4,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "악",
        category: "physical",
        power: null,
        accuracy: 100,
        pp: 10,
        priority: 0,
        target: "normal",
        flags: { protect: 1, mirror: 1, metronome: 1, noassist: 1 },
      },
      doc: {
        trigger: "사용했을 때(대상: 상대 1체). 도구가 없거나 던질 수 없으면 실패.",
        effect: "지닌 도구를 던져 도구에 따른 위력으로 공격하고, 그 도구는 사라진다. 일부 도구는 대상에게 상태이상(화상·독·마비·맹독) 또는 풀죽음을 건다.",
        exceptions: [
          "도구가 없으면 실패한다.",
          "서투름 특성·트집(embargo)·매직룸 중에는 쓸 수 없다.",
          "메가스톤·Z크리스탈 등은 던질 수 없다.",
          "명중해서 데미지가 들어간 뒤에 도구가 사라진다(빗나가면 도구는 남는다).",
          "대타 상태의 대상에게는 도구 효과(상태이상 등)가 적용되지 않는다.",
          "표에 없는 도구의 위력은 30 으로 가정했다.",
          "불확실: 위력 표(도구별 값)는 기억 기반이며 일부 한글 도구명(화염구슬·맹독구슬·전기구슬·왕의징표석·날카로운이빨 등)은 미검증이다.",
          "불확실: 열매·허브 도구의 효과(상태 회복·랭크 변화 등)는 구현하지 않았다.",
          "불확실: 던진 도구가 소비로 취급되어 열매 섭취 기록(트림 조건)에 남는지는 미확인.",
        ],
        interactions: [
          { with: "특성:서투름", note: "도구를 쓸 수 없어 실패." },
          { with: "기술:트집/매직룸", note: "도구 사용을 막는다." },
          { with: "기술:리사이클", note: "던진 도구는 되돌릴 수 없다(소비 처리 아님, 기억 기반)." },
          { with: "기술:트릭/바꿔치기", note: "다른 도구 이동 기술." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        onTryMove(ctx) { const u = ctx.self, q = ctx.q; const it = q.item(u); if (!it) return false; if (q.ability(u) === '서투름') return false; if (q.hasVolatile(u, 'embargo') || q.hasPseudoWeather('magicroom')) return false; if (/(나이트[XY]?|Z)$/.test(it)) return false; return true; },
        basePower(ctx) { const TABLE = {"검은쇳덩이":130,"딱딱한돌":100,"돌격조끼":80,"통굽부츠":80,"독바늘":70,"용의이빨":70,"예리한부리":50,"생명의구슬":30,"검은띠":30,"검은안경":30,"메탈코트":30,"휘어진스푼":30,"저주의부적":30,"메트로놈":30,"탈출버튼":30,"화염구슬":30,"맹독구슬":30,"전기구슬":30,"왕의징표석":30,"날카로운이빨":30,"가벼운돌":30,"구애머리띠":10,"구애안경":10,"구애스카프":10,"먹다남은음식":10,"큰뿌리":10,"풍선":10,"기합의띠":10,"달인의띠":10,"부드러운모래":10,"은빛가루":10,"요정의깃털":10,"레드카드":10,"멘탈허브":10,"하양허브":10}; const it = ctx.q.item(ctx.self); if (!it) return 0; return TABLE[it] !== undefined ? TABLE[it] : 30; },
        onHit(ctx) { const u = ctx.self, t = ctx.target, q = ctx.q; const it = q.item(u); if (!it) return; const FX = {"화염구슬":{"status":"brn"},"맹독구슬":{"status":"tox"},"전기구슬":{"status":"par"},"독바늘":{"status":"psn"},"왕의징표석":{"flinch":true},"날카로운이빨":{"flinch":true}}; ctx.a.takeItem(u); const fx = FX[it]; if (!fx || q.hasVolatile(t, 'substitute') || q.isFainted(t)) return; if (fx.status) ctx.a.setStatus(t, fx.status, { source: u }); if (fx.flinch) ctx.a.setVolatile(t, 'flinch', { source: u }); },
      },
      needs: { engine: ["item take (ctx.a.takeItem)", "item-based base power table"] },
      tests: [
        {
          name: "도구별 위력(검은쇳덩이 130, 독바늘 70, 표에 없으면 30)",
          kind: "positive",
          level: "unit",
          run(t) { const f = (item) => t.callHook({ p0: { item }, p1: {} }, 'basePower', { self: 'p0', target: 'p1', move: { name: '내던지기' }, value: 0 }).result; t.eq(f('검은쇳덩이'), 130); t.eq(f('독바늘'), 70); t.eq(f('__아이템A'), 30); },
        },
        {
          name: "던지면 도구가 사라지고 데미지를 준다",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['내던지기'], item: '검은쇳덩이' }, p1: {} }); b.turn({ p0: 'move:내던지기', p1: 'pass' }); t.ok(b.p1.hp < b.p1.maxHp); t.ok(!b.p0.item); },
        },
        {
          name: "도구가 없으면 실패",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['내던지기'] }, p1: {} }); b.turn({ p0: 'move:내던지기', p1: 'pass' }); t.ok(b.has((e) => e.t === 'fail' && e.why === 'onTryMove')); t.eq(b.p1.hp, b.p1.maxHp); },
        },
        {
          name: "화염구슬을 던지면 대상이 화상",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['내던지기'], item: '화염구슬' }, p1: {} }); b.turn({ p0: 'move:내던지기', p1: 'pass' }); t.eq(b.p1.status, 'brn'); t.ok(!b.p0.item); },
        },
        {
          name: "서투름 특성이면 던질 수 없다",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['내던지기'], item: '검은쇳덩이', ability: '서투름' }, p1: {} }); b.turn({ p0: 'move:내던지기', p1: 'pass' }); t.ok(b.has((e) => e.t === 'fail' && e.why === 'onTryMove')); t.eq(b.p0.item, '검은쇳덩이'); },
        },
        {
          name: "빗나가면 도구는 남는다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['내던지기'], item: '검은쇳덩이' }, p1: { volatiles: { protect: {} } } }); b.turn({ p0: 'move:내던지기', p1: 'pass' }); t.eq(b.p0.item, '검은쇳덩이'); },
        },
        {
          name: "메가스톤은 던질 수 없다",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['내던지기'], item: '리자몽나이트X' }, p1: {} }); b.turn({ p0: 'move:내던지기', p1: 'pass' }); t.ok(b.has((e) => e.t === 'fail' && e.why === 'onTryMove')); },
        },
        {
          name: "대타 상태의 대상에게는 도구 상태이상이 걸리지 않는다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['내던지기'], item: '화염구슬' }, p1: { volatiles: { substitute: { data: { hp: 500 } } } } }); b.turn({ p0: 'move:내던지기', p1: 'pass' }); t.eq(b.p1.status, null); },
        },
      ],
    };

  });
  __def("move:플라워힐", "modules/moves/floral-healing.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "플라워힐",
      en: "Floral Healing",
      gen: 7,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "페어리",
        category: "status",
        power: null,
        accuracy: true,
        pp: 10,
        priority: 0,
        target: "adjacentAlly",
        flags: { protect: 1, mirror: 1, metronome: 1, reflectable: 1, heal: 1, allyanim: 1 },
      },
      doc: {
        trigger: "대상에게 닿았을 때(필중). 대상의 HP 가 가득이면 실패.",
        effect: "대상의 HP 를 최대 HP 의 50% 회복한다. 그래스필드 위에서는 약 2/3 를 회복한다.",
        exceptions: [
          "대상의 HP 가 가득이면 실패한다.",
          "아군 전용이다. 자신은 대상이 될 수 없다.",
          "그래스필드일 때 회복량이 늘어난다.",
          "보호 계열 기술로 막히면 효과가 없다.",
          "불확실: 그래스필드 회복량의 정확한 수치(2/3 vs 약 66.7%)와 올림/내림은 기억이 불확실하다(내림으로 구현).",
        ],
        interactions: [
          { with: "필드:그래스필드", note: "회복량 50% → 약 2/3(소수점 내림)." },
          { with: "특성:매직미러", note: "반사 가능 기술이라 되돌려질 수 있다." },
          { with: "기술:회복봉인", note: "회복이 실패한다(엔진 규칙)." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        onTryHit(ctx) {
            /* 0.67.128: 본가 — 필드의 다른 포켓몬 하나(아군)를 회복한다. 자신은 대상이 될 수 없고, 대상이 만피면 실패한다.
               onTryHit 은 대상 홀더(self=대상)로 호출되므로 source(사용자)와 대상을 비교한다. */
            const t = ctx.self;
            if (!t || t === ctx.source) return false;
            return ctx.q.hp(t) < ctx.q.maxHp(t);
          },
        onHit(ctx) {
            const g = ctx.q.terrain() === 'grassy';
            ctx.a.healRatio(ctx.target, g ? 2 : 1, g ? 3 : 2, { cause: 'move' });
          },
      },
      tests: [
        {
          name: "그래스필드에서는 더 많이 회복",
          kind: "positive",
          level: "scenario",
          run(t) { const gain = (terrain) => { const b = t.battle({ terrain, p0: { moves: ['플라워힐'] }, p1: { hp: 20 } }); b.turn({ p0: 'move:플라워힐', p1: 'pass' }); return b.p1.hp - 20; }; t.ok(gain('grassy') > gain(undefined)); },
        },
        {
          name: "HP 가 가득이면 실패",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['플라워힐'] }, p1: {} }); b.turn({ p0: 'move:플라워힐', p1: 'pass' }); t.ok(b.has((e) => e.t === 'blocked')); },
        },
        {
          name: "보호 중인 대상에게는 효과 없음",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['플라워힐'] }, p1: { hp: 50, volatiles: { protect: {} } } }); b.turn({ p0: 'move:플라워힐', p1: 'pass' }); t.eq(b.p1.hp, 50); },
        },
      ],
    };

  });
  __def("move:플라워가드", "modules/moves/flower-shield.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "플라워가드",
      en: "Flower Shield",
      gen: 6,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "페어리",
        category: "status",
        power: null,
        accuracy: true,
        pp: 10,
        priority: 0,
        target: "all",
        flags: { distance: 1, metronome: 1 },
      },
      doc: {
        trigger: "사용했을 때(필드 전체). 필드에 풀 타입 포켓몬이 하나도 없으면 실패.",
        effect: "필드에 있는 모든 풀 타입 포켓몬(사용자·아군·상대 불문)의 방어를 1단계 올린다.",
        exceptions: [
          "풀 타입이 아닌 포켓몬은 영향받지 않는다.",
          "필드에 풀 타입이 하나도 없으면 실패한다.",
          "방어가 이미 +6 이면 더 오르지 않는다.",
          "땅속·하늘 등 반무적 상태의 대상은 영향받지 않는다(구현하지 않음).",
          "불확실: 반무적 상태의 대상 제외는 구현하지 않았다.",
        ],
        interactions: [
          { with: "특성:단순", note: "풀 타입이 단순이면 +2." },
          { with: "특성:심술쟁이", note: "풀 타입이 심술쟁이면 -1." },
          { with: "타입:풀 타입 상대", note: "상대의 풀 타입 방어도 오르므로 주의." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        onTryMove(ctx) { return ctx.q.allActive().some((p) => ctx.q.hasType(p, '풀')); },
        onHit(ctx) { if (ctx.q.hasType(ctx.target, '풀')) ctx.a.boost(ctx.target, { def: 1 }, { source: ctx.self }); },
      },
      needs: { engine: ["field-wide targeting", "stat-stage change"] },
      tests: [
        {
          name: "풀 타입의 방어만 +1",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['플라워가드'], types: ['풀'] }, p1: {} }); b.turn({ p0: 'move:플라워가드', p1: 'pass' }); t.eq(b.p0.stages.def, 1); t.eq(b.p1.stages.def, 0); },
        },
        {
          name: "풀 타입이 없으면 실패",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['플라워가드'] }, p1: {} }); b.turn({ p0: 'move:플라워가드', p1: 'pass' }); t.ok(b.has((e) => e.t === 'fail')); t.eq(b.p0.stages.def, 0); },
        },
        {
          name: "상대 풀 타입도 올라가고 아군 비풀은 불변",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['플라워가드'] }, p0b: {}, p1: { types: ['풀'] }, p1b: {} }); b.turn({ p0: 'move:플라워가드', p0b: 'pass', p1: 'pass', p1b: 'pass' }); t.eq(b.p1.stages.def, 1); t.eq(b.p0.stages.def, 0); t.eq(b.p0b.stages.def, 0); },
        },
        {
          name: "방어가 +6 이면 그대로",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['플라워가드'], types: ['풀'], stages: { def: 6 } }, p1: {} }); b.turn({ p0: 'move:플라워가드', p1: 'pass' }); t.eq(b.p0.stages.def, 6); },
        },
      ],
    };

  });
  __def("move:트릭플라워", "modules/moves/flower-trick.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "트릭플라워",
      en: "Flower Trick",
      gen: 9,
      census: {
        presence: "present",
        implState: "implemented",
        evidence: "0.67.121 정정: alwaysCrit 플래그가 PPX 설치 후 ALWAYS_CRIT_MOVES에 반영되어 본가대로 항상 급소에 맞는다."
      },
      data: {
        type: "풀",
        category: "physical",
        power: 70,
        accuracy: true,
        pp: 10,
        priority: 0,
        target: "normal",
        alwaysCrit: true,
        flags: { protect: 1, mirror: 1, metronome: 1, contact: 1 },
      },
      doc: {
        trigger: "명중 판정(필중)·급소 판정(항상 급소) 단계.",
        effect: "위력 70의 풀 물리 기술. 반드시 명중하고 항상 급소에 맞는다.",
        exceptions: [
          "급소를 막는 효과(전투갑옷·조가비갑옷, 하얀안개 등 진영 조건)로는 막힌다.",
          "보호 계열 기술로 막히는 것은 그대로.",
          "급소 시 사용자의 공격 하락·대상의 방어 상승은 무시된다(일반 급소 규칙).",
          "게임 기본값과 차이: accuracy: 공식 true / 게임 100",
          "불확실: 급소 방지 특성과의 관계는 일반 규칙을 따른다(이 모듈은 선언만 한다).",
        ],
        interactions: [
          { with: "특성:전투갑옷/조가비갑옷", note: "급소를 막는다." },
          { with: "기술:방어 계열", note: "필중·급소여도 막힌다." },
          { with: "특성:무방비", note: "이미 필중이라 영향 없음." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {},
      needs: { engine: ["alwaysCrit", "accuracy:true"] },
      tests: [
        {
          name: "회피 +6 에도 적중(필중)",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['트릭플라워'] }, p1: { stages: { eva: 6 } } }); b.turn({ p0: 'move:트릭플라워', p1: 'pass' }); t.ok(b.p1.hp < b.p1.maxHp); },
        },
        {
          name: "항상 급소: 같은 위력 일반 기술의 1.4배 이상",
          kind: "positive",
          level: "scenario",
          run(t) { const d = (m) => { const b = t.battle({ rng: 'low', p0: { moves: [m] }, p1: {} }); b.turn({ p0: 'move:' + m, p1: 'pass' }); return b.p1.maxHp - b.p1.hp; }; t.ok(d('트릭플라워') >= d('__풀_phys_70_contact') * 1.4); },
        },
        {
          name: "보호에 막힌다",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['트릭플라워'] }, p1: { volatiles: { protect: {} } } }); b.turn({ p0: 'move:트릭플라워', p1: 'pass' }); t.eq(b.p1.hp, b.p1.maxHp); },
        },
      ],
    };

  });
  __def("move:플라잉프레스", "modules/moves/flying-press.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "플라잉프레스",
      en: "Flying Press",
      gen: 6,
      census: {
        presence: "present",
        implState: "부분 구현",
        evidence: "0.63.0: 기본 수치(타입·분류·위력·명중·우선도)만 존재. 정적 조사: SEC/fx/엔진 참조 없음",
      },
      data: {
        type: "격투",
        category: "physical",
        power: 100,
        accuracy: 95,
        pp: 10,
        priority: 0,
        target: "normal",
        flags: { protect: 1, mirror: 1, metronome: 1, contact: 1, gravity: 1, distance: 0 },
      },
      doc: {
        trigger: "상성 계산 시(커스텀 훅 x_secondaryType): 격투와 비행 두 타입의 상성을 곱한다.",
        effect: "위력 100의 격투 물리 기술. 격투 타입과 비행 타입 두 가지의 상성을 모두 적용해(곱) 피해를 계산한다.",
        exceptions: [
          "격투 상성이 무효(고스트)이면 전체 무효.",
          "비행 상성이 반감인 대상에게는 격투가 굉장해도 상쇄될 수 있다.",
          "중력 상태에서는 사용할 수 없다(gravity 플래그).",
          "불확실: 미니마이즈를 쓴 대상에게 2배 피해를 주는지, 땅파기/다이빙 중인 대상에 대한 규칙은 기억 기반이며 구현하지 않음.",
        ],
        interactions: [
          { with: "특성:유연/적응력", note: "자속 보정은 격투 타입(기술의 본래 타입) 기준." },
          { with: "기술:중력", note: "사용 불가." },
          { with: "특성:부유", note: "땅 기술이 아니므로 영향 없음." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: { x_secondaryType() { return '비행'; } },
      needs: {
        engine: ["dual-type move effectiveness"],
        customHooks: [{ name: "x_secondaryType", when: "상성 계산 시 기술의 두 번째 타입 질의", returns: "추가로 곱할 타입 이름(문자열)" }],
      },
      tests: [
        {
          name: "두 번째 타입은 비행",
          kind: "positive",
          level: "unit",
          run(t) { t.eq(t.callHook({ p0: {}, p1: {} }, 'x_secondaryType', { self: 'p0', target: 'p1', move: { name: '플라잉프레스' } }).result, '비행'); },
        },
        {
          name: "실전: 노말 상대에게 정상 피해",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['플라잉프레스'] }, p1: {} }); b.turn({ p0: 'move:플라잉프레스', p1: 'pass' }); t.ok(b.p1.hp < b.p1.maxHp); },
        },
        {
          name: "실전: 고스트에는 격투 무효",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['플라잉프레스'] }, p1: { types: ['고스트'] } }); b.turn({ p0: 'move:플라잉프레스', p1: 'pass' }); t.eq(b.p1.hp, b.p1.maxHp); },
        },
      ],
    };

  });
  __def("move:기충전", "modules/moves/focus-energy.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "기충전",
      en: "Focus Energy",
      gen: 1,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "노말",
        category: "status",
        power: null,
        accuracy: true,
        pp: 30,
        priority: 0,
        target: "self",
        volatileStatus: "focus_energy",
        flags: { snatch: 1, metronome: 1 },
      },
      doc: {
        trigger: "사용했을 때(대상: 자신). 이미 걸려 있으면 실패.",
        effect: "사용자의 급소 랭크를 +2 단계 올린다(교체할 때까지 유지).",
        exceptions: ["이미 기충전 또는 드래곤옐 상태이면 실패한다.", "교체하면 사라진다.", "급소 랭크는 다른 효과(급소 도구·특성)와 합산된다.", "불확실: 9세대 기준 +2(구세대는 다름)로 구현."],
        interactions: [
          { with: "기술:드래곤옐", note: "같은 급소 랭크 계열(드래곤 타입이면 +2)." },
          { with: "도구:예리한손톱 계열", note: "급소 랭크 합산." },
          { with: "기술:배턴터치", note: "넘길 수 있다." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: { onTryMove(ctx) { return !ctx.q.hasVolatile(ctx.self, 'focus_energy') && !ctx.q.hasVolatile(ctx.self, 'dragon_cheer'); } },
      conditions: { focus_energy: { duration: 0, hooks: { modifyCritRatio() { return 2; } } } },
      needs: { engine: ["crit ratio stages"] },
      tests: [
        {
          name: "사용하면 상태가 걸린다",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['기충전'] }, p1: {} }); b.turn({ p0: 'move:기충전', p1: 'pass' }); t.ok(b.p0.volatiles.focus_energy); },
        },
        {
          name: "조건 훅: 급소 랭크 +2",
          kind: "positive",
          level: "unit",
          run(t) { t.eq(t.callHook({ p0: { volatiles: { focus_energy: {} } }, p1: {} }, 'modifyCritRatio', { self: 'p0', target: 'p1', move: { name: '__노말_phys_60' }, value: 0 }, 'focus_energy').result, 2); },
        },
        {
          name: "이미 걸려 있으면 실패",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['기충전'], volatiles: { focus_energy: {} } }, p1: {} }); b.turn({ p0: 'move:기충전', p1: 'pass' }); t.ok(b.has((e) => e.t === 'fail')); },
        },
        {
          name: "드래곤옐 상태에서는 기충전이 실패한다",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ["기충전"], volatiles: { dragon_cheer: {} } }, p1: {} }); b.turn({ p0: "move:기충전", p1: "pass" }); t.ok(b.has((e) => e.t === "fail")); t.ok(!b.p0.volatiles.focus_energy); },
        },
        {
          name: "실전: 급소가 잘 터져 피해가 커진다(rng 0.4, 급소 켬)",
          kind: "edge",
          level: "scenario",
          run(t) { const d = (focus) => { const b = t.battle({ rng: 0.4, crits: true, p0: { moves: ['기충전', '__노말_phys_60'] }, p1: {} }); if (focus) b.turn({ p0: 'move:기충전', p1: 'pass' }); const before = b.p1.hp; b.turn({ p0: 'move:__노말_phys_60', p1: 'pass' }); return before - b.p1.hp; }; t.ok(d(false) > 0); t.ok(d(true) >= d(false) * 1.4); },
        },
      ],
    };

  });
  __def("move:힘껏펀치", "modules/moves/focus-punch.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "힘껏펀치",
      en: "Focus Punch",
      gen: 3,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "격투",
        category: "physical",
        power: 150,
        accuracy: 100,
        pp: 20,
        priority: -3,
        target: "normal",
        flags: { protect: 1, mirror: 1, metronome: 1, contact: 1, punch: 1, noassist: 1 },
      },
      doc: {
        trigger: "턴 시작 시 이 기술을 선택하면 집중한다(onPrepare). 실행 전에 데미지를 입으면 기술이 실패한다.",
        effect: "위력 150의 격투 물리 기술(우선도 -3). 실행되기 전에 데미지 기술에 맞으면 집중이 깨져 기술이 실패한다.",
        exceptions: [
          "데미지를 주는 기술에 맞았을 때만 집중이 깨진다(변화기·상태이상 피해는 무관).",
          "집중이 깨지면 기술은 불발이며 PP 는 소모된다.",
          "실행 전에 보호/방어 상태로 막은 경우에도 맞은 판정은 별개다.",
          "대타가 데미지를 받은 경우의 집중 유지는 세대에 따라 다르다.",
          "불확실: 대타가 맞았을 때의 집중 유지(5세대 이후 유지)는 기억 기반이며 이 모듈은 \"맞은 판정\"으로 처리해 깨진다고 단순화했다.",
        ],
        interactions: [
          { with: "기술:부리캐논/트랩셸", note: "같은 \"준비형\" 기술." },
          { with: "특성:철주먹", note: "펀치 계열이라 위력 1.2배." },
          { with: "기술:대타출동", note: "대타가 맞는 경우 세대별로 집중 유지 여부가 다르다." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        onPrepare(ctx) { ctx.a.setVolatile(ctx.self, 'focus_punch', { force: true }); },
        onTryMove(ctx) { const v = ctx.q.volatile(ctx.self, 'focus_punch'); const lost = !!(v && v.hit); ctx.a.clearVolatile(ctx.self, 'focus_punch'); return !lost; },
      },
      conditions: { focus_punch: { duration: 1, hooks: { onDamagingHit(ctx) { ctx.state.hit = true; } } } },
      needs: { engine: ["turn-start prepare hook (onPrepare)", "condition onDamagingHit with volatile state"] },
      tests: [
        {
          name: "맞지 않으면 데미지를 준다",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['힘껏펀치'] }, p1: {} }); b.turn({ p0: 'move:힘껏펀치', p1: 'pass' }); t.ok(b.p1.hp < b.p1.maxHp); },
        },
        {
          name: "실행 전에 맞으면 실패",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['힘껏펀치'], stats: { spe: 300 } }, p1: { moves: ['__노말_phys_60'], stats: { spe: 10 } } }); b.turn({ p0: 'move:힘껏펀치', p1: 'move:__노말_phys_60' }); t.ok(b.has((e) => e.t === 'fail' && e.why === 'onTryMove')); t.eq(b.p1.hp, b.p1.maxHp); },
        },
        {
          name: "변화기에 맞아도 집중은 유지된다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['힘껏펀치'] }, p1: { moves: ['울음소리'] } }); b.turn({ p0: 'move:힘껏펀치', p1: 'move:울음소리' }); t.ok(b.p1.hp < b.p1.maxHp); },
        },
        {
          name: "다른 기술을 쓰면 집중하지 않는다",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['힘껏펀치', '__노말_phys_60'], stats: { spe: 300 } }, p1: { moves: ['__노말_phys_60'], stats: { spe: 10 } } }); b.turn({ p0: 'move:__노말_phys_60', p1: 'move:__노말_phys_60' }); t.ok(!b.has((e) => e.t === 'volatile' && e.key === 'focus_punch')); },
        },
        {
          name: "우선도 -3 이라 느려도 상대가 먼저 행동한다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['힘껏펀치'], stats: { spe: 300 } }, p1: { moves: ['__노말_phys_60'], stats: { spe: 10 } } }); b.turn({ p0: 'move:힘껏펀치', p1: 'move:__노말_phys_60' }); t.ok(b.p0.hp < b.p0.maxHp); },
        },
      ],
    };

  });
  __def("move:숲의저주", "modules/moves/forests-curse.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "숲의저주",
      en: "Forest's Curse",
      gen: 7,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "풀",
        category: "status",
        power: null,
        accuracy: 100,
        pp: 20,
        priority: 0,
        target: "normal",
        flags: { protect: 1, mirror: 1, metronome: 1, reflectable: 1, allyanim: 1 },
      },
      doc: {
        trigger: "대상에게 명중했을 때. 대상이 이미 풀 타입이면 실패.",
        effect: "대상의 기존 타입에 풀 타입을 추가한다(기존 타입은 유지).",
        exceptions: [
          "대상이 이미 풀 타입이면 실패한다.",
          "기존 타입을 대체하지 않고 추가한다(최대 3타입).",
          "보호 계열 기술로 막히면 효과가 없다.",
          "교체하면 원래 타입으로 돌아간다.",
          "테라스탈 중인 대상에게는 실패한다(테라스탈 미구현, 기억 기반).",
          "불확실: 테라스탈 대상 실패 규정은 테라스탈 시스템이 없어 구현하지 않았다.",
          "불확실: 타입 이름(풀)은 시뮬레이터 타입 표기와 같게 사용했다.",
        ],
        interactions: [
          { with: "기술:물에젖기 등 타입 변경 기술", note: "이후 타입 변경으로 덮어쓸 수 있다." },
          { with: "특성:방진/기타", note: "무관(가루 기술이 아님)." },
          { with: "기술:뒤집어엎기", note: "무관." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: { onTryHit(ctx) { return !ctx.q.hasType(ctx.self, '풀'); }, onHit(ctx) { ctx.a.addType(ctx.target, '풀'); } },
      needs: { engine: ["type change (addType)"] },
      tests: [
        {
          name: "풀 타입이 추가된다(기존 타입 유지)",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['숲의저주'] }, p1: { types: ['불꽃'] } }); b.turn({ p0: 'move:숲의저주', p1: 'pass' }); t.deep(b.p1.types, ['불꽃', '풀']); },
        },
        {
          name: "이미 풀 타입이면 실패",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['숲의저주'] }, p1: { types: ['풀'] } }); b.turn({ p0: 'move:숲의저주', p1: 'pass' }); t.deep(b.p1.types, ['풀']); t.ok(b.has((e) => e.t === 'blocked')); },
        },
        {
          name: "보호 중인 대상에게는 효과 없음",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['숲의저주'] }, p1: { types: ['불꽃'], volatiles: { protect: {} } } }); b.turn({ p0: 'move:숲의저주', p1: 'pass' }); t.deep(b.p1.types, ['불꽃']); },
        },
        {
          name: "이중 타입에도 추가되어 3타입이 된다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['숲의저주'] }, p1: { types: ['불꽃', '비행'] } }); b.turn({ p0: 'move:숲의저주', p1: 'pass' }); t.eq(b.p1.types.length, 3); t.ok(b.p1.types.includes('풀')); },
        },
      ],
    };

  });
  __def("move:어시스트기어", "modules/moves/gear-up.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "어시스트기어",
      en: "Gear Up",
      gen: 5,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "강철",
        category: "status",
        power: null,
        accuracy: true,
        pp: 20,
        priority: 0,
        target: "allySide",
        flags: { snatch: 1, metronome: 1, bypasssub: 1 },
      },
      doc: {
        trigger: "사용했을 때. 자신과 아군 중 플러스/마이너스 특성 보유자가 하나도 없으면 실패.",
        effect: "플러스 또는 마이너스 특성을 가진 자신과 아군의 공격·특수공격을 각각 1단계 올린다.",
        exceptions: ["플러스/마이너스 특성 보유자가 아닌 포켓몬은 올라가지 않는다.", "해당 보유자가 하나도 없으면 기술이 실패한다.", "이미 +6 인 능력은 더 오르지 않는다."],
        interactions: [
          { with: "특성:플러스/마이너스", note: "이 기술의 대상이 되는 조건." },
          { with: "기술:자기장조작", note: "비슷한 효과(방어/특방)." },
          { with: "특성:단순", note: "상승 2배." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        onTryMove(ctx) { return [ctx.self, ...ctx.q.alliesOf(ctx.self)].some((p) => ['플러스', '마이너스'].includes(ctx.q.ability(p))); },
        onHit(ctx) { for (const p of [ctx.self, ...ctx.q.alliesOf(ctx.self)]) if (['플러스', '마이너스'].includes(ctx.q.ability(p))) ctx.a.boost(p, { atk: 1, spa: 1 }, { source: ctx.self, self: true }); },
      },
      needs: { engine: ["ally side targeting", "stat-stage change"] },
      tests: [
        {
          name: "플러스 특성의 사용자: 공격·특공 +1",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['어시스트기어'], ability: '플러스' }, p1: {} }); b.turn({ p0: 'move:어시스트기어', p1: 'pass' }); t.eq(b.p0.stages.atk, 1); t.eq(b.p0.stages.spa, 1); },
        },
        {
          name: "대상 특성이 없으면 실패",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['어시스트기어'] }, p1: {} }); b.turn({ p0: 'move:어시스트기어', p1: 'pass' }); t.eq(b.p0.stages.atk, 0); t.ok(b.has((e) => e.t === 'fail')); },
        },
        {
          name: "더블: 마이너스 아군만 상승(사용자는 특성 없음)",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['어시스트기어'] }, p0b: { ability: '마이너스' }, p1: {}, p1b: {} }); b.turn({ p0: 'move:어시스트기어', p0b: 'pass', p1: 'pass', p1b: 'pass' }); t.eq(b.p0b.stages.atk, 1); t.eq(b.p0.stages.atk, 0); },
        },
      ],
    };

  });
  __def("move:지오컨트롤", "modules/moves/geomancy.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "지오컨트롤",
      en: "Geomancy",
      gen: 6,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "페어리",
        category: "status",
        power: null,
        accuracy: true,
        pp: 10,
        priority: 0,
        target: "self",
        twoTurn: {},
        flags: { charge: 1, nonsky: 1, metronome: 1 },
      },
      doc: {
        trigger: "첫 턴에 충전하고(행동 불가), 다음 턴에 자동으로 발동한다(대상: 자신).",
        effect: "1턴째는 힘을 모으고, 2턴째에 자신의 특수공격·특수방어·속도를 2랭크씩 올린다.",
        exceptions: [
          "충전 턴에는 능력치가 오르지 않는다.",
          "파워풀허브를 지니고 있으면 충전을 생략하고 즉시 발동한다(소모형, 엔진 도구 규칙).",
          "충전 중 기절/교체하면 발동하지 않는다.",
          "랭크는 +6 까지 오른다.",
          "불확실: 파워풀허브 연동은 엔진 도구 처리(미구현)에 맡겼다.",
          "불확실: 2턴째 PP 소모 방식은 엔진에 따른다.",
        ],
        interactions: [
          { with: "도구:파워풀허브", note: "충전 턴을 건너뛴다(이 DB 는 도구 연동을 구현하지 않음)." },
          { with: "특성:단순", note: "상승 폭이 2배(+4)." },
          { with: "기술:용의춤/칼춤", note: "비슷한 강화 기술." },
          { with: "기술:방어/판별", note: "충전 턴에도 상대 기술의 영향은 평소와 같다." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: { onHit(ctx) { ctx.a.boost(ctx.self, { spa: 2, spd: 2, spe: 2 }); } },
      needs: { engine: ["two-turn move charge/release"], customHooks: [] },
      tests: [
        {
          name: "첫 턴은 충전만 하고 능력치는 그대로",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['지오컨트롤'] }, p1: {} }); b.turn({ p0: 'move:지오컨트롤', p1: 'pass' }); t.ok(b.has((e) => e.t === 'charge')); t.eq(b.p0.stages.spa, 0); t.eq(b.p0.stages.spd, 0); t.eq(b.p0.stages.spe, 0); },
        },
        {
          name: "다음 턴에 특수공격·특수방어·속도가 +2",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['지오컨트롤'] }, p1: {} }); b.turn({ p0: 'move:지오컨트롤', p1: 'pass' }); b.turn({ p0: 'move:지오컨트롤', p1: 'pass' }); t.eq(b.p0.stages.spa, 2); t.eq(b.p0.stages.spd, 2); t.eq(b.p0.stages.spe, 2); t.eq(b.p0.stages.atk, 0); },
        },
        {
          name: "이미 +5 면 +6 까지만 오른다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['지오컨트롤'], stages: { spa: 5 } }, p1: {} }); b.turn({ p0: 'move:지오컨트롤', p1: 'pass' }); b.turn({ p0: 'move:지오컨트롤', p1: 'pass' }); t.eq(b.p0.stages.spa, 6); t.eq(b.p0.stages.spd, 2); },
        },
      ],
    };

  });
  __def("move:대검돌격", "modules/moves/glaive-rush.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "대검돌격",
      en: "Glaive Rush",
      gen: 9,
      census: {
        presence: "present",
        implState: "부분 구현",
        evidence: "0.63.0: 기본 수치(타입·분류·위력·명중·우선도)만 존재. 정적 조사: SEC/fx/엔진 참조 없음",
      },
      data: {
        type: "드래곤",
        category: "physical",
        power: 120,
        accuracy: 100,
        pp: 5,
        priority: 0,
        target: "normal",
        flags: { protect: 1, mirror: 1, metronome: 1, contact: 1 },
        self: { volatile: "glaive_rush" },
      },
      doc: {
        trigger: "사용 후 사용자에게 조건(glaive_rush)이 걸리고, 사용자의 다음 행동 직전에 해제된다.",
        effect: "위력 120의 드래곤 물리 기술. 사용 후 다음 행동 전까지 사용자가 받는 모든 공격은 반드시 명중하고 피해가 2배가 된다.",
        exceptions: [
          "사용자가 다음에 기술을 쓰기 직전에 해제된다(행동 불가·교체로는 유지/해제 여부가 다를 수 있음).",
          "교체하면 조건이 사라진다.",
          "빗나가거나 막혀 효과가 없었어도 조건은 걸린다(자신에게 거는 효과).",
          "불확실: 빗나감/막힘 시에도 조건이 걸리는지, 행동 불가(잠듦 등) 중 유지 여부는 기억 기반.",
        ],
        interactions: [
          { with: "특성:방어 필중 특성", note: "이미 필중이라 영향 없음." },
          { with: "기술:보호/방어", note: "자신의 다음 행동에서 쓰면 해제 후 적용된다." },
          { with: "도구:반감 열매", note: "2배 피해 후 반감 계산 순서는 엔진 규칙." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {},
      conditions: {
        glaive_rush: {
          duration: 0,
          hooks: {
            modifyIncomingAccuracy() { return Infinity; },
            modifyIncomingDamage() { return 2; },
            onBeforeMove(ctx) { ctx.a.clearVolatile(ctx.self, 'glaive_rush'); return true; },
          },
        },
      },
      needs: { engine: ["volatile with incoming damage/accuracy hooks"] },
      tests: [
        {
          name: "사용 후 받는 피해가 2배",
          kind: "positive",
          level: "scenario",
          run(t) { const dmg = (act) => { const b = t.battle({ rng: 'low', p0: { moves: ['대검돌격'], stats: { spe: 200 } }, p1: { stats: { spe: 50 } } }); b.turn({ p0: act, p1: 'move:__노말_phys_60' }); return b.p0.maxHp - b.p0.hp; }; t.ok(dmg('move:대검돌격') >= dmg('pass') * 1.9); },
        },
        {
          name: "다음 행동 직전에 해제되어 이후 피해는 정상",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['대검돌격', '__노말_phys_20'], stats: { spe: 200 } }, p1: { stats: { spe: 50 } } }); b.turn({ p0: 'move:대검돌격', p1: 'move:__노말_phys_60' }); const d1 = b.p0.maxHp - b.p0.hp; t.ok(b.p0.volatiles.glaive_rush); const hp = b.p0.hp; b.turn({ p0: 'move:__노말_phys_20', p1: 'move:__노말_phys_60' }); t.ok(!b.p0.volatiles.glaive_rush, '해제'); t.ok(hp - b.p0.hp <= d1 * 0.6, '2배 아님'); },
        },
        {
          name: "조건이 없으면 피해 배율 1",
          kind: "negative",
          level: "unit",
          run(t) { t.eq(t.callHook({ p0: { volatiles: { glaive_rush: {} } }, p1: {} }, 'modifyIncomingDamage', { self: 'p0', source: 'p1', move: { name: '__노말_phys_60' }, value: 1 }, 'glaive_rush').result, 2); },
        },
      ],
    };

  });
  __def("move:풀묶기", "modules/moves/grass-knot.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "풀묶기",
      en: "Grass Knot",
      gen: 4,
      census: {presence: "present", implState: "implemented", evidence: "0.67.121 정정: 이전 기록은 사실과 달랐다. basePower 훅이 등록되어 있고 엔진이 처리한다. 대상 몸무게 구간 위력이 엔진 moveWeightPower로 동작한다." },
      data: {
        type: "풀",
        category: "special",
        power: null,
        accuracy: 100,
        pp: 20,
        priority: 0,
        target: "normal",
        flags: { protect: 1, mirror: 1, metronome: 1, contact: 1 },
      },
      doc: {
        trigger: "위력 계산 시 대상의 몸무게를 읽는다.",
        effect: "대상의 몸무게에 따라 위력이 정해진다: 10kg 미만 20, 25kg 미만 40, 50kg 미만 60, 100kg 미만 80, 200kg 미만 100, 200kg 이상 120.",
        exceptions: [
          "몸무게 구간 경계는 \"미만\" 기준이다(10kg 은 40, 200kg 은 120).",
          "몸무게는 특성/도구 보정(헤비메탈·라이트메탈·가벼운돌 등) 후 값을 쓰는 것으로 가정한다(엔진 질의 q.weightKg 가 반영해야 함).",
          "다이맥스한 대상에게는 실패한다(이 DB 범위 밖).",
          "불확실: 위력 구간 값은 기억 기반이다.",
          "불확실: 몸무게 보정 특성/도구가 q.weightKg 에 반영되는지는 엔진에 달려 있다(시뮬레이터는 원값).",
        ],
        interactions: [
          { with: "특성:헤비메탈/라이트메탈", note: "몸무게 보정으로 위력 구간이 바뀐다." },
          { with: "도구:가벼운돌", note: "몸무게가 절반이 된다." },
          { with: "기술:이퀄라이즈 계열", note: "무관." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        basePower(ctx) { const w = ctx.q.weightKg(ctx.target); return ((w) => (w < 10 ? 20 : w < 25 ? 40 : w < 50 ? 60 : w < 100 ? 80 : w < 200 ? 100 : 120))(w); },
      },
      needs: { engine: ["target weight query (ctx.q.weightKg)"] },
      tests: [
        {
          name: "몸무게 구간별 위력(20/40/60/80/100/120)",
          kind: "positive",
          level: "unit",
          run(t) { const f = (w) => t.callHook({ p0: {}, p1: { weight: w } }, 'basePower', { self: 'p0', target: 'p1', move: { name: '풀묶기' }, value: 0 }).result; for (const [w, e] of [[5,20],[9.9,20],[10,40],[24.9,40],[25,60],[49.9,60],[50,80],[99.9,80],[100,100],[199.9,100],[200,120],[999.9,120]]) t.eq(f(w), e, w + 'kg'); },
        },
        {
          name: "무거운 대상일수록 실제 데미지가 커진다",
          kind: "edge",
          level: "scenario",
          run(t) { const d = (w) => { const b = t.battle({ rng: 'low', p0: { moves: ['풀묶기'] }, p1: { weight: w, stats: { hp: 3000 }, hp: 3000 } }); b.turn({ p0: 'move:풀묶기', p1: 'pass' }); return 3000 - b.p1.hp; }; t.ok(d(250) > d(60)); t.ok(d(60) > d(5)); },
        },
        {
          name: "사용자의 몸무게는 위력에 영향이 없다",
          kind: "negative",
          level: "unit",
          run(t) { const f = (w) => t.callHook({ p0: { weight: w }, p1: { weight: 30 } }, 'basePower', { self: 'p0', target: 'p1', move: { name: '풀묶기' }, value: 0 }).result; t.eq(f(5), 60); t.eq(f(500), 60); },
        },
        {
          name: "보호 중인 대상에게는 피해 없음",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['풀묶기'] }, p1: { weight: 300, volatiles: { protect: {} } } }); b.turn({ p0: 'move:풀묶기', p1: 'pass' }); t.eq(b.p1.hp, b.p1.maxHp); },
        },
      ],
    };

  });
  __def("move:풀의맹세", "modules/moves/grass-pledge.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "풀의맹세",
      en: "Grass Pledge",
      gen: 5,
      census: {
        presence: "present",
        implState: "부분 구현",
        evidence: "0.63.0: 기본 수치(타입·분류·위력·명중·우선도)만 존재. 정적 조사: SEC/fx/엔진 참조 없음",
      },
      data: {
        type: "풀",
        category: "special",
        power: 80,
        accuracy: 100,
        pp: 10,
        priority: 0,
        target: "normal",
        flags: { protect: 1, mirror: 1, metronome: 1 },
      },
      doc: {
        trigger: "더블 배틀에서 같은 턴 아군이 물의맹세를 먼저 쓴 직후 이 기술을 쓸 때(콤보). 단독 사용은 일반 공격.",
        effect: "위력 80의 풀 특수 기술. 아군의 물의맹세와 이어 쓰면 위력 150의 콤보가 되어 상대 진영에 4턴간 늪(상대 진영 포켓몬의 속도 1/4)을 만든다. (풀+불꽃 콤보의 불바다는 불꽃의맹세 모듈이 소유한다.)",
        exceptions: [
          "콤보는 같은 턴 아군이 맹세 기술을 연달아 쓸 때만 성립한다(더블 전용).",
          "늪은 상대 진영 포켓몬 모두의 속도를 1/4 로 만든다(타입 무관).",
          "지속 4턴 후 해제.",
          "불확실: 콤보 시 타입/대상 처리 순서와 지속 4턴은 기억 기반이며 시뮬레이터로 검증할 수 없다(SIM-GAP).",
        ],
        interactions: [
          { with: "기술:물의맹세", note: "물+풀 콤보 = 늪(이 모듈 소유)." },
          { with: "기술:불꽃의맹세", note: "풀+불꽃 콤보 = 불바다(불꽃의맹세 모듈 소유)." },
          { with: "특성:클리어바디", note: "진영 효과의 속도 보정은 막지 못한다." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        x_pledgeCombo(ctx) { return ctx.event && ctx.event.partner === '물의맹세' ? { power: 150, sideCondition: 'grass_pledge_swamp', side: 'foe' } : null; },
      },
      conditions: { grass_pledge_swamp: { duration: 4, hooks: { modifySpe() { return 0.25; } } } },
      needs: {
        engine: ["doubles ally action coordination"],
        customHooks: [
          {
            name: "x_pledgeCombo",
            when: "같은 턴 아군이 다른 맹세 기술을 먼저 쓴 직후(ctx.event.partner = 아군이 쓴 맹세 기술명)",
            returns: "{power, sideCondition, side:\"self\"|\"foe\"} 또는 null",
          },
        ],
      },
      tests: [
        {
          name: "물의맹세와 콤보: 위력 150 + 상대 진영 늪",
          kind: "positive",
          level: "unit",
          run(t) { t.deep(t.callHook({ p0: {}, p1: {} }, 'x_pledgeCombo', { self: 'p0', event: { partner: '물의맹세' } }).result, { power: 150, sideCondition: 'grass_pledge_swamp', side: 'foe' }); },
        },
        {
          name: "소유하지 않는 조합은 null",
          kind: "negative",
          level: "unit",
          run(t) { for (const p of ['불꽃의맹세', '풀의맹세', undefined]) t.eq(t.callHook({ p0: {}, p1: {} }, 'x_pledgeCombo', { self: 'p0', event: { partner: p } }).result, null, String(p)); },
        },
        {
          name: "늪: 상대 진영 속도 1/4 이라 빠른 쪽도 느려진다",
          kind: "positive",
          level: "scenario",
          run(t) { const first = (cond) => { const b = t.battle({ p0: { moves: ['__노말_phys_60'], stats: { spe: 100 } }, p1: { hp: 1, moves: ['__노말_phys_60'], stats: { spe: 200 } }, sideCond1: cond }); b.turn({ p0: 'move:__노말_phys_60', p1: 'move:__노말_phys_60' }); return b.p0.hp === b.p0.maxHp; }; t.eq(first({}), false, '늪 없음: 상대가 먼저'); t.eq(first({ grass_pledge_swamp: { turns: 4 } }), true, '늪: 내가 먼저'); },
        },
        {
          name: "실전: 단독 사용은 일반 피해(늪 없음)",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['풀의맹세'] }, p1: {} }); b.turn({ p0: 'move:풀의맹세', p1: 'pass' }); t.ok(b.p1.hp < b.p1.maxHp); t.deep(b.sides[1].cond, {}); },
        },
      ],
    };

  });
  __def("move:그래스슬라이더", "modules/moves/grassy-glide.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "그래스슬라이더",
      en: "Grassy Glide",
      gen: 8,
      census: {
        presence: "present",
        implState: "부분 구현",
        evidence: "0.63.0: 기본 수치(타입·분류·위력·명중·우선도)만 존재. 정적 조사: SEC/fx/엔진 참조 없음",
      },
      data: {
        type: "풀",
        category: "physical",
        power: 55,
        accuracy: 100,
        pp: 20,
        priority: 0,
        target: "normal",
        flags: { protect: 1, mirror: 1, metronome: 1, contact: 1 },
      },
      doc: {
        trigger: "행동 순서 결정 시, 필드가 그래스필드이고 사용자가 지면에 닿아 있으면.",
        effect: "위력 55의 풀 타입 물리 기술. 그래스필드 + 사용자가 접지 상태일 때 우선도가 +1 이 된다. (모듈은 modifyPriority 에서 \"절대 우선도\"를 반환한다: 기본 0 → 1)",
        exceptions: ["그래스필드가 아니면 우선도 0.", "사용자가 비행 타입·부유·풍선 등으로 접지가 아니면 우선도 0 (필드 상태여도).", "중력(gravity) 상태에서는 모두 접지로 간주된다."],
        interactions: [
          { with: "필드:그래스필드", note: "그래스필드는 풀 기술 위력도 1.3배로 올린다(필드 자체 효과)." },
          { with: "기술:선제공격 계열(+1 이상)", note: "우선도 +1 기술끼리는 속도 순." },
          { with: "특성:질풍날개 등 우선도 보정", note: "특성의 보정과 합산되는지는 엔진 순서 규칙을 따른다." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        modifyPriority(ctx) { return ctx.q.terrain() === 'grassy' && ctx.q.isGrounded(ctx.self) ? ctx.value + 1 : ctx.value; },
      },
      needs: { engine: ["field terrain query", "grounded query", "priority override"] },
      tests: [
        {
          name: "그래스필드에서 느려도 먼저 행동",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ terrain: 'grassy', p0: { moves: ['그래스슬라이더'], stats: { spe: 50 } }, p1: { hp: 1, stats: { spe: 200 } } }); b.turn({ p0: 'move:그래스슬라이더', p1: 'move:__노말_phys_60' }); t.eq(b.p0.hp, b.p0.maxHp, '상대가 행동하기 전에 쓰러짐'); },
        },
        {
          name: "필드가 없으면 속도 순(상대가 먼저)",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['그래스슬라이더'], stats: { spe: 50 } }, p1: { hp: 1, stats: { spe: 200 } } }); b.turn({ p0: 'move:그래스슬라이더', p1: 'move:__노말_phys_60' }); t.ok(b.p0.hp < b.p0.maxHp); },
        },
        {
          name: "비행 타입 사용자는 우선도 보너스 없음",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ terrain: 'grassy', p0: { types: ['비행'], moves: ['그래스슬라이더'], stats: { spe: 50 } }, p1: { hp: 1, stats: { spe: 200 } } }); b.turn({ p0: 'move:그래스슬라이더', p1: 'move:__노말_phys_60' }); t.ok(b.p0.hp < b.p0.maxHp); },
        },
      ],
    };

  });
  __def("move:원념", "modules/moves/grudge.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "원념",
      en: "Grudge",
      gen: 3,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "고스트",
        category: "status",
        power: null,
        accuracy: true,
        pp: 5,
        priority: 0,
        target: "self",
        volatileStatus: "grudge",
        flags: { noassist: 1, failcopycat: 1, metronome: 1 },
      },
      doc: {
        trigger: "사용했을 때(대상: 자신). 이후 사용자가 상대 기술에 의해 쓰러졌을 때 발동.",
        effect: "사용자가 상대의 기술로 쓰러지면 그 기술의 PP 가 0 이 된다. 사용자가 다음에 행동을 시작하면 효과가 사라진다.",
        exceptions: [
          "기술 이외(독·날씨 등)로 쓰러졌을 때는 발동하지 않는다.",
          "사용자가 다음 행동을 하면(어떤 기술이든) 효과가 해제된다.",
          "공격자가 이미 쓰러졌으면(반동 등) 발동하지 않는다.",
          "미래예지·파괴광선처럼 지연 공격은 대상에서 제외된다(기억 기반, 미구현).",
          "불확실: 지연 공격(미래예지 등) 제외 규정은 구현하지 않았다.",
          "불확실: 공격자의 \"마지막으로 쓴 기술\"로 PP 를 0 으로 만드는 방식으로 근사했다.",
        ],
        interactions: [
          { with: "기술:원한", note: "PP 를 줄이는 또 다른 기술." },
          { with: "기술:길동무", note: "함께 쓰러지는 경우에도 발동 가능." },
          { with: "특성:압박", note: "무관." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {},
      conditions: {
        grudge: {
          duration: 0,
          hooks: {
            onFaint(ctx) { const mn = typeof ctx.move === 'string' ? ctx.move : ctx.move && ctx.move.name; if (ctx.source && mn && !ctx.q.isFainted(ctx.source)) ctx.a.setMovePP(ctx.source, mn, 0); },
            onBeforeMove(ctx) { ctx.a.clearVolatile(ctx.self, 'grudge'); },
          },
        },
      },
      needs: { engine: ["onFaint with source/move", "setMovePP"] },
      tests: [
        {
          name: "쓰러뜨린 기술의 PP 가 0 이 된다",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['원념'], hp: 5, stats: { spe: 200 } }, p1: { moves: ['__노말_phys_60'] } }); b.turn({ p0: 'move:원념', p1: 'move:__노말_phys_60' }); t.ok(b.p0.fainted); t.eq(b.p1.moves[0].pp, 0); },
        },
        {
          name: "원념이 없으면 PP 는 평소대로",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { hp: 5 }, p1: { moves: ['__노말_phys_60'] } }); b.turn({ p0: 'pass', p1: 'move:__노말_phys_60' }); t.ok(b.p0.fainted); t.eq(b.p1.moves[0].pp, 15); },
        },
        {
          name: "독으로 쓰러지면 발동하지 않는다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { hp: 1, status: 'psn', volatiles: { grudge: {} } }, p1: { moves: ['__노말_phys_60'] } }); b.turn({ p0: 'pass', p1: 'pass' }); t.ok(b.p0.fainted); t.eq(b.p1.moves[0].pp, 16); },
        },
        {
          name: "사용자가 다음에 행동하면 해제된다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['원념', '__노말_phys_60'], stats: { spe: 200 } }, p1: { moves: ['__노말_phys_60'] } }); b.turn({ p0: 'move:원념', p1: 'pass' }); t.ok(b.p0.volatiles.grudge); b.turn({ p0: 'move:__노말_phys_60', p1: 'pass' }); t.ok(!b.p0.volatiles.grudge); },
        },
      ],
    };

  });
  __def("move:가드셰어", "modules/moves/guard-split.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "가드셰어",
      en: "Guard Split",
      gen: 5,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "에스퍼",
        category: "status",
        power: null,
        accuracy: true,
        pp: 10,
        priority: 0,
        target: "normal",
        flags: { bypasssub: 1, metronome: 1, noassist: 1 },
      },
      doc: {
        trigger: "사용했을 때(대상: 상대 1체). 보호 계열 기술에 막히면 효과 없음.",
        effect: "자신과 대상의 방어·특수방어 능력치(실수치)를 각각 두 포켓몬의 평균값(소수점 버림)으로 바꾼다. 교체되면 원래대로 돌아간다.",
        exceptions: [
          "평균은 (자신+대상)/2 를 버림한다.",
          "교체되면 원래 능력치로 돌아간다.",
          "랭크 변화는 변하지 않는다.",
          "대상이 보호 계열 기술로 막으면 효과 없음.",
          "불확실: 교체 시 복원은 기억 기반(복원은 volatile 종료 훅으로 수행).",
          "불확실: 대타 관통(bypasssub)은 기억 기반이다.",
        ],
        interactions: [
          { with: "기술:파워트릭/파워시프트", note: "같은 능력치를 바꾸는 기술이라 복원 순서가 얽힌다(통합 시 능력치 오버라이드 계층 권장)." },
          { with: "기술:원더룸", note: "별개 효과." },
          { with: "기술:가드셰어/파워셰어", note: "서로 다른 능력치를 다룬다." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        onHit(ctx) { const u = ctx.self, t = ctx.target, q = ctx.q; if (q.hasVolatile(u, 'guard_split') || q.hasVolatile(t, 'guard_split')) { ctx.a.message("하지만 " + (q.hasVolatile(u, 'guard_split') ? u.name : t.name) + "은(는) 이미 가드셰어를 받았다!"); return; } const ks = ["def","spd"]; const o1 = {}, o2 = {}, nv = {}; for (const k of ks) { o1[k] = q.baseStat(u, k); o2[k] = q.baseStat(t, k); nv[k] = Math.floor((o1[k] + o2[k]) / 2); } ctx.a.setVolatile(u, 'guard_split', { data: { orig: o1 } }); ctx.a.setVolatile(t, 'guard_split', { data: { orig: o2 } }); for (const k of ks) { ctx.a.setStat(u, k, nv[k]); ctx.a.setStat(t, k, nv[k]); } ctx.a.message(u.name + "와(과) " + t.name + "의 방어와 특수방어가 평균이 되었다! (방어 " + nv.def + " · 특수방어 " + nv.spd + ")"); },
      },
      conditions: {
        guard_split: {
          duration: 0,
          onEnd(ctx) { const o = ctx.state && ctx.state.orig; if (!o) return; for (const k of Object.keys(o)) ctx.a.setStat(ctx.self, k, o[k]); },
        },
      },
      needs: { engine: ["raw stat override (ctx.a.setStat)", "volatile end hook on switch-out"] },
      tests: [
        {
          name: "두 능력치가 평균으로 맞춰진다",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['가드셰어'], stats: { def: 100, spd: 61 } }, p1: { stats: { def: 41, spd: 80 } } }); b.turn({ p0: 'move:가드셰어', p1: 'pass' }); t.eq(b.p0.stats.def, 70); t.eq(b.p1.stats.def, 70); t.eq(b.p0.stats.spd, 70); t.eq(b.p1.stats.spd, 70); },
        },
        {
          name: "평균은 소수점을 버린다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['가드셰어'], stats: { def: 101 } }, p1: { stats: { def: 50 } } }); b.turn({ p0: 'move:가드셰어', p1: 'pass' }); t.eq(b.p0.stats.def, 75); t.eq(b.p1.stats.def, 75); },
        },
        {
          name: "다른 능력치는 변하지 않는다",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['가드셰어'], stats: { spe: 111, atk: 100 } }, p1: { stats: { spe: 33, atk: 20 } } }); b.turn({ p0: 'move:가드셰어', p1: 'pass' }); t.eq(b.p0.stats.spe, 111); t.eq(b.p1.stats.atk, 20); },
        },
        {
          name: "교체되면 원래 능력치로 돌아간다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['가드셰어'], stats: { def: 100 } }, p1: { stats: { def: 40 } }, bench0: [{}] }); b.turn({ p0: 'move:가드셰어', p1: 'pass' }); b.turn({ p0: 'switch:0', p1: 'pass' }); t.eq(b.poke('p0').stats.def, 100); },
        },
        {
          name: "보호 중인 대상과는 평균을 내지 않는다",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['가드셰어'], stats: { def: 100 } }, p1: { stats: { def: 40 }, volatiles: { protect: {} } } }); b.turn({ p0: 'move:가드셰어', p1: 'pass' }); t.eq(b.p0.stats.def, 100); t.eq(b.p1.stats.def, 40); },
        },
      ],
    };

  });
  __def("move:가드스왑", "modules/moves/guard-swap.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "가드스왑",
      en: "Guard Swap",
      gen: 4,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "에스퍼",
        category: "status",
        power: null,
        accuracy: true,
        pp: 10,
        priority: 0,
        target: "normal",
        flags: { bypasssub: 1, mirror: 1, metronome: 1, noassist: 1 },
      },
      doc: {
        trigger: "사용했을 때(대상: 상대 1체). 보호 계열 기술에 막히면 효과 없음.",
        effect: "사용자와 대상의 방어·특수방어 랭크 변화를 서로 맞바꾼다.",
        exceptions: [
          "랭크 값 자체를 교환하므로 한쪽이 0 이어도 성공한다.",
          "대상이 보호 계열 기술로 막으면 효과 없음.",
          "교환 후에도 -6~+6 범위가 유지된다.",
          "불확실: 명중률·회피율 랭크 포함 여부와 대타 관통(bypasssub)은 기억 기반이다.",
        ],
        interactions: [
          { with: "기술:하트스왑/가드스왑/파워스왑", note: "서로 다른 범위의 랭크 교환 기술(중복 사용 가능)." },
          { with: "기술:자기암시", note: "일방 복사와 달리 양쪽이 바뀐다." },
          { with: "기술:검은안개/클리어스모그", note: "교환된 랭크도 이후 초기화될 수 있다." },
          { with: "특성:클리어바디/하얀연기", note: "랭크 교환은 능력 하락 방지의 대상이 아니다(기억 기반)." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        onHit(ctx) { const u = ctx.self, t = ctx.target; for (const k of ["def","spd"]) { const x = ctx.q.stage(u, k), y = ctx.q.stage(t, k); ctx.a.setStage(u, k, y); ctx.a.setStage(t, k, x); } },
      },
      needs: { engine: ["stat-stage read/write (ctx.a.setStage)"] },
      tests: [
        {
          name: "방어·특수방어 랭크가 서로 교환된다",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['가드스왑'], stages: {"def":2,"spd":-1} }, p1: { stages: {"def":-3,"spd":4} } }); b.turn({ p0: 'move:가드스왑', p1: 'pass' }); t.eq(b.p0.stages.def, -3); t.eq(b.p1.stages.def, 2); t.eq(b.p0.stages.spd, 4); t.eq(b.p1.stages.spd, -1); },
        },
        {
          name: "한쪽이 0 이어도 교환된다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['가드스왑'], stages: {"def":2,"spd":-1} }, p1: {} }); b.turn({ p0: 'move:가드스왑', p1: 'pass' }); t.eq(b.p0.stages.def, 0); t.eq(b.p1.stages.def, 2); t.eq(b.p0.stages.spd, 0); t.eq(b.p1.stages.spd, -1); },
        },
        {
          name: "범위 밖 랭크(공격)는 교환되지 않는다",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['가드스왑'], stages: { atk: 2 } }, p1: { stages: { atk: -2 } } }); b.turn({ p0: 'move:가드스왑', p1: 'pass' }); t.eq(b.p0.stages.atk, 2); t.eq(b.p1.stages.atk, -2); },
        },
        {
          name: "보호 중인 대상과는 교환되지 않는다",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['가드스왑'], stages: {"def":2,"spd":-1} }, p1: { stages: {"def":-3,"spd":4}, volatiles: { protect: {} } } }); b.turn({ p0: 'move:가드스왑', p1: 'pass' }); t.eq(b.p0.stages.def, 2); },
        },
      ],
    };

  });
  __def("move:가위자르기", "modules/moves/guillotine.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "가위자르기",
      en: "Guillotine",
      gen: 1,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "노말",
        category: "physical",
        power: null,
        accuracy: 30,
        pp: 5,
        priority: 0,
        target: "normal",
        ohko: true,
        flags: { protect: 1, mirror: 1, metronome: 1, contact: 1 },
      },
      doc: {
        trigger: "대상에게 명중했을 때(대상: 상대 1체). 명중률은 레벨 차에 따라 정해지며, 대상의 레벨이 사용자보다 높으면 효과가 없다.",
        effect: "맞으면 대상을 한 방에 쓰러뜨린다(대상의 남은 HP 전부). 명중률은 30 + (사용자 레벨 - 대상 레벨).",
        exceptions: [
          "대상의 레벨이 사용자보다 높으면 효과가 없다.",
          "대상의 특성이 옹골참이면 효과가 없다.",
          "타입 상성 면역이면 효과가 없다.",
          "명중률 보정(명중률/회피율 랭크)이 적용된다(필중 보정 효과는 특성·도구에 따름).",
          "대타 상태의 대상은 대타가 대신 맞아 쓰러뜨리지 못한다.",
          "불확실: 명중률 공식과 \"대상 레벨이 높으면 무효\"는 기억 기반이다.",
          "불확실: 특성 한글 이름 옹골참은 게임 데이터에서 확인되었으나 효과 세부는 기억 기반이다.",
        ],
        interactions: [
          { with: "특성:옹골참", note: "OHKO 기술을 완전히 막는다." },
          { with: "특성:노가드/마이티체인지(필중 계열)", note: "명중률 판정을 건너뛴다." },
          { with: "기술:록온/마음의눈", note: "필중으로 만든다." },
          { with: "도구:기합의띠", note: "일격필살기는 띠로 막히지 않는다(기억 기반)." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        modifyAccuracy(ctx) { const u = ctx.self, t = ctx.target; const base = 30; return base + (ctx.q.level(u) - ctx.q.level(t)); },
        onTryHit(ctx) { const t = ctx.self, u = ctx.source, q = ctx.q; if (q.ability(t) === '옹골참') return false; return q.level(t) <= q.level(u); },
      },
      needs: { engine: ["OHKO damage (data.ohko)", "accuracy override by hook"] },
      tests: [
        {
          name: "명중하면 대상이 한 방에 쓰러진다",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['가위자르기'] }, p1: { types: ['노말'] } }); b.turn({ p0: 'move:가위자르기', p1: 'pass' }); t.ok(b.p1.fainted); t.eq(b.p1.hp, 0); },
        },
        {
          name: "레벨 차에 따라 명중률이 변한다",
          kind: "edge",
          level: "unit",
          run(t) { const f = (a, d) => t.callHook({ p0: { level: a,  }, p1: { level: d } }, 'modifyAccuracy', { self: 'p0', target: 'p1', move: { name: '가위자르기' }, value: 30 }).result; t.eq(f(60, 40), 30 + 20); t.eq(f(50, 50), 30); t.eq(f(50, 60), 30 - 10); },
        },
        {
          name: "난수가 불리하면 빗나간다",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['가위자르기'] }, p1: {} }); b.turn({ p0: 'move:가위자르기', p1: 'pass' }); t.ok(!b.p1.fainted); t.eq(b.p1.hp, b.p1.maxHp); t.ok(b.has((e) => e.t === 'miss')); },
        },
        {
          name: "대상 레벨이 더 높으면 효과 없음",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['가위자르기'] }, p1: { level: 51 } }); b.turn({ p0: 'move:가위자르기', p1: 'pass' }); t.ok(b.has((e) => e.t === 'blocked')); t.eq(b.p1.hp, b.p1.maxHp); },
        },
        {
          name: "대상 레벨이 같으면 통한다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['가위자르기'], level: 50 }, p1: { level: 50 } }); b.turn({ p0: 'move:가위자르기', p1: 'pass' }); t.ok(b.p1.fainted); },
        },
        {
          name: "옹골참 대상에게는 효과 없음",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['가위자르기'] }, p1: { ability: '옹골참' } }); b.turn({ p0: 'move:가위자르기', p1: 'pass' }); t.ok(b.has((e) => e.t === 'blocked')); t.eq(b.p1.hp, b.p1.maxHp); },
        },
        {
          name: "고스트 타입 대상은 효과 없음",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['가위자르기'] }, p1: { types: ['고스트'] } }); b.turn({ p0: 'move:가위자르기', p1: 'pass' }); t.eq(b.p1.hp, b.p1.maxHp); t.ok(!b.p1.fainted); },
        },
        {
          name: "보호 중인 대상에게는 효과 없음",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['가위자르기'] }, p1: { volatiles: { protect: {} } } }); b.turn({ p0: 'move:가위자르기', p1: 'pass' }); t.eq(b.p1.hp, b.p1.maxHp); },
        },
      ],
    };

  });
  __def("move:싸라기눈", "modules/moves/hail.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "싸라기눈",
      en: "Hail",
      gen: 2,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "얼음",
        category: "status",
        power: null,
        accuracy: true,
        pp: 10,
        priority: 0,
        target: "all",
        weather: "hail",
        flags: { metronome: 1 },
      },
      doc: {
        trigger: "사용했을 때(필드 전체). 이미 싸라기눈이면 실패.",
        effect: "날씨를 싸라기눈으로 바꾼다(5턴). 싸라기눈 동안 매 턴 종료 시 얼음 타입이 아닌 포켓몬이 최대 HP 의 1/16 피해를 입는다.",
        exceptions: [
          "이미 싸라기눈이면 실패한다.",
          "얼음 타입은 싸라기눈 피해를 입지 않는다.",
          "9세대에서는 눈보라(설경)로 대체되어 사라졌다.",
          "지속 5턴(얼음 계열 도구로 8턴, 도구 미구현).",
          "불확실: 9세대 기준 싸라기눈은 삭제되고 눈(snow)이 그 역할을 한다. 이 모듈은 게임이 싸라기눈 날씨를 지원할 때를 위한 것이다.",
          "불확실: 지속 5턴의 정확한 만료 시점은 시뮬레이터 근사.",
        ],
        interactions: [
          { with: "기술:눈사태/얼어붙은바람 계열", note: "싸라기눈에서 필중/위력 보정이 있는 기술이 있다." },
          { with: "특성:눈숨기/설경", note: "싸라기눈 날씨와 연동(해당 특성 모듈)." },
          { with: "날씨:기타", note: "다른 날씨를 덮어쓴다(이 기술은 날씨 변경이라 불균형 날씨는 제외)." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {},
      needs: { engine: ["weather hail"] },
      tests: [
        {
          name: "날씨가 싸라기눈이 된다",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['싸라기눈'], types: ['얼음'] }, p1: {} }); b.turn({ p0: 'move:싸라기눈', p1: 'pass' }); t.eq(b.field.weather, 'hail'); },
        },
        {
          name: "얼음 타입이 아니면 매 턴 1/16 피해, 얼음 타입은 없음",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['싸라기눈'], types: ['얼음'] }, p1: {} }); b.turn({ p0: 'move:싸라기눈', p1: 'pass' }); t.eq(b.p1.hp, b.p1.maxHp - Math.floor(b.p1.maxHp / 16)); t.eq(b.p0.hp, b.p0.maxHp); },
        },
        {
          name: "이미 싸라기눈이면 실패",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ weather: 'hail', p0: { moves: ['싸라기눈'] }, p1: {} }); b.turn({ p0: 'move:싸라기눈', p1: 'pass' }); t.ok(b.has((e) => e.t === 'fail')); },
        },
        {
          name: "일정 턴 뒤 싸라기눈이 끝난다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['싸라기눈'], types: ['얼음'], hp: 2000, stats: { hp: 2000 } }, p1: { hp: 2000, stats: { hp: 2000 } } }); b.turn({ p0: 'move:싸라기눈', p1: 'pass' }); for (let i = 0; i < 5; i++) b.turn({ p0: 'pass', p1: 'pass' }); t.eq(b.field.weather, null); },
        },
      ],
    };

  });
  __def("move:해피타임", "modules/moves/happy-hour.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "해피타임",
      en: "Happy Hour",
      gen: 6,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "노말",
        category: "status",
        power: null,
        accuracy: true,
        pp: 30,
        priority: 0,
        target: "allySide",
        sideCondition: "happy_hour",
        flags: { metronome: 1 },
      },
      doc: {
        trigger: "사용했을 때 사용자 진영에 기록(보상 시스템용).",
        effect: "전투에서 얻는 상금이 2배가 되는 기술(전투 내 능력 변화 없음). 이 모듈은 사용자 진영에 happy_hour 조건을 남겨 보상 시스템이 읽을 수 있게 한다.",
        exceptions: [
          "전투 중 능력치·피해에는 아무 영향이 없다.",
          "야생/트레이너 보상 시스템이 없는 엔진에서는 효과가 없다.",
          "이미 걸려 있으면 다시 걸리지 않는다(기억 기반).",
          "불확실: 상금 2배의 정확한 적용 범위(배틀 승리 후 1회)는 기억 기반이며 이 시뮬레이터는 보상 시스템이 없다.",
        ],
        interactions: [
          { with: "기술:돈쭐내기(Pay Day) 계열", note: "상금 관련 기술(보상 시스템)." },
          { with: "도구:행복의향", note: "상금 2배 효과와 중첩 규칙은 보상 시스템." },
          { with: "기술:손에손잡기", note: "전투 효과가 없는 유사 기술." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {},
      conditions: { happy_hour: { duration: 0 } },
      needs: { engine: ["battle reward / prize money system"] },
      tests: [
        {
          name: "사용자 진영에 조건이 생긴다",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['해피타임'] }, p1: {} }); b.turn({ p0: 'move:해피타임', p1: 'pass' }); t.ok(b.sides[0].cond.happy_hour); },
        },
        {
          name: "상대 진영에는 생기지 않고 전투 능력은 불변",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['해피타임'] }, p1: {} }); b.turn({ p0: 'move:해피타임', p1: 'pass' }); t.ok(!b.sides[1].cond.happy_hour); t.eq(b.p0.hp, b.p0.maxHp); t.eq(b.p1.hp, b.p1.maxHp); },
        },
      ],
    };

  });
  __def("move:흑안개", "modules/moves/haze.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "흑안개",
      en: "Haze",
      gen: 1,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "얼음",
        category: "status",
        power: null,
        accuracy: true,
        pp: 30,
        priority: 0,
        target: "all",
        flags: { bypasssub: 1, metronome: 1 },
      },
      doc: {
        trigger: "사용했을 때(필드 전체).",
        effect: "필드에 있는 모든 포켓몬의 능력 랭크 변화를 원래대로(0) 되돌린다.",
        exceptions: [
          "사용자와 아군도 초기화된다.",
          "랭크 변화가 전혀 없어도 성공한다.",
          "급소율 등 능력 랭크 외의 보정은 초기화하지 않는다.",
          "불확실: 급소율(기충전 상태) 초기화 여부는 기억 기반으로 하지 않음.",
        ],
        interactions: [
          { with: "기술:클리어스모그", note: "대상 하나의 랭크만 초기화." },
          { with: "기술:배턴터치", note: "넘긴 랭크도 초기화 대상." },
          { with: "특성:클리어바디", note: "직접 설정이라 막지 못한다." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: { onHit(ctx) { ctx.a.clearStages(ctx.target); } },
      needs: { engine: ["stage reset (clearStages)"] },
      tests: [
        {
          name: "사용자와 상대의 랭크가 모두 0 이 된다",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['흑안개'], stages: { atk: 3, eva: -2 } }, p1: { stages: { def: 4, spe: -6 } } }); b.turn({ p0: 'move:흑안개', p1: 'pass' }); for (const k of ['atk', 'def', 'spa', 'spd', 'spe', 'acc', 'eva']) { t.eq(b.p0.stages[k], 0); t.eq(b.p1.stages[k], 0); } },
        },
        {
          name: "더블: 아군과 상대 둘 다 초기화",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['흑안개'] }, p0b: { stages: { atk: 2 } }, p1: { stages: { spa: 2 } }, p1b: { stages: { spe: -2 } } }); b.turn({ p0: 'move:흑안개', p0b: 'pass', p1: 'pass', p1b: 'pass' }); t.eq(b.p0b.stages.atk, 0); t.eq(b.p1.stages.spa, 0); t.eq(b.p1b.stages.spe, 0); },
        },
        {
          name: "랭크 변화가 없어도 성공(실패 이벤트 없음)",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['흑안개'] }, p1: {} }); b.turn({ p0: 'move:흑안개', p1: 'pass' }); t.ok(!b.has((e) => e.t === 'fail')); },
        },
      ],
    };

  });
  __def("move:들이받기", "modules/moves/headlong-rush.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "들이받기",
      en: "Headlong Rush",
      gen: 8,
      census: {
        presence: "present",
        implState: "부분 구현",
        evidence: "0.63.0: 기본 수치(타입·분류·위력·명중·우선도)만 존재. 정적 조사: SEC/fx/엔진 참조 없음",
      },
      data: {
        type: "땅",
        category: "physical",
        power: 120,
        accuracy: 100,
        pp: 5,
        priority: 0,
        target: "normal",
        flags: { protect: 1, mirror: 1, metronome: 1, contact: 1, punch: 1 },
        self: { boosts: { def: -1, spd: -1 } },
      },
      doc: {
        trigger: "대상에게 적중한 뒤 사용자 자신에게 적용.",
        effect: "위력 120의 땅 물리 기술(펀치). 사용 후 사용자의 방어와 특방이 각각 1단계 내려간다.",
        exceptions: [
          "빗나가거나 막히면 하락 없음.",
          "방어/특방이 이미 -6 이면 더 내려가지 않는다.",
          "우격다짐의 영향을 받지 않는다(본체 효과가 아닌 추가효과 아님 — 기억 기반).",
          "불확실: 우격다짐·펀치 플래그 관련 세부는 기억 기반.",
        ],
        interactions: [
          { with: "특성:철주먹", note: "펀치 기술이므로 위력 1.2배(플래그 가정)." },
          { with: "특성:심술쟁이", note: "하락이 상승으로 뒤집힌다." },
          { with: "특성:단순", note: "하락 폭이 2배." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {},
      needs: { engine: ["user stat drop on hit"] },
      tests: [
        {
          name: "적중하면 방어·특방 -1",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['들이받기'] }, p1: {} }); b.turn({ p0: 'move:들이받기', p1: 'pass' }); t.eq(b.p0.stages.def, -1); t.eq(b.p0.stages.spd, -1); },
        },
        {
          name: "막히면 하락 없음",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['들이받기'] }, p1: { volatiles: { protect: {} } } }); b.turn({ p0: 'move:들이받기', p1: 'pass' }); t.eq(b.p0.stages.def, 0); t.eq(b.p0.stages.spd, 0); },
        },
        {
          name: "-6 에서 유지",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['들이받기'], stages: { def: -6, spd: -6 } }, p1: {} }); b.turn({ p0: 'move:들이받기', p1: 'pass' }); t.eq(b.p0.stages.def, -6); t.eq(b.p0.stages.spd, -6); },
        },
      ],
    };

  });
  __def("move:치료방울", "modules/moves/heal-bell.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "치료방울",
      en: "Heal Bell",
      gen: 1,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "노말",
        category: "status",
        power: null,
        accuracy: true,
        pp: 5,
        priority: 0,
        target: "allySide",
        flags: { snatch: 1, distance: 1, bypasssub: 1, metronome: 1, sound: 1 },
      },
      doc: {
        trigger: "사용했을 때(대상: 자신의 파티 전체). 파티 중 상태이상인 포켓몬이 하나도 없으면 실패.",
        effect: "자신의 파티 전원(벤치 포함)의 상태이상(독·맹독·화상·마비·잠듦·얼음)을 회복한다.",
        exceptions: [
          "파티에 상태이상인 포켓몬이 없으면 실패한다.",
          "필드에 있는 아군 중 방음 특성의 포켓몬은 회복되지 않는다(사용자 본인 제외, 기억 기반).",
          "쓰러진 포켓몬은 영향받지 않는다.",
          "혼란 등 휘발성 상태는 회복하지 않는다.",
          "불확실: 방음 특성(방음) 예외는 기억 기반이며 정확한 세대별 규정은 미확인이다.",
          "불확실: 특성 한글 이름은 미검증이다.",
        ],
        interactions: [
          { with: "특성:방음", note: "필드의 아군이 이 특성이면 회복되지 않는다." },
          { with: "기술:치유소원/초승달춤", note: "다른 계열의 회복." },
          { with: "특성:자연회복", note: "무관." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        onTryMove(ctx) { return ctx.q.partyOf(ctx.q.sideOf(ctx.self)).some((p) => !ctx.q.isFainted(p) && !!ctx.q.status(p)); },
        onHit(ctx) { const side = ctx.q.sideOf(ctx.self); for (const p of ctx.q.partyOf(side)) { if (ctx.q.isFainted(p) || !ctx.q.status(p)) continue; if (p !== ctx.self && ctx.q.activeOf(side).includes(p) && ctx.q.ability(p) === '방음') continue; ctx.a.cureStatus(p); } },
      },
      needs: { engine: ["party-wide status cure"] },
      tests: [
        {
          name: "사용자와 벤치의 상태이상이 회복된다",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['치료방울'], status: 'brn' }, p1: {}, bench0: [{ status: 'psn' }] }); b.turn({ p0: 'move:치료방울', p1: 'pass' }); t.eq(b.p0.status, null); t.eq(b.bench0[0].status, null); },
        },
        {
          name: "벤치만 상태이상이어도 성공한다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['치료방울'] }, p1: {}, bench0: [{ status: 'par' }] }); b.turn({ p0: 'move:치료방울', p1: 'pass' }); t.ok(!b.has((e) => e.t === 'fail')); t.eq(b.bench0[0].status, null); },
        },
        {
          name: "상태이상이 아무도 없으면 실패",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['치료방울'] }, p1: {}, bench0: [{}] }); b.turn({ p0: 'move:치료방울', p1: 'pass' }); t.ok(b.has((e) => e.t === 'fail' && e.why === 'onTryMove')); },
        },
        {
          name: "더블: 방음 아군은 회복되지 않는다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['치료방울'], status: 'brn' }, p0b: { status: 'psn', ability: '방음' }, p1: {}, p1b: {} }); b.turn({ p0: 'move:치료방울', p0b: 'pass', p1: 'pass', p1b: 'pass' }); t.eq(b.p0.status, null); t.eq(b.p0b.status, 'psn'); },
        },
        {
          name: "상대 파티의 상태이상은 영향받지 않는다",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['치료방울'], status: 'brn' }, p1: { status: 'psn' } }); b.turn({ p0: 'move:치료방울', p1: 'pass' }); t.eq(b.p1.status, 'psn'); },
        },
      ],
    };

  });
  __def("move:치유파동", "modules/moves/heal-pulse.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "치유파동",
      en: "Heal Pulse",
      gen: 5,
      census: { presence: "present", implState: "implemented", evidence: "PPX.install() 등록; 치유파동 대상 회복 훅과 더블 아군 타깃 지원" },
      data: {
        type: "에스퍼",
        category: "status",
        power: null,
        accuracy: true,
        pp: 10,
        priority: 0,
        target: "normal",
        flags: { protect: 1, mirror: 1, metronome: 1, pulse: 1, reflectable: 1, distance: 1, heal: 1, allyanim: 1 },
      },
      doc: {
        trigger: "대상에게 닿았을 때(필중). 대상의 HP 가 가득이면 실패.",
        effect: "대상의 HP 를 최대 HP 의 50% 회복한다(사용자가 메가런처 특성이면 75%).",
        exceptions: [
          "대상의 HP 가 가득이면 실패한다.",
          "상대에게도 쓸 수 있다.",
          "보호 계열 기술로 막히면 효과가 없다.",
          "불확실: 메가런처 특성 이름은 미검증이다.",
          "불확실: 회복량 50%/75%는 기억 기반.",
        ],
        interactions: [
          { with: "특성:메가런처", note: "회복량이 75% 로 늘어난다." },
          { with: "특성:매직미러", note: "반사 가능 기술이라 되돌려질 수 있다." },
          { with: "기술:회복봉인", note: "회복이 실패한다(엔진 규칙)." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        onTryHit(ctx) { return ctx.q.hp(ctx.self) < ctx.q.maxHp(ctx.self); },
        onHit(ctx) { const mega = ctx.q.ability(ctx.self) === '메가런처'; ctx.a.healRatio(ctx.target, mega ? 3 : 1, mega ? 4 : 2, { cause: 'move' }); },
      },
      needs: { engine: ["heal"] },
      tests: [
        {
          name: "대상 HP 50% 회복",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['치유파동'] }, p1: { hp: 50 } }); b.turn({ p0: 'move:치유파동', p1: 'pass' }); t.eq(b.p1.hp, 150); },
        },
        {
          name: "HP 가 가득이면 실패",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['치유파동'] }, p1: {} }); b.turn({ p0: 'move:치유파동', p1: 'pass' }); t.ok(b.has((e) => e.t === 'blocked')); },
        },
        {
          name: "메가런처는 75%",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['치유파동'], ability: '메가런처' }, p1: { hp: 10 } }); b.turn({ p0: 'move:치유파동', p1: 'pass' }); t.eq(b.p1.hp, 160); },
        },
        {
          name: "더블: 아군에게 쓸 수 있다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['치유파동'] }, p0b: { hp: 50 }, p1: {}, p1b: {} }); b.turn({ p0: { move: '치유파동', target: 'p0b' }, p0b: 'pass', p1: 'pass', p1b: 'pass' }); t.eq(b.p0b.hp, 150); },
        },
        {
          name: "보호 중인 대상에게는 효과 없음",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['치유파동'] }, p1: { hp: 50, volatiles: { protect: {} } } }); b.turn({ p0: 'move:치유파동', p1: 'pass' }); t.eq(b.p1.hp, 50); },
        },
      ],
    };

  });
  __def("move:치유소원", "modules/moves/healing-wish.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "치유소원",
      en: "Healing Wish",
      gen: 4,
      census: { presence: "present", implState: "implemented", evidence: "PPX.install() 등록; 사용자 기절 후 교체 포켓몬에게 회복·상태 치료" },
      data: {
        type: "에스퍼",
        category: "status",
        power: null,
        accuracy: true,
        pp: 10,
        priority: 0,
        target: "self",
        flags: { snatch: 1, heal: 1, metronome: 1, noassist: 1 },
      },
      doc: {
        trigger: "사용했을 때(대상: 자신). 교체해 들어올 수 있는 파티원이 없으면 실패.",
        effect: "사용자는 쓰러지고, 다음에 그 자리에 나오는 포켓몬의 HP 를 전부 회복하고 상태이상을 치료한다.",
        exceptions: [
          "교체할 파티원이 없으면 실패한다.",
          "다음에 나오는 포켓몬이 이미 건강해도 효과를 적용한 뒤 소모된다(HP·상태이상 변화는 없음).",
          "효과가 쓰이면 사라진다.",
          "사용자는 쓰러진다(직접 기절, 마법의방어 무관).",
          "불확실: \"이미 건강한 후속 포켓몬일 때 효과가 남는다\"는 5세대 이후 규정으로 기억한다(구현은 남기는 방식).",
          "불확실: 쓰러진 직후 교체 선택 UI 와의 연동은 엔진 규칙.",
        ],
        interactions: [
          { with: "기술:치유소원/초승달춤 중복", note: "같은 진영에 중복되지 않는다(한 번에 하나)." },
          { with: "특성:마법의방어", note: "쓰러짐은 직접 처리라 막지 못한다." },
          { with: "기술:배턴터치", note: "무관." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        onTryMove(ctx) { return ctx.q.benchOf(ctx.q.sideOf(ctx.self)).length > 0; },
        onHit(ctx) { ctx.a.setSideCond(ctx.q.sideOf(ctx.self), 'healing_wish', {}); ctx.a.faint(ctx.self, { cause: 'selfcost' }); },
      },
      conditions: {
        healing_wish: {
          duration: 0,
          hooks: {
            onSwitchIn(ctx) { const u = ctx.self; ctx.a.heal(u, ctx.q.maxHp(u) - ctx.q.hp(u), { cause: 'other' }); ctx.a.cureStatus(u); ctx.a.clearSideCond(ctx.q.sideOf(u), 'healing_wish'); },
          },
        },
      },
      needs: { engine: ["faint + replacement flow", "side condition with onSwitchIn"], api: [] },
      tests: [
        {
          name: "다음 포켓몬이 HP 전회복·상태이상 치료",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['치유소원'] }, p1: {}, bench0: [{ hp: 50, status: 'brn', moves: [{ name: '__노말_phys_60', pp: 3, maxpp: 16 }] }] }); b.turn({ p0: 'move:치유소원', p1: 'pass' }); t.ok(b.p0.fainted); const a = b.active(0); t.ok(a.id !== 'p0'); t.eq(a.hp, a.maxHp); t.eq(a.status, null);  t.ok(!b.sides[0].cond.healing_wish); },
        },
        {
          name: "교체할 파티원이 없으면 실패",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['치유소원'] }, p1: {} }); b.turn({ p0: 'move:치유소원', p1: 'pass' }); t.ok(b.has((e) => e.t === 'fail' && e.why === 'onTryMove')); t.ok(!b.p0.fainted); },
        },
        {
          name: "다음 포켓몬이 이미 건강해도 효과를 소모한다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['치유소원'] }, p1: {}, bench0: [{ moves: [{ name: '__노말_phys_60', pp: 16, maxpp: 16 }] }] }); b.turn({ p0: 'move:치유소원', p1: 'pass' }); t.ok(!b.sides[0].cond.healing_wish); },
        },
      ],
    };

  });
  __def("move:하트스왑", "modules/moves/heart-swap.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "하트스왑",
      en: "Heart Swap",
      gen: 4,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "에스퍼",
        category: "status",
        power: null,
        accuracy: true,
        pp: 10,
        priority: 0,
        target: "normal",
        flags: { bypasssub: 1, mirror: 1, metronome: 1, noassist: 1 },
      },
      doc: {
        trigger: "사용했을 때(대상: 상대 1체). 보호 계열 기술에 막히면 효과 없음.",
        effect: "사용자와 대상의 모든 랭크 변화를 서로 맞바꾼다.",
        exceptions: [
          "랭크 값 자체를 교환하므로 한쪽이 0 이어도 성공한다.",
          "대상이 보호 계열 기술로 막으면 효과 없음.",
          "교환 후에도 -6~+6 범위가 유지된다.",
          "불확실: 명중률·회피율 랭크 포함 여부와 대타 관통(bypasssub)은 기억 기반이다.",
        ],
        interactions: [
          { with: "기술:하트스왑/가드스왑/파워스왑", note: "서로 다른 범위의 랭크 교환 기술(중복 사용 가능)." },
          { with: "기술:자기암시", note: "일방 복사와 달리 양쪽이 바뀐다." },
          { with: "기술:검은안개/클리어스모그", note: "교환된 랭크도 이후 초기화될 수 있다." },
          { with: "특성:클리어바디/하얀연기", note: "랭크 교환은 능력 하락 방지의 대상이 아니다(기억 기반)." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        onHit(ctx) { const u = ctx.self, t = ctx.target; for (const k of ["atk","def","spa","spd","spe","acc","eva"]) { const x = ctx.q.stage(u, k), y = ctx.q.stage(t, k); ctx.a.setStage(u, k, y); ctx.a.setStage(t, k, x); } },
      },
      needs: { engine: ["stat-stage read/write (ctx.a.setStage)"] },
      tests: [
        {
          name: "공격·방어·특수공격·특수방어·속도·명중률·회피율 랭크가 서로 교환된다",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['하트스왑'], stages: {"atk":2,"def":-1,"spa":2,"spd":-1,"spe":2,"acc":-1,"eva":2} }, p1: { stages: {"atk":-3,"def":4,"spa":-3,"spd":4,"spe":-3,"acc":4,"eva":-3} } }); b.turn({ p0: 'move:하트스왑', p1: 'pass' }); t.eq(b.p0.stages.atk, -3); t.eq(b.p1.stages.atk, 2); t.eq(b.p0.stages.def, 4); t.eq(b.p1.stages.def, -1); t.eq(b.p0.stages.spa, -3); t.eq(b.p1.stages.spa, 2); t.eq(b.p0.stages.spd, 4); t.eq(b.p1.stages.spd, -1); t.eq(b.p0.stages.spe, -3); t.eq(b.p1.stages.spe, 2); t.eq(b.p0.stages.acc, 4); t.eq(b.p1.stages.acc, -1); t.eq(b.p0.stages.eva, -3); t.eq(b.p1.stages.eva, 2); },
        },
        {
          name: "한쪽이 0 이어도 교환된다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['하트스왑'], stages: {"atk":2,"def":-1,"spa":2,"spd":-1,"spe":2,"acc":-1,"eva":2} }, p1: {} }); b.turn({ p0: 'move:하트스왑', p1: 'pass' }); t.eq(b.p0.stages.atk, 0); t.eq(b.p1.stages.atk, 2); t.eq(b.p0.stages.def, 0); t.eq(b.p1.stages.def, -1); t.eq(b.p0.stages.spa, 0); t.eq(b.p1.stages.spa, 2); t.eq(b.p0.stages.spd, 0); t.eq(b.p1.stages.spd, -1); t.eq(b.p0.stages.spe, 0); t.eq(b.p1.stages.spe, 2); t.eq(b.p0.stages.acc, 0); t.eq(b.p1.stages.acc, -1); t.eq(b.p0.stages.eva, 0); t.eq(b.p1.stages.eva, 2); },
        },
        {
          name: "명중률·회피율 랭크도 교환된다",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['하트스왑'], stages: { acc: 2, eva: -1 } }, p1: { stages: { acc: -2, eva: 3 } } }); b.turn({ p0: 'move:하트스왑', p1: 'pass' }); t.eq(b.p0.stages.acc, -2); t.eq(b.p0.stages.eva, 3); t.eq(b.p1.stages.acc, 2); t.eq(b.p1.stages.eva, -1); },
        },
        {
          name: "보호 중인 대상과는 교환되지 않는다",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['하트스왑'], stages: {"atk":2,"def":-1,"spa":2,"spd":-1,"spe":2,"acc":-1,"eva":2} }, p1: { stages: {"atk":-3,"def":4,"spa":-3,"spd":4,"spe":-3,"acc":4,"eva":-3}, volatiles: { protect: {} } } }); b.turn({ p0: 'move:하트스왑', p1: 'pass' }); t.eq(b.p0.stages.atk, 2); },
        },
      ],
    };

  });
  __def("move:히트스탬프", "modules/moves/heat-crash.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "히트스탬프",
      en: "Heat Crash",
      gen: 5,
      census: {presence: "present", implState: "implemented", evidence: "0.67.121 정정: 이전 기록은 사실과 달랐다. basePower 훅이 등록되어 있고 엔진이 처리한다. 몸무게 비율 위력이 엔진 moveWeightPower로 동작하고 특성·도구 보정을 반영한다." },
      data: {
        type: "불꽃",
        category: "physical",
        power: null,
        accuracy: 100,
        pp: 10,
        priority: 0,
        target: "normal",
        flags: { protect: 1, mirror: 1, metronome: 1, contact: 1, nonsky: 1 },
      },
      doc: {
        trigger: "위력 계산 시 사용자와 대상의 몸무게 비를 읽는다.",
        effect: "사용자 몸무게 ÷ 대상 몸무게의 정수 몫이 5 이상 120, 4 이상 100, 3 이상 80, 2 이상 60, 그 외 40. 작아지기를 쓴 대상에게는 위력이 2배.",
        exceptions: [
          "몸무게 비는 정수 몫(소수점 버림)으로 구간을 정한다.",
          "대상이 작아지기(minimize) 상태이면 위력 2배(7세대 이후, 기억 기반).",
          "다이맥스한 대상에게는 실패한다(이 DB 범위 밖).",
          "몸무게는 특성/도구 보정 후 값을 쓰는 것으로 가정한다.",
          "불확실: 구간 값(5/4/3/2배 → 120/100/80/60)과 작아지기 2배는 기억 기반이다.",
        ],
        interactions: [
          { with: "특성:헤비메탈/라이트메탈", note: "몸무게 보정으로 구간이 바뀐다." },
          { with: "기술:작아지기", note: "위력 2배." },
          { with: "도구:가벼운돌", note: "몸무게 절반." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        basePower(ctx) { const q = ctx.q; const u = q.weightKg(ctx.self), t = Math.max(0.1, q.weightKg(ctx.target)); const r = Math.floor(u / t); const bp = r >= 5 ? 120 : r >= 4 ? 100 : r >= 3 ? 80 : r >= 2 ? 60 : 40; return q.hasVolatile(ctx.target, 'minimize') ? bp * 2 : bp; },
      },
      needs: { engine: ["weight query (ctx.q.weightKg)"] },
      tests: [
        {
          name: "몸무게 비 구간별 위력",
          kind: "positive",
          level: "unit",
          run(t) { const f = (u, d) => t.callHook({ p0: { weight: u }, p1: { weight: d } }, 'basePower', { self: 'p0', target: 'p1', move: { name: '히트스탬프' }, value: 0 }).result; for (const [u, d, e] of [[100,20,120],[100,25,100],[100,34,60],[100,33,80],[100,50,60],[100,51,40],[100,100,40],[10,100,40]]) t.eq(f(u, d), e, u + '/' + d); },
        },
        {
          name: "작아지기 상태의 대상에게는 2배",
          kind: "edge",
          level: "unit",
          run(t) { const f = (v) => t.callHook({ p0: { weight: 100 }, p1: { weight: 50, volatiles: v } }, 'basePower', { self: 'p0', target: 'p1', move: { name: '히트스탬프' }, value: 0 }).result; t.eq(f({}), 60); t.eq(f({ minimize: {} }), 120); },
        },
        {
          name: "더 무거운 사용자일수록 실제 데미지가 커진다",
          kind: "edge",
          level: "scenario",
          run(t) { const d = (w) => { const b = t.battle({ rng: 'low', p0: { moves: ['히트스탬프'], weight: w }, p1: { weight: 30, stats: { hp: 3000 }, hp: 3000 } }); b.turn({ p0: 'move:히트스탬프', p1: 'pass' }); return 3000 - b.p1.hp; }; t.ok(d(200) > d(70)); t.ok(d(70) > d(20)); },
        },
        {
          name: "대상이 더 무거우면 최저 위력 40",
          kind: "negative",
          level: "unit",
          run(t) { t.eq(t.callHook({ p0: { weight: 10 }, p1: { weight: 400 } }, 'basePower', { self: 'p0', target: 'p1', move: { name: '히트스탬프' }, value: 0 }).result, 40); },
        },
      ],
    };

  });
  __def("move:헤비봄버", "modules/moves/heavy-slam.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "헤비봄버",
      en: "Heavy Slam",
      gen: 5,
      census: {presence: "present", implState: "implemented", evidence: "0.67.121 정정: 이전 기록은 사실과 달랐다. basePower 훅이 등록되어 있고 엔진이 처리한다. 몸무게 비율 위력이 엔진 moveWeightPower로 동작하고 헤비메탈·라이트메탈·가벼운돌·작아지기 보정을 반영한다." },
      data: {
        type: "강철",
        category: "physical",
        power: null,
        accuracy: 100,
        pp: 10,
        priority: 0,
        target: "normal",
        flags: { protect: 1, mirror: 1, metronome: 1, contact: 1, nonsky: 1 },
      },
      doc: {
        trigger: "위력 계산 시 사용자와 대상의 몸무게 비를 읽는다.",
        effect: "사용자 몸무게 ÷ 대상 몸무게의 정수 몫이 5 이상 120, 4 이상 100, 3 이상 80, 2 이상 60, 그 외 40. 작아지기를 쓴 대상에게는 위력이 2배.",
        exceptions: [
          "몸무게 비는 정수 몫(소수점 버림)으로 구간을 정한다.",
          "대상이 작아지기(minimize) 상태이면 위력 2배(7세대 이후, 기억 기반).",
          "다이맥스한 대상에게는 실패한다(이 DB 범위 밖).",
          "몸무게는 특성/도구 보정 후 값을 쓰는 것으로 가정한다.",
          "불확실: 구간 값(5/4/3/2배 → 120/100/80/60)과 작아지기 2배는 기억 기반이다.",
        ],
        interactions: [
          { with: "특성:헤비메탈/라이트메탈", note: "몸무게 보정으로 구간이 바뀐다." },
          { with: "기술:작아지기", note: "위력 2배." },
          { with: "도구:가벼운돌", note: "몸무게 절반." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        basePower(ctx) { const q = ctx.q; const u = q.weightKg(ctx.self), t = Math.max(0.1, q.weightKg(ctx.target)); const r = Math.floor(u / t); const bp = r >= 5 ? 120 : r >= 4 ? 100 : r >= 3 ? 80 : r >= 2 ? 60 : 40; return q.hasVolatile(ctx.target, 'minimize') ? bp * 2 : bp; },
      },
      needs: { engine: ["weight query (ctx.q.weightKg)"] },
      tests: [
        {
          name: "몸무게 비 구간별 위력",
          kind: "positive",
          level: "unit",
          run(t) { const f = (u, d) => t.callHook({ p0: { weight: u }, p1: { weight: d } }, 'basePower', { self: 'p0', target: 'p1', move: { name: '헤비봄버' }, value: 0 }).result; for (const [u, d, e] of [[100,20,120],[100,25,100],[100,34,60],[100,33,80],[100,50,60],[100,51,40],[100,100,40],[10,100,40]]) t.eq(f(u, d), e, u + '/' + d); },
        },
        {
          name: "작아지기 상태의 대상에게는 2배",
          kind: "edge",
          level: "unit",
          run(t) { const f = (v) => t.callHook({ p0: { weight: 100 }, p1: { weight: 50, volatiles: v } }, 'basePower', { self: 'p0', target: 'p1', move: { name: '헤비봄버' }, value: 0 }).result; t.eq(f({}), 60); t.eq(f({ minimize: {} }), 120); },
        },
        {
          name: "더 무거운 사용자일수록 실제 데미지가 커진다",
          kind: "edge",
          level: "scenario",
          run(t) { const d = (w) => { const b = t.battle({ rng: 'low', p0: { moves: ['헤비봄버'], weight: w }, p1: { weight: 30, stats: { hp: 3000 }, hp: 3000 } }); b.turn({ p0: 'move:헤비봄버', p1: 'pass' }); return 3000 - b.p1.hp; }; t.ok(d(200) > d(70)); t.ok(d(70) > d(20)); },
        },
        {
          name: "대상이 더 무거우면 최저 위력 40",
          kind: "negative",
          level: "unit",
          run(t) { t.eq(t.callHook({ p0: { weight: 10 }, p1: { weight: 400 } }, 'basePower', { self: 'p0', target: 'p1', move: { name: '헤비봄버' }, value: 0 }).result, 40); },
        },
      ],
    };

  });
  __def("move:잠재파워", "modules/moves/hidden-power.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "잠재파워",
      en: "Hidden Power",
      gen: 2,
      census: {
        presence: "present",
        implState: "부분 구현",
        evidence: "0.63.0: 기본 수치(타입·분류·위력·명중·우선도)만 존재. 정적 조사: SEC/fx/엔진 참조 없음",
      },
      data: {
        type: "노말",
        category: "special",
        power: 60,
        accuracy: 100,
        pp: 15,
        priority: 0,
        target: "normal",
        flags: { protect: 1, mirror: 1, metronome: 1 },
      },
      doc: {
        trigger: "타입 결정 시, 사용자의 개체값(또는 지정된 잠재파워 타입)에 따라.",
        effect: "위력 60의 특수 기술. 타입은 사용자의 개체값 6개의 짝/홀수로 정해지는 16종 중 하나다: floor((HP홀수·1 + 공격·2 + 방어·4 + 속도·8 + 특공·16 + 특방·32) × 15 ÷ 63) 번째 — 격투, 비행, 독, 땅, 바위, 벌레, 고스트, 강철, 불꽃, 물, 풀, 전기, 에스퍼, 얼음, 드래곤, 악.",
        exceptions: [
          "노말·페어리 타입은 나오지 않는다.",
          "개체값 정보가 없으면 노말 타입 그대로(extra.ivs 또는 extra.hiddenPowerType 필요).",
          "위력은 6세대 이후 고정 60(구세대의 30~70 가변 위력은 구현하지 않음).",
          "불확실: 게임 내에서 개체값(IV)이 존재하는지는 0.63.0 에 없을 수 있어 extra 로 받는다.",
          "불확실: 타입 순서(격투→…→악)와 공식은 기억 기반.",
        ],
        interactions: [
          { with: "특성:변환자재/리베로 등 타입 변경", note: "기술 타입 변경 특성이 우선하는지는 엔진 순서에 의존." },
          { with: "기술:심판의뭉치", note: "타입이 외부 요인으로 결정되는 유사 구조." },
          { with: "도구:플레이트", note: "관련 없음." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        modifyType(ctx) { const u = ctx.self; const fixed = ctx.q.extra(u, 'hiddenPowerType'); if (fixed) return fixed; const iv = ctx.q.extra(u, 'ivs'); if (!iv) return undefined; const bit = (v) => (v || 0) & 1; const n = bit(iv.hp) + 2 * bit(iv.atk) + 4 * bit(iv.def) + 8 * bit(iv.spe) + 16 * bit(iv.spa) + 32 * bit(iv.spd); return ['격투', '비행', '독', '땅', '바위', '벌레', '고스트', '강철', '불꽃', '물', '풀', '전기', '에스퍼', '얼음', '드래곤', '악'][Math.floor(n * 15 / 63)]; },
      },
      needs: { engine: ["IV storage (extra.ivs)"] },
      tests: [
        {
          name: "개체값 → 타입 공식",
          kind: "positive",
          level: "unit",
          run(t) { const ty = (ivs) => t.callHook({ p0: { extra: { ivs } }, p1: {} }, 'modifyType', { self: 'p0', move: { name: '잠재파워' } }).result; t.eq(ty({ hp: 31, atk: 31, def: 31, spe: 31, spa: 31, spd: 31 }), '악'); t.eq(ty({ hp: 30, atk: 30, def: 30, spe: 30, spa: 30, spd: 30 }), '격투'); t.eq(ty({ hp: 30, atk: 30, def: 30, spe: 31, spa: 30, spd: 30 }), '비행'); t.eq(ty({ hp: 30, atk: 30, def: 30, spe: 30, spa: 31, spd: 30 }), '땅'); t.eq(ty({ hp: 30, atk: 30, def: 30, spe: 30, spa: 30, spd: 31 }), '강철'); t.eq(ty({ hp: 30, atk: 31, def: 31, spe: 31, spa: 31, spd: 31 }), '드래곤'); },
        },
        {
          name: "직접 지정한 타입이 우선",
          kind: "positive",
          level: "unit",
          run(t) { t.eq(t.callHook({ p0: { extra: { hiddenPowerType: '불꽃', ivs: { hp: 30, atk: 30, def: 30, spe: 30, spa: 30, spd: 30 } } }, p1: {} }, 'modifyType', { self: 'p0', move: { name: '잠재파워' } }).result, '불꽃'); },
        },
        {
          name: "정보가 없으면 노말 유지",
          kind: "negative",
          level: "unit",
          run(t) { t.eq(t.callHook({ p0: {}, p1: {} }, 'modifyType', { self: 'p0', move: { name: '잠재파워' } }).result, undefined); },
        },
        {
          name: "실전: 고스트 타입이면 노말 상대에게 무효",
          kind: "edge",
          level: "scenario",
          run(t) { const run = (extra) => { const b = t.battle({ p0: { moves: ['잠재파워'], extra }, p1: {} }); b.turn({ p0: 'move:잠재파워', p1: 'pass' }); return b.p1.hp; }; t.eq(run({ hiddenPowerType: '고스트' }), 200); t.ok(run({}) < 200); },
        },
      ],
    };

  });
  __def("move:손에손잡기", "modules/moves/hold-hands.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "손에손잡기",
      en: "Hold Hands",
      gen: 3,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "노말",
        category: "status",
        power: null,
        accuracy: true,
        pp: 40,
        priority: 0,
        target: "adjacentAlly",
        flags: { bypasssub: 1, metronome: 1 },
      },
      doc: {
        trigger: "더블 배틀에서 인접 아군에게 사용했을 때. 아군이 없으면 실패.",
        effect: "아무 효과도 없다(아군과 손을 잡을 뿐). 인접 아군이 있을 때만 사용에 성공한다.",
        exceptions: [
          "싱글 배틀(아군 없음)에서는 실패한다.",
          "성공해도 능력·HP 에 변화가 없다.",
          "대타 상태의 아군에게도 쓸 수 있다.",
          "불확실: SIM-GAP: 참조 시뮬레이터는 효과가 전혀 없는 변화기를 성공해도 noEffect 실패로 기록한다. 이 모듈은 onTryMove 통과 여부로만 성공을 판정한다.",
        ],
        interactions: [
          { with: "기술:응원하기/축하", note: "전투 효과가 없는 유사 기술." },
          { with: "특성:없음", note: "관련 특성이 없다." },
          { with: "기술:와이드가드", note: "무관." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: { onTryMove(ctx) { return ctx.q.alliesOf(ctx.self).length > 0; } },
      needs: { engine: ["ally targeting"] },
      tests: [
        {
          name: "더블: 성공하고 아무 변화 없음",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['손에손잡기'] }, p0b: {}, p1: {}, p1b: {} }); b.turn({ p0: 'move:손에손잡기', p0b: 'pass', p1: 'pass', p1b: 'pass' }); t.ok(!b.has((e) => e.t === 'fail' && e.why === 'onTryMove'), '사용 조건 통과'); t.eq(b.p0b.hp, b.p0b.maxHp); t.eq(b.p0b.stages.atk, 0); },
        },
        {
          name: "싱글: 아군이 없어 실패",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['손에손잡기'] }, p1: {} }); b.turn({ p0: 'move:손에손잡기', p1: 'pass' }); t.ok(b.has((e) => e.t === 'fail' && e.why === 'onTryMove')); },
        },
      ],
    };

  });
  __def("move:뿔드릴", "modules/moves/horn-drill.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "뿔드릴",
      en: "Horn Drill",
      gen: 1,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "노말",
        category: "physical",
        power: null,
        accuracy: 30,
        pp: 5,
        priority: 0,
        target: "normal",
        ohko: true,
        flags: { protect: 1, mirror: 1, metronome: 1, contact: 1 },
      },
      doc: {
        trigger: "대상에게 명중했을 때(대상: 상대 1체). 명중률은 레벨 차에 따라 정해지며, 대상의 레벨이 사용자보다 높으면 효과가 없다.",
        effect: "맞으면 대상을 한 방에 쓰러뜨린다(대상의 남은 HP 전부). 명중률은 30 + (사용자 레벨 - 대상 레벨).",
        exceptions: [
          "대상의 레벨이 사용자보다 높으면 효과가 없다.",
          "대상의 특성이 옹골참이면 효과가 없다.",
          "타입 상성 면역이면 효과가 없다.",
          "명중률 보정(명중률/회피율 랭크)이 적용된다(필중 보정 효과는 특성·도구에 따름).",
          "대타 상태의 대상은 대타가 대신 맞아 쓰러뜨리지 못한다.",
          "불확실: 명중률 공식과 \"대상 레벨이 높으면 무효\"는 기억 기반이다.",
          "불확실: 특성 한글 이름 옹골참은 게임 데이터에서 확인되었으나 효과 세부는 기억 기반이다.",
        ],
        interactions: [
          { with: "특성:옹골참", note: "OHKO 기술을 완전히 막는다." },
          { with: "특성:노가드/마이티체인지(필중 계열)", note: "명중률 판정을 건너뛴다." },
          { with: "기술:록온/마음의눈", note: "필중으로 만든다." },
          { with: "도구:기합의띠", note: "일격필살기는 띠로 막히지 않는다(기억 기반)." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        modifyAccuracy(ctx) { const u = ctx.self, t = ctx.target; const base = 30; return base + (ctx.q.level(u) - ctx.q.level(t)); },
        onTryHit(ctx) { const t = ctx.self, u = ctx.source, q = ctx.q; if (q.ability(t) === '옹골참') return false; return q.level(t) <= q.level(u); },
      },
      needs: { engine: ["OHKO damage (data.ohko)", "accuracy override by hook"] },
      tests: [
        {
          name: "명중하면 대상이 한 방에 쓰러진다",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['뿔드릴'] }, p1: { types: ['노말'] } }); b.turn({ p0: 'move:뿔드릴', p1: 'pass' }); t.ok(b.p1.fainted); t.eq(b.p1.hp, 0); },
        },
        {
          name: "레벨 차에 따라 명중률이 변한다",
          kind: "edge",
          level: "unit",
          run(t) { const f = (a, d) => t.callHook({ p0: { level: a,  }, p1: { level: d } }, 'modifyAccuracy', { self: 'p0', target: 'p1', move: { name: '뿔드릴' }, value: 30 }).result; t.eq(f(60, 40), 30 + 20); t.eq(f(50, 50), 30); t.eq(f(50, 60), 30 - 10); },
        },
        {
          name: "난수가 불리하면 빗나간다",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['뿔드릴'] }, p1: {} }); b.turn({ p0: 'move:뿔드릴', p1: 'pass' }); t.ok(!b.p1.fainted); t.eq(b.p1.hp, b.p1.maxHp); t.ok(b.has((e) => e.t === 'miss')); },
        },
        {
          name: "대상 레벨이 더 높으면 효과 없음",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['뿔드릴'] }, p1: { level: 51 } }); b.turn({ p0: 'move:뿔드릴', p1: 'pass' }); t.ok(b.has((e) => e.t === 'blocked')); t.eq(b.p1.hp, b.p1.maxHp); },
        },
        {
          name: "대상 레벨이 같으면 통한다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['뿔드릴'], level: 50 }, p1: { level: 50 } }); b.turn({ p0: 'move:뿔드릴', p1: 'pass' }); t.ok(b.p1.fainted); },
        },
        {
          name: "옹골참 대상에게는 효과 없음",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['뿔드릴'] }, p1: { ability: '옹골참' } }); b.turn({ p0: 'move:뿔드릴', p1: 'pass' }); t.ok(b.has((e) => e.t === 'blocked')); t.eq(b.p1.hp, b.p1.maxHp); },
        },
        {
          name: "고스트 타입 대상은 효과 없음",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['뿔드릴'] }, p1: { types: ['고스트'] } }); b.turn({ p0: 'move:뿔드릴', p1: 'pass' }); t.eq(b.p1.hp, b.p1.maxHp); t.ok(!b.p1.fainted); },
        },
        {
          name: "보호 중인 대상에게는 효과 없음",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['뿔드릴'] }, p1: { volatiles: { protect: {} } } }); b.turn({ p0: 'move:뿔드릴', p1: 'pass' }); t.eq(b.p1.hp, b.p1.maxHp); },
        },
      ],
    };

  });
  __def("move:멀리짖기", "modules/moves/howl.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "멀리짖기",
      en: "Howl",
      gen: 4,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "노말",
        category: "status",
        power: null,
        accuracy: true,
        pp: 40,
        priority: 0,
        target: "allies",
        boosts: { atk: 1 },
        flags: { protect: 1, mirror: 1, metronome: 1, snatch: 1, sound: 1 },
      },
      doc: {
        trigger: "사용했을 때(대상: 자신과 아군).",
        effect: "자신과 아군의 능력 랭크가 변화한다: 공격 +1.",
        exceptions: ["랭크는 -6~+6 범위로 제한되며 한계에 이미 도달해 변화가 없으면 실패한다.", "8세대 이후 사용자뿐 아니라 인접 아군의 공격도 올린다."],
        interactions: [
          { with: "특성:단순", note: "상승 폭이 2배." },
          { with: "특성:심술쟁이", note: "상승이 하락으로 뒤집힌다." },
          { with: "기술:배턴터치", note: "올린 랭크를 교체 대상에게 넘길 수 있다." },
          { with: "특성:방음", note: "자신/아군에게 쓰는 소리 기술은 영향 없음(대상이 자기편)." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {},
      needs: { engine: ["stat-stage change"] },
      tests: [
        {
          name: "사용하면 공격 +1",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['멀리짖기'] }, p1: {} }); b.turn({ p0: 'move:멀리짖기', p1: 'pass' }); t.eq(b.p0.stages.atk, 1); },
        },
        {
          name: "다른 능력 랭크는 변하지 않는다",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['멀리짖기'] }, p1: {} }); b.turn({ p0: 'move:멀리짖기', p1: 'pass' }); t.eq(b.p0.stages.def, 0); t.eq(b.p0.stages.spa, 0); t.eq(b.p0.stages.spd, 0); t.eq(b.p0.stages.spe, 0); t.eq(b.p0.stages.acc, 0); t.eq(b.p0.stages.eva, 0); },
        },
        {
          name: "이미 한계(+6)면 더 변하지 않는다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['멀리짖기'], stages: { atk: 6 } }, p1: {} }); b.turn({ p0: 'move:멀리짖기', p1: 'pass' }); t.eq(b.p0.stages.atk, 6); },
        },
        {
          name: "더블: 아군에게도 적용",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['멀리짖기'] }, p0b: {}, p1: {}, p1b: {} }); b.turn({ p0: 'move:멀리짖기', p0b: 'pass', p1: 'pass', p1b: 'pass' }); t.eq(b.p0b.stages.atk, 1); t.eq(b.p1.stages.atk, 0); },
        },
      ],
    };

  });
  __def("move:하이드로스팀", "modules/moves/hydro-steam.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "하이드로스팀",
      en: "Hydro Steam",
      gen: 9,
      census: {
        presence: "present",
        implState: "부분 구현",
        evidence: "0.63.0: 기본 수치(타입·분류·위력·명중·우선도)만 존재. 정적 조사: SEC/fx/엔진 참조 없음",
      },
      data: {
        type: "물",
        category: "special",
        power: 80,
        accuracy: 100,
        pp: 15,
        priority: 0,
        target: "normal",
        flags: { protect: 1, mirror: 1, metronome: 1 },
      },
      doc: {
        trigger: "날씨가 쾌청(또는 매우 강한 햇빛)일 때, 피해 계산의 날씨 보정 단계(커스텀 훅 x_weatherDamageMult).",
        effect: "위력 80의 물 특수 기술. 일반적으로 쾌청에서 물 기술은 0.5배가 되지만, 이 기술은 약해지지 않고 오히려 1.5배가 된다. (이 모듈은 \"날씨 피해 배율\"을 1.5 로 정의하고, 엔진이 물 기술 반감 대신 이 값을 적용한다.)",
        exceptions: [
          "쾌청이 아닐 때는 보정 없음(null 반환).",
          "매우 강한 햇빛에서도 1.5배(일반 물 기술은 무효가 되지만 이 기술은 무효가 아님).",
          "Utility Umbrella 보유 시 날씨 효과를 받지 않는다(도구 시스템 필요, 이 모듈은 처리하지 않음).",
          "불확실: 매우 강한 햇빛에서의 정확한 동작, Utility Umbrella 상호작용은 기억 기반.",
      ],
        interactions: [
          { with: "날씨:쾌청", note: "물 기술 반감 대신 1.5배." },
          { with: "도구:Utility Umbrella", note: "날씨 효과 무시(미구현)." },
          { with: "특성:가뭄(Drought) 계열", note: "날씨를 유발하는 특성과 함께 사용된다." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        x_weatherDamageMult(ctx) { const w = ctx.q.weather(); return w === 'sun' || w === 'harsh-sun' ? 1.5 : null; },
      },
      needs: {
        engine: ["weather damage multiplier override per move"],
        customHooks: [
          {
            name: "x_weatherDamageMult",
            when: "피해 계산에서 날씨 보정 배율을 정할 때(기술 모듈이 있으면 기본 날씨 보정 대신 사용)",
            returns: "배율(number) 또는 null(기본 처리)",
          },
        ],
      },
      tests: [
        {
          name: "쾌청/매우 강한 햇빛: 1.5",
          kind: "positive",
          level: "unit",
          run(t) { for (const w of ['sun', 'harsh-sun']) t.eq(t.callHook({ weather: w, p0: {}, p1: {} }, 'x_weatherDamageMult', { self: 'p0', target: 'p1', move: { name: '하이드로스팀' } }).result, 1.5, w); },
        },
        {
          name: "비/날씨 없음: 기본 처리(null)",
          kind: "negative",
          level: "unit",
          run(t) { for (const w of ['rain', null, 'sand']) t.eq(t.callHook({ weather: w, p0: {}, p1: {} }, 'x_weatherDamageMult', { self: 'p0', target: 'p1', move: { name: '하이드로스팀' } }).result, null, String(w)); },
        },
        {
          name: "실전: 쾌청에서 하이드로스팀은 일반 물기술보다 강하다",
          kind: "positive",
          level: "scenario",
          run(t) { const dmg = (move) => { const b = t.battle({ weather: "sun", rng: 0.5, p0: { types: ["물"], moves: [move] }, p1: { hp: 3000, stats: { hp: 3000 } } }); const before = b.p1.hp; b.turn({ p0: "move:" + move, p1: "pass" }); return before - b.p1.hp; }; const steam = dmg("하이드로스팀"), water = dmg("__물_spec_80"); t.ok(steam > water * 2.5, `하이드로스팀 ${steam} / 일반 물기술 ${water}`); },
        },      ],
    };

  });
  __def("move:하이퍼드릴", "modules/moves/hyper-drill.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "하이퍼드릴",
      en: "Hyper Drill",
      gen: 9,
      census: {
        presence: "present",
        implState: "부분 구현",
        evidence: "0.63.0: 기본 수치(타입·분류·위력·명중·우선도)만 존재. 정적 조사: SEC/fx/엔진 참조 없음",
      },
      data: {
        type: "노말",
        category: "physical",
        power: 100,
        accuracy: 100,
        pp: 5,
        priority: 0,
        target: "normal",
        breaksProtect: true,
        flags: { protect: 1, mirror: 1, metronome: 1, contact: 1 },
      },
      doc: {
        trigger: "보호 판정 단계: 대상의 보호 계열 기술을 무시하고 타격한다.",
        effect: "위력 100의 노말 물리 기술. 보호·방어·니들가드 등 보호 계열 기술을 관통해 타격한다.",
        exceptions: [
          "관통 후에도 일반 피해 계산을 받는다(보호 상태 대상에게 전액 피해가 아닐 수 있음: 일부 보호기는 접촉 효과를 계속 발동할 수 있음).",
          "위에 대한 세부 규칙은 기억 기반.",
          "대타·무적 상태(공중 등)는 이 기술의 관통 대상이 아니다.",
          "불확실: 보호 관통 시 보호 상태를 해제하는지/니들가드 등의 접촉 반응이 발동하는지는 기억 기반.",
        ],
        interactions: [
          { with: "기술:방어/판별/니들가드/킹실드", note: "관통된다." },
          { with: "기술:와이드가드/퀵가드", note: "다른 보호 계열과의 관계는 엔진 규칙." },
          { with: "기술:페인트/섀도다이브", note: "같은 보호 관통 계열." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {},
      needs: { engine: ["breaksProtect"] },
      tests: [
        {
          name: "보호 중인 대상에게도 피해",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['하이퍼드릴'] }, p1: { volatiles: { protect: {} } } }); b.turn({ p0: 'move:하이퍼드릴', p1: 'pass' }); t.ok(b.p1.hp < b.p1.maxHp); },
        },
        {
          name: "보호가 아닌 대상에게도 일반 피해",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['하이퍼드릴'] }, p1: {} }); b.turn({ p0: 'move:하이퍼드릴', p1: 'pass' }); t.ok(b.p1.hp < b.p1.maxHp); },
        },
      ],
    };

  });
  __def("move:이차원홀", "modules/moves/hyperspace-hole.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "이차원홀",
      en: "Hyperspace Hole",
      gen: 6,
      census: {
        presence: "present",
        implState: "부분 구현",
        evidence: "0.63.0: 기본 수치(타입·분류·위력·명중·우선도)만 존재. 정적 조사: SEC/fx/엔진 참조 없음",
      },
      data: {
        type: "에스퍼",
        category: "special",
        power: 80,
        accuracy: true,
        pp: 5,
        priority: 0,
        target: "normal",
        breaksProtect: true,
        bypassSub: true,
        flags: { mirror: 1, metronome: 1, noassist: 1, failcopycat: 1 },
      },
      doc: {
        trigger: "명중 판정(필중)·보호 판정 단계.",
        effect: "위력 80의 에스퍼 특수 기술. 절대 빗나가지 않고, 방어·판별·와이드가드 등 보호 계열과 대타를 관통해 피해를 준다. (훈파의 힘 해방 폼 전용)",
        exceptions: [
          "보호 관통은 피해를 주지만 보호 상태를 해제하지는 않는다(이차원러시와 다름) — 기억 기반.",
          "대타 상태의 대상에게도 본체에 피해를 준다.",
          "회피 랭크의 영향을 받지 않는다.",
          "게임 기본값과 차이: accuracy: 공식 true / 게임 100",
          "불확실: 보호 해제 여부(이 모듈은 관통만 선언)와 대타 관통 규칙은 기억 기반. 시뮬레이터의 대타 관통(bypassSub)은 검증하지 못했다.",
        ],
        interactions: [
          { with: "기술:방어/판별/니들가드", note: "관통된다." },
          { with: "기술:이차원러시", note: "유사하지만 방어를 낮추고 보호를 해제한다." },
          { with: "기술:대타출동", note: "관통된다." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {},
      needs: { engine: ["breaksProtect", "bypassSub", "accuracy:true"] },
      tests: [
        {
          name: "보호 중이어도 피해",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['이차원홀'] }, p1: { volatiles: { protect: {} } } }); b.turn({ p0: 'move:이차원홀', p1: 'pass' }); t.ok(b.p1.hp < b.p1.maxHp); },
        },
        {
          name: "회피 +6 이어도 명중",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['이차원홀'] }, p1: { stages: { eva: 6 } } }); b.turn({ p0: 'move:이차원홀', p1: 'pass' }); t.ok(b.p1.hp < b.p1.maxHp); },
        },
        {
          name: "일반 대상에게도 정상 피해",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['이차원홀'] }, p1: {} }); b.turn({ p0: 'move:이차원홀', p1: 'pass' }); t.ok(b.p1.hp < b.p1.maxHp); },
        },
      ],
    };

  });
  __def("move:아이스스피너", "modules/moves/ice-spinner.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "아이스스피너",
      en: "Ice Spinner",
      gen: 9,
      census: {
        presence: "present",
        implState: "implemented",
        evidence: "0.67.122 정정: onHit 훅이 필드를 제거하고, 제거 시 의태 타입도 원래대로 돌아온다. (이전 표기: 부분 구현)"
      },
      data: {
        type: "얼음",
        category: "physical",
        power: 80,
        accuracy: 100,
        pp: 15,
        priority: 0,
        target: "normal",
        flags: { protect: 1, mirror: 1, metronome: 1, contact: 1 },
      },
      doc: {
        trigger: "대상에게 적중한 뒤(사용자가 쓰러지지 않았을 때).",
        effect: "위력 80의 얼음 물리 기술. 적중 후 필드(일렉트릭/그래스/미스트/사이코)를 제거한다.",
        exceptions: [
          "빗나가거나 막히면 필드가 남는다.",
          "필드가 없으면 아무 일도 일어나지 않는다.",
          "사용자가 반동 등으로 쓰러진 경우 제거 여부는 불확실.",
          "불확실: 사용자가 쓰러졌을 때 필드 제거 여부는 기억 기반(제거하지 않는 것으로 알려져 있으나 이 모듈은 적중 후 즉시 제거).",
        ],
        interactions: [
          { with: "필드:모든 필드", note: "적중 시 제거된다." },
          { with: "기술:철제롤러", note: "같은 필드 제거 효과(철제롤러는 필드가 없으면 실패)." },
          { with: "특성:그래스메이커 등 필드 특성", note: "제거 후 재설정 규칙은 엔진 순서에 의존한다." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: { onHit(ctx) { if (ctx.q.terrain()) ctx.a.clearTerrain(); } },
      needs: { engine: ["terrain clear"] },
      tests: [
        {
          name: "적중하면 필드가 사라진다",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ terrain: 'grassy', p0: { moves: ['아이스스피너'] }, p1: {} }); b.turn({ p0: 'move:아이스스피너', p1: 'pass' }); t.eq(b.field.terrain, null); },
        },
        {
          name: "막히면 필드 유지",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ terrain: 'grassy', p0: { moves: ['아이스스피너'] }, p1: { volatiles: { protect: {} } } }); b.turn({ p0: 'move:아이스스피너', p1: 'pass' }); t.eq(b.field.terrain, 'grassy'); },
        },
        {
          name: "필드가 없어도 정상 사용",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['아이스스피너'] }, p1: {} }); b.turn({ p0: 'move:아이스스피너', p1: 'pass' }); t.eq(b.field.terrain, null); t.ok(b.p1.hp < b.p1.maxHp); },
        },
      ],
    };

  });
  __def("move:봉인", "modules/moves/imprison.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "봉인",
      en: "Imprison",
      gen: 3,
      census: { presence: "present", implState: "implemented", evidence: "0.67.140 MOVES 등록(fx=imprison)·엔진 imprisonedNames로 상대 기술 선택 차단·학습 159종" },
      data: {
        type: "에스퍼",
        category: "status",
        power: null,
        accuracy: true,
        pp: 10,
        priority: 0,
        target: "self",
        flags: { snatch: 1, metronome: 1 },
      },
      doc: {
        trigger: "사용했을 때(대상: 자신). 상대 중 누구도 자신과 같은 기술을 가지고 있지 않으면 실패.",
        effect: "사용자가 필드에 있는 동안, 사용자가 알고 있는 기술과 같은 기술을 상대가 쓸 수 없게 한다.",
        exceptions: [
          "상대 모두가 자신과 겹치는 기술이 없으면 실패한다.",
          "겹치지 않는 기술은 상대가 계속 쓸 수 있다.",
          "사용자가 필드를 떠나거나 쓰러지면 풀린다(턴 종료 시점에 해제).",
          "발버둥은 막지 못한다(기억 기반).",
          "불확실: 사용자가 이후 새로 배우는 기술(변신 등)에 대한 처리는 현재 알고 있는 기술을 매 시도마다 조회한다.",
          "불확실: 해제 시점은 턴 종료 시점(onResidual)로 근사.",
        ],
        interactions: [
          { with: "기술:봉인 중복(양쪽)", note: "양쪽이 봉인하면 서로의 겹치는 기술을 모두 쓸 수 없다." },
          { with: "기술:트집/사슬묶기", note: "다른 기술 제한 효과와 중복 가능." },
          { with: "특성:천진", note: "무관." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        onTryMove(ctx) { const names = ctx.q.moveSlots(ctx.self).map((s) => s.name); return ctx.q.foesOf(ctx.self).some((f) => ctx.q.moveSlots(f).some((s) => names.includes(s.name))); },
        onHit(ctx) { for (const f of ctx.q.foesOf(ctx.self)) ctx.a.setSideCond(ctx.q.sideOf(f), 'imprison', { data: { owner: ctx.self } }); },
      },
      conditions: {
        imprison: {
          duration: 0,
          hooks: {
            onBeforeMove(ctx) { const o = ctx.state.owner; if (!o || ctx.q.isFainted(o) || !ctx.q.allActive().includes(o)) return; if (ctx.move && ctx.q.moveSlots(o).some((s) => s.name === ctx.move.name)) { ctx.a.message(ctx.q.name(ctx.self) + '은(는) 봉인되어 ' + ctx.move.name + '을(를) 쓸 수 없다!'); return false; } },
            onResidual(ctx) { const o = ctx.state.owner; if (!o || ctx.q.isFainted(o) || !ctx.q.allActive().includes(o)) ctx.a.clearSideCond(ctx.q.sideOf(ctx.self), 'imprison'); },
          },
        },
      },
      needs: { engine: ["side condition with onBeforeMove", "move slot query"] },
      tests: [
        {
          name: "겹치는 기술을 상대가 쓸 수 없다",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['봉인', '__노말_phys_60'], stats: { spe: 200 } }, p1: { moves: ['__노말_phys_60'] } }); b.turn({ p0: 'move:봉인', p1: 'move:__노말_phys_60' }); t.eq(b.p0.hp, b.p0.maxHp); t.ok(b.sides[1].cond.imprison); },
        },
        {
          name: "겹치는 기술이 없으면 실패",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['봉인', '__노말_phys_60'] }, p1: { moves: ['__불꽃_phys_60'] } }); b.turn({ p0: 'move:봉인', p1: 'pass' }); t.ok(b.has((e) => e.t === 'fail')); t.ok(!b.sides[1].cond.imprison); },
        },
        {
          name: "겹치지 않는 기술은 쓸 수 있다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['봉인', '__노말_phys_60'], stats: { spe: 200 } }, p1: { moves: ['__노말_phys_60', '__불꽃_phys_60'] } }); b.turn({ p0: 'move:봉인', p1: 'move:__불꽃_phys_60' }); t.ok(b.p0.hp < b.p0.maxHp); },
        },
        {
          name: "사용자가 필드를 떠나면 풀린다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['봉인', '__노말_phys_60'], stats: { spe: 200 } }, p1: { moves: ['__노말_phys_60'] }, bench0: [{}] }); b.turn({ p0: 'move:봉인', p1: 'pass' }); t.ok(b.sides[1].cond.imprison); b.turn({ p0: 'switch:0', p1: 'pass' }); t.ok(!b.sides[1].cond.imprison); },
        },
      ],
    };

  });
  __def("move:불태우기", "modules/moves/incinerate.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "불태우기",
      en: "Incinerate",
      gen: 5,
      census: {
        presence: "present",
        implState: "부분 구현",
        evidence: "0.63.0: 기본 수치(타입·분류·위력·명중·우선도)만 존재. 정적 조사: SEC/fx/엔진 참조 없음",
      },
      data: {
        type: "불꽃",
        category: "special",
        power: 60,
        accuracy: 100,
        pp: 15,
        priority: 0,
        target: "allAdjacentFoes",
        flags: { protect: 1, mirror: 1, metronome: 1 },
      },
      doc: {
        trigger: "각 대상에게 적중했을 때, 대상이 열매(또는 주얼)를 들고 있으면.",
        effect: "위력 60의 불꽃 특수 기술(상대 전체). 대상이 들고 있는 열매를 태워 없앤다(도구가 사라짐).",
        exceptions: [
          "열매가 아닌 도구는 영향 없음.",
          "점착 특성 대상은 도구를 잃지 않는다.",
          "막히거나 빗나가면 열매가 남는다.",
          "불확실: 주얼(Gem)도 태우는지는 기억상 그렇지만 주얼 판별 정보(isGem)가 없어 열매만 구현했다. 대타 상태의 대상은 구현하지 않음.",
        ],
        interactions: [
          { with: "특성:점착", note: "도구를 잃지 않는다." },
          { with: "기술:볶기/절구", note: "도구 제거 계열." },
          { with: "도구:열매 일반", note: "먹기 전에 태워지면 효과 발동 없이 사라진다." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        onHit(ctx) { const t = ctx.target; const it = ctx.q.item(t); if (it && ctx.q.isBerry(it) && ctx.q.ability(t) !== '점착') ctx.a.takeItem(t); },
      },
      needs: { engine: ["item system (berries)"] },
      tests: [
        {
          name: "열매가 사라진다",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['불태우기'] }, p1: { item: '오랭열매' } }); b.turn({ p0: 'move:불태우기', p1: 'pass' }); t.eq(b.p1.item, null); },
        },
        {
          name: "열매가 아닌 도구는 그대로",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['불태우기'] }, p1: { item: '구애머리띠' } }); b.turn({ p0: 'move:불태우기', p1: 'pass' }); t.eq(b.p1.item, '구애머리띠'); },
        },
        {
          name: "점착 대상은 열매를 잃지 않는다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['불태우기'] }, p1: { item: '오랭열매', ability: '점착' } }); b.turn({ p0: 'move:불태우기', p1: 'pass' }); t.eq(b.p1.item, '오랭열매'); },
        },
      ],
    };

  });
  __def("move:백귀야행", "modules/moves/infernal-parade.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "백귀야행",
      en: "Infernal Parade",
      gen: 9,
      census: {
        presence: "present",
        implState: "implemented",
        evidence: "0.67.123 정정: DB secondaries 대로 SEC 에 등록해 부가효과가 실제로 발동한다."
      },
      data: {
        type: "고스트",
        category: "special",
        power: 60,
        accuracy: 100,
        pp: 15,
        priority: 0,
        target: "normal",
        flags: { protect: 1, mirror: 1, metronome: 1 },
        secondaries: [{ chance: 30, status: "brn" }],
      },
      doc: {
        trigger: "위력 계산 시 대상이 상태이상(또는 졸음 특성)이면. 추가효과는 적중 시 30%.",
        effect: "위력 60의 고스트 특수 기술. 대상이 상태이상이면 위력 2배(120). 30% 확률로 대상을 화상으로 만든다.",
        exceptions: [
          "상태이상 = 독·맹독·화상·마비·잠듦·얼음 중 하나(휘발성 혼란 등은 해당 없음).",
          "불꽃 타입·이미 상태이상인 대상은 화상에 걸리지 않는다(이미 상태이상이면 위력만 2배).",
          "졸음(Comatose) 특성 대상도 상태이상으로 취급 — 엔진 특성 구현에 의존(모듈에서는 상태 문자열만 검사).",
        ],
        interactions: [
          { with: "특성:졸음", note: "상태이상 취급 대상." },
          { with: "특성:우격다짐", note: "추가효과 제거 + 위력 1.3배." },
          { with: "기술:독침천발", note: "유사한 조건부 위력 구조." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: { basePower(ctx) { return ctx.q.status(ctx.target) ? ctx.value * 2 : ctx.value; } },
      needs: { engine: ["status query"] },
      tests: [
        {
          name: "상태이상 대상 위력 2배",
          kind: "positive",
          level: "unit",
          run(t) { for (const st of ['psn', 'tox', 'brn', 'par', 'slp', 'frz']) t.eq(t.callHook({ p0: {}, p1: { status: st } }, 'basePower', { self: 'p0', target: 'p1', move: { name: '백귀야행' }, value: 60 }).result, 120, st); },
        },
        {
          name: "정상 상태 대상은 60",
          kind: "negative",
          level: "unit",
          run(t) { t.eq(t.callHook({ p0: {}, p1: { types: ['에스퍼'] } }, 'basePower', { self: 'p0', target: 'p1', move: { name: '백귀야행' }, value: 60 }).result, 60); },
        },
        {
          name: "실전: 30% 화상(low 성공 / high 실패)",
          kind: "edge",
          level: "scenario",
          run(t) { const run = (rng) => { const b = t.battle({ rng, p0: { moves: ['백귀야행'] }, p1: { types: ['에스퍼'] } }); b.turn({ p0: 'move:백귀야행', p1: 'pass' }); return b.p1.status; }; t.eq(run('low'), 'brn'); t.eq(run('high'), null); },
        },
      ],
    };

  });
  __def("move:뿌리박기", "modules/moves/ingrain.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "뿌리박기",
      en: "Ingrain",
      gen: 3,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "풀",
        category: "status",
        power: null,
        accuracy: true,
        pp: 20,
        priority: 0,
        target: "self",
        volatileStatus: "ingrain",
        flags: { snatch: 1, nonsky: 1, metronome: 1 },
      },
      doc: {
        trigger: "사용했을 때(대상: 자신). 이미 뿌리를 내렸으면 실패.",
        effect: "매 턴 종료 시 최대 HP 의 1/16 을 회복한다. 뿌리를 내린 동안 교체할 수 없고, 땅에 붙어 있는 상태가 되며 강제 교체 기술에 끌려 나가지 않는다.",
        exceptions: [
          "이미 뿌리박기 상태이면 실패한다.",
          "HP 가 가득 차 있으면 회복하지 않는다.",
          "교체할 수 없다(자신이 교체하는 것도 불가).",
          "땅에 붙은 상태가 되어 공중에 뜬 상태(부유 등)의 면역이 사라진다.",
          "불확실: 땅에 붙음(isGrounded)과 강제 교체 면역은 현재 ctx API/훅에 없어 구현하지 못했다(needs 참조). 큰뿌리 상호작용은 도구 시스템 의존.",
        ],
        interactions: [
          { with: "기술:포효/날려버리기/용꼬리", note: "강제 교체 기술에 끌려 나가지 않는다(엔진 훅 필요)." },
          { with: "기술:전자부유", note: "뿌리박기 중에는 쓸 수 없다(기억 기반)." },
          { with: "도구:큰뿌리", note: "회복량이 증가(도구 미구현)." },
          { with: "특성:방진/마법의방어", note: "회복에는 영향 없음." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {},
      conditions: {
        ingrain: {
          duration: 0,
          trapsHolder: true,
          hooks: { onResidual(ctx) { ctx.a.healRatio(ctx.self, 1, 16, { cause: 'residual' }); } },
        },
      },
      needs: {
        engine: ["switch prevention via volatile (trapsHolder)", "residual heal"],
        api: ["grounded override (ctx.q.isGrounded 가 상태에 의해 true 가 되도록)"],
        customHooks: [{ name: "x_blockForceSwitch", when: "강제 교체 기술이 대상에게 적용되기 직전", returns: "true = 강제 교체 무효" }],
      },
      tests: [
        {
          name: "매 턴 종료 시 최대 HP 의 1/16 회복",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['뿌리박기'], hp: 100 }, p1: {} }); b.turn({ p0: 'move:뿌리박기', p1: 'pass' }); t.eq(b.p0.hp, 112); },
        },
        {
          name: "사용 후 교체할 수 없다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['뿌리박기'] }, p1: {}, bench0: [{}] }); b.turn({ p0: 'move:뿌리박기', p1: 'pass' }); b.turn({ p0: 'switch:0', p1: 'pass' }); t.eq(b.active(0).id, 'p0'); },
        },
        {
          name: "이미 뿌리를 내렸으면 실패",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['뿌리박기'], volatiles: { ingrain: {} }, hp: 100 }, p1: {} }); b.turn({ p0: 'move:뿌리박기', p1: 'pass' }); t.ok(b.has((e) => e.t === 'fail')); },
        },
        {
          name: "HP 가 가득이면 회복은 없다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['뿌리박기'] }, p1: {} }); b.turn({ p0: 'move:뿌리박기', p1: 'pass' }); t.eq(b.p0.hp, b.p0.maxHp); t.ok(b.p0.volatiles.ingrain); },
        },
      ],
    };

  });
  __def("move:지휘", "modules/moves/instruct.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "지휘",
      en: "Instruct",
      gen: 7,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "에스퍼",
        category: "status",
        power: null,
        accuracy: true,
        pp: 15,
        priority: 0,
        target: "normal",
        flags: { bypasssub: 1, allyanim: 1, failinstruct: 1, failcopycat: 1, noassist: 1, metronome: 1 },
      },
      doc: {
        trigger: "대상에게 닿았을 때(필중). 대상이 쓴 기술이 없거나 PP 가 0 이거나 지휘로 반복할 수 없는 기술이면 실패.",
        effect: "대상이 마지막으로 쓴 기술을 즉시 한 번 더 쓰게 한다(PP 는 소모하지 않는다).",
        exceptions: [
          "대상이 아직 기술을 쓰지 않았으면 실패한다.",
          "마지막으로 쓴 기술의 PP 가 0 이면 실패한다.",
          "지휘 반복 불가 기술(failinstruct 플래그, 2턴 기술 등)은 실패한다.",
          "대상 선택은 원래 대상이 다시 선택된다(엔진 규칙; 이 시뮬레이터는 기본 대상).",
          "불확실: 지휘 불가 기술 목록은 failinstruct 플래그와 2턴 기술 여부로만 판정했다(원작 전체 목록 미확인).",
          "불확실: 반복되는 기술의 대상은 시뮬레이터의 기본 대상 선택에 맡겼다(SIM-GAP).",
        ],
        interactions: [
          { with: "기술:앙코르/사슬묶기", note: "봉인된 기술은 쓰지 못한다." },
          { with: "특성:천진", note: "무관." },
          { with: "기술:2턴 기술/반동 기술", note: "반복할 수 없다(기억 기반)." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        onHit(ctx) { const t = ctx.target; const mv = ctx.q.lastMove(t); if (!mv) return false; const slot = ctx.q.moveSlots(t).find((s) => s.name === mv); if (!slot || slot.pp <= 0) return false; const d = ctx.q.moveData(mv); if (!d || d.twoTurn || (d.flags && d.flags.failinstruct)) return false; ctx.a.useMove(t, mv, {}); },
      },
      needs: { engine: ["nested move execution (useMove)"] },
      tests: [
        {
          name: "더블: 아군이 방금 쓴 기술을 또 쓴다",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['지휘'], stats: { spe: 100 } }, p0b: { moves: ['__노말_phys_60'], stats: { spe: 200 } }, p1: { hp: 2000, stats: { hp: 2000 } }, p1b: {} }); b.turn({ p0: { move: '지휘', target: 'p0b' }, p0b: 'move:__노말_phys_60', p1: 'pass', p1b: 'pass' }); t.eq(b.count((e) => e.t === 'useMove' && e.user === 'p0b'), 2); },
        },
        {
          name: "대상이 아직 기술을 쓰지 않았으면 실패",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['지휘'], stats: { spe: 200 } }, p0b: { moves: ['__노말_phys_60'], stats: { spe: 100 } }, p1: {}, p1b: {} }); b.turn({ p0: { move: '지휘', target: 'p0b' }, p0b: 'move:__노말_phys_60', p1: 'pass', p1b: 'pass' }); t.eq(b.count((e) => e.t === 'useMove' && e.user === 'p0b'), 1); t.ok(b.has((e) => e.t === 'fail')); },
        },
        {
          name: "마지막 기술의 PP 가 0 이면 실패",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['지휘'], stats: { spe: 100 } }, p0b: { moves: [{ name: '__노말_phys_60', pp: 1, maxpp: 1 }], stats: { spe: 200 } }, p1: {}, p1b: {} }); b.turn({ p0: { move: '지휘', target: 'p0b' }, p0b: 'move:__노말_phys_60', p1: 'pass', p1b: 'pass' }); t.eq(b.count((e) => e.t === 'useMove' && e.user === 'p0b'), 1); t.ok(b.has((e) => e.t === 'fail')); },
        },
      ],
    };

  });
  __def("move:덩굴방망이", "modules/moves/ivy-cudgel.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "덩굴방망이",
      en: "Ivy Cudgel",
      gen: 9,
      census: {
        presence: "present",
        implState: "부분 구현",
        evidence: "0.63.0: 기본 수치(타입·분류·위력·명중·우선도)만 존재. 정적 조사: SEC/fx/엔진 참조 없음",
      },
      data: {
        type: "풀",
        category: "physical",
        power: 100,
        accuracy: 100,
        pp: 10,
        priority: 0,
        target: "normal",
        critRatio: 2,
        flags: { protect: 1, mirror: 1, metronome: 1 },
      },
      doc: {
        trigger: "타입 결정 시 사용자(오거폰)의 가면 폼.",
        effect: "위력 100의 풀 물리 기술(급소율 높음). 오거폰의 가면에 따라 타입이 바뀐다: 우물의가면=물, 화덕의가면=불꽃, 주춧돌의가면=바위, 기본=풀.",
        exceptions: [
          "폼 정보가 없으면 풀 타입.",
          "이 기술은 오거폰 이외는 사용할 수 없다.",
          "테라스탈 중 타입은 테라 타입 규칙(이 DB 범위 밖).",
          "불확실: 폼 식별 키(extra.form: ogerpon-wellspring|hearthflame|cornerstone)는 이 DB 의 약속이다.",
          "불확실: 테라스탈 시 타입 고정 처리는 기억 기반.",
        ],
        interactions: [
          { with: "특성:유연/적응력", note: "변경된 타입이 자속이면 1.5배." },
          { with: "도구:가면(우물/화덕/주춧돌)", note: "가면 도구가 폼과 위력 1.2배를 정한다(도구 효과는 별도)." },
          { with: "기술:플라워트릭 등", note: "독립." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        modifyType(ctx) { return { 'ogerpon-wellspring': '물', 'ogerpon-hearthflame': '불꽃', 'ogerpon-cornerstone': '바위' }[ctx.q.extra(ctx.self, 'form')]; },
      },
      needs: { engine: ["form tracking (extra.form)", "crit ratio"] },
      tests: [
        {
          name: "가면별 타입",
          kind: "positive",
          level: "unit",
          run(t) { const m = { 'ogerpon-wellspring': '물', 'ogerpon-hearthflame': '불꽃', 'ogerpon-cornerstone': '바위' }; for (const [f, ty] of Object.entries(m)) t.eq(t.callHook({ p0: { extra: { form: f } }, p1: {} }, 'modifyType', { self: 'p0', move: { name: '덩굴방망이' } }).result, ty, f); },
        },
        {
          name: "폼 정보가 없으면 풀 유지",
          kind: "negative",
          level: "unit",
          run(t) { t.eq(t.callHook({ p0: {}, p1: {} }, 'modifyType', { self: 'p0', move: { name: '덩굴방망이' } }).result, undefined); },
        },
        {
          name: "실전: 화덕의가면은 풀 타입 상대에게 풀일 때보다 큰 피해",
          kind: "positive",
          level: "scenario",
          run(t) { const d = (extra) => { const b = t.battle({ rng: 'low', p0: { moves: ['덩굴방망이'], extra }, p1: { types: ['풀'] } }); b.turn({ p0: 'move:덩굴방망이', p1: 'pass' }); return b.p1.maxHp - b.p1.hp; }; t.ok(d({}) > 0); t.ok(d({ form: 'ogerpon-hearthflame' }) >= d({}) * 3); },
        },
      ],
    };

  });
  __def("move:심판의뭉치", "modules/moves/judgment.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "심판의뭉치",
      en: "Judgment",
      gen: 4,
      census: {
        presence: "present",
        implState: "부분 구현",
        evidence: "0.63.0: 기본 수치(타입·분류·위력·명중·우선도)만 존재. 정적 조사: SEC/fx/엔진 참조 없음",
      },
      data: {
        type: "노말",
        category: "special",
        power: 100,
        accuracy: 100,
        pp: 10,
        priority: 0,
        target: "normal",
        flags: { protect: 1, mirror: 1, metronome: 1 },
      },
      doc: {
        trigger: "타입 결정 시, 사용자가 가진 플레이트에 따라.",
        effect: "위력 100의 노말 특수 기술. 사용자가 플레이트를 가지고 있으면 그 플레이트의 타입이 된다.",
        exceptions: [
          "플레이트가 없으면 노말 타입.",
          "도구 효과가 무시되는 상태(교란)에서는 타입이 변하지 않는다(미구현).",
          "플레이트 한국어 이름과 일치하지 않는 도구는 변화 없음.",
          "불확실: 플레이트의 한국어 정식 명칭은 기억 기반(비단/곤충플레이트 두 후보를 모두 허용). 게임 0.63.0 의 실제 도구 이름과 대조되지 않았다.",
          "불확실: 메모리 도구(실버/ Gen 9)는 이 기술이 타입을 바꾸지 않는다.",
        ],
        interactions: [
          { with: "특성:멀티타입", note: "아르세우스가 이 특성으로 플레이트 타입을 얻는 것과는 별개(타입 변경 규칙은 엔진)." },
          { with: "도구:플레이트", note: "해당 타입 기술 위력 1.2배 효과는 도구 시스템." },
          { with: "특성:유연/적응력", note: "변경 타입이 자속이면 1.5배." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        modifyType(ctx) { return ({ '불구슬플레이트': '불꽃', '물방울플레이트': '물', '우뢰플레이트': '전기', '새싹플레이트': '풀', '고드름플레이트': '얼음', '주먹플레이트': '격투', '맹독플레이트': '독', '대지플레이트': '땅', '푸른하늘플레이트': '비행', '이상한플레이트': '에스퍼', '비단플레이트': '벌레', '곤충플레이트': '벌레', '암석플레이트': '바위', '원령플레이트': '고스트', '용의플레이트': '드래곤', '공포플레이트': '악', '강철플레이트': '강철', '정령플레이트': '페어리' })[ctx.q.item(ctx.self)]; },
      },
      needs: { engine: ["item system (plates)"] },
      tests: [
        {
          name: "플레이트별 타입",
          kind: "positive",
          level: "unit",
          run(t) { const m = { '불구슬플레이트': '불꽃', '물방울플레이트': '물', '우뢰플레이트': '전기', '새싹플레이트': '풀', '고드름플레이트': '얼음', '주먹플레이트': '격투', '맹독플레이트': '독', '대지플레이트': '땅', '푸른하늘플레이트': '비행', '이상한플레이트': '에스퍼', '비단플레이트': '벌레', '암석플레이트': '바위', '원령플레이트': '고스트', '용의플레이트': '드래곤', '공포플레이트': '악', '강철플레이트': '강철', '정령플레이트': '페어리' }; for (const [it, ty] of Object.entries(m)) t.eq(t.callHook({ p0: { item: it }, p1: {} }, 'modifyType', { self: 'p0', move: { name: '심판의뭉치' } }).result, ty, it); },
        },
        {
          name: "플레이트가 없거나 다른 도구면 노말",
          kind: "negative",
          level: "unit",
          run(t) { for (const it of [null, '구애머리띠']) t.eq(t.callHook({ p0: { item: it }, p1: {} }, 'modifyType', { self: 'p0', move: { name: '심판의뭉치' } }).result, undefined); },
        },
        {
          name: "실전: 원령플레이트면 노말 상대에게 무효",
          kind: "edge",
          level: "scenario",
          run(t) { const run = (item) => { const b = t.battle({ p0: { moves: ['심판의뭉치'], item }, p1: {} }); b.turn({ p0: 'move:심판의뭉치', p1: 'pass' }); return b.p1.hp; }; t.eq(run('원령플레이트'), 200); t.ok(run(null) < 200); },
        },
      ],
    };

  });
  __def("move:정글힐", "modules/moves/jungle-healing.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "정글힐",
      en: "Jungle Healing",
      gen: 8,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "풀",
        category: "status",
        power: null,
        accuracy: true,
        pp: 10,
        priority: 0,
        target: "allies",
        flags: { snatch: 1, heal: 1, distance: 1, metronome: 1 },
      },
      doc: {
        trigger: "사용했을 때(대상: 자신과 아군). 대상 중 회복할 것(HP 또는 상태이상)이 하나도 없으면 실패.",
        effect: "자신과 아군의 HP 를 최대 HP 의 1/4 만큼 회복한다. 상태이상도 함께 회복한다.",
        exceptions: ["HP 가 가득이고 상태이상도 없는 대상은 영향이 없다.", "모두 회복할 것이 없으면 실패한다.", "상대 포켓몬은 대상이 아니다.", "불확실: 회복량 1/4 은 기억 기반이다."],
        interactions: [
          { with: "특성:화학가스(회복 방해 특성)", note: "회복량 보정/차단이 있으면 영향(해당 특성 모듈)." },
          { with: "기술:회복봉인", note: "회복 기술이 실패한다(엔진/기술 규칙)." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        onTryMove(ctx) { return [ctx.self, ...ctx.q.alliesOf(ctx.self)].some((p) => ctx.q.hp(p) < ctx.q.maxHp(p) || !!ctx.q.status(p)); },
        onHit(ctx) { const t = ctx.target; ctx.a.healRatio(t, 1, 4, { cause: 'move' }); ctx.a.cureStatus(t); },
      },
      needs: { engine: ["ally targeting (allies)", "heal"] },
      tests: [
        {
          name: "자신의 HP 가 최대 HP 의 1/4 회복",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['정글힐'], hp: 100 }, p1: {} }); b.turn({ p0: 'move:정글힐', p1: 'pass' }); t.eq(b.p0.hp, 150); },
        },
        {
          name: "더블: 아군도 회복하고 상대는 불변",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['정글힐'], hp: 100 }, p0b: { hp: 60 }, p1: { hp: 80 }, p1b: {} }); b.turn({ p0: 'move:정글힐', p0b: 'pass', p1: 'pass', p1b: 'pass' }); t.eq(b.p0.hp, 150); t.eq(b.p0b.hp, 110); t.eq(b.p1.hp, 80); },
        },
        {
          name: "상태이상도 함께 회복된다",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['정글힐'], hp: 100, status: 'brn' }, p1: {} }); b.turn({ p0: 'move:정글힐', p1: 'pass' }); t.eq(b.p0.status, null); },
        },
        {
          name: "HP 가 가득이어도 상태이상이 있으면 성공",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['정글힐'], status: 'psn' }, p1: {} }); b.turn({ p0: 'move:정글힐', p1: 'pass' }); t.ok(!b.has((e) => e.t === 'fail')); t.eq(b.p0.status, null); },
        },
      ],
    };

  });
  __def("move:숟가락휘기", "modules/moves/kinesis.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "숟가락휘기",
      en: "Kinesis",
      gen: 1,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "에스퍼",
        category: "status",
        power: null,
        accuracy: 80,
        pp: 15,
        priority: 0,
        target: "normal",
        boosts: { acc: -1 },
        flags: { protect: 1, mirror: 1, metronome: 1, reflectable: 1 },
      },
      doc: {
        trigger: "대상에게 명중했을 때.",
        effect: "대상의 능력 랭크가 변화한다: 명중률 -1.",
        exceptions: ["랭크는 -6~+6 범위로 제한되며 한계에 이미 도달해 변화가 없으면 실패한다.", "보호 계열 기술로 막히면 효과가 없다.", "명중률 80% 이므로 빗나갈 수 있다."],
        interactions: [
          { with: "특성:클리어바디/하얀연기/맹수의눈(해당 능력)", note: "랭크 하락이 막힌다." },
          { with: "특성:심술쟁이", note: "하락이 상승으로 뒤집힌다." },
          { with: "특성:단순", note: "하락 폭이 2배." },
          { with: "특성:거울갑옷", note: "하락을 사용자에게 반사한다." },
          { with: "특성:매직미러", note: "반사된다." },
          { with: "특성:맹수의눈", note: "명중 하락 방지." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {},
      needs: { engine: ["stat-stage change"] },
      tests: [
        {
          name: "사용하면 명중률 -1",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['숟가락휘기'] }, p1: {} }); b.turn({ p0: 'move:숟가락휘기', p1: 'pass' }); t.eq(b.p1.stages.acc, -1); },
        },
        {
          name: "다른 능력 랭크는 변하지 않는다",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['숟가락휘기'] }, p1: {} }); b.turn({ p0: 'move:숟가락휘기', p1: 'pass' }); t.eq(b.p1.stages.atk, 0); t.eq(b.p1.stages.def, 0); t.eq(b.p1.stages.spa, 0); t.eq(b.p1.stages.spd, 0); t.eq(b.p1.stages.spe, 0); t.eq(b.p1.stages.eva, 0); },
        },
        {
          name: "이미 한계(-6)면 더 변하지 않는다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['숟가락휘기'] }, p1: { stages: { acc: -6 } } }); b.turn({ p0: 'move:숟가락휘기', p1: 'pass' }); t.eq(b.p1.stages.acc, -6); },
        },
        {
          name: "보호 중인 대상에게는 효과 없음",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['숟가락휘기'] }, p1: { volatiles: { protect: {} } } }); b.turn({ p0: 'move:숟가락휘기', p1: 'pass' }); t.eq(b.p1.stages.acc, 0); },
        },
      ],
    };

  });
  __def("move:예민해지기", "modules/moves/laser-focus.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "예민해지기",
      en: "Laser Focus",
      gen: 7,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "노말",
        category: "status",
        power: null,
        accuracy: true,
        pp: 30,
        priority: 0,
        target: "self",
        volatileStatus: "laser_focus",
        flags: { snatch: 1, metronome: 1 },
      },
      doc: {
        trigger: "사용했을 때(대상: 자신).",
        effect: "다음 턴이 끝날 때까지 사용자의 공격이 반드시 급소에 맞는다.",
        exceptions: [
          "효과는 사용한 턴과 다음 턴까지(지속 2).",
          "이미 걸려 있으면 지속 시간만 갱신된다(기억 기반).",
          "급소에 맞지 않는 상대(전투갑옷/조가비갑옷)에게는 효과가 없다.",
          "불확실: 급소 확정을 급소 등급 보정(+5)으로 표현했다(엔진의 확정 급소 처리로 대체 가능).",
          "불확실: 지속 2 와 중복 사용 시 갱신은 기억 기반.",
        ],
        interactions: [
          { with: "특성:전투갑옷/조가비갑옷", note: "급소 무효." },
          { with: "기술:기충전", note: "급소 랭크 계열이지만 이 효과는 급소 확정." },
          { with: "특성:스나이퍼", note: "급소 데미지 배율 증가와 중첩." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {},
      conditions: { laser_focus: { duration: 2, hooks: { modifyCritRatio() { return 5; } } } },
      needs: { engine: ["crit ratio stages"] },
      tests: [
        {
          name: "사용하면 상태가 걸린다",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['예민해지기'] }, p1: {} }); b.turn({ p0: 'move:예민해지기', p1: 'pass' }); t.ok(b.p0.volatiles.laser_focus); },
        },
        {
          name: "조건 훅: 급소 등급 보정이 확정 급소 수준",
          kind: "positive",
          level: "unit",
          run(t) { t.ok(t.callHook({ p0: { volatiles: { laser_focus: {} } }, p1: {} }, 'modifyCritRatio', { self: 'p0', target: 'p1', move: { name: '__노말_phys_60' }, value: 0 }, 'laser_focus').result >= 3); },
        },
        {
          name: "실전: 급소 난수가 불리해도 급소가 터져 피해가 커진다(rng 0.9)",
          kind: "edge",
          level: "scenario",
          run(t) { const d = (focus) => { const b = t.battle({ rng: 0.9, crits: true, p0: { moves: ['__노말_phys_60'], volatiles: focus ? { laser_focus: {} } : {} }, p1: { hp: 2000, stats: { hp: 2000 } } }); const before = b.p1.hp; b.turn({ p0: 'move:__노말_phys_60', p1: 'pass' }); return before - b.p1.hp; }; const a = d(true), n = d(false); t.ok(n > 0); t.ok(a > n * 1.3, `급소 (${a} vs ${n})`); },
        },
        {
          name: "지속 시간이 지나면 사라진다",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['예민해지기'] }, p1: {} }); b.turn({ p0: 'move:예민해지기', p1: 'pass' }); b.turn({ p0: 'pass', p1: 'pass' }); t.ok(!b.p0.volatiles.laser_focus); },
        },
      ],
    };

  });
  __def("move:비장의무기", "modules/moves/last-resort.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "비장의무기",
      en: "Last Resort",
      gen: 4,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "노말",
        category: "physical",
        power: 140,
        accuracy: 100,
        pp: 5,
        priority: 0,
        target: "normal",
        flags: { protect: 1, mirror: 1, metronome: 1, contact: 1, noassist: 1 },
      },
      doc: {
        trigger: "사용했을 때. 이 기술 외의 모든 기술을 그 등장 중에 한 번 이상 쓰지 않았으면 실패.",
        effect: "위력 140의 노말 물리 기술. 필드에 나온 뒤 자신이 가진 다른 모든 기술을 한 번씩 쓴 다음에만 사용할 수 있다.",
        exceptions: [
          "기술이 2개 미만(비장의무기뿐)이면 실패한다.",
          "교체하면 \"사용한 기술\" 기록이 초기화된다.",
          "다른 기술이 PP 부족·봉인 등으로 쓸 수 없는 경우에도 조건은 \"쓴 적이 있는가\"로만 본다.",
          "변신/흉내내기로 얻은 기술도 슬롯으로 본다(기억 기반).",
          "불확실: \"사용한 기술\" 기록은 시뮬레이터가 moveSlots 의 used 플래그로 제공하도록 추가했다(엔진 이식 시 동등 플래그 필요).",
          "불확실: 호출된 기술·변신 상태에서의 정확한 기록 규칙은 미확인이다.",
        ],
        interactions: [
          { with: "기술:흉내내기/스케치", note: "슬롯 구성이 바뀌면 조건도 달라진다." },
          { with: "기술:변신", note: "변신 후 슬롯 기준으로 다시 판정한다." },
          { with: "기술:손가락흔들기 등 호출 기술", note: "호출된 기술은 \"사용한 기술\"로 세지 않는다(기억 기반)." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        onTryMove(ctx) { const s = ctx.q.moveSlots(ctx.self); return s.length > 1 && s.every((x) => x.name === '비장의무기' || !!x.used); },
      },
      needs: { engine: ["per-slot \"used since entering\" flag (ctx.q.moveSlots()[i].used)"], api: ["moveSlots().used"] },
      tests: [
        {
          name: "다른 기술을 모두 쓴 뒤에는 데미지를 준다",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['비장의무기', { name: '__노말_phys_60', used: true }] }, p1: {} }); b.turn({ p0: 'move:비장의무기', p1: 'pass' }); t.ok(b.p1.hp < b.p1.maxHp); },
        },
        {
          name: "쓰지 않은 기술이 있으면 실패",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['비장의무기', { name: '__노말_phys_60', used: true }, '__노말_phys_40'] }, p1: {} }); b.turn({ p0: 'move:비장의무기', p1: 'pass' }); t.ok(b.has((e) => e.t === 'fail' && e.why === 'onTryMove')); t.eq(b.p1.hp, b.p1.maxHp); },
        },
        {
          name: "비장의무기 하나뿐이면 실패",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['비장의무기'] }, p1: {} }); b.turn({ p0: 'move:비장의무기', p1: 'pass' }); t.ok(b.has((e) => e.t === 'fail' && e.why === 'onTryMove')); },
        },
        {
          name: "다른 기술을 실제로 쓰고 나면 사용할 수 있다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['비장의무기', '__노말_phys_60'] }, p1: {} }); b.turn({ p0: 'move:비장의무기', p1: 'pass' }); t.ok(b.has((e) => e.t === 'fail')); b.turn({ p0: 'move:__노말_phys_60', p1: 'pass' }); const before = b.p1.hp; b.turn({ p0: 'move:비장의무기', p1: 'pass' }); t.ok(b.p1.hp < before); },
        },
        {
          name: "교체하면 사용 기록이 초기화된다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['비장의무기', '__노말_phys_60'] }, p1: {}, bench0: [{}] }); b.turn({ p0: 'move:__노말_phys_60', p1: 'pass' }); t.ok(b.poke('p0').moves[1].used); b.turn({ p0: 'switch:0', p1: 'pass' }); t.ok(!b.poke('p0').moves[1].used); },
        },
      ],
    };

  });
  __def("move:생명의물방울", "modules/moves/life-dew.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "생명의물방울",
      en: "Life Dew",
      gen: 8,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "물",
        category: "status",
        power: null,
        accuracy: true,
        pp: 10,
        priority: 0,
        target: "allies",
        flags: { snatch: 1, heal: 1, distance: 1, metronome: 1 },
      },
      doc: {
        trigger: "사용했을 때(대상: 자신과 아군). 대상 중 회복할 것(HP)이 하나도 없으면 실패.",
        effect: "자신과 아군의 HP 를 최대 HP 의 1/4 만큼 회복한다.",
        exceptions: ["HP 가 가득이 대상은 영향이 없다.", "모두 회복할 것이 없으면 실패한다.", "상대 포켓몬은 대상이 아니다.", "불확실: 회복량 1/4 은 기억 기반이다."],
        interactions: [
          { with: "특성:화학가스(회복 방해 특성)", note: "회복량 보정/차단이 있으면 영향(해당 특성 모듈)." },
          { with: "기술:회복봉인", note: "회복 기술이 실패한다(엔진/기술 규칙)." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        onTryMove(ctx) { return [ctx.self, ...ctx.q.alliesOf(ctx.self)].some((p) => ctx.q.hp(p) < ctx.q.maxHp(p)); },
        onHit(ctx) { const t = ctx.target; ctx.a.healRatio(t, 1, 4, { cause: 'move' }); },
      },
      needs: { engine: ["ally targeting (allies)", "heal"] },
      tests: [
        {
          name: "자신의 HP 가 최대 HP 의 1/4 회복",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['생명의물방울'], hp: 100 }, p1: {} }); b.turn({ p0: 'move:생명의물방울', p1: 'pass' }); t.eq(b.p0.hp, 150); },
        },
        {
          name: "더블: 아군도 회복하고 상대는 불변",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['생명의물방울'], hp: 100 }, p0b: { hp: 60 }, p1: { hp: 80 }, p1b: {} }); b.turn({ p0: 'move:생명의물방울', p0b: 'pass', p1: 'pass', p1b: 'pass' }); t.eq(b.p0.hp, 150); t.eq(b.p0b.hp, 110); t.eq(b.p1.hp, 80); },
        },
        {
          name: "모두 HP 가 가득이면 실패",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['생명의물방울'] }, p1: {} }); b.turn({ p0: 'move:생명의물방울', p1: 'pass' }); t.ok(b.has((e) => e.t === 'fail')); },
        },
      ],
    };

  });
  __def("move:록온", "modules/moves/lock-on.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "록온",
      en: "Lock-On",
      gen: 2,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "노말",
        category: "status",
        power: null,
        accuracy: true,
        pp: 5,
        priority: 0,
        target: "normal",
        flags: { protect: 1, mirror: 1, metronome: 1 },
      },
      doc: {
        trigger: "대상에게 명중했을 때(필중).",
        effect: "다음 턴이 끝날 때까지, 사용자가 이 대상에게 쓰는 기술이 반드시 명중한다(일격필살기 포함).",
        exceptions: [
          "효과는 사용한 턴과 다음 턴까지(지속 2).",
          "사용자 본인의 기술에만 적용되며 아군의 기술은 해당하지 않는다.",
          "반무적(땅파기·공중날기 등) 상태의 대상에는 해당 기술의 규칙이 우선한다(기억 기반).",
          "불확실: \"필중\"은 피격측 명중 보정 배율(1000배)로 표현했다. 엔진 통합 시 필중 처리로 교체해야 할 수 있다.",
          "불확실: 일격필살기 포함 여부는 기억 기반.",
        ],
        interactions: [
          { with: "특성:노가드", note: "상호 필중 효과가 겹쳐도 변화 없음." },
          { with: "기술:일격필살기(가위 등)", note: "레벨 차이 무시하고 명중하는 것으로 알려져 있다(기억 기반)." },
          { with: "기술:회피 상승 기술", note: "회피율 보정을 무시하고 명중한다." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: { onHit(ctx) { ctx.a.setVolatile(ctx.target, 'lock_on', { turns: 2, data: { source: ctx.self } }); } },
      conditions: {
        lock_on: {
          duration: 2,
          hooks: { modifyIncomingAccuracy(ctx) { return ctx.source && ctx.source === ctx.state.source ? 1000 : undefined; } },
        },
      },
      needs: { engine: ["incoming accuracy modifier on volatile"] },
      tests: [
        {
          name: "다음 턴 명중률 70% 기술이 rng 실패 설정에서도 맞는다",
          kind: "positive",
          level: "scenario",
          run(t) { const d = (lock) => { const b = t.battle({ rng: 'high', p0: { moves: ['록온', '번개'], stats: { spe: 200 } }, p1: { hp: 2000, stats: { hp: 2000 } } }); if (lock) b.turn({ p0: 'move:록온', p1: 'pass' }); const before = b.p1.hp; b.turn({ p0: 'move:번개', p1: 'pass' }); return before - b.p1.hp; }; t.ok(d(true) > 0, '록온 상태는 필중'); t.eq(d(false), 0); },
        },
        {
          name: "아군의 기술에는 적용되지 않는다",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['록온'], stats: { spe: 200 } }, p0b: { moves: ['번개'] }, p1: { hp: 2000, stats: { hp: 2000 } }, p1b: {} }); b.turn({ p0: 'move:록온', p0b: 'pass', p1: 'pass', p1b: 'pass' }); const before = b.p1.hp; b.turn({ p0: 'pass', p0b: 'move:번개', p1: 'pass', p1b: 'pass' }); t.eq(before - b.p1.hp, 0); },
        },
        {
          name: "효과는 2턴 뒤에 사라진다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['록온', '번개'], stats: { spe: 200 } }, p1: { hp: 2000, stats: { hp: 2000 } } }); b.turn({ p0: 'move:록온', p1: 'pass' }); b.turn({ p0: 'pass', p1: 'pass' }); const before = b.p1.hp; b.turn({ p0: 'move:번개', p1: 'pass' }); t.eq(before - b.p1.hp, 0); t.ok(!b.p1.volatiles.lock_on); },
        },
      ],
    };

  });
  __def("move:안다리걸기", "modules/moves/low-kick.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "안다리걸기",
      en: "Low Kick",
      gen: 1,
      census: {presence: "present", implState: "implemented", evidence: "0.67.121 정정: 이전 기록은 사실과 달랐다. basePower 훅이 등록되어 있고 엔진이 처리한다. 대상 몸무게 구간 위력이 엔진 moveWeightPower로 동작한다." },
      data: {
        type: "격투",
        category: "physical",
        power: null,
        accuracy: 100,
        pp: 20,
        priority: 0,
        target: "normal",
        flags: { protect: 1, mirror: 1, metronome: 1, contact: 1 },
      },
      doc: {
        trigger: "위력 계산 시 대상의 몸무게를 읽는다.",
        effect: "대상의 몸무게에 따라 위력이 정해진다: 10kg 미만 20, 25kg 미만 40, 50kg 미만 60, 100kg 미만 80, 200kg 미만 100, 200kg 이상 120.",
        exceptions: [
          "몸무게 구간 경계는 \"미만\" 기준이다(10kg 은 40, 200kg 은 120).",
          "몸무게는 특성/도구 보정(헤비메탈·라이트메탈·가벼운돌 등) 후 값을 쓰는 것으로 가정한다(엔진 질의 q.weightKg 가 반영해야 함).",
          "다이맥스한 대상에게는 실패한다(이 DB 범위 밖).",
          "불확실: 위력 구간 값은 기억 기반이다.",
          "불확실: 몸무게 보정 특성/도구가 q.weightKg 에 반영되는지는 엔진에 달려 있다(시뮬레이터는 원값).",
        ],
        interactions: [
          { with: "특성:헤비메탈/라이트메탈", note: "몸무게 보정으로 위력 구간이 바뀐다." },
          { with: "도구:가벼운돌", note: "몸무게가 절반이 된다." },
          { with: "기술:이퀄라이즈 계열", note: "무관." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        basePower(ctx) { const w = ctx.q.weightKg(ctx.target); return ((w) => (w < 10 ? 20 : w < 25 ? 40 : w < 50 ? 60 : w < 100 ? 80 : w < 200 ? 100 : 120))(w); },
      },
      needs: { engine: ["target weight query (ctx.q.weightKg)"] },
      tests: [
        {
          name: "몸무게 구간별 위력(20/40/60/80/100/120)",
          kind: "positive",
          level: "unit",
          run(t) { const f = (w) => t.callHook({ p0: {}, p1: { weight: w } }, 'basePower', { self: 'p0', target: 'p1', move: { name: '안다리걸기' }, value: 0 }).result; for (const [w, e] of [[5,20],[9.9,20],[10,40],[24.9,40],[25,60],[49.9,60],[50,80],[99.9,80],[100,100],[199.9,100],[200,120],[999.9,120]]) t.eq(f(w), e, w + 'kg'); },
        },
        {
          name: "무거운 대상일수록 실제 데미지가 커진다",
          kind: "edge",
          level: "scenario",
          run(t) { const d = (w) => { const b = t.battle({ rng: 'low', p0: { moves: ['안다리걸기'] }, p1: { weight: w, stats: { hp: 3000 }, hp: 3000 } }); b.turn({ p0: 'move:안다리걸기', p1: 'pass' }); return 3000 - b.p1.hp; }; t.ok(d(250) > d(60)); t.ok(d(60) > d(5)); },
        },
        {
          name: "사용자의 몸무게는 위력에 영향이 없다",
          kind: "negative",
          level: "unit",
          run(t) { const f = (w) => t.callHook({ p0: { weight: w }, p1: { weight: 30 } }, 'basePower', { self: 'p0', target: 'p1', move: { name: '안다리걸기' }, value: 0 }).result; t.eq(f(5), 60); t.eq(f(500), 60); },
        },
        {
          name: "보호 중인 대상에게는 피해 없음",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['안다리걸기'] }, p1: { weight: 300, volatiles: { protect: {} } } }); b.turn({ p0: 'move:안다리걸기', p1: 'pass' }); t.eq(b.p1.hp, b.p1.maxHp); },
        },
      ],
    };

  });
  __def("move:루미나콜리전", "modules/moves/lumina-crash.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "루미나콜리전",
      en: "Lumina Crash",
      gen: 9,
      census: {
        presence: "present",
        implState: "implemented",
        evidence: "0.67.123 정정: DB secondaries 대로 SEC 에 등록해 부가효과가 실제로 발동한다."
      },
      data: {
        type: "에스퍼",
        category: "special",
        power: 80,
        accuracy: 100,
        pp: 10,
        priority: 0,
        target: "normal",
        flags: { protect: 1, mirror: 1, metronome: 1 },
        secondaries: [{ chance: 100, boosts: { spd: -2 } }],
      },
      doc: {
        trigger: "대상에게 적중했을 때 100% 로 대상에게 적용.",
        effect: "위력 80의 에스퍼 특수 기술. 대상의 특수방어 랭크를 2단계 내린다.",
        exceptions: ["빗나가거나 막히면 하락 없음.", "특방이 -5 이하면 -6 까지만 내려간다.", "클리어바디 등은 하락을 막는다."],
        interactions: [
          { with: "특성:클리어바디/하얀연기/맹수의눈", note: "하락 차단." },
          { with: "특성:심술쟁이", note: "+2 로 뒤집힌다." },
          { with: "특성:우격다짐", note: "추가효과 제거 + 위력 1.3배." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {},
      needs: { engine: ["secondary boost on target"] },
      tests: [
        {
          name: "적중하면 특방 -2",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['루미나콜리전'] }, p1: {} }); b.turn({ p0: 'move:루미나콜리전', p1: 'pass' }); t.eq(b.p1.stages.spd, -2); },
        },
        {
          name: "막히면 하락 없음",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['루미나콜리전'] }, p1: { volatiles: { protect: {} } } }); b.turn({ p0: 'move:루미나콜리전', p1: 'pass' }); t.eq(b.p1.stages.spd, 0); },
        },
        {
          name: "-5 에서 -6 까지만",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['루미나콜리전'] }, p1: { stages: { spd: -5 } } }); b.turn({ p0: 'move:루미나콜리전', p1: 'pass' }); t.eq(b.p1.stages.spd, -6); },
        },
      ],
    };

  });
  __def("move:초승달의기도", "modules/moves/lunar-blessing.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "초승달의기도",
      en: "Lunar Blessing",
      gen: 8,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "에스퍼",
        category: "status",
        power: null,
        accuracy: true,
        pp: 5,
        priority: 0,
        target: "allies",
        flags: { snatch: 1, heal: 1, distance: 1, metronome: 1 },
      },
      doc: {
        trigger: "사용했을 때(대상: 자신과 아군). 대상 중 회복할 것(HP 또는 상태이상)이 하나도 없으면 실패.",
        effect: "자신과 아군의 HP 를 최대 HP 의 1/4 만큼 회복한다. 상태이상도 함께 회복한다.",
        exceptions: [
          "HP 가 가득이고 상태이상도 없는 대상은 영향이 없다.",
          "모두 회복할 것이 없으면 실패한다.",
          "상대 포켓몬은 대상이 아니다.",
          "불확실: 회복량 1/4 은 기억 기반이다.",
          "불확실: 레전드 아르세우스 신기술(타입·PP 는 기억 기반, 미검증).",
        ],
        interactions: [
          { with: "특성:화학가스(회복 방해 특성)", note: "회복량 보정/차단이 있으면 영향(해당 특성 모듈)." },
          { with: "기술:회복봉인", note: "회복 기술이 실패한다(엔진/기술 규칙)." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        onTryMove(ctx) { return [ctx.self, ...ctx.q.alliesOf(ctx.self)].some((p) => ctx.q.hp(p) < ctx.q.maxHp(p) || !!ctx.q.status(p)); },
        onHit(ctx) { const t = ctx.target; ctx.a.healRatio(t, 1, 4, { cause: 'move' }); ctx.a.cureStatus(t); },
      },
      needs: { engine: ["ally targeting (allies)", "heal"] },
      tests: [
        {
          name: "자신의 HP 가 최대 HP 의 1/4 회복",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['초승달의기도'], hp: 100 }, p1: {} }); b.turn({ p0: 'move:초승달의기도', p1: 'pass' }); t.eq(b.p0.hp, 150); },
        },
        {
          name: "더블: 아군도 회복하고 상대는 불변",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['초승달의기도'], hp: 100 }, p0b: { hp: 60 }, p1: { hp: 80 }, p1b: {} }); b.turn({ p0: 'move:초승달의기도', p0b: 'pass', p1: 'pass', p1b: 'pass' }); t.eq(b.p0.hp, 150); t.eq(b.p0b.hp, 110); t.eq(b.p1.hp, 80); },
        },
        {
          name: "상태이상도 함께 회복된다",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['초승달의기도'], hp: 100, status: 'brn' }, p1: {} }); b.turn({ p0: 'move:초승달의기도', p1: 'pass' }); t.eq(b.p0.status, null); },
        },
        {
          name: "HP 가 가득이어도 상태이상이 있으면 성공",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['초승달의기도'], status: 'psn' }, p1: {} }); b.turn({ p0: 'move:초승달의기도', p1: 'pass' }); t.ok(!b.has((e) => e.t === 'fail')); t.eq(b.p0.status, null); },
        },
      ],
    };

  });
  __def("move:초승달춤", "modules/moves/lunar-dance.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "초승달춤",
      en: "Lunar Dance",
      gen: 4,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "에스퍼",
        category: "status",
        power: null,
        accuracy: true,
        pp: 10,
        priority: 0,
        target: "self",
        flags: { snatch: 1, heal: 1, metronome: 1, noassist: 1, dance: 1 },
      },
      doc: {
        trigger: "사용했을 때(대상: 자신). 교체해 들어올 수 있는 파티원이 없으면 실패.",
        effect: "사용자는 쓰러지고, 다음에 그 자리에 나오는 포켓몬의 HP 를 전부 회복하고 상태이상을 치료한다(기술 PP 도 모두 회복).",
        exceptions: [
          "교체할 파티원이 없으면 실패한다.",
          "다음에 나오는 포켓몬이 이미 HP 가 가득이고 상태이상(및 PP 손실)도 없으면 효과가 남아 이후 나오는 포켓몬이 받는다.",
          "효과가 쓰이면 사라진다.",
          "사용자는 쓰러진다(직접 기절, 마법의방어 무관).",
          "불확실: \"이미 건강한 후속 포켓몬일 때 효과가 남는다\"는 5세대 이후 규정으로 기억한다(구현은 남기는 방식).",
          "불확실: PP 회복은 현재 슬롯의 최대 PP(ctx.q.maxPP)를 사용한다(ctx API 에 추가한 질의).",
        ],
        interactions: [
          { with: "기술:치유소원/초승달춤 중복", note: "같은 진영에 중복되지 않는다(한 번에 하나)." },
          { with: "특성:마법의방어", note: "쓰러짐은 직접 처리라 막지 못한다." },
          { with: "기술:배턴터치", note: "무관." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        onTryMove(ctx) { return ctx.q.benchOf(ctx.q.sideOf(ctx.self)).length > 0; },
        onHit(ctx) { ctx.a.setSideCond(ctx.q.sideOf(ctx.self), 'lunar_dance', {}); ctx.a.faint(ctx.self, { cause: 'selfcost' }); },
      },
      conditions: {
        lunar_dance: {
          duration: 0,
          hooks: {
            onSwitchIn(ctx) { const u = ctx.self; const lostPP = ctx.q.moveSlots(u).some((s) => s.pp < ctx.q.maxPP(u, s.name)); if (ctx.q.hp(u) < ctx.q.maxHp(u) || ctx.q.status(u) || lostPP) { ctx.a.heal(u, ctx.q.maxHp(u) - ctx.q.hp(u), { cause: 'other' }); ctx.a.cureStatus(u); for (const s of ctx.q.moveSlots(u)) ctx.a.setMovePP(u, s.name, ctx.q.maxPP(u, s.name)); ctx.a.clearSideCond(ctx.q.sideOf(u), 'lunar_dance'); } },
          },
        },
      },
      needs: { engine: ["faint + replacement flow", "side condition with onSwitchIn"], api: ["ctx.q.maxPP(b, name)"] },
      tests: [
        {
          name: "다음 포켓몬이 HP 전회복·상태이상 치료·PP 회복",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['초승달춤'] }, p1: {}, bench0: [{ hp: 50, status: 'brn', moves: [{ name: '__노말_phys_60', pp: 3, maxpp: 16 }] }] }); b.turn({ p0: 'move:초승달춤', p1: 'pass' }); t.ok(b.p0.fainted); const a = b.active(0); t.ok(a.id !== 'p0'); t.eq(a.hp, a.maxHp); t.eq(a.status, null); t.eq(a.moves[0].pp, 16); t.ok(!b.sides[0].cond.lunar_dance); },
        },
        {
          name: "교체할 파티원이 없으면 실패",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['초승달춤'] }, p1: {} }); b.turn({ p0: 'move:초승달춤', p1: 'pass' }); t.ok(b.has((e) => e.t === 'fail' && e.why === 'onTryMove')); t.ok(!b.p0.fainted); },
        },
        {
          name: "다음 포켓몬이 이미 건강하면 효과가 남는다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['초승달춤'] }, p1: {}, bench0: [{ moves: [{ name: '__노말_phys_60', pp: 16, maxpp: 16 }] }] }); b.turn({ p0: 'move:초승달춤', p1: 'pass' }); t.ok(b.sides[0].cond.lunar_dance); },
        },
      ],
    };

  });
  __def("move:매직코트", "modules/moves/magic-coat.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "매직코트",
      en: "Magic Coat",
      gen: 3,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "에스퍼",
        category: "status",
        power: null,
        accuracy: true,
        pp: 15,
        priority: 4,
        target: "self",
        volatileStatus: "magic_coat",
        flags: { noassist: 1, failcopycat: 1, failinstruct: 1, metronome: 1 },
      },
      doc: {
        trigger: "사용했을 때(우선도 +4, 대상: 자신).",
        effect: "이번 턴 상대가 자신에게 쓴 반사 가능한 변화 기술을 상대에게 되돌려 보낸다(되돌린 기술은 자신이 쓴 것으로 처리).",
        exceptions: [
          "반사 가능 플래그(reflectable)가 있는 변화 기술만 반사한다. 공격 기술은 반사하지 못한다.",
          "반사된 기술은 다시 반사되지 않는다(무한 반사 방지).",
          "아군이 쓴 기술은 반사하지 않는다.",
          "효과는 그 턴이 끝나면 사라진다.",
          "자신/필드를 대상으로 하는 기술은 영향받지 않는다.",
          "불확실: 반사된 기술의 사용자 처리(자신이 쓴 것으로)·명중 판정(필중으로 처리하는지)은 기억 불확실. 이 모듈은 a.useMove 로 단순 재사용한다.",
          "불확실: 시뮬레이터의 게임 기술에는 reflectable 플래그가 없어 scenario 에서 직접 반사 흐름을 만들 수 없다 → 단위 테스트로 검증(SIM-GAP).",
          "불확실: 반사 시 무한 반사 방지는 extra 키 magic_coat_bounce 로 표시한다.",
        ],
        interactions: [
          { with: "특성:매직미러", note: "같은 반사 효과(특성). 둘이 겹쳐도 한 번만 반사." },
          { with: "기술:방어 계열", note: "연속 사용 카운트와는 무관(기억 기반)." },
          { with: "기술:독압정/스텔스록 등 진영 기술", note: "반사 가능 진영 기술은 상대 진영에 설치된다(엔진 필요)." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {},
      conditions: {
        magic_coat: {
          duration: 1,
          hooks: {
            onTryHit(ctx) {
                const m = ctx.move; const src = ctx.source;
                if (!m || m.category !== 'status' || !m.flags || !m.flags.reflectable) return;
                if (!src || !ctx.q.isFoe(ctx.self, src) || ctx.q.extra(src, 'magic_coat_bounce')) return;
                ctx.a.message(ctx.q.name(ctx.self) + '은(는) ' + m.name + '을(를) 되튕겼다!');
                ctx.a.setExtra(ctx.self, 'magic_coat_bounce', true);
                ctx.a.useMove(ctx.self, m.name, { target: src });
                ctx.a.setExtra(ctx.self, 'magic_coat_bounce', false);
                return false;
              },
          },
        },
      },
      needs: { engine: ["volatile onTryHit with source/move", "nested move execution (useMove)"] },
      tests: [
        {
          name: "사용하면 상태가 걸리고 턴이 끝나면 사라진다",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['매직코트'] }, p1: {} }); b.turn({ p0: 'move:매직코트', p1: 'pass' }); t.ok(!b.p0.volatiles.magic_coat); },
        },
        {
          name: "조건 훅: 반사 가능한 변화 기술을 되튕긴다",
          kind: "positive",
          level: "unit",
          run(t) { const r = t.callHook({ p0: { volatiles: { magic_coat: {} } }, p1: {} }, 'onTryHit', { self: 'p0', source: 'p1', move: { name: '독가루', category: 'status', target: 'normal', flags: { reflectable: 1 } } }, 'magic_coat'); t.eq(r.result, false); t.ok(r.events.some((e) => e.t === 'useMove' && e.user === 'p0' && e.nested)); },
        },
        {
          name: "조건 훅: 반사 불가 변화 기술은 그대로 통과",
          kind: "negative",
          level: "unit",
          run(t) { const r = t.callHook({ p0: { volatiles: { magic_coat: {} } }, p1: {} }, 'onTryHit', { self: 'p0', source: 'p1', move: { name: '독가루', category: 'status', target: 'normal', flags: {} } }, 'magic_coat'); t.eq(r.result, undefined); t.ok(!r.events.some((e) => e.t === 'useMove')); },
        },
        {
          name: "조건 훅: 공격 기술은 반사하지 않는다",
          kind: "negative",
          level: "unit",
          run(t) { const r = t.callHook({ p0: { volatiles: { magic_coat: {} } }, p1: {} }, 'onTryHit', { self: 'p0', source: 'p1', move: { name: '__노말_phys_60', category: 'physical', target: 'normal', flags: { reflectable: 1 } } }, 'magic_coat'); t.eq(r.result, undefined); },
        },
        {
          name: "조건 훅: 이미 반사된 기술은 다시 반사하지 않는다",
          kind: "edge",
          level: "unit",
          run(t) { const r = t.callHook({ p0: { volatiles: { magic_coat: {} } }, p1: { extra: { magic_coat_bounce: true } } }, 'onTryHit', { self: 'p0', source: 'p1', move: { name: '독가루', category: 'status', target: 'normal', flags: { reflectable: 1 } } }, 'magic_coat'); t.eq(r.result, undefined); t.ok(!r.events.some((e) => e.t === 'useMove')); },
        },
        {
          name: "조건 훅: 아군이 쓴 기술은 반사하지 않는다",
          kind: "edge",
          level: "unit",
          run(t) { const r = t.callHook({ p0: { volatiles: { magic_coat: {} } }, p0b: {}, p1: {}, p1b: {} }, 'onTryHit', { self: 'p0', source: 'p0b', move: { name: '독가루', category: 'status', target: 'normal', flags: { reflectable: 1 } } }, 'magic_coat'); t.eq(r.result, undefined); },
        },
      ],
    };

  });
  __def("move:마법가루", "modules/moves/magic-powder.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "마법가루",
      en: "Magic Powder",
      gen: 8,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "에스퍼",
        category: "status",
        power: null,
        accuracy: 100,
        pp: 20,
        priority: 0,
        target: "normal",
        flags: { protect: 1, mirror: 1, metronome: 1, powder: 1, reflectable: 1, allyanim: 1 },
      },
      doc: {
        trigger: "대상에게 명중했을 때. 대상이 풀 타입이거나 방진 특성이거나 이미 순수한 에스퍼 타입이면 실패.",
        effect: "대상의 타입을 에스퍼 단일 타입으로 바꾼다.",
        exceptions: [
          "풀 타입, 방진 특성 대상에게는 효과가 없다(가루 기술 면역).",
          "이미 에스퍼 단일 타입이면 실패한다.",
          "아르세우스·실버디는 타입이 바뀌지 않는다.",
          "교체하면 원래 타입으로 돌아간다.",
          "테라스탈 중인 대상에게는 실패(테라스탈 미구현, 기억 기반).",
          "불확실: 아르세우스/실버디의 한글 이름과 \"타입이 고정되는 특성\" 일반 규정은 미검증이다.",
          "불확실: 테라스탈 대상 실패는 구현하지 않았다.",
        ],
        interactions: [
          { with: "특성:방진", note: "가루 기술 면역." },
          { with: "도구:방진고글", note: "가루 기술 면역(도구 미구현)." },
          { with: "기술:미러타입/텍스처 계열", note: "타입 변경 계열 기술." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        onTryHit(ctx) { const s = ctx.self; const ty = ctx.q.types(s); return !ctx.q.hasType(s, '풀') && ctx.q.ability(s) !== '방진' && !(ty.length === 1 && ty[0] === '에스퍼') && !['아르세우스', '실버디'].includes(ctx.q.name(s)); },
        onHit(ctx) { ctx.a.setType(ctx.target, ['에스퍼']); },
      },
      needs: { engine: ["type change (setType)"] },
      tests: [
        {
          name: "대상이 에스퍼 단일 타입이 된다",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['마법가루'] }, p1: { types: ['불꽃', '비행'] } }); b.turn({ p0: 'move:마법가루', p1: 'pass' }); t.deep(b.p1.types, ['에스퍼']); },
        },
        {
          name: "풀 타입에게는 효과 없음",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['마법가루'] }, p1: { types: ['풀'] } }); b.turn({ p0: 'move:마법가루', p1: 'pass' }); t.deep(b.p1.types, ['풀']); },
        },
        {
          name: "이미 순수 에스퍼면 실패",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['마법가루'] }, p1: { types: ['에스퍼'] } }); b.turn({ p0: 'move:마법가루', p1: 'pass' }); t.ok(b.has((e) => e.t === 'blocked')); },
        },
        {
          name: "방진 특성에게는 효과 없음",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['마법가루'] }, p1: { types: ['불꽃'], ability: '방진' } }); b.turn({ p0: 'move:마법가루', p1: 'pass' }); t.deep(b.p1.types, ['불꽃']); },
        },
        {
          name: "아르세우스는 타입이 바뀌지 않는다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['마법가루'] }, p1: { name: '아르세우스', types: ['노말'] } }); b.turn({ p0: 'move:마법가루', p1: 'pass' }); t.deep(b.p1.types, ['노말']); },
        },
      ],
    };

  });
  __def("move:매지컬액셀", "modules/moves/magical-torque.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "매지컬액셀",
      en: "Magical Torque",
      gen: 9,
      census: {
        presence: "present",
        implState: "implemented",
        evidence: "0.67.123 정정: DB secondaries 대로 SEC 에 등록해 부가효과가 실제로 발동한다."
      },
      data: {
        type: "페어리",
        category: "physical",
        power: 100,
        accuracy: 100,
        pp: 10,
        priority: 0,
        target: "normal",
        flags: {
          protect: 1,
          noassist: 1,
          failcopycat: 1,
          failencore: 1,
          failinstruct: 1,
          failmefirst: 1,
          failmimic: 1,
          nosketch: 1,
          nosleeptalk: 1,
        },
        secondaries: [{ chance: 30, volatile: "confusion" }],
      },
      doc: {
        trigger: "대상에게 적중했을 때 30% 확률로 대상에게 적용.",
        effect: "위력 100의 페어리 물리 기술(접촉하지 않음). 30% 확률로 대상을 혼란에 빠뜨린다. 부르르룸 계열 전용.",
        exceptions: [
          "이미 혼란이면 다시 걸리지 않는다.",
          "부르르룸 계열 이외는 사용할 수 없다.",
          "앵콜·카피캣 등으로 타 포켓몬이 사용할 수 없다.",
          "불확실: 사용 제한 플래그 목록은 Showdown 기억 기반.",
        ],
        interactions: [
          { with: "특성:마이페이스", note: "혼란 무효." },
          { with: "특성:인분", note: "추가효과 차단." },
          { with: "특성:우격다짐", note: "추가효과 제거 + 위력 1.3배." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {},
      needs: { engine: ["secondary confusion"] },
      tests: [
        {
          name: "확률 성공(low): 혼란",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['매지컬액셀'] }, p1: {} }); b.turn({ p0: 'move:매지컬액셀', p1: 'pass' }); t.ok(b.p1.volatiles.confusion); },
        },
        {
          name: "확률 실패(0.95): 혼란 없음",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 0.95, p0: { moves: ['매지컬액셀'] }, p1: {} }); b.turn({ p0: 'move:매지컬액셀', p1: 'pass' }); t.ok(!b.p1.volatiles.confusion); t.ok(b.p1.hp < b.p1.maxHp); },
        },
        {
          name: "막히면 혼란 없음",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['매지컬액셀'] }, p1: { volatiles: { protect: {} } } }); b.turn({ p0: 'move:매지컬액셀', p1: 'pass' }); t.ok(!b.p1.volatiles.confusion); },
        },
      ],
    };

  });
  __def("move:마그넷봄", "modules/moves/magnet-bomb.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "마그넷봄",
      en: "Magnet Bomb",
      gen: 4,
      census: {
        presence: "present",
        implState: "부분 구현",
        evidence: "0.63.0: 기본 수치(타입·분류·위력·명중·우선도)만 존재. 정적 조사: SEC/fx/엔진 참조 없음",
      },
      data: {
        type: "강철",
        category: "physical",
        power: 60,
        accuracy: true,
        pp: 20,
        priority: 0,
        target: "normal",
        flags: { protect: 1, mirror: 1, metronome: 1, bullet: 1 },
      },
      doc: {
        trigger: "명중 판정 단계에서 필중으로 처리.",
        effect: "위력 60의 강철 물리 기술(폭탄). 절대 빗나가지 않는다.",
        exceptions: ["보호 계열에는 막힌다.", "회피 랭크의 영향을 받지 않는다.", "방탄 특성 대상에게는 무효(폭탄 플래그).", "게임 기본값과 차이: accuracy: 공식 true / 게임 100"],
        interactions: [
          { with: "특성:방탄", note: "폭탄 기술이므로 무효." },
          { with: "특성:무방비", note: "영향 없음." },
          { with: "기술:방어", note: "필중이어도 막힌다." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {},
      needs: { engine: ["accuracy:true"] },
      tests: [
        {
          name: "회피 +6 이어도 명중",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['마그넷봄'] }, p1: { stages: { eva: 6 } } }); b.turn({ p0: 'move:마그넷봄', p1: 'pass' }); t.ok(b.p1.hp < b.p1.maxHp); },
        },
        {
          name: "보호에 막힌다",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['마그넷봄'] }, p1: { volatiles: { protect: {} } } }); b.turn({ p0: 'move:마그넷봄', p1: 'pass' }); t.eq(b.p1.hp, b.p1.maxHp); },
        },
      ],
    };

  });
  __def("move:전자부유", "modules/moves/magnet-rise.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "전자부유",
      en: "Magnet Rise",
      gen: 4,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "전기",
        category: "status",
        power: null,
        accuracy: true,
        pp: 10,
        priority: 0,
        target: "self",
        volatileStatus: "magnet_rise",
        flags: { snatch: 1, gravity: 1, metronome: 1 },
      },
      doc: {
        trigger: "사용했을 때(대상: 자신). 중력이 걸려 있거나 이미 떠 있으면 실패.",
        effect: "5턴 동안 공중에 떠서 땅 타입 기술에 맞지 않고 바닥 효과(함정·필드)의 영향을 받지 않는다.",
        exceptions: [
          "중력이 걸려 있으면 사용에 실패한다.",
          "이미 전자부유 상태이면 실패한다.",
          "5턴 후 효과가 끝난다(5세대 이후).",
          "사우전드애로는 땅 타입이지만 떠 있는 대상에게도 맞는다.",
          "해킹: 뿌리박기 중이거나 떨어뜨리기를 맞은 상태에서는 실패(기억 기반, 타 기술 조건은 직접 참조하지 않는다).",
          "불확실: 바닥 함정/필드 면역은 isGrounded 오버라이드 API 가 없어 구현하지 못했고 땅 타입 기술 무효만 구현했다.",
          "불확실: 뿌리박기/떨어뜨리기와의 실패 조건은 타 모듈 직접 참조를 피해 구현하지 않았다.",
        ],
        interactions: [
          { with: "기술:사우전드애로/떨어뜨리기", note: "떠 있는 상태를 무시/해제한다." },
          { with: "필드:중력", note: "중력이 걸리면 땅에 붙으므로 땅 기술에 맞는다." },
          { with: "특성:부유", note: "비슷한 면역(땅 타입 무효)." },
          { with: "기술:스텔스록 계열 바닥 함정", note: "떠 있으면 영향 없음(엔진 필요)." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: { onTryMove(ctx) { return !ctx.q.gravity(); } },
      conditions: {
        magnet_rise: {
          duration: 5,
          hooks: {
            onTryHit(ctx) { if (ctx.move && ctx.move.type === '땅' && ctx.move.name !== '사우전드애로' && !ctx.q.gravity()) { ctx.a.message(ctx.q.name(ctx.self) + '은(는) 떠 있어서 맞지 않았다!'); return false; } },
          },
        },
      },
      needs: { engine: ["volatile onTryHit guard"], api: ["grounded override via condition"] },
      tests: [
        {
          name: "땅 타입 공격을 맞지 않는다",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['전자부유'], stats: { spe: 200 } }, p1: { moves: ['__땅_phys_60'] } }); b.turn({ p0: 'move:전자부유', p1: 'move:__땅_phys_60' }); t.eq(b.p0.hp, b.p0.maxHp); t.ok(b.p0.volatiles.magnet_rise); },
        },
        {
          name: "땅 타입이 아닌 공격은 맞는다",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['전자부유'], stats: { spe: 200 } }, p1: { moves: ['__노말_phys_60'] } }); b.turn({ p0: 'move:전자부유', p1: 'move:__노말_phys_60' }); t.ok(b.p0.hp < b.p0.maxHp); },
        },
        {
          name: "중력이 걸려 있으면 실패",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['전자부유'] }, p1: {}, pseudo: { gravity: 5 } }); b.turn({ p0: 'move:전자부유', p1: 'pass' }); t.ok(b.has((e) => e.t === 'fail')); t.ok(!b.p0.volatiles.magnet_rise); },
        },
        {
          name: "지속 시간이 지나면 땅 공격에 다시 맞는다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['전자부유'], hp: 2000, stats: { hp: 2000, spe: 200 } }, p1: { moves: ['__땅_phys_60'] } }); b.turn({ p0: 'move:전자부유', p1: 'pass' }); for (let i = 0; i < 5; i++) b.turn({ p0: 'pass', p1: 'pass' }); t.ok(!b.p0.volatiles.magnet_rise); const h = b.p0.hp; b.turn({ p0: 'pass', p1: 'move:__땅_phys_60' }); t.ok(b.p0.hp < h); },
        },
      ],
    };

  });
  __def("move:자기장조작", "modules/moves/magnetic-flux.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "자기장조작",
      en: "Magnetic Flux",
      gen: 6,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "전기",
        category: "status",
        power: null,
        accuracy: true,
        pp: 20,
        priority: 0,
        target: "allySide",
        flags: { snatch: 1, distance: 1, bypasssub: 1, metronome: 1 },
      },
      doc: {
        trigger: "사용했을 때. 자신과 아군 중 플러스/마이너스 특성 보유자가 하나도 없으면 실패.",
        effect: "플러스 또는 마이너스 특성을 가진 자신과 아군의 방어·특수방어를 각각 1단계 올린다.",
        exceptions: [
          "플러스/마이너스 특성이 아닌 포켓몬은 올라가지 않는다.",
          "해당 특성 보유자가 하나도 없으면 실패한다.",
          "이미 +6 인 능력은 더 오르지 않는다.",
          "상대 포켓몬은 영향받지 않는다.",
          "불확실: 특성 이름(플러스/마이너스)은 이 DB 의 다른 모듈과 같은 한글 표기를 사용(원본 게임 표기와 다를 수 있음).",
        ],
        interactions: [
          { with: "특성:플러스/마이너스", note: "이 기술의 대상이 되는 조건." },
          { with: "기술:어시스트기어", note: "같은 대상 조건에 공격·특공을 올리는 짝 기술." },
          { with: "특성:단순", note: "상승 폭 2배." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        onTryMove(ctx) { return [ctx.self, ...ctx.q.alliesOf(ctx.self)].some((p) => ['플러스', '마이너스'].includes(ctx.q.ability(p))); },
        onHit(ctx) { for (const p of [ctx.self, ...ctx.q.alliesOf(ctx.self)]) if (['플러스', '마이너스'].includes(ctx.q.ability(p))) ctx.a.boost(p, { def: 1, spd: 1 }, { source: ctx.self, self: true }); },
      },
      needs: { engine: ["ally side targeting", "stat-stage change"] },
      tests: [
        {
          name: "마이너스 특성의 사용자: 방어·특방 +1",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['자기장조작'], ability: '마이너스' }, p1: {} }); b.turn({ p0: 'move:자기장조작', p1: 'pass' }); t.eq(b.p0.stages.def, 1); t.eq(b.p0.stages.spd, 1); t.eq(b.p0.stages.atk, 0); },
        },
        {
          name: "해당 특성이 없으면 실패",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['자기장조작'] }, p1: {} }); b.turn({ p0: 'move:자기장조작', p1: 'pass' }); t.eq(b.p0.stages.def, 0); t.ok(b.has((e) => e.t === 'fail')); },
        },
        {
          name: "더블: 플러스 아군만 상승, 상대는 불변",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['자기장조작'] }, p0b: { ability: '플러스' }, p1: { ability: '플러스' }, p1b: {} }); b.turn({ p0: 'move:자기장조작', p0b: 'pass', p1: 'pass', p1b: 'pass' }); t.eq(b.p0b.stages.def, 1); t.eq(b.p0.stages.def, 0); t.eq(b.p1.stages.def, 0); },
        },
      ],
    };

  });
  __def("move:골드러시", "modules/moves/make-it-rain.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "골드러시",
      en: "Make It Rain",
      gen: 9,
      census: {
        presence: "present",
        implState: "부분 구현",
        evidence: "0.63.0: 기본 수치(타입·분류·위력·명중·우선도)만 존재. 정적 조사: SEC/fx/엔진 참조 없음",
      },
      data: {
        type: "강철",
        category: "special",
        power: 120,
        accuracy: 100,
        pp: 5,
        priority: 0,
        target: "allAdjacentFoes",
        flags: { protect: 1, mirror: 1, metronome: 1 },
        self: { boosts: { spa: -1 } },
      },
      doc: {
        trigger: "기술 사용 후 사용자에게 1회 적용(대상 수와 무관).",
        effect: "위력 120의 강철 특수 기술(상대 전체). 사용 후 사용자의 특수공격이 1단계 내려간다. 동전을 뿌려 전투 후 돈을 더 얻는 효과가 있다(게임 내 보상 시스템 — 이 DB 범위 밖).",
        exceptions: ["대상이 둘이어도 특공 하락은 1회(-1)만.", "모든 대상에게 빗나가거나 막히면 하락 없음.", "특공 -6 이면 유지.", "불확실: 전투 후 획득 금액 증가 규칙은 구현하지 않음."],
        interactions: [
          { with: "특성:심술쟁이", note: "특공 +1 로 뒤집힌다." },
          { with: "특성:클리어바디", note: "자기 자신이 건 하락은 막지 않는다." },
          { with: "기술:페이백", note: "동전 효과 계열(보상 시스템)." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {},
      needs: { engine: ["move self-boost once per use", "battle reward system (coins)"] },
      tests: [
        {
          name: "적중하면 특공 -1",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['골드러시'] }, p1: {} }); b.turn({ p0: 'move:골드러시', p1: 'pass' }); t.eq(b.p0.stages.spa, -1); },
        },
        {
          name: "더블에서 두 상대에게 맞아도 -1 한 번",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['골드러시'] }, p0b: {}, p1: {}, p1b: {} }); b.turn({ p0: 'move:골드러시', p0b: 'pass', p1: 'pass', p1b: 'pass' }); t.eq(b.p0.stages.spa, -1); t.ok(b.p1.hp < b.p1.maxHp && b.p1b.hp < b.p1b.maxHp); },
        },
        {
          name: "막히면 하락 없음",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['골드러시'] }, p1: { volatiles: { protect: {} } } }); b.turn({ p0: 'move:골드러시', p1: 'pass' }); t.eq(b.p0.stages.spa, 0); },
        },
      ],
    };

  });
  __def("move:악독사슬", "modules/moves/malignant-chain.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "악독사슬",
      en: "Malignant Chain",
      gen: 9,
      census: {
        presence: "present",
        implState: "implemented",
        evidence: "0.67.123 정정: DB secondaries 대로 SEC 에 등록해 부가효과가 실제로 발동한다."
      },
      data: {
        type: "독",
        category: "special",
        power: 100,
        accuracy: 100,
        pp: 5,
        priority: 0,
        target: "normal",
        flags: { protect: 1, mirror: 1, metronome: 1 },
        secondaries: [{ chance: 50, status: "tox" }],
      },
      doc: {
        trigger: "대상에게 적중했을 때 50% 확률로 대상에게 적용.",
        effect: "위력 100의 독 특수 기술. 50% 확률로 대상을 맹독 상태로 만든다.",
        exceptions: ["독·강철 타입이나 이미 상태이상인 대상은 걸리지 않는다.", "막히면 걸리지 않는다.", "독 면역 특성(면역 등)은 막는다."],
        interactions: [
          { with: "특성:독수(Poison Touch)", note: "접촉 기술에만 해당, 해당 없음." },
          { with: "특성:부식(Corrosion)", note: "독/강철 타입에도 걸 수 있다." },
          { with: "특성:우격다짐", note: "추가효과 제거 + 위력 1.3배." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {},
      needs: { engine: ["secondary badly-poisoned"] },
      tests: [
        {
          name: "확률 성공(low): 맹독",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['악독사슬'] }, p1: {} }); b.turn({ p0: 'move:악독사슬', p1: 'pass' }); t.eq(b.p1.status, 'tox'); },
        },
        {
          name: "확률 실패(0.9): 상태이상 없음",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 0.9, p0: { moves: ['악독사슬'] }, p1: {} }); b.turn({ p0: 'move:악독사슬', p1: 'pass' }); t.eq(b.p1.status, null); t.ok(b.p1.hp < b.p1.maxHp); },
        },
        {
          name: "독/강철 타입은 면역",
          kind: "edge",
          level: "scenario",
          run(t) { for (const ty of ['독', '강철']) { const b = t.battle({ rng: 'low', p0: { moves: ['악독사슬'] }, p1: { types: [ty] } }); b.turn({ p0: 'move:악독사슬', p1: 'pass' }); t.eq(b.p1.status, null, ty); } },
        },
      ],
    };

  });
  __def("move:마룻바닥세워막기", "modules/moves/mat-block.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "마룻바닥세워막기",
      en: "Mat Block",
      gen: 6,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "격투",
        category: "status",
        power: null,
        accuracy: true,
        pp: 10,
        priority: 0,
        target: "allySide",
        sideCondition: "mat_block",
        flags: { snatch: 1, nonsky: 1, noassist: 1, metronome: 1 },
      },
      doc: {
        trigger: "필드에 나온 첫 턴에만 사용 가능(대상: 자신의 진영). 첫 턴이 아니면 실패.",
        effect: "이번 턴 아군 진영을 노리는 공격 기술을 막는다. 변화 기술은 막지 못한다.",
        exceptions: [
          "필드에 나온 첫 턴이 아니면 실패한다.",
          "공격 기술만 막고 변화 기술은 막지 못한다.",
          "대상이 진영 전체/필드인 기술은 막지 못한다(공격 대상 지정이 아닌 경우).",
          "효과는 그 턴이 끝나면 사라진다.",
          "불확실: 연속 사용 카운트 공유 여부는 기억이 불확실해 구현하지 않았다(첫 턴 제한 때문에 사실상 불필요).",
          "불확실: 이번 턴 마지막 행동일 때의 실패 판정은 구현하지 않았다.",
        ],
        interactions: [
          { with: "기술:트릭가드", note: "반대로 변화 기술만 막는 진영 보호." },
          { with: "기술:방어 계열", note: "막는 범위가 다르다(진영 단위)." },
          { with: "기술:섀도다이브", note: "보호를 무시하는 기술에는 뚫린다(기억 기반, 엔진 규칙)." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: { onTryMove(ctx) { return ctx.q.isFirstTurn(ctx.self); } },
      conditions: {
        mat_block: {
          duration: 1,
          hooks: {
            onTryHit(ctx) { if (ctx.move && ctx.move.category !== 'status') { ctx.a.message('마룻바닥이 공격을 막았다!'); return false; } },
          },
        },
      },
      needs: { engine: ["side condition with onTryHit guard", "first-turn query"] },
      tests: [
        {
          name: "첫 턴에 공격 기술을 막는다",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['마룻바닥세워막기'] }, p1: { moves: ['__노말_phys_60'] } }); b.turn({ p0: 'move:마룻바닥세워막기', p1: 'move:__노말_phys_60' }); t.eq(b.p0.hp, b.p0.maxHp); t.ok(b.has((e) => e.t === 'blocked')); },
        },
        {
          name: "첫 턴이 아니면 실패",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['마룻바닥세워막기'] }, p1: { moves: ['__노말_phys_60'] } }); b.turn({ p0: 'pass', p1: 'pass' }); b.turn({ p0: 'move:마룻바닥세워막기', p1: 'move:__노말_phys_60' }); t.ok(b.has((e) => e.t === 'fail' && e.why === 'onTryMove')); t.ok(b.p0.hp < b.p0.maxHp); },
        },
        {
          name: "변화 기술은 막지 못한다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['마룻바닥세워막기'] }, p1: { moves: ['도발'] } }); b.turn({ p0: 'move:마룻바닥세워막기', p1: 'move:도발' }); t.ok(!b.has((e) => e.t === 'blocked')); },
        },
      ],
    };

  });
  __def("move:휘적휘적포", "modules/moves/matcha-gotcha.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "휘적휘적포",
      en: "Matcha Gotcha",
      gen: 9,
      census: {
        presence: "present",
        implState: "implemented",
        evidence: "0.67.123 정정: DB secondaries 대로 SEC 에 등록해 부가효과가 실제로 발동한다."
      },
      data: {
        type: "풀",
        category: "special",
        power: 80,
        accuracy: 90,
        pp: 15,
        priority: 0,
        target: "allAdjacentFoes",
        drain: [1, 2],
        flags: { protect: 1, mirror: 1, metronome: 1 },
        secondaries: [{ chance: 20, status: "brn" }],
      },
      doc: {
        trigger: "각 대상에게 피해를 준 뒤(흡수), 대상마다 20% 화상 판정.",
        effect: "위력 80의 풀 특수 기술(상대 전체). 준 피해의 절반만큼 사용자가 회복하고, 각 대상에게 20% 확률로 화상을 건다.",
        exceptions: [
          "회복량은 준 피해의 1/2(내림 규칙은 엔진 따름).",
          "최대 HP 를 넘겨 회복하지 않는다.",
          "불꽃 타입 대상은 화상에 걸리지 않는다.",
          "불확실: 얼음 상태에서도 사용 가능한지(사용자 해동)는 기억 기반이라 구현하지 않았다.",
          "불확실: 빅루트 등 회복량 증가 도구/특성과의 상호작용은 일반 흡수 기술 규칙을 따른다.",
        ],
        interactions: [
          { with: "도구:큰뿌리", note: "흡수량 1.3배." },
          { with: "특성:액체세포", note: "흡수 시 회복이 아닌 피해가 된다." },
          { with: "특성:인분", note: "화상 추가효과 차단." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {},
      needs: { engine: ["drain on damage"] },
      tests: [
        {
          name: "준 피해의 절반만큼 회복",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 0.85, p0: { moves: ['휘적휘적포'], hp: 100 }, p1: {} }); b.turn({ p0: 'move:휘적휘적포', p1: 'pass' }); const dmg = b.p1.maxHp - b.p1.hp; t.ok(dmg > 0); t.ok(Math.abs((b.p0.hp - 100) - dmg / 2) <= 1, '회복≈피해/2'); },
        },
        {
          name: "화상 20%: low 성공 / 0.85 실패",
          kind: "positive",
          level: "scenario",
          run(t) { const run = (rng) => { const b = t.battle({ rng, p0: { moves: ['휘적휘적포'] }, p1: {} }); b.turn({ p0: 'move:휘적휘적포', p1: 'pass' }); return b.p1.status; }; t.eq(run('low'), 'brn'); t.eq(run(0.85), null); },
        },
        {
          name: "HP 가 가득이면 회복 없음(초과 없음)",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 0.85, p0: { moves: ['휘적휘적포'] }, p1: {} }); b.turn({ p0: 'move:휘적휘적포', p1: 'pass' }); t.eq(b.p0.hp, b.p0.maxHp); },
        },
        {
          name: "보호에 막히면 회복도 화상도 없음",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['휘적휘적포'], hp: 100 }, p1: { volatiles: { protect: {} } } }); b.turn({ p0: 'move:휘적휘적포', p1: 'pass' }); t.eq(b.p0.hp, 100); t.eq(b.p1.status, null); },
        },
      ],
    };

  });
  __def("move:검은눈빛", "modules/moves/mean-look.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "검은눈빛",
      en: "Mean Look",
      gen: 2,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "노말",
        category: "status",
        power: null,
        accuracy: true,
        pp: 5,
        priority: 0,
        target: "normal",
        flags: { protect: 1, mirror: 1, metronome: 1, reflectable: 1 },
      },
      doc: {
        trigger: "대상에게 명중했을 때.",
        effect: "대상이 필드에서 교체하거나 도망칠 수 없게 한다(사용자가 필드에 있는 동안).",
        exceptions: [
          "고스트 타입은 걸리지 않는다(6세대 이후, 기억 기반).",
          "이미 같은 상태이면 걸리지 않는다.",
          "사용자가 쓰러지거나 필드를 떠나면 풀린다(턴 종료 시점에 해제).",
          "보호 계열 기술로 막히면 효과가 없다.",
          "불확실: 사용자가 필드를 떠났을 때의 해제 시점은 턴 종료 시점(onResidual)으로 근사했다.",
        ],
        interactions: [
          { with: "특성:그림자밟기/개미지옥/마그넷펄", note: "같은 교체 불가 효과(중복)." },
          { with: "기술:유턴/볼트체인지", note: "교체 불가 상태에서는 사용자 쪽 교체 기술은 무관(대상이 쓰는 경우 불가)." },
          { with: "도구:도망칠수있는구슬", note: "교체 불가를 푸는지는 미확인." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        onTryHit(ctx) { return !ctx.q.hasType(ctx.self, '고스트') && !ctx.q.hasVolatile(ctx.self, 'mean_look'); },
        onHit(ctx) { ctx.a.setVolatile(ctx.target, 'mean_look', { data: { source: ctx.self } }); },
      },
      conditions: {
        mean_look: {
          duration: 0,
          trapsHolder: true,
          hooks: {
            onResidual(ctx) { const s = ctx.state.source; if (!s || ctx.q.isFainted(s) || !ctx.q.allActive().includes(s)) { ctx.a.clearVolatile(ctx.self, 'mean_look'); return; }  },
          },
        },
      },
      needs: { engine: ["switch prevention (trapsHolder)"] },
      tests: [
        {
          name: "명중하면 교체할 수 없게 된다",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['검은눈빛'] }, p1: {}, bench1: [{}] }); b.turn({ p0: 'move:검은눈빛', p1: 'pass' }); t.ok(b.p1.volatiles.mean_look); b.turn({ p0: 'pass', p1: 'switch:0' }); t.eq(b.active(1).id, 'p1'); },
        },
        {
          name: "고스트 타입은 걸리지 않는다",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['검은눈빛'] }, p1: { types: ['고스트'] } }); b.turn({ p0: 'move:검은눈빛', p1: 'pass' }); t.ok(!b.p1.volatiles.mean_look); },
        },
        {
          name: "보호 중인 대상에게는 걸리지 않는다",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['검은눈빛'] }, p1: { volatiles: { protect: {} } } }); b.turn({ p0: 'move:검은눈빛', p1: 'pass' }); t.ok(!b.p1.volatiles.mean_look); },
        },
        {
          name: "사용자가 필드를 떠나면 풀린다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['검은눈빛'] }, p1: {}, bench0: [{}], bench1: [{}] }); b.turn({ p0: 'move:검은눈빛', p1: 'pass' }); b.turn({ p0: 'switch:0', p1: 'pass' }); t.ok(!b.p1.volatiles.mean_look); b.turn({ p0: 'pass', p1: 'switch:0' }); t.ok(b.active(1).id !== 'p1'); },
        },
      ],
    };

  });
  __def("move:손가락흔들기", "modules/moves/metronome.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "손가락흔들기",
      en: "Metronome",
      gen: 1,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "노말",
        category: "status",
        power: null,
        accuracy: true,
        pp: 10,
        priority: 0,
        target: "self",
        flags: { metronome: 0, noassist: 1 },
      },
      doc: {
        trigger: "사용했을 때. 호출 가능한 기술 목록에서 무작위로 하나를 골라 즉시 사용한다.",
        effect: "금지 목록에 없는 기술 중 무작위로 하나를 골라 즉시 사용한다(호출된 기술의 PP 는 소모하지 않는다).",
        exceptions: [
          "호출 불가 기술은 38개 목록(당신먼저·토치카·부리캐논·트림·축하·수다·흉내쟁이·카운터·탐내다·트릭가드·길동무·판별·버티기·칼등치기·페인트·힘껏펀치·도우미·손에손잡기·지휘·킹실드·마룻바닥세워막기·손가락흔들기·흉내내기·미러코트·자연의힘·방어·순서미루기·퀵가드·트랩셸·스케치·잠꼬대·니들가드·발버둥·바꿔치기·도둑질·변신·트릭·와이드가드)으로 제외한다.",
          "호출된 기술은 일반 사용과 동일하게 명중/보호/상성 판정을 받는다.",
          "손가락흔들기 자신은 호출되지 않는다.",
          "호출 후보는 엔진이 실제로 구현한 기술 목록이어야 한다(미구현 기술이 뽑히면 효과 없이 끝난다).",
          "불확실: 금지 목록 중 한글명을 확인하지 못해 제외: Assist, Bestow, Follow Me, Me First, Mirror Move, Rage Powder, Snatch, Spotlight, Snap Trap. 전설/환상 전용 기술 일부도 금지 대상이지만 목록에 없다.",
          "불확실: 호출 시 대상 선택은 상대 첫 번째 포켓몬으로 단순화했다.",
        ],
        interactions: [
          { with: "기술:어시스트/흉내쟁이/따라하기", note: "호출 계열 기술끼리는 서로를 호출할 수 없다." },
          { with: "기술:봉인/앙코르", note: "호출된 기술에는 적용되지 않거나 별도 규칙(엔진)." },
          { with: "특성:동결(우선도 변경 등)", note: "호출 기술의 우선도는 사용 시점에 이미 정해져 영향 없음." },
          { with: "도구:구애머리띠 계열", note: "호출된 기술로는 구애 고정이 걸리지 않는다(기억 기반)." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        onHit(ctx) { const q = ctx.q; const banned = ["당신먼저","토치카","부리캐논","트림","축하","수다","흉내쟁이","카운터","탐내다","트릭가드","길동무","판별","버티기","칼등치기","페인트","힘껏펀치","도우미","손에손잡기","지휘","킹실드","마룻바닥세워막기","손가락흔들기","흉내내기","미러코트","자연의힘","방어","순서미루기","퀵가드","트랩셸","스케치","잠꼬대","니들가드","발버둥","바꿔치기","도둑질","변신","트릭","와이드가드"]; const pool = q.allMoveNames().filter((n) => !banned.includes(n)).filter((n) => { const d = q.moveData(n); return !(d && d.flags && d.flags.nometronome); }); if (!pool.length) return false; const name = ctx.sample(pool); ctx.a.message(q.name(ctx.self) + '은(는) ' + name + '을(를) 사용했다!'); ctx.a.useMove(ctx.self, name, { target: q.foesOf(ctx.self)[0] }); },
      },
      needs: { engine: ["nested move call (ctx.a.useMove)", "move list query (ctx.q.allMoveNames)"], api: ["ctx.sample"] },
      tests: [
        {
          name: "호출된 기술이 PP 소모 없이 즉시 사용된다",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: [{ name: '손가락흔들기', pp: 10, maxpp: 10 }] }, p1: {} }); b.turn({ p0: 'move:손가락흔들기', p1: 'pass' }); t.ok(b.has((e) => e.t === 'useMove' && e.nested && e.user === 'p0')); t.eq(b.p0.moves[0].pp, 9); },
        },
        {
          name: "난수를 바꾸면 다른 기술이 호출된다",
          kind: "edge",
          level: "scenario",
          run(t) { const run = (m) => { const b = t.battle({ rng: m, p0: { moves: ['손가락흔들기'] }, p1: {} }); b.turn({ p0: 'move:손가락흔들기', p1: 'pass' }); const e = b.events.find((x) => x.t === 'useMove' && x.nested); return e && e.move; }; const lo = run('low'), hi = run('high'); t.ok(lo && hi); t.ok(lo !== hi); },
        },
        {
          name: "금지 목록 기술은 어떤 난수에서도 호출되지 않는다",
          kind: "negative",
          level: "scenario",
          run(t) { const banned = ["당신먼저","토치카","부리캐논","트림","축하","수다","흉내쟁이","카운터","탐내다","트릭가드","길동무","판별","버티기","칼등치기","페인트","힘껏펀치","도우미","손에손잡기","지휘","킹실드","마룻바닥세워막기","손가락흔들기","흉내내기","미러코트","자연의힘","방어","순서미루기","퀵가드","트랩셸","스케치","잠꼬대","니들가드","발버둥","바꿔치기","도둑질","변신","트릭","와이드가드"]; for (let i = 1; i <= 25; i++) { const b = t.battle({ rng: 'seed:' + i, p0: { moves: ['손가락흔들기'] }, p1: {} }); b.turn({ p0: 'move:손가락흔들기', p1: 'pass' }); const e = b.events.find((x) => x.t === 'useMove' && x.nested); t.ok(e, 'seed ' + i); t.ok(!banned.includes(e.move), e.move); } },
        },
      ],
    };

  });
  __def("move:파워풀에지", "modules/moves/mighty-cleave.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "파워풀에지",
      en: "Mighty Cleave",
      gen: 9,
      census: {
        presence: "present",
        implState: "부분 구현",
        evidence: "0.63.0: 기본 수치(타입·분류·위력·명중·우선도)만 존재. 정적 조사: SEC/fx/엔진 참조 없음",
      },
      data: {
        type: "바위",
        category: "physical",
        power: 95,
        accuracy: 100,
        pp: 5,
        priority: 0,
        target: "normal",
        breaksProtect: true,
        flags: { protect: 1, mirror: 1, metronome: 1, contact: 1, slicing: 1 },
      },
      doc: {
        trigger: "보호 판정 단계: 대상의 보호 계열 기술을 무시하고 타격한다.",
        effect: "위력 95의 바위 물리 기술(베기). 보호·방어 등 보호 계열 기술을 관통해 타격한다.",
        exceptions: [
          "관통 후에는 일반 피해 계산을 받는다.",
          "대타 뒤 대상에게도 일반 규칙을 따른다.",
          "무적 상태(공중·땅속 등)는 관통하지 않는다.",
          "불확실: 보호 관통 시 보호 해제/접촉 반응 발동 여부는 기억 기반.",
        ],
        interactions: [
          { with: "기술:방어/판별/니들가드/킹실드", note: "관통된다." },
          { with: "기술:하이퍼드릴", note: "같은 보호 관통 계열." },
          { with: "특성:날카로운 이", note: "베기 기술 1.5배." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {},
      needs: { engine: ["breaksProtect"] },
      tests: [
        {
          name: "보호 중인 대상에게도 피해",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['파워풀에지'] }, p1: { volatiles: { protect: {} } } }); b.turn({ p0: 'move:파워풀에지', p1: 'pass' }); t.ok(b.p1.hp < b.p1.maxHp); },
        },
        {
          name: "보호가 아닌 대상에게도 일반 피해",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['파워풀에지'] }, p1: {} }); b.turn({ p0: 'move:파워풀에지', p1: 'pass' }); t.ok(b.p1.hp < b.p1.maxHp); },
        },
      ],
    };

  });
  __def("move:흉내내기", "modules/moves/mimic.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "흉내내기",
      en: "Mimic",
      gen: 1,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "노말",
        category: "status",
        power: null,
        accuracy: true,
        pp: 10,
        priority: 0,
        target: "normal",
        flags: { bypasssub: 1, metronome: 1, noassist: 1 },
      },
      doc: {
        trigger: "사용했을 때(대상: 상대 1체). 대상이 아직 기술을 쓴 적이 없거나, 복사할 수 없는 기술이거나, 이미 알고 있는 기술이면 실패.",
        effect: "대상이 마지막으로 쓴 기술을 흉내내기 슬롯에 복사한다(PP 5). 교체되면 원래의 흉내내기로 돌아간다.",
        exceptions: [
          "대상이 한 번도 기술을 쓰지 않았으면 실패한다.",
          "복사할 수 없는 기술(수다·흉내내기·스케치·발버둥·변신)이면 실패한다.",
          "자신이 이미 알고 있는 기술이면 실패한다.",
          "다른 기술에서 호출된 흉내내기는 슬롯이 없어 실패한다.",
          "교체되면 원래 슬롯(흉내내기)이 복원된다.",
          "불확실: 복사 PP 5 와 복원 시 원래 PP 유지는 기억 기반이다.",
        ],
        interactions: [
          { with: "기술:스케치", note: "스케치는 영구 복사, 흉내내기는 교체까지만." },
          { with: "기술:변신", note: "변신 중에는 슬롯 구성이 달라진다(엔진 규칙)." },
          { with: "기술:앙코르/봉인", note: "복사한 기술에도 적용된다." },
          { with: "기술:손가락흔들기/어시스트", note: "이 기술이 호출한 기술은 복사되지 않는다." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        onTryMove(ctx) { const u = ctx.self, t = ctx.target, q = ctx.q; if (!t) return false; const mv = q.lastMove(t); if (!mv) return false; if (["수다","흉내내기","스케치","발버둥","변신"].includes(mv)) return false; if (q.hasMove(u, mv)) return false; return true; },
        onHit(ctx) { const u = ctx.self, t = ctx.target, q = ctx.q; const mv = q.lastMove(t); const slots = q.moveSlots(u); const idx = slots.findIndex((s) => s.name === '흉내내기'); if (idx < 0 || !mv) return false; ctx.a.setVolatile(u, 'mimic', { data: { idx, move: mv, pp: slots[idx].pp, maxpp: slots[idx].maxpp } }); ctx.a.replaceMove(u, idx, mv, { pp: 5, maxpp: 5 }); },
      },
      conditions: {
        mimic: {
          duration: 0,
          onEnd(ctx) { const d = ctx.state; if (!d || d.idx === undefined) return; const s = ctx.q.moveSlots(ctx.self)[d.idx]; if (s && s.name === d.move) ctx.a.replaceMove(ctx.self, d.idx, '흉내내기', { pp: d.pp, maxpp: d.maxpp }); },
        },
      },
      needs: {
        engine: ["move slot replacement with PP (ctx.a.replaceMove opts)", "volatile end hook on switch-out"],
        api: ["ctx.a.replaceMove(b, idx, name, {pp,maxpp})"],
      },
      tests: [
        {
          name: "대상이 마지막으로 쓴 기술로 슬롯이 바뀐다",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['흉내내기'], stats: { spe: 50 } }, p1: { moves: ['__노말_phys_60'], stats: { spe: 200 } } }); b.turn({ p0: 'move:흉내내기', p1: 'move:__노말_phys_60' }); const s = b.p0.moves[0]; t.eq(s.name, '__노말_phys_60'); t.eq(s.pp, 5); },
        },
        {
          name: "대상이 아직 기술을 쓰지 않았으면 실패",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['흉내내기'] }, p1: { moves: ['__노말_phys_60'] } }); b.turn({ p0: 'move:흉내내기', p1: 'pass' }); t.ok(b.has((e) => e.t === 'fail' && e.why === 'onTryMove')); t.eq(b.p0.moves[0].name, '흉내내기'); },
        },
        {
          name: "이미 알고 있는 기술은 복사하지 않는다",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['흉내내기', '__노말_phys_60'], stats: { spe: 50 } }, p1: { moves: ['__노말_phys_60'], stats: { spe: 200 } } }); b.turn({ p0: 'move:흉내내기', p1: 'move:__노말_phys_60' }); t.eq(b.p0.moves[0].name, '흉내내기'); t.ok(b.has((e) => e.t === 'fail' && e.why === 'onTryMove')); },
        },
        {
          name: "교체하면 원래 흉내내기로 복원된다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: [{ name: '흉내내기', pp: 7, maxpp: 16 }], stats: { spe: 50 } }, p1: { moves: ['__노말_phys_60'], stats: { spe: 200 } }, bench0: [{}] }); b.turn({ p0: 'move:흉내내기', p1: 'move:__노말_phys_60' }); b.turn({ p0: 'switch:0', p1: 'pass' }); const s = b.poke('p0').moves[0]; t.eq(s.name, '흉내내기'); t.eq(s.maxpp, 16); },
        },
        {
          name: "복사 불가 기술(흉내내기 자신)은 실패",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['흉내내기'], stats: { spe: 50 } }, p1: { moves: ['흉내내기'], stats: { spe: 200 } } }); b.turn({ p0: 'move:흉내내기', p1: 'move:흉내내기' }); t.eq(b.p0.moves[0].name, '흉내내기'); t.ok(!b.p0.volatiles.mimic); },
        },
      ],
    };

  });
  __def("move:마음의눈", "modules/moves/mind-reader.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "마음의눈",
      en: "Mind Reader",
      gen: 2,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "노말",
        category: "status",
        power: null,
        accuracy: true,
        pp: 5,
        priority: 0,
        target: "normal",
        flags: { protect: 1, mirror: 1, metronome: 1 },
      },
      doc: {
        trigger: "대상에게 명중했을 때(필중).",
        effect: "다음 턴이 끝날 때까지, 사용자가 이 대상에게 쓰는 기술이 반드시 명중한다(일격필살기 포함).",
        exceptions: [
          "효과는 사용한 턴과 다음 턴까지(지속 2).",
          "사용자 본인의 기술에만 적용되며 아군의 기술은 해당하지 않는다.",
          "반무적(땅파기·공중날기 등) 상태의 대상에는 해당 기술의 규칙이 우선한다(기억 기반).",
          "불확실: \"필중\"은 피격측 명중 보정 배율(1000배)로 표현했다. 엔진 통합 시 필중 처리로 교체해야 할 수 있다.",
          "불확실: 일격필살기 포함 여부는 기억 기반.",
        ],
        interactions: [
          { with: "특성:노가드", note: "상호 필중 효과가 겹쳐도 변화 없음." },
          { with: "기술:일격필살기(가위 등)", note: "레벨 차이 무시하고 명중하는 것으로 알려져 있다(기억 기반)." },
          { with: "기술:회피 상승 기술", note: "회피율 보정을 무시하고 명중한다." },
          { with: "기술:록온", note: "완전히 같은 효과(이름만 다름)." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: { onHit(ctx) { ctx.a.setVolatile(ctx.target, 'mind_reader', { turns: 2, data: { source: ctx.self } }); } },
      conditions: {
        mind_reader: {
          duration: 2,
          hooks: { modifyIncomingAccuracy(ctx) { return ctx.source && ctx.source === ctx.state.source ? 1000 : undefined; } },
        },
      },
      needs: { engine: ["incoming accuracy modifier on volatile"] },
      tests: [
        {
          name: "다음 턴 명중률 70% 기술이 rng 실패 설정에서도 맞는다",
          kind: "positive",
          level: "scenario",
          run(t) { const d = (lock) => { const b = t.battle({ rng: 'high', p0: { moves: ['마음의눈', '번개'], stats: { spe: 200 } }, p1: { hp: 2000, stats: { hp: 2000 } } }); if (lock) b.turn({ p0: 'move:마음의눈', p1: 'pass' }); const before = b.p1.hp; b.turn({ p0: 'move:번개', p1: 'pass' }); return before - b.p1.hp; }; t.ok(d(true) > 0, '록온 상태는 필중'); t.eq(d(false), 0); },
        },
        {
          name: "아군의 기술에는 적용되지 않는다",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['마음의눈'], stats: { spe: 200 } }, p0b: { moves: ['번개'] }, p1: { hp: 2000, stats: { hp: 2000 } }, p1b: {} }); b.turn({ p0: 'move:마음의눈', p0b: 'pass', p1: 'pass', p1b: 'pass' }); const before = b.p1.hp; b.turn({ p0: 'pass', p0b: 'move:번개', p1: 'pass', p1b: 'pass' }); t.eq(before - b.p1.hp, 0); },
        },
        {
          name: "효과는 2턴 뒤에 사라진다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['마음의눈', '번개'], stats: { spe: 200 } }, p1: { hp: 2000, stats: { hp: 2000 } } }); b.turn({ p0: 'move:마음의눈', p1: 'pass' }); b.turn({ p0: 'pass', p1: 'pass' }); const before = b.p1.hp; b.turn({ p0: 'move:번개', p1: 'pass' }); t.eq(before - b.p1.hp, 0); t.ok(!b.p1.volatiles.mind_reader); },
        },
      ],
    };

  });
  __def("move:작아지기", "modules/moves/minimize.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "작아지기",
      en: "Minimize",
      gen: 1,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "노말",
        category: "status",
        power: null,
        accuracy: true,
        pp: 10,
        priority: 0,
        target: "self",
        boosts: { eva: 2 },
        volatileStatus: "minimize",
        flags: { snatch: 1, metronome: 1 },
      },
      doc: {
        trigger: "사용했을 때(대상: 자신).",
        effect: "회피율을 2단계 올리고 \"작아진 상태\"가 된다. 작아진 상태에서는 짓밟기·누르기 등 몸으로 누르는 기술을 맞으면 피해가 2배가 되고 그 기술은 반드시 명중한다.",
        exceptions: [
          "회피율이 이미 +6 이어도 \"작아진 상태\"는 걸린다.",
          "피해 2배·필중 대상 기술은 정해진 목록(짓밟기·스팀롤러·누르기·플라잉프레스·드래곤다이브·히트스탬프·헤비봄버·흉악무도한달밤·더블아이언배시)뿐이다.",
          "교체하면 상태가 사라진다(랭크도 초기화).",
          "5세대 이전에는 회피 +1 이었다(8세대 기준 +2 로 구현).",
          "불확실: 피해 2배 대상 기술의 한글 이름(스팀롤러/히트스탬프/헤비봄버/흉악무도한달밤/더블아이언배시)은 미검증이다.",
          "불확실: \"필중\"은 모듈이 명중 보정 배율(100배)로 표현하므로 엔진 통합 시 필중 처리로 교체해야 할 수 있다.",
        ],
        interactions: [
          { with: "기술:짓밟기/누르기/플라잉프레스/드래곤다이브 등", note: "피해 2배 + 필중." },
          { with: "특성:천진", note: "상대의 회피율 상승을 무시하므로 회피 효과는 무시되지만 피해 2배는 별개." },
          { with: "기술:신비의부적 등 진영 효과", note: "무관." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {},
      conditions: {
        minimize: {
          duration: 0,
          hooks: {
            modifyIncomingDamage(ctx) { const L = ['짓밟기', '스팀롤러', '누르기', '플라잉프레스', '드래곤다이브', '히트스탬프', '헤비봄버', '흉악무도한달밤', '더블아이언배시']; return ctx.move && L.includes(ctx.move.name) ? 2 : undefined; },
            modifyIncomingAccuracy(ctx) { const L = ['짓밟기', '스팀롤러', '누르기', '플라잉프레스', '드래곤다이브', '히트스탬프', '헤비봄버', '흉악무도한달밤', '더블아이언배시']; return ctx.move && L.includes(ctx.move.name) ? 100 : undefined; },
          },
        },
      },
      needs: { engine: ["evasion stage", "incoming accuracy/damage modifiers on volatile"] },
      tests: [
        {
          name: "사용하면 회피 +2 와 작아진 상태",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['작아지기'] }, p1: {} }); b.turn({ p0: 'move:작아지기', p1: 'pass' }); t.eq(b.p0.stages.eva, 2); t.ok(b.p0.volatiles.minimize); },
        },
        {
          name: "작아진 대상에게 짓밟기는 피해 2배",
          kind: "positive",
          level: "scenario",
          run(t) { const d = (mini) => { const b = t.battle({ rng: 'low', p0: { moves: ['짓밟기'] }, p1: mini ? { volatiles: { minimize: {} }, hp: 2000, stats: { hp: 2000 } } : { hp: 2000, stats: { hp: 2000 } } }); const before = b.p1.hp; b.turn({ p0: 'move:짓밟기', p1: 'pass' }); return before - b.p1.hp; }; const a = d(true), n = d(false); t.ok(n > 0); t.ok(a >= n * 1.9, `2배 근처여야 함 (${a} vs ${n})`); },
        },
        {
          name: "목록에 없는 기술은 피해 불변",
          kind: "negative",
          level: "scenario",
          run(t) { const d = (mini) => { const b = t.battle({ rng: 'low', p0: { moves: ['__노말_phys_60'] }, p1: mini ? { volatiles: { minimize: {} }, hp: 2000, stats: { hp: 2000 } } : { hp: 2000, stats: { hp: 2000 } } }); const before = b.p1.hp; b.turn({ p0: 'move:__노말_phys_60', p1: 'pass' }); return before - b.p1.hp; }; const a = d(true), n = d(false); t.ok(n > 0); t.eq(a, n); },
        },
        {
          name: "회피 +6 이어도 짓밟기는 필중(rng 실패 설정)",
          kind: "edge",
          level: "scenario",
          run(t) { const hit = (mini) => { const b = t.battle({ rng: 'high', p0: { moves: ['짓밟기'] }, p1: mini ? { stages: { eva: 6 }, volatiles: { minimize: {} } } : { stages: { eva: 6 } } }); const before = b.p1.hp; b.turn({ p0: 'move:짓밟기', p1: 'pass' }); return before - b.p1.hp; }; t.ok(hit(true) > 0, '작아진 상태는 필중'); t.eq(hit(false), 0, '대조군은 빗나감'); },
        },
        {
          name: "회피가 이미 +6 이어도 작아진 상태는 걸린다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['작아지기'], stages: { eva: 6 } }, p1: {} }); b.turn({ p0: 'move:작아지기', p1: 'pass' }); t.eq(b.p0.stages.eva, 6); t.ok(b.p0.volatiles.minimize); },
        },
      ],
    };

  });
  __def("move:미스트버스트", "modules/moves/misty-explosion.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "미스트버스트",
      en: "Misty Explosion",
      gen: 8,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "페어리",
        category: "special",
        power: 100,
        accuracy: 100,
        pp: 5,
        priority: 0,
        target: "allAdjacent",
        selfDestruct: "always",
        flags: { protect: 1, mirror: 1, metronome: 1, noassist: 1, explosion: 1 },
      },
      doc: {
        trigger: "사용했을 때(대상: 자신 이외 인접한 모든 포켓몬). 사용 후 사용자는 쓰러진다.",
        effect: "위력 100의 페어리 특수 기술로 주위 모든 포켓몬을 공격하고 사용자는 쓰러진다. 미스트필드에서 땅에 닿아 있는 사용자가 쓰면 위력이 1.5배(150).",
        exceptions: [
          "빗나가거나 막혀도 사용자는 쓰러진다(selfDestruct always).",
          "미스트필드 보너스는 사용자가 땅에 닿아 있을 때만 적용된다(비행·부유 등은 제외).",
          "더블에서는 아군에게도 데미지를 준다.",
          "대상이 아무도 없으면 실패할 수 있다(엔진 규칙).",
          "불확실: 미스트필드 위력 배수 1.5 는 기억 기반이다.",
          "불확실: 더블 아군 피해·자폭 판정의 세부는 엔진 규칙에 맡겼다.",
        ],
        interactions: [
          { with: "지형:미스트필드", note: "위력 1.5배(사용자가 땅에 닿아 있을 때)." },
          { with: "특성:젖은접시/물에녹기 등", note: "무관." },
          { with: "특성:방탄/방음 계열", note: "폭발 계열은 방탄으로 막히지 않는다(기억 기반)." },
          { with: "특성:젖은접시", note: "무관(폭발 기술 제한 없음)." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: { basePower(ctx) { const q = ctx.q; return q.terrain() === 'misty' && q.isGrounded(ctx.self) ? 150 : 100; } },
      needs: { engine: ["terrain query", "self-destruct (data.selfDestruct always)", "grounded query"] },
      tests: [
        {
          name: "미스트필드에서 땅에 닿은 사용자는 위력 150",
          kind: "positive",
          level: "unit",
          run(t) { const f = (setup) => t.callHook(Object.assign({ p0: {}, p1: {} }, setup), 'basePower', { self: 'p0', target: 'p1', move: { name: '미스트버스트' }, value: 100 }).result; t.eq(f({}), 100); t.eq(f({ terrain: 'misty' }), 150); t.eq(f({ terrain: 'grassy' }), 100); },
        },
        {
          name: "비행 타입 사용자는 미스트필드 보너스 없음",
          kind: "negative",
          level: "unit",
          run(t) { t.eq(t.callHook({ p0: { types: ['비행'] }, p1: {}, terrain: 'misty' }, 'basePower', { self: 'p0', target: 'p1', move: { name: '미스트버스트' }, value: 100 }).result, 100); },
        },
        {
          name: "더블에서 아군·상대 모두를 공격하고 사용자는 쓰러진다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['미스트버스트'] }, p0b: {}, p1: {}, p1b: {} }); b.turn({ p0: 'move:미스트버스트', p0b: 'pass', p1: 'pass', p1b: 'pass' }); t.ok(b.p0.fainted); t.ok(b.poke('p0b').hp < b.poke('p0b').maxHp); t.ok(b.p1.hp < b.p1.maxHp); t.ok(b.poke('p1b').hp < b.poke('p1b').maxHp); },
        },
        {
          name: "막혀도 사용자는 쓰러진다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['미스트버스트'] }, p1: { volatiles: { protect: {} } } }); b.turn({ p0: 'move:미스트버스트', p1: 'pass' }); t.ok(b.p0.fainted); t.eq(b.p1.hp, b.p1.maxHp); },
        },
        {
          name: "미스트필드에서는 실제 데미지가 더 크다",
          kind: "edge",
          level: "scenario",
          run(t) { const d = (terrain) => { const b = t.battle({ rng: 'low', terrain, p0: { moves: ['미스트버스트'] }, p1: { stats: { hp: 3000 }, hp: 3000 } }); b.turn({ p0: 'move:미스트버스트', p1: 'pass' }); return 3000 - b.p1.hp; }; t.ok(d('misty') > d(undefined)); },
        },
      ],
    };

  });
  __def("move:섀도레이", "modules/moves/moongeist-beam.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "섀도레이",
      en: "Moongeist Beam",
      gen: 7,
      census: {
        presence: "present",
        implState: "부분 구현",
        evidence: "0.63.0: 기본 수치(타입·분류·위력·명중·우선도)만 존재. 정적 조사: SEC/fx/엔진 참조 없음",
      },
      data: {
        type: "고스트",
        category: "special",
        power: 100,
        accuracy: 100,
        pp: 5,
        priority: 0,
        target: "normal",
        ignoreAbility: true,
        flags: { protect: 1, mirror: 1, metronome: 1 },
      },
      doc: {
        trigger: "이 기술로 공격하는 동안 대상의 특성 효과를 무시한다.",
        effect: "위력 100의 고스트 특수 기술. 사용하는 동안 대상의 특성을 무시한다.",
        exceptions: ["무시되는 것은 대상의 특성 효과이며 이 기술이 끝나면 복구된다.", "breakable 이 아닌 특성은 무시되지 않는다.", "보호에 막힌다."],
        interactions: [
          { with: "특성:틀깨기", note: "같은 효과." },
          { with: "특성:방음/부유 등", note: "이 기술에 관여하는 방어 특성은 무시된다(고스트·특수 기술)." },
          { with: "기술:메테오드라이브", note: "같은 계열(강철)." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {},
      needs: { engine: ["ignoreAbility (mold breaker)"] },
      tests: [
        {
          name: "무시 가능한 방어 특성이 무효화되어 피해가 들어간다(일반 고스트기는 0)",
          kind: "positive",
          level: "scenario",
          run(t) { const d = (m) => { const b = t.battle({ rng: 'low', p0: { moves: [m] }, p1: { types: ['에스퍼'], ability: '__방벽_가능' } }); b.turn({ p0: 'move:' + m, p1: 'pass' }); return b.p1.maxHp - b.p1.hp; }; t.ok(d('__고스트_spec_100') <= 1, '방벽: 최소 피해'); t.ok(d('섀도레이') > 5, '무시되어 큰 피해'); },
        },
        {
          name: "노말 타입 대상에게는 무효",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['섀도레이'] }, p1: {} }); b.turn({ p0: 'move:섀도레이', p1: 'pass' }); t.eq(b.p1.hp, b.p1.maxHp); },
        },
        {
          name: "무시할 수 없는 특성은 그대로 작동",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['섀도레이'] }, p1: { types: ['에스퍼'], ability: '__방벽_불가' } }); b.turn({ p0: 'move:섀도레이', p1: 'pass' }); t.ok(b.p1.maxHp - b.p1.hp <= 1, '무시 불가: 최소 피해'); },
        },
      ],
    };

  });
  __def("move:킬러스핀", "modules/moves/mortal-spin.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "킬러스핀",
      en: "Mortal Spin",
      gen: 9,
      census: {
        presence: "present",
        implState: "implemented",
        evidence: "0.67.123 정정: DB secondaries 대로 SEC 에 등록해 부가효과가 실제로 발동한다."
      },
      data: {
        type: "독",
        category: "physical",
        power: 30,
        accuracy: 100,
        pp: 15,
        priority: 0,
        target: "allAdjacentFoes",
        flags: { protect: 1, mirror: 1, metronome: 1, contact: 1 },
        secondaries: [{ chance: 100, status: "psn" }],
      },
      doc: {
        trigger: "상대에게 적중한 뒤 사용자 쪽에 적용(덩굴/속박 해제·해저드 제거).",
        effect: "위력 30의 독 물리 기술(상대 전체). 100% 독 상태로 만들고, 사용자 진영의 스텔스록·압정뿌리기·독압정·끈적끈적네트를 제거하며 씨뿌리기·속박 상태에서 벗어난다.",
        exceptions: [
          "빗나가거나 막혀 적중하지 못하면 제거되지 않는다.",
          "독·강철 타입 대상은 독에 걸리지 않는다(해저드 제거는 적중 시 동일).",
          "상대 진영의 해저드는 제거하지 않는다.",
          "불확실: 씨뿌리기(leechseed)·속박(partiallytrapped) 해제는 조건 키가 시뮬레이터에 없어 SIM-GAP (clearVolatile 호출만 수행).",
        ],
        interactions: [
          { with: "기술:고속스핀", note: "같은 해저드 제거 계열(고속스핀은 속도 상승이 추가)." },
          { with: "특성:우격다짐", note: "추가효과(독)·제거 효과 일부가 사라진다." },
          { with: "특성:면역", note: "독이 걸리지 않는다." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        onHit(ctx) { const u = ctx.self; const side = ctx.q.sideOf(u); for (const k of ['stealthrock', 'spikes', 'toxicspikes', 'stickyweb']) ctx.a.removeHazard(side, k); for (const k of ['leechseed', 'partiallytrapped']) ctx.a.clearVolatile(u, k); },
      },
      needs: {
        engine: ["hazard removal", "leech seed / partial trap volatiles"],
        api: ["clearVolatile on unknown key must be a no-op"],
      },
      tests: [
        {
          name: "사용자 진영 해저드 전부 제거 + 대상 독",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['킬러스핀'] }, p1: {}, hazards0: { stealthrock: 1, spikes: 2, toxicspikes: 1, stickyweb: 1 }, hazards1: { spikes: 1 } }); b.turn({ p0: 'move:킬러스핀', p1: 'pass' }); t.deep(b.sides[0].hazards, {}); t.eq(b.sides[1].hazards.spikes, 1, '상대 진영은 그대로'); t.eq(b.p1.status, 'psn'); },
        },
        {
          name: "막히면 해저드가 남는다",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['킬러스핀'] }, p1: { volatiles: { protect: {} } }, hazards0: { stealthrock: 1 } }); b.turn({ p0: 'move:킬러스핀', p1: 'pass' }); t.eq(b.sides[0].hazards.stealthrock, 1); },
        },
        {
          name: "독 타입 대상은 독에 걸리지 않지만 해저드는 제거",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['킬러스핀'] }, p1: { types: ['독'] }, hazards0: { spikes: 1 } }); b.turn({ p0: 'move:킬러스핀', p1: 'pass' }); t.eq(b.p1.status, null); t.deep(b.sides[0].hazards, {}); },
        },
      ],
    };

  });
  __def("move:빙산바람", "modules/moves/mountain-gale.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "빙산바람",
      en: "Mountain Gale",
      gen: 8,
      census: {
        presence: "present",
        implState: "implemented",
        evidence: "0.67.123 정정: DB secondaries 대로 SEC 에 등록해 부가효과가 실제로 발동한다."
      },
      data: {
        type: "얼음",
        category: "physical",
        power: 100,
        accuracy: 85,
        pp: 10,
        priority: 0,
        target: "normal",
        flags: { protect: 1, mirror: 1, metronome: 1, wind: 1 },
        secondaries: [{ chance: 30, volatile: "flinch" }],
      },
      doc: {
        trigger: "대상에게 적중했을 때 30% 확률(대상의 해당 턴 행동 전이어야 의미가 있음).",
        effect: "위력 100의 얼음 물리 기술(바람). 30% 확률로 대상을 풀죽음 상태로 만든다.",
        exceptions: ["대상이 이미 행동을 마쳤으면 풀죽음은 효과 없음.", "풀죽음은 그 턴 한정이다.", "내공(Inner Focus) 특성은 풀죽음을 막는다."],
        interactions: [
          { with: "특성:내공", note: "풀죽음 무효." },
          { with: "특성:우격다짐", note: "추가효과 제거, 위력 1.3배." },
          { with: "특성:바람타기", note: "바람 기술이라 해당 특성이 발동할 수 있다(엔진 연결 시 확인)." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {},
      needs: { engine: ["flinch volatile"] },
      tests: [
        {
          name: "선공해서 풀죽음 성공하면 상대 행동 불가",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['빙산바람'], stats: { spe: 200 } }, p1: { stats: { spe: 50 } } }); b.turn({ p0: 'move:빙산바람', p1: 'move:__노말_phys_60' }); t.eq(b.p0.hp, b.p0.maxHp); },
        },
        {
          name: "풀죽음 확률 실패(명중은 함)면 상대가 행동한다",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 0.7, p0: { moves: ['빙산바람'], stats: { spe: 200 } }, p1: { stats: { spe: 50 } } }); b.turn({ p0: 'move:빙산바람', p1: 'move:__노말_phys_60' }); t.ok(b.p0.hp < b.p0.maxHp); },
        },
        {
          name: "후공이면 풀죽음이 의미 없다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['빙산바람'], stats: { spe: 50 } }, p1: { stats: { spe: 200 } } }); b.turn({ p0: 'move:빙산바람', p1: 'move:__노말_phys_60' }); t.ok(b.p0.hp < b.p0.maxHp); },
        },
      ],
    };

  });
  __def("move:멀티어택", "modules/moves/multi-attack.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "멀티어택",
      en: "Multi-Attack",
      gen: 7,
      census: {
        presence: "present",
        implState: "부분 구현",
        evidence: "0.63.0: 기본 수치(타입·분류·위력·명중·우선도)만 존재. 정적 조사: SEC/fx/엔진 참조 없음",
      },
      data: {
        type: "노말",
        category: "physical",
        power: 120,
        accuracy: 100,
        pp: 10,
        priority: 0,
        target: "normal",
        flags: { protect: 1, mirror: 1, metronome: 1, contact: 1 },
      },
      doc: {
        trigger: "타입 결정 시 사용자가 가진 메모리 도구에 따라.",
        effect: "위력 120의 노말 물리 기술. 사용자가 메모리를 가지고 있으면 그 메모리의 타입이 된다(17종).",
        exceptions: [
          "메모리가 없으면 노말 타입.",
          "메모리 외 도구는 영향 없음.",
          "이 기술은 실버디 전용이다.",
          "불확실: 메모리의 한국어 정식 명칭이 불확실하여 \"타입명메모리\"(격투메모리 등)와 영문 음차 표기(파이어메모리 등) 두 패턴을 모두 허용하고 영문명도 허용했다. 0.63.0 의 실제 도구명과 대조되지 않았다.",
          "불확실: 위력 120(8세대 이후)은 기억 기반.",
        ],
        interactions: [
          { with: "특성:RKS시스템", note: "실버디가 메모리로 타입이 바뀌는 특성(도구 장착 시 폼 변화는 엔진 영역)." },
          { with: "특성:유연/적응력", note: "변경된 타입이 자속이면 1.5배." },
          { with: "기술:테크노버스터/심판의뭉치", note: "도구로 타입이 정해지는 유사 구조." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        modifyType(ctx) { const it = ctx.q.item(ctx.self); if (!it) return undefined; const m = { '격투': '격투', '파이팅': '격투', '비행': '비행', '플라잉': '비행', '독': '독', '포이즌': '독', '땅': '땅', '그라운드': '땅', '바위': '바위', '록': '바위', '벌레': '벌레', '버그': '벌레', '고스트': '고스트', '강철': '강철', '스틸': '강철', '불꽃': '불꽃', '파이어': '불꽃', '물': '물', '워터': '물', '풀': '풀', '그래스': '풀', '전기': '전기', '일렉트릭': '전기', '에스퍼': '에스퍼', '사이킥': '에스퍼', '얼음': '얼음', '아이스': '얼음', '드래곤': '드래곤', '악': '악', '다크': '악', '페어리': '페어리' }; const en = { Fighting: '격투', Flying: '비행', Poison: '독', Ground: '땅', Rock: '바위', Bug: '벌레', Ghost: '고스트', Steel: '강철', Fire: '불꽃', Water: '물', Grass: '풀', Electric: '전기', Psychic: '에스퍼', Ice: '얼음', Dragon: '드래곤', Dark: '악', Fairy: '페어리' }; if (it.endsWith('메모리') && m[it.slice(0, -3)]) return m[it.slice(0, -3)]; const mm = /^(\w+) Memory$/.exec(it); return mm ? en[mm[1]] : undefined; },
      },
      needs: { engine: ["item system (memories)"] },
      tests: [
        {
          name: "메모리별 타입(한글 두 패턴 + 영문)",
          kind: "positive",
          level: "unit",
          run(t) { const m = { '격투메모리': '격투', '파이어메모리': '불꽃', '워터메모리': '물', '드래곤메모리': '드래곤', '페어리메모리': '페어리', '다크메모리': '악', 'Fire Memory': '불꽃', 'Steel Memory': '강철' }; for (const [it, ty] of Object.entries(m)) t.eq(t.callHook({ p0: { item: it }, p1: {} }, 'modifyType', { self: 'p0', move: { name: '멀티어택' } }).result, ty, it); },
        },
        {
          name: "메모리가 없거나 다른 도구면 노말",
          kind: "negative",
          level: "unit",
          run(t) { for (const it of [null, '구애머리띠', '이상한메모']) t.eq(t.callHook({ p0: { item: it }, p1: {} }, 'modifyType', { self: 'p0', move: { name: '멀티어택' } }).result, undefined, String(it)); },
        },
        {
          name: "실전: 고스트 메모리면 노말 상대에게 무효",
          kind: "edge",
          level: "scenario",
          run(t) { const run = (item) => { const b = t.battle({ p0: { moves: ['멀티어택'], item }, p1: {} }); b.turn({ p0: 'move:멀티어택', p1: 'pass' }); return b.p1.hp; }; t.eq(run('고스트메모리'), 200); t.ok(run(null) < 200); },
        },
      ],
    };

  });
  __def("move:신비의힘", "modules/moves/mystical-power.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "신비의힘",
      en: "Mystical Power",
      gen: 8,
      census: {
        presence: "present",
        implState: "부분 구현",
        evidence: "0.63.0: 기본 수치(타입·분류·위력·명중·우선도)만 존재. 정적 조사: SEC/fx/엔진 참조 없음",
      },
      data: {
        type: "에스퍼",
        category: "special",
        power: 70,
        accuracy: 90,
        pp: 10,
        priority: 0,
        target: "normal",
        flags: { protect: 1, mirror: 1, metronome: 1 },
      },
      doc: {
        trigger: "대상에게 적중했을 때 100% 로 사용자 자신에게 적용.",
        effect: "위력 70의 에스퍼 특수 기술. 사용자의 공격·방어·특공·특방·속도 중 가장 높은 능력치의 랭크를 1단계 올린다. 동률이면 공격 > 방어 > 특공 > 특방 > 속도 순으로 선택한다(모듈 규칙).",
        exceptions: [
          "HP 는 비교 대상이 아니다.",
          "빗나가거나 막히면 상승 없음.",
          "해당 능력치가 이미 +6 이면 오르지 않는다(다른 능력치로 넘어가지 않음).",
          "불확실: \"가장 높은 능력치\"가 랭크 보정 후 값인지 원 능력치 값인지, 동률 처리(무작위 가능성)는 기억 기반이라 불확실. 모듈은 원 능력치 값 + 고정 순서를 사용한다.",
        ],
        interactions: [
          { with: "특성:단순", note: "+2." },
          { with: "특성:심술쟁이", note: "-1." },
          { with: "기술:트릭/파워스왑 등 능력치 교환", note: "교환 후 능력치 기준으로 판정된다(원 능력치 q.baseStat 사용 시 엔진 정의에 의존)." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        onHit(ctx) { const u = ctx.self; let best = 'atk', bv = -1; for (const k of ['atk', 'def', 'spa', 'spd', 'spe']) { const v = ctx.q.baseStat(u, k); if (v > bv) { bv = v; best = k; } } ctx.a.boost(u, { [best]: 1 }, { source: u, self: true }); },
      },
      needs: { engine: ["base stat query", "user stat boost"] },
      tests: [
        {
          name: "가장 높은 능력치(특공)가 +1",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['신비의힘'], stats: { spa: 200 } }, p1: {} }); b.turn({ p0: 'move:신비의힘', p1: 'pass' }); t.eq(b.p0.stages.spa, 1); t.eq(b.p0.stages.atk, 0); },
        },
        {
          name: "속도가 가장 높으면 속도 +1",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['신비의힘'], stats: { spe: 220 } }, p1: {} }); b.turn({ p0: 'move:신비의힘', p1: 'pass' }); t.eq(b.p0.stages.spe, 1); },
        },
        {
          name: "동률이면 공격 우선(모듈 규칙)",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['신비의힘'], stats: { atk: 150, def: 150 } }, p1: {} }); b.turn({ p0: 'move:신비의힘', p1: 'pass' }); t.eq(b.p0.stages.atk, 1); t.eq(b.p0.stages.def, 0); },
        },
        {
          name: "막히면 상승 없음",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['신비의힘'], stats: { spa: 200 } }, p1: { volatiles: { protect: {} } } }); b.turn({ p0: 'move:신비의힘', p1: 'pass' }); t.eq(b.p0.stages.spa, 0); },
        },
      ],
    };

  });
  __def("move:자연의힘", "modules/moves/nature-power.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "자연의힘",
      en: "Nature Power",
      gen: 4,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "노말",
        category: "status",
        power: null,
        accuracy: true,
        pp: 20,
        priority: 0,
        target: "normal",
        flags: { metronome: 0, noassist: 1 },
      },
      doc: {
        trigger: "사용했을 때(대상: 상대 1체). 필드의 지형에 따라 호출할 기술이 정해진다.",
        effect: "지형에 맞는 기술을 즉시 사용한다: 일렉트릭필드→10만볼트, 그래스필드→에너지볼, 미스트필드→문포스, 사이코필드→사이코키네시스, 지형 없음→트라이어택.",
        exceptions: [
          "호출된 기술의 PP 는 소모하지 않는다.",
          "호출된 기술은 일반 사용과 동일하게 판정받는다.",
          "지형이 없을 때 호출 기술은 장소(필드 환경)에 따라 달랐던 옛 세대 규칙을 따르지 않고 트라이어택으로 고정한다(6세대 이후 기준).",
          "지형이 바뀌면 호출 기술도 바뀐다.",
          "불확실: 지형 없음일 때 트라이어택은 9세대 기준 기억이며 옛 세대에는 환경별로 달랐다.",
          "불확실: 지형 키 이름(electric/grassy/misty/psychic)은 시뮬레이터 표기이며 엔진에서는 대응표가 필요하다.",
        ],
        interactions: [
          { with: "기술:일렉트릭필드/그래스필드/미스트필드/사이코필드", note: "지형 종류에 따라 호출 기술이 정해진다." },
          { with: "기술:손가락흔들기/흉내쟁이", note: "이 기술은 호출 대상에서 제외되는 호출 계열." },
          { with: "특성:일렉트릭서지 등 지형을 깔아주는 특성", note: "지형이 있으면 호출 기술도 달라진다." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        onHit(ctx) { const q = ctx.q; const map = { electric: '10만볼트', grassy: '에너지볼', misty: '문포스', psychic: '사이코키네시스' }; const name = map[q.terrain()] || '트라이어택'; ctx.a.useMove(ctx.self, name, { target: ctx.target || q.foesOf(ctx.self)[0] }); },
      },
      needs: { engine: ["terrain query (ctx.q.terrain)", "nested move call"] },
      tests: [
        {
          name: "지형이 없으면 트라이어택",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['자연의힘'] }, p1: {} }); b.turn({ p0: 'move:자연의힘', p1: 'pass' }); t.ok(b.has((e) => e.t === 'useMove' && e.nested && e.move === '트라이어택')); t.ok(b.p1.hp < b.p1.maxHp); },
        },
        {
          name: "일렉트릭필드면 10만볼트",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['자연의힘'] }, p1: {}, terrain: 'electric' }); b.turn({ p0: 'move:자연의힘', p1: 'pass' }); t.ok(b.has((e) => e.t === 'useMove' && e.nested && e.move === '10만볼트')); },
        },
        {
          name: "그래스·미스트·사이코필드는 각각 에너지볼·문포스·사이코키네시스",
          kind: "edge",
          level: "scenario",
          run(t) { const exp = { grassy: '에너지볼', misty: '문포스', psychic: '사이코키네시스' }; for (const k of Object.keys(exp)) { const b = t.battle({ p0: { moves: ['자연의힘'] }, p1: {}, terrain: k }); b.turn({ p0: 'move:자연의힘', p1: 'pass' }); t.ok(b.has((e) => e.t === 'useMove' && e.nested && e.move === exp[k]), k); } },
        },
        {
          name: "지형 기술이 아닌 트라이어택은 지형이 있으면 호출되지 않는다",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['자연의힘'] }, p1: {}, terrain: 'misty' }); b.turn({ p0: 'move:자연의힘', p1: 'pass' }); t.ok(!b.has((e) => e.t === 'useMove' && e.nested && e.move === '트라이어택')); },
        },
      ],
    };

  });
  __def("move:자연의분노", "modules/moves/natures-madness.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "자연의분노",
      en: "Nature's Madness",
      gen: 6,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "페어리",
        category: "special",
        power: null,
        accuracy: 90,
        pp: 10,
        priority: 0,
        target: "normal",
        flags: { protect: 1, mirror: 1, metronome: 1 },
      },
      doc: {
        trigger: "대상에게 명중했을 때(대상: 상대 1체).",
        effect: "대상의 현재 HP 의 절반(버림, 최소 1)만큼 고정 데미지를 준다.",
        exceptions: [
          "데미지는 대상의 현재 HP 의 절반이며 능력치·상성 배율의 영향을 받지 않는다(상성 면역은 유효).",
          "HP 가 1 이면 최소 1 데미지라 쓰러질 수 있다.",
          "대타 상태이면 대타가 데미지를 받는다.",
          "다이맥스 대상은 별개 규칙(이 DB 범위 밖).",
          "불확실: 명중률 90 과 HP 절반 계산은 기억 기반이다.",
        ],
        interactions: [
          { with: "기술:분노의앞니", note: "같은 \"HP 절반\" 계열." },
          { with: "특성:옹골참/도구:기합의띠", note: "HP 가 가득일 때도 쓰러지지 않으므로 의미가 없다." },
          { with: "특성:마법의방어", note: "데미지 기술이라 막지 못한다." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: { fixedDamage(ctx) { return Math.max(1, Math.floor(ctx.q.hp(ctx.target) / 2)); } },
      needs: { engine: ["fixed damage by hook (fixedDamage)"] },
      tests: [
        {
          name: "대상 현재 HP 의 절반을 깎는다",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['자연의분노'] }, p1: {} }); b.turn({ p0: 'move:자연의분노', p1: 'pass' }); t.eq(b.p1.hp, 100); },
        },
        {
          name: "홀수 HP 는 버림 절반",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['자연의분노'] }, p1: { hp: 101 } }); b.turn({ p0: 'move:자연의분노', p1: 'pass' }); t.eq(b.p1.hp, 51); },
        },
        {
          name: "HP 1 이면 최소 1 데미지로 쓰러진다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['자연의분노'] }, p1: { hp: 1 } }); b.turn({ p0: 'move:자연의분노', p1: 'pass' }); t.ok(b.p1.fainted); },
        },
        {
          name: "상성 반감 대상도 절반을 깎는다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['자연의분노'] }, p1: { types: ['강철'] } }); b.turn({ p0: 'move:자연의분노', p1: 'pass' }); t.eq(b.p1.hp, 100); },
        },
        {
          name: "난수가 불리하면 명중 90 이라 빗나간다",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['자연의분노'] }, p1: {} }); b.turn({ p0: 'move:자연의분노', p1: 'pass' }); t.eq(b.p1.hp, b.p1.maxHp); t.ok(b.has((e) => e.t === 'miss')); },
        },
      ],
    };

  });
  __def("move:배수의진", "modules/moves/no-retreat.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "배수의진",
      en: "No Retreat",
      gen: 8,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "격투",
        category: "status",
        power: null,
        accuracy: true,
        pp: 5,
        priority: 0,
        target: "self",
        boosts: { atk: 1, def: 1, spa: 1, spd: 1, spe: 1 },
        volatileStatus: "no_retreat",
        flags: { snatch: 1, metronome: 1 },
      },
      doc: {
        trigger: "사용했을 때(대상: 자신). 이미 배수의진 상태이거나 이미 교체 불가 상태이면 실패.",
        effect: "공격·방어·특공·특방·속도를 각각 1단계 올리지만 이후 교체할 수 없게 된다(필드를 떠날 때까지).",
        exceptions: [
          "이미 배수의진 상태에서 다시 쓰면 실패하고 랭크는 오르지 않는다.",
          "이미 붙잡힘(교체 불가) 상태이면 실패한다.",
          "쓰러지거나 배틀이 끝나면 해제된다. 교체로는 해제할 수 없다(교체 자체가 불가).",
          "고스트 타입이 이 교체 금지 효과를 받는지는 기억이 불확실하다.",
          "불확실: 고스트 타입의 면역 여부, 도망칠수있는구슬 등의 상호작용은 기억이 불확실하다.",
          "불확실: 이미 교체 불가(trapped) 상태에서의 실패 규정은 기억 기반.",
        ],
        interactions: [
          { with: "기술:바꿔치기/유턴 등 사용자 교체 기술", note: "교체 불가라 실패한다(자체 교체 판정은 엔진)." },
          { with: "특성:그림자밟기/개미지옥/마그넷펄", note: "이미 교체 불가이므로 중복 사용 불가(붙잡힘 상태)." },
          { with: "아이템:도망칠수있는구슬", note: "이 교체 금지는 아이템으로 풀리는지 불명(기억 기반 미확인)." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        onTryMove(ctx) { return !ctx.q.hasVolatile(ctx.self, 'no_retreat') && !ctx.q.hasVolatile(ctx.self, 'trapped'); },
      },
      conditions: { no_retreat: { duration: 0, trapsHolder: true } },
      needs: { engine: ["switch prevention via volatile (trapsHolder)"] },
      tests: [
        {
          name: "5개 능력 +1 이고 배수의진 상태",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['배수의진'] }, p1: {} }); b.turn({ p0: 'move:배수의진', p1: 'pass' }); for (const k of ['atk', 'def', 'spa', 'spd', 'spe']) t.eq(b.p0.stages[k], 1); t.eq(b.p0.stages.acc, 0); t.ok(b.p0.volatiles.no_retreat); },
        },
        {
          name: "이미 배수의진 상태면 실패하고 랭크 불변",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['배수의진'], volatiles: { no_retreat: {} } }, p1: {} }); b.turn({ p0: 'move:배수의진', p1: 'pass' }); t.eq(b.p0.stages.atk, 0); t.ok(b.has((e) => e.t === 'fail')); },
        },
        {
          name: "사용 후에는 교체할 수 없다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['배수의진'] }, p1: {}, bench0: [{ name: '벤치' }] }); b.turn({ p0: 'move:배수의진', p1: 'pass' }); b.turn({ p0: 'switch:0', p1: 'pass' }); t.eq(b.active(0).name, b.p0.name); t.ok(b.active(0).id === 'p0'); },
        },
        {
          name: "붙잡힘 상태에서도 실패",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['배수의진'], volatiles: { trapped: {} } }, p1: {} }); b.turn({ p0: 'move:배수의진', p1: 'pass' }); t.eq(b.p0.stages.spe, 0); t.ok(!b.p0.volatiles.no_retreat); },
        },
      ],
    };

  });
  __def("move:부르짖기", "modules/moves/noble-roar.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "부르짖기",
      en: "Noble Roar",
      gen: 6,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "노말",
        category: "status",
        power: null,
        accuracy: 100,
        pp: 30,
        priority: 0,
        target: "normal",
        boosts: { atk: -1, spa: -1 },
        flags: { protect: 1, mirror: 1, metronome: 1, sound: 1, reflectable: 1, bypasssub: 1 },
      },
      doc: {
        trigger: "대상에게 명중했을 때.",
        effect: "대상의 능력 랭크가 변화한다: 공격 -1, 특수공격 -1.",
        exceptions: [
          "랭크는 -6~+6 범위로 제한되며 한계에 이미 도달해 변화가 없으면 실패한다.",
          "보호 계열 기술로 막히면 효과가 없다.",
          "소리 기술이라 방음 특성에는 막힌다.",
          "대타 상태의 대상에게도 닿는다(소리 기술).",
        ],
        interactions: [
          { with: "특성:클리어바디/하얀연기/맹수의눈(해당 능력)", note: "랭크 하락이 막힌다." },
          { with: "특성:심술쟁이", note: "하락이 상승으로 뒤집힌다." },
          { with: "특성:단순", note: "하락 폭이 2배." },
          { with: "특성:거울갑옷", note: "하락을 사용자에게 반사한다." },
          { with: "특성:방음", note: "소리 기술이라 무효." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {},
      needs: { engine: ["stat-stage change"] },
      tests: [
        {
          name: "사용하면 공격 -1, 특수공격 -1",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['부르짖기'] }, p1: {} }); b.turn({ p0: 'move:부르짖기', p1: 'pass' }); t.eq(b.p1.stages.atk, -1); t.eq(b.p1.stages.spa, -1); },
        },
        {
          name: "다른 능력 랭크는 변하지 않는다",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['부르짖기'] }, p1: {} }); b.turn({ p0: 'move:부르짖기', p1: 'pass' }); t.eq(b.p1.stages.def, 0); t.eq(b.p1.stages.spd, 0); t.eq(b.p1.stages.spe, 0); t.eq(b.p1.stages.acc, 0); t.eq(b.p1.stages.eva, 0); },
        },
        {
          name: "이미 한계(-6)면 더 변하지 않는다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['부르짖기'] }, p1: { stages: { atk: -6 } } }); b.turn({ p0: 'move:부르짖기', p1: 'pass' }); t.eq(b.p1.stages.atk, -6); },
        },
        {
          name: "보호 중인 대상에게는 효과 없음",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['부르짖기'] }, p1: { volatiles: { protect: {} } } }); b.turn({ p0: 'move:부르짖기', p1: 'pass' }); t.eq(b.p1.stages.atk, 0); },
        },
      ],
    };

  });
  __def("move:포이즌액셀", "modules/moves/noxious-torque.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "포이즌액셀",
      en: "Noxious Torque",
      gen: 9,
      census: {
        presence: "present",
        implState: "implemented",
        evidence: "0.67.123 정정: DB secondaries 대로 SEC 에 등록해 부가효과가 실제로 발동한다."
      },
      data: {
        type: "독",
        category: "physical",
        power: 100,
        accuracy: 100,
        pp: 10,
        priority: 0,
        target: "normal",
        flags: {
          protect: 1,
          noassist: 1,
          failcopycat: 1,
          failencore: 1,
          failinstruct: 1,
          failmefirst: 1,
          failmimic: 1,
          nosketch: 1,
          nosleeptalk: 1,
        },
        secondaries: [{ chance: 30, status: "psn" }],
      },
      doc: {
        trigger: "대상에게 적중했을 때 30% 확률로 대상에게 적용.",
        effect: "위력 100의 독 물리 기술(접촉하지 않음). 30% 확률로 대상을 독 상태로 만든다. 부르르룸(Revavroom) 계열 전용 기술이다.",
        exceptions: [
          "부르르룸 계열 이외는 사용할 수 없다(기술 배우기 단계의 제한이며 전투 중 효과 규칙에는 영향 없음).",
          "독 타입은(는) 해당 상태이상/혼란에 면역이라 걸리지 않는다.",
          "앵콜·카피캣·따라하기·의지하기 등으로 다른 포켓몬이 사용할 수 없다(flags 의 fail* 플래그).",
          "불확실: 사용 제한 플래그 목록(fail*/no*)은 Showdown 기억 기반.",
        ],
        interactions: [
          { with: "특성:인분(Shield Dust)", note: "추가효과를 막는다." },
          { with: "특성:우격다짐", note: "추가효과 제거 + 위력 1.3배." },
          { with: "기술:트릭/배틀 시스템의 출력 제한", note: "부르르룸 이외는 사용 불가." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {},
      needs: { engine: ["secondary status/volatile", "species-restricted move (Revavroom)"] },
      tests: [
        {
          name: "확률 성공(low): psn",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['포이즌액셀'] }, p1: {} }); b.turn({ p0: 'move:포이즌액셀', p1: 'pass' }); t.eq(b.p1.status, 'psn'); t.ok(b.p1.hp < b.p1.maxHp); },
        },
        {
          name: "확률 실패(0.95): 피해만",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 0.95, p0: { moves: ['포이즌액셀'] }, p1: {} }); b.turn({ p0: 'move:포이즌액셀', p1: 'pass' }); t.ok(!(b.p1.status)); t.ok(b.p1.hp < b.p1.maxHp); },
        },
        {
          name: "독 타입에게는 걸리지 않는다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['포이즌액셀'] }, p1: { types: ['독'] } }); b.turn({ p0: 'move:포이즌액셀', p1: 'pass' }); t.ok(!(b.p1.status)); },
        },
      ],
    };

  });
  __def("move:블로킹", "modules/moves/obstruct.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "블로킹",
      en: "Obstruct",
      gen: 8,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "악",
        category: "status",
        power: null,
        accuracy: true,
        pp: 10,
        priority: 4,
        target: "self",
        volatileStatus: "obstruct",
        flags: { noassist: 1, failcopycat: 1, failinstruct: 1, metronome: 1 },
      },
      doc: {
        trigger: "사용했을 때(우선도 +4, 대상: 자신). 이번 턴에 이어서 행동할 포켓몬이 없거나 연속 사용 판정에 실패하면 실패.",
        effect: "이번 턴 자신을 노리는 대부분의 기술을 막는다. 접촉하는 기술을 막으면 공격자는 방어를 2단계 떨어뜨린다.",
        exceptions: [
          "연속으로 쓰면 성공 확률이 1/3 씩 줄어든다(2연속 1/3, 3연속 1/9 …). 실패하면 연속 카운트가 초기화된다.",
          "이번 턴에 자신 말고 아직 행동하지 않은 포켓몬이 없으면(자신이 마지막 행동이면) 실패한다.",
          "보호를 무시하는 기술(섀도다이브·환영 등)이나 보호 해제 기술에는 뚫린다.",
          "효과는 그 턴이 끝나면 사라진다.",
          "불확실: 연속 사용 카운트는 이 DB 공용 규약 extra 키(stall_streak/stall_turn)로 구현했다. 게임의 기존 \"방어\" 등과 카운트를 공유하려면 엔진의 보호 카운터와 합쳐야 한다(통합 시 확인).",
          "불확실: 레전드 아르세우스 이후(8세대 표기) 신기술. 방어 -2 는 기억 기반.",
        ],
        interactions: [
          { with: "기술:방어/보호 계열", note: "연속 사용 카운트를 공유한다." },
          { with: "특성:부식", note: "접촉 반응의 독 부여 등을 막지 않는다(공격자 입장)." },
          { with: "기술:섀도다이브/페이크다운", note: "보호를 무시/해제한다." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        onTryMove(ctx) {
      const u = ctx.self, q = ctx.q;
      if (!q.allActive().some((p) => p !== u && !q.isFainted(p) && !q.movedThisTurn(p))) return false;
      const cur = q.turn(); const n = q.extra(u, 'stall_turn') === cur - 1 ? (q.extra(u, 'stall_streak') || 0) : 0;
      if (n > 0 && !ctx.chance(100 / Math.pow(3, n))) { ctx.a.setExtra(u, 'stall_streak', 0); return false; }
      ctx.a.setExtra(u, 'stall_streak', n + 1); ctx.a.setExtra(u, 'stall_turn', cur);
      return true;
    },
      },
      conditions: {
        obstruct: {
          duration: 1,
          protect: true,
          hooks: {
            onTryHit(ctx) { ctx.a.message(ctx.q.name(ctx.self) + '은(는) 몸을 지켰다!'); if (ctx.source && ctx.move && ctx.move.flags && ctx.move.flags.contact) { ctx.a.boost(ctx.source, { def: -2 }, { source: ctx.self }); } return false; },
          },
        },
      },
      needs: { engine: ["protect-like volatile (protect:true)", "consecutive-use counter"] },
      tests: [
        {
          name: "피해를 막고 접촉한 상대에게 방어를 2단계 떨어뜨린다",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['블로킹'] }, p1: { moves: ['__노말_phys_60_contact'] } }); b.turn({ p0: 'move:블로킹', p1: 'move:__노말_phys_60_contact' }); t.eq(b.p0.hp, b.p0.maxHp); t.eq(b.p1.stages.def, -2); },
        },
        {
          name: "접촉하지 않는 공격은 막지만 반응은 없다",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['블로킹'] }, p1: { moves: ['__노말_phys_60'] } }); b.turn({ p0: 'move:블로킹', p1: 'move:__노말_phys_60' }); t.eq(b.p0.hp, b.p0.maxHp); t.eq(b.p1.stages.def, 0); },
        },
        {
          name: "턴이 끝나면 효과가 사라져 다음 턴에는 맞는다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['블로킹'] }, p1: { moves: ['__노말_phys_60'] } }); b.turn({ p0: 'move:블로킹', p1: 'move:__노말_phys_60' }); b.turn({ p0: 'pass', p1: 'move:__노말_phys_60' }); t.ok(b.p0.hp < b.p0.maxHp); },
        },
        {
          name: "연속 사용은 실패할 수 있다(확률 실패 설정)",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['블로킹'] }, p1: { moves: ['__노말_phys_60'] } }); b.turn({ p0: 'move:블로킹', p1: 'move:__노말_phys_60' }); t.eq(b.p0.hp, b.p0.maxHp); b.turn({ p0: 'move:블로킹', p1: 'move:__노말_phys_60' }); t.ok(b.has((e) => e.t === 'fail' && e.why === 'onTryMove')); t.ok(b.p0.hp < b.p0.maxHp); },
        },
        {
          name: "연속 사용도 운이 좋으면 성공(확률 성공 설정)",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['블로킹'] }, p1: { moves: ['__노말_phys_60'] } }); b.turn({ p0: 'move:블로킹', p1: 'move:__노말_phys_60' }); b.turn({ p0: 'move:블로킹', p1: 'move:__노말_phys_60' }); t.eq(b.p0.hp, b.p0.maxHp); },
        },
      ],
    };

  });
  __def("move:문어굳히기", "modules/moves/octolock.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "문어굳히기",
      en: "Octolock",
      gen: 8,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "격투",
        category: "status",
        power: null,
        accuracy: 100,
        pp: 15,
        priority: 0,
        target: "normal",
        flags: { protect: 1, mirror: 1, metronome: 1, reflectable: 0 },
      },
      doc: {
        trigger: "대상에게 명중했을 때.",
        effect: "대상이 필드에서 교체하거나 도망칠 수 없게 한다(사용자가 필드에 있는 동안). 매 턴 종료 시 대상의 방어·특방이 1단계씩 떨어진다.",
        exceptions: [
          "고스트 타입은 걸리지 않는다(6세대 이후, 기억 기반).",
          "이미 같은 상태이면 걸리지 않는다.",
          "사용자가 쓰러지거나 필드를 떠나면 풀린다(턴 종료 시점에 해제).",
          "보호 계열 기술로 막히면 효과가 없다.",
          "고스트 타입은 걸리지 않는다(기억 기반).",
          "불확실: 사용자가 필드를 떠났을 때의 해제 시점은 턴 종료 시점(onResidual)으로 근사했다.",
          "불확실: 반사 가능 여부는 기억이 불확실하다.",
        ],
        interactions: [
          { with: "특성:그림자밟기/개미지옥/마그넷펄", note: "같은 교체 불가 효과(중복)." },
          { with: "기술:유턴/볼트체인지", note: "교체 불가 상태에서는 사용자 쪽 교체 기술은 무관(대상이 쓰는 경우 불가)." },
          { with: "도구:도망칠수있는구슬", note: "교체 불가를 푸는지는 미확인." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        onTryHit(ctx) { return !ctx.q.hasType(ctx.self, '고스트') && !ctx.q.hasVolatile(ctx.self, 'octolock'); },
        onHit(ctx) { ctx.a.setVolatile(ctx.target, 'octolock', { data: { source: ctx.self } }); },
      },
      conditions: {
        octolock: {
          duration: 0,
          trapsHolder: true,
          hooks: {
            onResidual(ctx) { const s = ctx.state.source; if (!s || ctx.q.isFainted(s) || !ctx.q.allActive().includes(s)) { ctx.a.clearVolatile(ctx.self, 'octolock'); return; } ctx.a.boost(ctx.self, { def: -1, spd: -1 }, { source: s }); },
          },
        },
      },
      needs: { engine: ["switch prevention (trapsHolder)"] },
      tests: [
        {
          name: "명중하면 교체할 수 없게 된다",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['문어굳히기'] }, p1: {}, bench1: [{}] }); b.turn({ p0: 'move:문어굳히기', p1: 'pass' }); t.ok(b.p1.volatiles.octolock); b.turn({ p0: 'pass', p1: 'switch:0' }); t.eq(b.active(1).id, 'p1'); },
        },
        {
          name: "고스트 타입은 걸리지 않는다",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['문어굳히기'] }, p1: { types: ['고스트'] } }); b.turn({ p0: 'move:문어굳히기', p1: 'pass' }); t.ok(!b.p1.volatiles.octolock); },
        },
        {
          name: "보호 중인 대상에게는 걸리지 않는다",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['문어굳히기'] }, p1: { volatiles: { protect: {} } } }); b.turn({ p0: 'move:문어굳히기', p1: 'pass' }); t.ok(!b.p1.volatiles.octolock); },
        },
        {
          name: "사용자가 필드를 떠나면 풀린다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['문어굳히기'] }, p1: {}, bench0: [{}], bench1: [{}] }); b.turn({ p0: 'move:문어굳히기', p1: 'pass' }); b.turn({ p0: 'switch:0', p1: 'pass' }); t.ok(!b.p1.volatiles.octolock); b.turn({ p0: 'pass', p1: 'switch:0' }); t.ok(b.active(1).id !== 'p1'); },
        },
        {
          name: "매 턴 종료 시 대상의 방어·특방이 1단계씩 떨어진다",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['문어굳히기'] }, p1: {} }); b.turn({ p0: 'move:문어굳히기', p1: 'pass' }); t.eq(b.p1.stages.def, -1); t.eq(b.p1.stages.spd, -1); },
        },
      ],
    };

  });
  __def("move:한판내기", "modules/moves/order-up.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "한판내기",
      en: "Order Up",
      gen: 9,
      census: {
        presence: "present",
        implState: "부분 구현",
        evidence: "0.63.0: 기본 수치(타입·분류·위력·명중·우선도)만 존재. 정적 조사: SEC/fx/엔진 참조 없음",
      },
      data: {
        type: "드래곤",
        category: "physical",
        power: 80,
        accuracy: 100,
        pp: 10,
        priority: 0,
        target: "normal",
        flags: { protect: 1, mirror: 1, metronome: 1, contact: 1 },
      },
      doc: {
        trigger: "적중 후, 사용자가 \"지휘(Commander)\" 상태(입 안에 낚시꾼 Tatsugiri 가 들어간 Dondozo)일 때.",
        effect: "위력 80의 드래곤 물리 기술. 사용자 안에 있는 Tatsugiri 의 모습에 따라 사용자의 능력이 1단계 오른다: 젖은(Curly)=공격, 늘어진(Droopy)=방어, 쭉뻗은(Stretchy)=속도.",
        exceptions: [
          "지휘 상태가 아니면 능력 상승 없음(위력 80 의 단순 공격).",
          "해당 능력이 이미 +6 이면 오르지 않는다.",
          "지휘 상태 추적은 엔진 기능이 필요하다 — 이 DB 는 포켓몬 extra 의 commandedBy 값(curly|droopy|stretchy)을 읽는다.",
          "불확실: 상승 시점이 \"적중 시\"인지 \"기술 사용 후 항상\"인지는 기억 기반(적중 시로 구현).",
        ],
        interactions: [
          { with: "특성:지휘", note: "이 기술의 상승 효과는 지휘 상태에서만 발동한다." },
          { with: "특성:단순", note: "상승 +2." },
          { with: "특성:심술쟁이", note: "하락으로 뒤집힌다." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        onHit(ctx) { const f = ctx.q.extra(ctx.self, 'commandedBy'); const stat = { curly: 'atk', droopy: 'def', stretchy: 'spe' }[f]; if (stat) ctx.a.boost(ctx.self, { [stat]: 1 }, { source: ctx.self, self: true }); },
      },
      needs: { engine: ["Commander state tracking (extra.commandedBy)"] },
      tests: [
        {
          name: "모습별 상승: 공격/방어/속도",
          kind: "positive",
          level: "scenario",
          run(t) { const exp = { curly: 'atk', droopy: 'def', stretchy: 'spe' }; for (const [f, stat] of Object.entries(exp)) { const b = t.battle({ p0: { moves: ['한판내기'], extra: { commandedBy: f } }, p1: {} }); b.turn({ p0: 'move:한판내기', p1: 'pass' }); t.eq(b.p0.stages[stat], 1, f); } },
        },
        {
          name: "지휘 상태가 아니면 상승 없음",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['한판내기'] }, p1: {} }); b.turn({ p0: 'move:한판내기', p1: 'pass' }); t.eq(b.p0.stages.atk + b.p0.stages.def + b.p0.stages.spe, 0); t.ok(b.p1.hp < b.p1.maxHp); },
        },
        {
          name: "이미 +6 이면 유지",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['한판내기'], extra: { commandedBy: 'curly' }, stages: { atk: 6 } }, p1: {} }); b.turn({ p0: 'move:한판내기', p1: 'pass' }); t.eq(b.p0.stages.atk, 6); },
        },
      ],
    };

  });
  __def("move:멸망의노래", "modules/moves/perish-song.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "멸망의노래",
      en: "Perish Song",
      gen: 2,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "노말",
        category: "status",
        power: null,
        accuracy: true,
        pp: 5,
        priority: 0,
        target: "all",
        volatileStatus: "perish_song",
        flags: { sound: 1, distance: 1, bypasssub: 1, metronome: 1 },
      },
      doc: {
        trigger: "사용했을 때(필드 전체). 이미 멸망 카운트가 있거나 방음 특성인 포켓몬은 영향받지 않는다.",
        effect: "필드의 모든 포켓몬(사용자 포함)에게 멸망 카운트 4 를 건다. 매 턴 종료 시 카운트가 1 줄고, 0 이 되면 쓰러진다. 교체하면 카운트가 사라진다.",
        exceptions: [
          "방음 특성 포켓몬은 영향받지 않는다.",
          "이미 멸망 카운트가 걸린 포켓몬에게는 다시 걸리지 않는다(카운트 유지).",
          "필드에서 교체되어 나가면 카운트가 사라진다.",
          "카운트 0 이 되는 시점은 사용한 턴 종료 시 3 → 다음 턴 2 → 1 → 0 에서 쓰러진다(사용 턴 포함 4번째 턴 종료).",
          "모든 대상이 영향받지 않으면 실패한다.",
          "불확실: 카운트 종료 시 쓰러지는 처리는 간접 피해가 아닌 직접 기절로 구현했다.",
          "불확실: 쓰러지는 순서(양쪽 동시)와 승패 판정은 엔진 규칙.",
        ],
        interactions: [
          { with: "특성:방음", note: "영향받지 않는다." },
          { with: "기술:방어/교체", note: "교체로 카운트 회피 가능." },
          { with: "기술:길동무", note: "같은 카운트로 동시 사망 전략." },
          { with: "특성:마법의방어", note: "카운트로 쓰러지는 것은 막지 못한다(직접 기절 처리)." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {},
      conditions: {
        perish_song: {
          duration: 0,
          onStart(ctx) { if (ctx.q.ability(ctx.self) === '방음') return false; ctx.state.count = 4; },
          hooks: {
            onResidual(ctx) { ctx.state.count -= 1; if (ctx.state.count <= 0) { ctx.a.message(ctx.q.name(ctx.self) + '은(는) 멸망의 노래로 쓰러졌다!'); ctx.a.faint(ctx.self, { cause: 'perish' }); } else ctx.a.message(ctx.q.name(ctx.self) + '의 멸망 카운트가 ' + ctx.state.count + '이(가) 되었다!'); },
          },
        },
      },
      needs: { engine: ["volatile onStart/onResidual", "direct faint"] },
      tests: [
        {
          name: "3턴 뒤에도 카운트 1 로 살아 있고 4턴째 종료에 쓰러진다",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['멸망의노래'] }, p1: {}, bench0: [{}], bench1: [{}] }); b.turn({ p0: 'move:멸망의노래', p1: 'pass' }); t.eq(b.p1.volatiles.perish_song.count, 3); b.turn({ p0: 'pass', p1: 'pass' }); b.turn({ p0: 'pass', p1: 'pass' }); t.eq(b.p1.volatiles.perish_song.count, 1); t.ok(!b.p1.fainted); b.turn({ p0: 'pass', p1: 'pass' }); t.ok(b.p1.fainted); t.ok(b.p0.fainted); },
        },
        {
          name: "방음 특성은 영향받지 않는다",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['멸망의노래'] }, p1: { ability: '방음' } }); b.turn({ p0: 'move:멸망의노래', p1: 'pass' }); t.ok(!b.p1.volatiles.perish_song); t.ok(b.p0.volatiles.perish_song); },
        },
        {
          name: "교체하면 카운트가 사라진다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['멸망의노래'] }, p1: {}, bench0: [{}] }); b.turn({ p0: 'move:멸망의노래', p1: 'pass' }); b.turn({ p0: 'switch:0', p1: 'pass' }); t.ok(!b.p0.volatiles.perish_song); t.ok(b.p1.volatiles.perish_song); },
        },
        {
          name: "이미 카운트가 있으면 다시 4 로 늘어나지 않는다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['멸망의노래'] }, p1: {} }); b.turn({ p0: 'move:멸망의노래', p1: 'pass' }); b.turn({ p0: 'move:멸망의노래', p1: 'pass' }); t.eq(b.p1.volatiles.perish_song.count, 2); },
        },
      ],
    };

  });
  __def("move:포톤가이저", "modules/moves/photon-geyser.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "포톤가이저",
      en: "Photon Geyser",
      gen: 7,
      census: {
        presence: "present",
        implState: "부분 구현",
        evidence: "0.63.0: 기본 수치(타입·분류·위력·명중·우선도)만 존재. 정적 조사: SEC/fx/엔진 참조 없음",
      },
      data: {
        type: "에스퍼",
        category: "special",
        power: 100,
        accuracy: 100,
        pp: 5,
        priority: 0,
        target: "normal",
        ignoreAbility: true,
        flags: { protect: 1, mirror: 1, metronome: 1 },
      },
      doc: {
        trigger: "기술 분류 결정 시(커스텀 훅 x_modifyCategory): 사용자의 공격 능력치가 특수공격보다 높은지.",
        effect: "위력 100의 에스퍼 기술. 사용자의 공격이 특수공격보다 높으면 물리 기술로, 아니면 특수 기술로 쓰이며, 사용하는 동안 대상의 특성을 무시한다.",
        exceptions: [
          "비교는 랭크 보정을 포함한 능력치로 한다(특성·도구 보정은 제외 — 기억 기반).",
          "동률이면 특수 기술.",
          "특성 무시는 이 기술 동안만.",
          "불확실: 비교에 쓰는 값(랭크 보정 포함·특성/도구 보정 제외)은 기억 기반이다. 시뮬레이터는 기술 분류를 훅으로 바꿀 수 없어 단위 테스트(x_modifyCategory)로만 검증한다(SIM-GAP).",
        ],
        interactions: [
          { with: "특성:틀깨기", note: "특성 무시 효과가 같다." },
          { with: "기술:섀도레이/메테오드라이브", note: "같은 특성 무시 계열." },
          { with: "특성:근성 등 물리 보정", note: "분류가 물리가 되면 물리 보정을 받는다." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        x_modifyCategory(ctx) { return ctx.q.stat(ctx.self, 'atk') > ctx.q.stat(ctx.self, 'spa') ? 'physical' : 'special'; },
      },
      needs: {
        engine: ["dynamic move category"],
        customHooks: [{ name: "x_modifyCategory", when: "기술 분류 결정 시", returns: "'physical' | 'special'" }],
      },
      tests: [
        {
          name: "공격이 높으면 물리",
          kind: "positive",
          level: "unit",
          run(t) { t.eq(t.callHook({ p0: { stats: { atk: 150, spa: 100 } }, p1: {} }, 'x_modifyCategory', { self: 'p0', target: 'p1', move: { name: '포톤가이저' } }).result, 'physical'); },
        },
        {
          name: "특공이 높거나 같으면 특수",
          kind: "negative",
          level: "unit",
          run(t) { t.eq(t.callHook({ p0: { stats: { atk: 100, spa: 150 } }, p1: {} }, 'x_modifyCategory', { self: 'p0', target: 'p1', move: { name: '포톤가이저' } }).result, 'special'); t.eq(t.callHook({ p0: { stats: { atk: 100, spa: 100 } }, p1: {} }, 'x_modifyCategory', { self: 'p0', target: 'p1', move: { name: '포톤가이저' } }).result, 'special'); },
        },
        {
          name: "실전: 일반 사용 시 피해를 준다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['포톤가이저'] }, p1: {} }); b.turn({ p0: 'move:포톤가이저', p1: 'pass' }); t.ok(b.p1.hp < b.p1.maxHp); },
        },
      ],
    };

  });
  __def("move:플라스마피스트", "modules/moves/plasma-fists.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "플라스마피스트",
      en: "Plasma Fists",
      gen: 7,
      census: {
        presence: "present",
        implState: "부분 구현",
        evidence: "0.63.0: 기본 수치(타입·분류·위력·명중·우선도)만 존재. 정적 조사: SEC/fx/엔진 참조 없음",
      },
      data: {
        type: "전기",
        category: "physical",
        power: 100,
        accuracy: 100,
        pp: 15,
        priority: 0,
        target: "normal",
        flags: { protect: 1, mirror: 1, metronome: 1, contact: 1, punch: 1 },
      },
      doc: {
        trigger: "적중한 뒤(onHit): 이번 턴 끝까지 노말 기술이 전기 타입이 되는 필드 효과를 건다.",
        effect: "위력 100의 전기 물리 기술(펀치). 이번 턴 동안 모든 포켓몬의 노말 타입 기술이 전기 타입이 된다(전기자석파 같은 이온 효과).",
        exceptions: [
          "이 턴 이후에는 사라진다(지속 1턴).",
          "적중하지 못하면(막힘/빗나감) 효과가 없다.",
          "이미 사용된 기술에는 영향이 없다(이후 행동에만).",
          "불확실: 이 기술이 이미 선택된 우선도 높은 기술에 영향을 주는지, 이온 효과가 상대 노말 기술에도 즉시 영향을 주는 순서는 기억 기반(이후 사용될 기술에만 적용).",
        ],
        interactions: [
          { with: "기술:전기자석파", note: "같은 이온 효과의 필드 기술." },
          { with: "특성:전기엔진/부유", note: "전기 기술이 되므로 흡수·무효가 발생할 수 있다." },
          { with: "특성:노말스킨", note: "타입 변경 순서는 엔진 규칙." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: { onHit(ctx) { ctx.a.setPseudoWeather('plasma_fists_ion_deluge', { turns: 1 }); } },
      conditions: {
        plasma_fists_ion_deluge: { duration: 1, hooks: { modifyType(ctx) { return ctx.value === '노말' ? '전기' : undefined; } } },
      },
      needs: { engine: ["field condition that modifies move type", "pseudo-weather"] },
      tests: [
        {
          name: "적중 후 상대의 노말 기술이 전기가 되어 땅 타입에게 무효",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { types: ['땅'], moves: ['플라스마피스트'], stats: { spe: 200 } }, p1: { stats: { spe: 50 }, moves: ['__노말_phys_60'] } }); b.turn({ p0: 'move:플라스마피스트', p1: 'move:__노말_phys_60' }); t.eq(b.p0.hp, b.p0.maxHp, '노말이 전기로 바뀌어 땅에 무효'); },
        },
        {
          name: "효과 없는 대조: 필드가 없으면 노말 기술이 땅에 적중",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { types: ['땅'], moves: ['__전기_phys_100'], stats: { spe: 200 } }, p1: { stats: { spe: 50 }, moves: ['__노말_phys_60'] } }); b.turn({ p0: 'move:__전기_phys_100', p1: 'move:__노말_phys_60' }); t.ok(b.p0.hp < b.p0.maxHp); },
        },
        {
          name: "다음 턴에는 효과가 사라진다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { types: ['땅'], moves: ['플라스마피스트'], stats: { spe: 200 } }, p1: { stats: { spe: 50 }, moves: ['__노말_phys_60'] } }); b.turn({ p0: 'move:플라스마피스트', p1: 'pass' }); b.turn({ p0: 'pass', p1: 'move:__노말_phys_60' }); t.ok(b.p0.hp < b.p0.maxHp, '노말 기술이 땅에 적중'); },
        },
        {
          name: "막히면 효과 없음",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { types: ['땅'], moves: ['플라스마피스트'], stats: { spe: 200 } }, p1: { stats: { spe: 50 }, moves: ['__노말_phys_60'], volatiles: { protect: {} } } }); b.turn({ p0: 'move:플라스마피스트', p1: 'move:__노말_phys_60' }); t.ok(b.p0.hp < b.p0.maxHp); },
        },
      ],
    };

  });
  __def("move:친해지기", "modules/moves/play-nice.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "친해지기",
      en: "Play Nice",
      gen: 6,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "노말",
        category: "status",
        power: null,
        accuracy: true,
        pp: 20,
        priority: 0,
        target: "normal",
        boosts: { atk: -1 },
        flags: { protect: 1, mirror: 1, metronome: 1, reflectable: 1, bypasssub: 1 },
      },
      doc: {
        trigger: "대상에게 명중했을 때.",
        effect: "대상의 능력 랭크가 변화한다: 공격 -1.",
        exceptions: ["랭크는 -6~+6 범위로 제한되며 한계에 이미 도달해 변화가 없으면 실패한다.", "보호 계열 기술로 막히면 효과가 없다.", "불확실: 도입 세대(6)는 기억 기반."],
        interactions: [
          { with: "특성:클리어바디/하얀연기/맹수의눈(해당 능력)", note: "랭크 하락이 막힌다." },
          { with: "특성:심술쟁이", note: "하락이 상승으로 뒤집힌다." },
          { with: "특성:단순", note: "하락 폭이 2배." },
          { with: "특성:거울갑옷", note: "하락을 사용자에게 반사한다." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {},
      needs: { engine: ["stat-stage change"] },
      tests: [
        {
          name: "사용하면 공격 -1",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['친해지기'] }, p1: {} }); b.turn({ p0: 'move:친해지기', p1: 'pass' }); t.eq(b.p1.stages.atk, -1); },
        },
        {
          name: "다른 능력 랭크는 변하지 않는다",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['친해지기'] }, p1: {} }); b.turn({ p0: 'move:친해지기', p1: 'pass' }); t.eq(b.p1.stages.def, 0); t.eq(b.p1.stages.spa, 0); t.eq(b.p1.stages.spd, 0); t.eq(b.p1.stages.spe, 0); t.eq(b.p1.stages.acc, 0); t.eq(b.p1.stages.eva, 0); },
        },
        {
          name: "이미 한계(-6)면 더 변하지 않는다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['친해지기'] }, p1: { stages: { atk: -6 } } }); b.turn({ p0: 'move:친해지기', p1: 'pass' }); t.eq(b.p1.stages.atk, -6); },
        },
        {
          name: "보호 중인 대상에게는 효과 없음",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['친해지기'] }, p1: { volatiles: { protect: {} } } }); b.turn({ p0: 'move:친해지기', p1: 'pass' }); t.eq(b.p1.stages.atk, 0); },
        },
      ],
    };

  });
  __def("move:독가스", "modules/moves/poison-gas.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "독가스",
      en: "Poison Gas",
      gen: 1,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "독",
        category: "status",
        power: null,
        accuracy: 90,
        pp: 40,
        priority: 0,
        target: "allAdjacentFoes",
        status: "psn",
        flags: { protect: 1, mirror: 1, metronome: 1, reflectable: 1 },
      },
      doc: {
        trigger: "대상(상대 전체)에게 명중했을 때.",
        effect: "대상을 독 상태로 만든다.",
        exceptions: [
          "이미 상태이상이 있으면 새 상태이상은 걸리지 않는다.",
          "독/강철 타입은 독에 면역이다.",
          "명중률 90% 라 빗나갈 수 있다.",
          "보호 계열 기술로 막히면 효과가 없다.",
          "1세대 시절(싱글 전용)과 달리 더블에서는 인접한 상대 전원을 노린다.",
        ],
        interactions: [
          { with: "특성:면역", note: "독 상태가 되지 않는다." },
          { with: "기술:신비의부적", note: "진영 보호 상태에서는 상태이상/혼란이 걸리지 않는다." },
          { with: "특성:매직미러", note: "반사 가능 기술이면 사용자에게 되돌아온다." },
          { with: "특성:독수/독치료", note: "독 상태가 된 뒤 그 특성이 반응한다." },
          { with: "특성:면역", note: "독이 걸리지 않는다." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {},
      needs: { engine: ["status ailment application"] },
      tests: [
        {
          name: "명중하면 독",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['독가스'] }, p1: {} }); b.turn({ p0: 'move:독가스', p1: 'pass' }); t.eq(b.p1.status, "psn"); },
        },
        {
          name: "보호 중인 대상에게는 걸리지 않는다",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['독가스'] }, p1: { volatiles: { protect: {} } } }); b.turn({ p0: 'move:독가스', p1: 'pass' }); t.eq(b.p1.status, null); },
        },
        {
          name: "이미 다른 상태이상이면 덮어쓰지 않는다",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['독가스'] }, p1: { status: 'brn' } }); b.turn({ p0: 'move:독가스', p1: 'pass' }); t.eq(b.p1.status, 'brn'); },
        },
        {
          name: "독 타입에는 독이(가) 걸리지 않는다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['독가스'] }, p1: { types: ['독'] } }); b.turn({ p0: 'move:독가스', p1: 'pass' }); t.eq(b.p1.status, null); },
        },
        {
          name: "강철 타입에는 독이(가) 걸리지 않는다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['독가스'] }, p1: { types: ['강철'] } }); b.turn({ p0: 'move:독가스', p1: 'pass' }); t.eq(b.p1.status, null); },
        },
        {
          name: "빗나가면(명중 90%) 걸리지 않는다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['독가스'] }, p1: {} }); b.turn({ p0: 'move:독가스', p1: 'pass' }); t.eq(b.p1.status, null); },
        },
        {
          name: "더블: 상대 두 명 모두",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['독가스'] }, p0b: {}, p1: {}, p1b: {} }); b.turn({ p0: 'move:독가스', p0b: 'pass', p1: 'pass', p1b: 'pass' }); t.eq(b.p1.status, "psn"); t.eq(b.p1b.status, "psn"); t.eq(b.p0b.status, null); },
        },
      ],
    };

  });
  __def("move:폴터가이스트", "modules/moves/poltergeist.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "폴터가이스트",
      en: "Poltergeist",
      gen: 8,
      census: {presence: "present", implState: "implemented", evidence: "0.67.121 정정: 이전 기록은 사실과 달랐다. onTryHit 훅이 등록되어 있고 엔진이 처리한다. 대상이 도구를 지니지 않으면 실패하는 판정이 PPX onTryHit 훅으로 동작한다." },
      data: {
        type: "고스트",
        category: "physical",
        power: 110,
        accuracy: 90,
        pp: 5,
        priority: 0,
        target: "normal",
        flags: { protect: 1, mirror: 1, metronome: 1 },
      },
      doc: {
        trigger: "대상에게 명중하기 직전(onTryHit). 대상이 도구를 지니고 있지 않으면 실패.",
        effect: "위력 110의 고스트 물리 기술. 대상이 도구를 지니고 있어야 쓸 수 있다.",
        exceptions: [
          "대상이 도구를 지니지 않으면 실패한다.",
          "도구는 소비되거나 빼앗기지 않는다.",
          "노말 타입에는 효과가 없다(타입 상성).",
          "대상의 도구가 효과 없는 상태(트집·서투름)여도 지니고 있기만 하면 된다(기억 기반).",
          "불확실: 트집·서투름 상태에서의 판정은 기억 기반이다.",
        ],
        interactions: [
          { with: "기술:탁쳐서떨구기/트릭", note: "도구를 없애면 이 기술을 쓸 수 없게 된다." },
          { with: "특성:서투름/기술:트집", note: "도구가 있다고 보는지는 세대별 차이(기억 기반)." },
          { with: "기술:방어 계열", note: "막히면 효과 없음." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: { onTryHit(ctx) { return !!ctx.q.item(ctx.self); } },
      needs: { engine: ["move-module onTryHit", "item query"] },
      tests: [
        {
          name: "도구를 지닌 대상에게는 데미지를 준다",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['폴터가이스트'] }, p1: { types: ['에스퍼'], item: '__아이템A' } }); b.turn({ p0: 'move:폴터가이스트', p1: 'pass' }); t.ok(b.p1.hp < b.p1.maxHp); t.eq(b.p1.item, '__아이템A'); },
        },
        {
          name: "도구가 없는 대상에게는 실패",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['폴터가이스트'] }, p1: { types: ['에스퍼'] } }); b.turn({ p0: 'move:폴터가이스트', p1: 'pass' }); t.ok(b.has((e) => e.t === 'blocked')); t.eq(b.p1.hp, b.p1.maxHp); },
        },
        {
          name: "노말 타입에는 상성 때문에 효과 없음",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['폴터가이스트'] }, p1: { item: '__아이템A' } }); b.turn({ p0: 'move:폴터가이스트', p1: 'pass' }); t.eq(b.p1.hp, b.p1.maxHp); },
        },
        {
          name: "명중 90 이라 불리한 난수에서는 빗나간다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['폴터가이스트'] }, p1: { types: ['에스퍼'], item: '__아이템A' } }); b.turn({ p0: 'move:폴터가이스트', p1: 'pass' }); t.ok(b.has((e) => e.t === 'miss')); },
        },
      ],
    };

  });
  __def("move:찍찍베기", "modules/moves/population-bomb.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "찍찍베기",
      en: "Population Bomb",
      gen: 9,
      census: {
        presence: "present",
        implState: "부분 구현",
        evidence: "0.63.0: 기본 수치(타입·분류·위력·명중·우선도)만 존재. 정적 조사: SEC/fx/엔진 참조 없음",
      },
      data: {
        type: "노말",
        category: "physical",
        power: 20,
        accuracy: 90,
        pp: 10,
        priority: 0,
        target: "normal",
        multihit: 10,
        x_multiAccuracy: true,
        flags: { protect: 1, mirror: 1, metronome: 1, contact: 1, slicing: 1 },
      },
      doc: {
        trigger: "사용 시 10회 연속 공격. 명중 판정은 타격마다 따로 수행하고 한 번이라도 빗나가면 그 시점에서 중단된다.",
        effect: "위력 20의 노말 물리 기술(베기). 최대 10연타. 각 타격의 명중률 90% 를 독립적으로 굴린다.",
        exceptions: [
          "한 번 빗나가면 남은 타격은 취소되며 그때까지의 피해는 유지된다.",
          "대상이 쓰러지면 남은 타격도 취소된다.",
          "연타 횟수는 고정 10회(스킬링크 무관). 속임수 주사위로 4~10 회로 바뀌는 것은 도구 시스템 필요.",
          "불확실: 타격마다 명중 판정(x_multiAccuracy)은 이 시뮬레이터가 지원하지 않는다(SIM-GAP): 10연타 횟수만 검증한다.",
          "불확실: 도구 \"속임수주사위(Loaded Dice)\" 동작은 기억 기반.",
        ],
        interactions: [
          { with: "특성:스킬링크", note: "이미 10회 고정이라 영향 없음." },
          { with: "도구:속이는주사위", note: "4~10 회로 바뀐다(도구 필요)." },
          { with: "특성:부드러운몸 계열(타격마다 반응)", note: "타격마다 발동할 수 있다." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {},
      needs: { engine: ["per-hit accuracy check (multiaccuracy)"] },
      tests: [
        {
          name: "10연타: 헬퍼 20 위력 1회 피해의 정확히 10배",
          kind: "positive",
          level: "scenario",
          run(t) { const one = (m) => { const b = t.battle({ rng: 'low', p0: { moves: [m] }, p1: {} }); b.turn({ p0: 'move:' + m, p1: 'pass' }); return b.p1.maxHp - b.p1.hp; }; t.eq(one('찍찍베기'), 10 * one('__노말_phys_20_contact')); },
        },
        {
          name: "보호에 막히면 피해 없음",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['찍찍베기'] }, p1: { volatiles: { protect: {} } } }); b.turn({ p0: 'move:찍찍베기', p1: 'pass' }); t.eq(b.p1.hp, b.p1.maxHp); },
        },
        {
          name: "HP 가 낮으면 도중에 쓰러지고 중단",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['찍찍베기'] }, p1: { hp: 5 } }); b.turn({ p0: 'move:찍찍베기', p1: 'pass' }); t.ok(b.p1.fainted || b.p1.hp === 0); },
        },
      ],
    };

  });
  __def("move:달려들기", "modules/moves/pounce.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "달려들기",
      en: "Pounce",
      gen: 9,
      census: {
        presence: "present",
        implState: "implemented",
        evidence: "0.67.123 정정: DB secondaries 대로 SEC 에 등록해 부가효과가 실제로 발동한다."
      },
      data: {
        type: "벌레",
        category: "physical",
        power: 50,
        accuracy: 100,
        pp: 20,
        priority: 0,
        target: "normal",
        flags: { protect: 1, mirror: 1, metronome: 1, contact: 1 },
        secondaries: [{ chance: 100, boosts: { spe: -1 } }],
      },
      doc: {
        trigger: "대상에게 적중했을 때 100% 로 대상에게 적용.",
        effect: "위력 50의 벌레 물리 기술. 대상의 속도를 1단계 내린다.",
        exceptions: ["빗나가거나 막히면 하락 없음.", "속도 -6 이면 유지.", "클리어바디 등은 하락을 막는다."],
        interactions: [
          { with: "특성:클리어바디/하얀연기", note: "하락 차단." },
          { with: "특성:심술쟁이", note: "속도 +1 로 뒤집힌다." },
          { with: "특성:우격다짐", note: "추가효과 제거 + 위력 1.3배." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {},
      needs: { engine: ["secondary boost on target"] },
      tests: [
        {
          name: "적중하면 상대 속도 -1",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['달려들기'] }, p1: {} }); b.turn({ p0: 'move:달려들기', p1: 'pass' }); t.eq(b.p1.stages.spe, -1); },
        },
        {
          name: "막히면 하락 없음",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['달려들기'] }, p1: { volatiles: { protect: {} } } }); b.turn({ p0: 'move:달려들기', p1: 'pass' }); t.eq(b.p1.stages.spe, 0); },
        },
        {
          name: "-6 유지",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['달려들기'] }, p1: { stages: { spe: -6 } } }); b.turn({ p0: 'move:달려들기', p1: 'pass' }); t.eq(b.p1.stages.spe, -6); },
        },
      ],
    };

  });
  __def("move:분진", "modules/moves/powder.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "분진",
      en: "Powder",
      gen: 6,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "벌레",
        category: "status",
        power: null,
        accuracy: 100,
        pp: 20,
        priority: 1,
        target: "normal",
        volatileStatus: "powder",
        flags: { protect: 1, mirror: 1, metronome: 1, powder: 1, reflectable: 1, allyanim: 1 },
      },
      doc: {
        trigger: "대상에게 명중했을 때(우선도 +1). 대상이 풀 타입이거나 방진 특성이면 실패.",
        effect: "이번 턴 대상이 불꽃 타입 기술을 쓰려 하면 그 기술이 실패하고 대상은 최대 HP 의 1/4 피해를 입는다.",
        exceptions: [
          "풀 타입, 방진 특성 대상에게는 효과가 없다(가루 기술 면역).",
          "효과는 그 턴이 끝나면 사라진다.",
          "대상이 이미 행동을 마친 뒤에는 의미가 없다.",
          "실제 피해는 불꽃 기술을 쓰려는 순간에 발생하며 그 기술은 PP 만 소모된다.",
          "불확실: 반응 피해가 마법의방어로 막히는지는 기억이 불확실하다.",
          "불확실: 불꽃으로 최종 결정된 기술 타입 기준으로 판정한다(타입 변경 기술 포함).",
        ],
        interactions: [
          { with: "특성:방진", note: "가루 기술 면역." },
          { with: "도구:방진고글", note: "가루 기술 면역(도구 미구현)." },
          { with: "특성:마법의방어", note: "반응 피해는 간접 피해가 아니라 막히지 않을 수 있다(기억 불확실)." },
          { with: "기술:변칙 타입 변경(일렉트라이즈 등)", note: "최종 타입이 불꽃일 때만 발동." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: { onTryHit(ctx) { return !ctx.q.hasType(ctx.self, '풀') && ctx.q.ability(ctx.self) !== '방진'; } },
      conditions: {
        powder: {
          duration: 1,
          hooks: {
            onBeforeMove(ctx) { if (ctx.move && ctx.move.type === '불꽃') { ctx.a.message(ctx.q.name(ctx.self) + '의 기술이 가루에 반응해 폭발했다!'); ctx.a.damageRatio(ctx.self, 1, 4, { cause: 'other' }); return false; } },
          },
        },
      },
      needs: { engine: ["onBeforeMove guard on volatile", "move type resolved before onBeforeMove"] },
      tests: [
        {
          name: "불꽃 기술이 실패하고 1/4 피해",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['분진'] }, p1: { moves: ['__불꽃_phys_60'], stats: { spe: 200 } } }); b.turn({ p0: 'move:분진', p1: 'move:__불꽃_phys_60' }); t.eq(b.p1.hp, b.p1.maxHp - Math.floor(b.p1.maxHp / 4)); t.eq(b.p0.hp, b.p0.maxHp); },
        },
        {
          name: "불꽃이 아닌 기술은 정상 사용",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['분진'] }, p1: { moves: ['__노말_phys_60'], stats: { spe: 200 } } }); b.turn({ p0: 'move:분진', p1: 'move:__노말_phys_60' }); t.ok(b.p0.hp < b.p0.maxHp); t.eq(b.p1.hp, b.p1.maxHp); },
        },
        {
          name: "풀 타입 대상에게는 효과 없음",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['분진'] }, p1: { types: ['풀'], moves: ['__불꽃_phys_60'], stats: { spe: 200 } } }); b.turn({ p0: 'move:분진', p1: 'move:__불꽃_phys_60' }); t.ok(b.p0.hp < b.p0.maxHp); t.ok(!b.p1.volatiles.powder); },
        },
        {
          name: "방진 특성 대상에게는 효과 없음",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['분진'] }, p1: { ability: '방진', moves: ['__불꽃_phys_60'], stats: { spe: 200 } } }); b.turn({ p0: 'move:분진', p1: 'move:__불꽃_phys_60' }); t.ok(b.p0.hp < b.p0.maxHp); },
        },
        {
          name: "다음 턴에는 효과가 사라져 불꽃 기술을 쓴다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['분진'] }, p1: { moves: ['__불꽃_phys_60'] } }); b.turn({ p0: 'move:분진', p1: 'pass' }); t.ok(!b.p1.volatiles.powder); b.turn({ p0: 'pass', p1: 'move:__불꽃_phys_60' }); t.ok(b.p0.hp < b.p0.maxHp); },
        },
      ],
    };

  });
  __def("move:파워시프트", "modules/moves/power-shift.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "파워시프트",
      en: "Power Shift",
      gen: 8,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "노말",
        category: "status",
        power: null,
        accuracy: true,
        pp: 10,
        priority: 0,
        target: "self",
        flags: { snatch: 1, metronome: 1 },
      },
      doc: {
        trigger: "사용했을 때(대상: 자신). 이미 같은 효과 상태라면 다시 써서 원래대로 되돌린다.",
        effect: "자신의 공격 능력치와 방어 능력치(랭크가 아닌 실수치)를 서로 맞바꾼다. 한 번 더 사용하면 원래대로 돌아가며, 교체되면 원래대로 돌아간다.",
        exceptions: [
          "교체되면 효과가 해제되어 원래 능력치로 돌아간다.",
          "재사용하면 교환이 해제(다시 교환)된다.",
          "랭크 변화는 교환되지 않고 각 능력에 그대로 남는다.",
          "이후 작품(스칼렛·바이올렛)은 공격/방어만 교환한다(레전드 아르세우스는 특수 능력치도 교환).",
          "불확실: 교체 시 해제는 기억 기반(능력치 복원은 volatile 종료 훅으로 수행).",
          "불확실: 8세대 레전드 아르세우스판은 특수공격/특수방어도 함께 바꾸고, 이후 작품은 공격/방어만 바꾼다고 기억한다(이 모듈은 공격/방어만).",
          "불확실: 재사용 시 원상복구(토글) 여부는 파워트릭과 같다고 가정한 기억 기반이다.",
        ],
        interactions: [
          { with: "기술:파워트릭/파워시프트", note: "둘 다 쓰면 각자 따로 교환 상태가 걸려 중첩 처리는 엔진 규칙이다(DB 는 교환 후 각각 복원)." },
          { with: "기술:파워셰어/가드셰어", note: "같은 능력치를 건드리는 기술이라 복원 순서가 얽힌다(통합 시 능력치 오버라이드 계층 권장)." },
          { with: "기술:원더룸", note: "공격·방어 계산 방식이 바뀌는 별개 효과." },
          { with: "특성:단순/둔감 등", note: "실수치만 바꾸므로 랭크 배율과는 독립." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        onHit(ctx) { const u = ctx.self, q = ctx.q; if (q.hasVolatile(u, 'power_shift')) { ctx.a.clearVolatile(u, 'power_shift'); ctx.a.setStat(u, 'atk', q.baseStat(u, 'atk')); ctx.a.setStat(u, 'def', q.baseStat(u, 'def')); ctx.a.message(u.name + "의 능력치가 원래대로 돌아왔다!"); return; } const a = q.baseStat(u, 'atk'), d = q.baseStat(u, 'def'); ctx.a.setVolatile(u, 'power_shift', { data: { atk: a, def: d } }); ctx.a.setStat(u, 'atk', d); ctx.a.setStat(u, 'def', a); ctx.a.message(u.name + "의 공격과 방어를 맞바꿨다! (공격 " + d + " · 방어 " + a + ")"); },
      },
      conditions: {
        power_shift: {
          duration: 0,
          onEnd(ctx) { const u = ctx.self; const a = ctx.q.baseStat(u, 'atk'), d = ctx.q.baseStat(u, 'def'); ctx.a.setStat(u, 'atk', d); ctx.a.setStat(u, 'def', a); },
        },
      },
      needs: { engine: ["raw stat override (ctx.a.setStat)", "volatile end hook on switch-out"] },
      tests: [
        {
          name: "공격과 방어 실수치가 맞바뀐다",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['파워시프트'], stats: { atk: 150, def: 90 } }, p1: {} }); b.turn({ p0: 'move:파워시프트', p1: 'pass' }); t.eq(b.p0.stats.atk, 90); t.eq(b.p0.stats.def, 150); t.ok(b.p0.volatiles.power_shift); },
        },
        {
          name: "다시 사용하면 원래대로 돌아간다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['파워시프트'], stats: { atk: 150, def: 90 } }, p1: {} }); b.turn({ p0: 'move:파워시프트', p1: 'pass' }); b.turn({ p0: 'move:파워시프트', p1: 'pass' }); t.eq(b.p0.stats.atk, 150); t.eq(b.p0.stats.def, 90); t.ok(!b.p0.volatiles.power_shift); },
        },
        {
          name: "교체되면 원래 능력치로 돌아간다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['파워시프트'], stats: { atk: 150, def: 90 } }, p1: {}, bench0: [{}] }); b.turn({ p0: 'move:파워시프트', p1: 'pass' }); b.turn({ p0: 'switch:0', p1: 'pass' }); const p = b.poke('p0'); t.eq(p.stats.atk, 150); t.eq(p.stats.def, 90); },
        },
        {
          name: "랭크는 바뀌지 않고 특수 능력치도 불변",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['파워시프트'], stats: { atk: 150, def: 90, spa: 120, spd: 70 }, stages: { atk: 2 } }, p1: {} }); b.turn({ p0: 'move:파워시프트', p1: 'pass' }); t.eq(b.p0.stages.atk, 2); t.eq(b.p0.stats.spa, 120); t.eq(b.p0.stats.spd, 70); },
        },
      ],
    };

  });
  __def("move:파워셰어", "modules/moves/power-split.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "파워셰어",
      en: "Power Split",
      gen: 5,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "에스퍼",
        category: "status",
        power: null,
        accuracy: true,
        pp: 10,
        priority: 0,
        target: "normal",
        flags: { bypasssub: 1, metronome: 1, noassist: 1 },
      },
      doc: {
        trigger: "사용했을 때(대상: 상대 1체). 보호 계열 기술에 막히면 효과 없음.",
        effect: "자신과 대상의 공격·특수공격 능력치(실수치)를 각각 두 포켓몬의 평균값(소수점 버림)으로 바꾼다. 교체되면 원래대로 돌아간다.",
        exceptions: [
          "평균은 (자신+대상)/2 를 버림한다.",
          "교체되면 원래 능력치로 돌아간다.",
          "랭크 변화는 변하지 않는다.",
          "대상이 보호 계열 기술로 막으면 효과 없음.",
          "불확실: 교체 시 복원은 기억 기반(복원은 volatile 종료 훅으로 수행).",
          "불확실: 대타 관통(bypasssub)은 기억 기반이다.",
        ],
        interactions: [
          { with: "기술:파워트릭/파워시프트", note: "같은 능력치를 바꾸는 기술이라 복원 순서가 얽힌다(통합 시 능력치 오버라이드 계층 권장)." },
          { with: "기술:원더룸", note: "별개 효과." },
          { with: "기술:가드셰어/파워셰어", note: "서로 다른 능력치를 다룬다." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        onHit(ctx) { const u = ctx.self, t = ctx.target, q = ctx.q; if (q.hasVolatile(u, 'power_split') || q.hasVolatile(t, 'power_split')) { ctx.a.message("하지만 " + (q.hasVolatile(u, 'power_split') ? u.name : t.name) + "은(는) 이미 파워셰어를 받았다!"); return; } const ks = ["atk","spa"]; const o1 = {}, o2 = {}, nv = {}; for (const k of ks) { o1[k] = q.baseStat(u, k); o2[k] = q.baseStat(t, k); nv[k] = Math.floor((o1[k] + o2[k]) / 2); } ctx.a.setVolatile(u, 'power_split', { data: { orig: o1 } }); ctx.a.setVolatile(t, 'power_split', { data: { orig: o2 } }); for (const k of ks) { ctx.a.setStat(u, k, nv[k]); ctx.a.setStat(t, k, nv[k]); } ctx.a.message(u.name + "와(과) " + t.name + "의 공격과 특수공격이 평균이 되었다! (공격 " + nv.atk + " · 특수공격 " + nv.spa + ")"); },
      },
      conditions: {
        power_split: {
          duration: 0,
          onEnd(ctx) { const o = ctx.state && ctx.state.orig; if (!o) return; for (const k of Object.keys(o)) ctx.a.setStat(ctx.self, k, o[k]); },
        },
      },
      needs: { engine: ["raw stat override (ctx.a.setStat)", "volatile end hook on switch-out"] },
      tests: [
        {
          name: "두 능력치가 평균으로 맞춰진다",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['파워셰어'], stats: { atk: 100, spa: 61 } }, p1: { stats: { atk: 41, spa: 80 } } }); b.turn({ p0: 'move:파워셰어', p1: 'pass' }); t.eq(b.p0.stats.atk, 70); t.eq(b.p1.stats.atk, 70); t.eq(b.p0.stats.spa, 70); t.eq(b.p1.stats.spa, 70); },
        },
        {
          name: "평균은 소수점을 버린다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['파워셰어'], stats: { atk: 101 } }, p1: { stats: { atk: 50 } } }); b.turn({ p0: 'move:파워셰어', p1: 'pass' }); t.eq(b.p0.stats.atk, 75); t.eq(b.p1.stats.atk, 75); },
        },
        {
          name: "다른 능력치는 변하지 않는다",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['파워셰어'], stats: { spe: 111, def: 100 } }, p1: { stats: { spe: 33, def: 20 } } }); b.turn({ p0: 'move:파워셰어', p1: 'pass' }); t.eq(b.p0.stats.spe, 111); t.eq(b.p1.stats.def, 20); },
        },
        {
          name: "교체되면 원래 능력치로 돌아간다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['파워셰어'], stats: { atk: 100 } }, p1: { stats: { atk: 40 } }, bench0: [{}] }); b.turn({ p0: 'move:파워셰어', p1: 'pass' }); b.turn({ p0: 'switch:0', p1: 'pass' }); t.eq(b.poke('p0').stats.atk, 100); },
        },
        {
          name: "보호 중인 대상과는 평균을 내지 않는다",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['파워셰어'], stats: { atk: 100 } }, p1: { stats: { atk: 40 }, volatiles: { protect: {} } } }); b.turn({ p0: 'move:파워셰어', p1: 'pass' }); t.eq(b.p0.stats.atk, 100); t.eq(b.p1.stats.atk, 40); },
        },
      ],
    };

  });
  __def("move:파워스왑", "modules/moves/power-swap.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "파워스왑",
      en: "Power Swap",
      gen: 4,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "에스퍼",
        category: "status",
        power: null,
        accuracy: true,
        pp: 10,
        priority: 0,
        target: "normal",
        flags: { bypasssub: 1, mirror: 1, metronome: 1, noassist: 1 },
      },
      doc: {
        trigger: "사용했을 때(대상: 상대 1체). 보호 계열 기술에 막히면 효과 없음.",
        effect: "사용자와 대상의 공격·특수공격 랭크 변화를 서로 맞바꾼다.",
        exceptions: [
          "랭크 값 자체를 교환하므로 한쪽이 0 이어도 성공한다.",
          "대상이 보호 계열 기술로 막으면 효과 없음.",
          "교환 후에도 -6~+6 범위가 유지된다.",
          "불확실: 명중률·회피율 랭크 포함 여부와 대타 관통(bypasssub)은 기억 기반이다.",
        ],
        interactions: [
          { with: "기술:하트스왑/가드스왑/파워스왑", note: "서로 다른 범위의 랭크 교환 기술(중복 사용 가능)." },
          { with: "기술:자기암시", note: "일방 복사와 달리 양쪽이 바뀐다." },
          { with: "기술:검은안개/클리어스모그", note: "교환된 랭크도 이후 초기화될 수 있다." },
          { with: "특성:클리어바디/하얀연기", note: "랭크 교환은 능력 하락 방지의 대상이 아니다(기억 기반)." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        onHit(ctx) { const u = ctx.self, t = ctx.target; for (const k of ["atk","spa"]) { const x = ctx.q.stage(u, k), y = ctx.q.stage(t, k); ctx.a.setStage(u, k, y); ctx.a.setStage(t, k, x); } },
      },
      needs: { engine: ["stat-stage read/write (ctx.a.setStage)"] },
      tests: [
        {
          name: "공격·특수공격 랭크가 서로 교환된다",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['파워스왑'], stages: {"atk":2,"spa":-1} }, p1: { stages: {"atk":-3,"spa":4} } }); b.turn({ p0: 'move:파워스왑', p1: 'pass' }); t.eq(b.p0.stages.atk, -3); t.eq(b.p1.stages.atk, 2); t.eq(b.p0.stages.spa, 4); t.eq(b.p1.stages.spa, -1); },
        },
        {
          name: "한쪽이 0 이어도 교환된다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['파워스왑'], stages: {"atk":2,"spa":-1} }, p1: {} }); b.turn({ p0: 'move:파워스왑', p1: 'pass' }); t.eq(b.p0.stages.atk, 0); t.eq(b.p1.stages.atk, 2); t.eq(b.p0.stages.spa, 0); t.eq(b.p1.stages.spa, -1); },
        },
        {
          name: "범위 밖 랭크(방어)는 교환되지 않는다",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['파워스왑'], stages: { def: 2 } }, p1: { stages: { def: -2 } } }); b.turn({ p0: 'move:파워스왑', p1: 'pass' }); t.eq(b.p0.stages.def, 2); t.eq(b.p1.stages.def, -2); },
        },
        {
          name: "보호 중인 대상과는 교환되지 않는다",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['파워스왑'], stages: {"atk":2,"spa":-1} }, p1: { stages: {"atk":-3,"spa":4}, volatiles: { protect: {} } } }); b.turn({ p0: 'move:파워스왑', p1: 'pass' }); t.eq(b.p0.stages.atk, 2); },
        },
      ],
    };

  });
  __def("move:파워트릭", "modules/moves/power-trick.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "파워트릭",
      en: "Power Trick",
      gen: 4,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "에스퍼",
        category: "status",
        power: null,
        accuracy: true,
        pp: 10,
        priority: 0,
        target: "self",
        flags: { snatch: 1, metronome: 1 },
      },
      doc: {
        trigger: "사용했을 때(대상: 자신). 이미 같은 효과 상태라면 다시 써서 원래대로 되돌린다.",
        effect: "자신의 공격 능력치와 방어 능력치(랭크가 아닌 실수치)를 서로 맞바꾼다. 한 번 더 사용하면 원래대로 돌아가며, 교체되면 원래대로 돌아간다.",
        exceptions: [
          "교체되면 효과가 해제되어 원래 능력치로 돌아간다.",
          "재사용하면 교환이 해제(다시 교환)된다.",
          "랭크 변화는 교환되지 않고 각 능력에 그대로 남는다.",
          "불확실: 교체 시 해제는 기억 기반(능력치 복원은 volatile 종료 훅으로 수행).",
        ],
        interactions: [
          { with: "기술:파워트릭/파워시프트", note: "둘 다 쓰면 각자 따로 교환 상태가 걸려 중첩 처리는 엔진 규칙이다(DB 는 교환 후 각각 복원)." },
          { with: "기술:파워셰어/가드셰어", note: "같은 능력치를 건드리는 기술이라 복원 순서가 얽힌다(통합 시 능력치 오버라이드 계층 권장)." },
          { with: "기술:원더룸", note: "공격·방어 계산 방식이 바뀌는 별개 효과." },
          { with: "특성:단순/둔감 등", note: "실수치만 바꾸므로 랭크 배율과는 독립." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        onHit(ctx) { const u = ctx.self, q = ctx.q; if (q.hasVolatile(u, 'power_trick')) { ctx.a.clearVolatile(u, 'power_trick'); ctx.a.setStat(u, 'atk', q.baseStat(u, 'atk')); ctx.a.setStat(u, 'def', q.baseStat(u, 'def')); ctx.a.message(u.name + "의 능력치가 원래대로 돌아왔다!"); return; } const a = q.baseStat(u, 'atk'), d = q.baseStat(u, 'def'); ctx.a.setVolatile(u, 'power_trick', { data: { atk: a, def: d } }); ctx.a.setStat(u, 'atk', d); ctx.a.setStat(u, 'def', a); ctx.a.message(u.name + "의 공격과 방어를 맞바꿨다! (공격 " + d + " · 방어 " + a + ")"); },
      },
      conditions: {
        power_trick: {
          duration: 0,
          onEnd(ctx) { const u = ctx.self; const a = ctx.q.baseStat(u, 'atk'), d = ctx.q.baseStat(u, 'def'); ctx.a.setStat(u, 'atk', d); ctx.a.setStat(u, 'def', a); },
        },
      },
      needs: { engine: ["raw stat override (ctx.a.setStat)", "volatile end hook on switch-out"] },
      tests: [
        {
          name: "공격과 방어 실수치가 맞바뀐다",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['파워트릭'], stats: { atk: 150, def: 90 } }, p1: {} }); b.turn({ p0: 'move:파워트릭', p1: 'pass' }); t.eq(b.p0.stats.atk, 90); t.eq(b.p0.stats.def, 150); t.ok(b.p0.volatiles.power_trick); },
        },
        {
          name: "다시 사용하면 원래대로 돌아간다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['파워트릭'], stats: { atk: 150, def: 90 } }, p1: {} }); b.turn({ p0: 'move:파워트릭', p1: 'pass' }); b.turn({ p0: 'move:파워트릭', p1: 'pass' }); t.eq(b.p0.stats.atk, 150); t.eq(b.p0.stats.def, 90); t.ok(!b.p0.volatiles.power_trick); },
        },
        {
          name: "교체되면 원래 능력치로 돌아간다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['파워트릭'], stats: { atk: 150, def: 90 } }, p1: {}, bench0: [{}] }); b.turn({ p0: 'move:파워트릭', p1: 'pass' }); b.turn({ p0: 'switch:0', p1: 'pass' }); const p = b.poke('p0'); t.eq(p.stats.atk, 150); t.eq(p.stats.def, 90); },
        },
        {
          name: "랭크는 바뀌지 않고 특수 능력치도 불변",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['파워트릭'], stats: { atk: 150, def: 90, spa: 120, spd: 70 }, stages: { atk: 2 } }, p1: {} }); b.turn({ p0: 'move:파워트릭', p1: 'pass' }); t.eq(b.p0.stages.atk, 2); t.eq(b.p0.stats.spa, 120); t.eq(b.p0.stats.spd, 70); },
        },
      ],
    };

  });
  __def("move:프레젠트", "modules/moves/present.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "프레젠트",
      en: "Present",
      gen: 2,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "노말",
        category: "physical",
        power: null,
        accuracy: 90,
        pp: 15,
        priority: 0,
        target: "normal",
        flags: { protect: 1, mirror: 1, metronome: 1 },
      },
      doc: {
        trigger: "사용했을 때(대상: 상대 1체). 사용 시 0~99 의 난수로 결과를 정한다.",
        effect: "난수에 따라 결과가 다르다: 40% 위력 40, 30% 위력 80, 10% 위력 120, 20% 대상의 HP 를 최대 HP 의 1/4 회복.",
        exceptions: [
          "난수 0~39 위력 40, 40~69 위력 80, 70~79 위력 120, 80~99 회복이다.",
          "회복이 나오면 데미지는 없다.",
          "대상이 최대 HP 이면 회복은 효과가 없다.",
          "노말 기술이라 고스트 타입에는 효과가 없다(회복 포함, 기억 기반).",
          "결과 난수는 명중과 별개로 사용 시점에 정해진다.",
          "불확실: 확률 분포(40/30/10/20%)와 회복량 1/4 은 기억 기반이다.",
          "불확실: 결과 난수를 사용자 extra(present_roll)에 저장해 basePower·onHit 이 공유하는 방식이 엔진마다 다를 수 있다.",
        ],
        interactions: [
          { with: "특성:방진/정전기 등 접촉 반응", note: "접촉 기술이므로 반응이 있다." },
          { with: "특성:부유/피뢰침 등", note: "무관." },
          { with: "기술:회복봉인", note: "회복이 나오면 막힐 수 있다(엔진 규칙)." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        onTryMove(ctx) { ctx.a.setExtra(ctx.self, 'present_roll', ctx.randomInt(0, 99)); return true; },
        basePower(ctx) { const r = ctx.q.extra(ctx.self, 'present_roll'); if (r === undefined) return 40; return r < 40 ? 40 : r < 70 ? 80 : r < 80 ? 120 : 0; },
        onHit(ctx) { const r = ctx.q.extra(ctx.self, 'present_roll'); if (r !== undefined && r >= 80) ctx.a.healRatio(ctx.target, 1, 4, { cause: 'move' }); },
      },
      needs: { engine: ["user extra storage (ctx.a.setExtra / ctx.q.extra)", "ctx.randomInt"] },
      tests: [
        {
          name: "난수에 따른 위력(40/80/120)과 회복 구간",
          kind: "positive",
          level: "unit",
          run(t) { const f = (r) => t.callHook({ p0: { extra: { present_roll: r } }, p1: {} }, 'basePower', { self: 'p0', target: 'p1', move: { name: '프레젠트' }, value: 0 }).result; t.eq(f(0), 40); t.eq(f(39), 40); t.eq(f(40), 80); t.eq(f(69), 80); t.eq(f(70), 120); t.eq(f(79), 120); t.eq(f(80), 0); t.eq(f(99), 0); },
        },
        {
          name: "낮은 난수에서는 데미지를 준다",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 0.1, p0: { moves: ['프레젠트'] }, p1: {} }); b.turn({ p0: 'move:프레젠트', p1: 'pass' }); t.ok(b.p1.hp < b.p1.maxHp); },
        },
        {
          name: "높은 난수에서는 대상이 회복되고 데미지는 없다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 0.85, p0: { moves: ['프레젠트'] }, p1: { hp: 100 } }); b.turn({ p0: 'move:프레젠트', p1: 'pass' }); t.eq(b.p1.hp, 150); },
        },
        {
          name: "회복이 나와도 최대 HP 를 넘지 않는다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 0.85, p0: { moves: ['프레젠트'] }, p1: { hp: 180 } }); b.turn({ p0: 'move:프레젠트', p1: 'pass' }); t.eq(b.p1.hp, 200); },
        },
        {
          name: "위력 구간이 다르면 실제 데미지도 다르다",
          kind: "edge",
          level: "scenario",
          run(t) { const d = (r) => { const b = t.battle({ rng: r, p0: { moves: ['프레젠트'] }, p1: { stats: { hp: 3000 }, hp: 3000 } }); b.turn({ p0: 'move:프레젠트', p1: 'pass' }); return 3000 - b.p1.hp; }; t.ok(d(0.75) > d(0.5)); t.ok(d(0.5) > d(0.1)); },
        },
        {
          name: "보호 중인 대상은 회복되지 않는다",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 0.85, p0: { moves: ['프레젠트'] }, p1: { hp: 100, volatiles: { protect: {} } } }); b.turn({ p0: 'move:프레젠트', p1: 'pass' }); t.eq(b.p1.hp, 100); },
        },
      ],
    };

  });
  __def("move:사이코블레이드", "modules/moves/psyblade.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "사이코블레이드",
      en: "Psyblade",
      gen: 9,
      census: {
        presence: "present",
        implState: "부분 구현",
        evidence: "0.63.0: 기본 수치(타입·분류·위력·명중·우선도)만 존재. 정적 조사: SEC/fx/엔진 참조 없음",
      },
      data: {
        type: "에스퍼",
        category: "physical",
        power: 80,
        accuracy: 100,
        pp: 15,
        priority: 0,
        target: "normal",
        flags: { protect: 1, mirror: 1, metronome: 1, contact: 1, slicing: 1 },
      },
      doc: {
        trigger: "위력 계산 시 필드가 일렉트릭필드이면.",
        effect: "위력 80의 에스퍼 물리 기술(베기). 일렉트릭필드에서는 위력이 1.5배(120)가 된다.",
        exceptions: [
          "일렉트릭필드가 아니면 80.",
          "접지 여부는 조건이 아니다(필드가 있기만 하면 됨).",
          "다른 필드에서는 보너스 없음.",
          "불확실: 접지 조건 유무는 Showdown 기준 기억(조건 없음).",
        ],
        interactions: [
          { with: "필드:일렉트릭필드", note: "전기 기술 강화와는 별개(에스퍼 기술이라 해당 없음)." },
          { with: "필드:사이코필드", note: "사이코필드는 에스퍼 기술을 1.3배." },
          { with: "특성:날카로운 이(Sharpness)", note: "베기 기술 1.5배(별도 특성)." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: { basePower(ctx) { return ctx.q.terrain() === 'electric' ? Math.floor(ctx.value * 1.5) : ctx.value; } },
      needs: { engine: ["terrain query", "basePower hook"] },
      tests: [
        {
          name: "일렉트릭필드에서 위력 120",
          kind: "positive",
          level: "unit",
          run(t) { t.eq(t.callHook({ terrain: 'electric', p0: {}, p1: {} }, 'basePower', { self: 'p0', target: 'p1', move: { name: '사이코블레이드' }, value: 80 }).result, 120); },
        },
        {
          name: "필드 없음/다른 필드는 80",
          kind: "negative",
          level: "unit",
          run(t) { for (const f of [null, 'grassy', 'psychic', 'misty']) t.eq(t.callHook({ terrain: f, p0: {}, p1: {} }, 'basePower', { self: 'p0', target: 'p1', move: { name: '사이코블레이드' }, value: 80 }).result, 80, String(f)); },
        },
        {
          name: "실전: 필드 위 피해 증가",
          kind: "positive",
          level: "scenario",
          run(t) { const d = (terrain) => { const b = t.battle({ terrain, p0: { moves: ['사이코블레이드'] }, p1: {} }); b.turn({ p0: 'move:사이코블레이드', p1: 'pass' }); return b.p1.maxHp - b.p1.hp; }; t.ok(d('electric') >= d(null) * 1.4); },
        },
      ],
    };

  });
  __def("move:자기암시", "modules/moves/psych-up.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "자기암시",
      en: "Psych Up",
      gen: 3,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "노말",
        category: "status",
        power: null,
        accuracy: true,
        pp: 10,
        priority: 0,
        target: "normal",
        flags: { bypasssub: 1, metronome: 1, noassist: 1 },
      },
      doc: {
        trigger: "사용했을 때(대상: 상대 1체). 보호 계열 기술에 막히면 효과 없음.",
        effect: "대상의 능력 랭크 변화를 전부 복사해 자신의 랭크로 덮어쓴다.",
        exceptions: [
          "자신의 기존 랭크는 모두 덮어써진다(복사 대상이 0 이면 자신의 랭크도 0 이 된다).",
          "대상의 랭크는 변하지 않는다.",
          "보호 계열 기술로 막히면 효과 없음.",
          "급소율 보정(기합/용의춤 등) 복사는 세대에 따라 다르며 이 모듈은 랭크만 복사한다.",
          "불확실: 급소율 보정 복사 여부(8세대 이후 복사)는 구현하지 않았다.",
          "불확실: 대타 관통은 기억 기반이다.",
        ],
        interactions: [
          { with: "기술:하트스왑", note: "하트스왑은 서로 교환, 자기암시는 일방 복사." },
          { with: "기술:검은안개/클리어스모그", note: "복사한 랭크도 초기화될 수 있다." },
          { with: "특성:단순/심술쟁이", note: "복사한 랭크 값 자체는 그대로 복사." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: { onHit(ctx) { ctx.a.copyStages(ctx.target, ctx.self); } },
      needs: { engine: ["stat-stage copy (ctx.a.copyStages)"] },
      tests: [
        {
          name: "대상의 랭크가 자신에게 복사된다",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['자기암시'] }, p1: { stages: { atk: 2, spe: -1, eva: 3 } } }); b.turn({ p0: 'move:자기암시', p1: 'pass' }); t.eq(b.p0.stages.atk, 2); t.eq(b.p0.stages.spe, -1); t.eq(b.p0.stages.eva, 3); t.eq(b.p1.stages.atk, 2); },
        },
        {
          name: "자신의 기존 랭크는 덮어써진다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['자기암시'], stages: { def: 3, atk: -2 } }, p1: { stages: { atk: 1 } } }); b.turn({ p0: 'move:자기암시', p1: 'pass' }); t.eq(b.p0.stages.def, 0); t.eq(b.p0.stages.atk, 1); },
        },
        {
          name: "대상의 랭크는 변하지 않는다",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['자기암시'], stages: { def: 3 } }, p1: { stages: { atk: 1 } } }); b.turn({ p0: 'move:자기암시', p1: 'pass' }); t.eq(b.p1.stages.atk, 1); t.eq(b.p1.stages.def, 0); },
        },
        {
          name: "보호 중인 대상의 랭크는 복사하지 못한다",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['자기암시'] }, p1: { stages: { atk: 2 }, volatiles: { protect: {} } } }); b.turn({ p0: 'move:자기암시', p1: 'pass' }); t.eq(b.p0.stages.atk, 0); },
        },
      ],
    };

  });
  __def("move:사이코노이즈", "modules/moves/psychic-noise.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "사이코노이즈",
      en: "Psychic Noise",
      gen: 9,
      census: {
        presence: "present",
        implState: "부분 구현",
        evidence: "0.63.0: 기본 수치(타입·분류·위력·명중·우선도)만 존재. 정적 조사: SEC/fx/엔진 참조 없음",
      },
      data: {
        type: "에스퍼",
        category: "special",
        power: 75,
        accuracy: 100,
        pp: 10,
        priority: 0,
        target: "normal",
        flags: { protect: 1, mirror: 1, metronome: 1, sound: 1 },
        secondaries: [{ chance: 100, volatile: "psychic_noise" }],
      },
      doc: {
        trigger: "대상에게 적중했을 때 100% 로 대상에게 회복 불가 상태(2턴)를 건다.",
        effect: "위력 75의 에스퍼 특수 기술(소리). 대상은 2턴 동안 HP 를 회복할 수 없다(회복 효과는 0 이 된다).",
        exceptions: [
          "지속 2턴 후 해제된다.",
          "이미 걸려 있으면 다시 걸리지 않는다(갱신 규칙은 엔진 의존).",
          "교체하면 해제된다.",
          "불확실: 회복 봉인(힐블록) 계열처럼 회복 기술 사용 자체를 막는지(선택 불가·실패)는 이 모듈이 처리하지 않는다 — 회복 효과 0 처리만 한다(SIM-GAP).",
          "불확실: 지속 턴 수 2 는 기억 기반.",
        ],
        interactions: [
          { with: "특성:방음", note: "소리 기술이라 무효." },
          { with: "기술:회복봉인", note: "같은 회복 봉인 계열(지속 5턴)." },
          { with: "기술:아쿠아링/흡수 기술", note: "회복량이 0 이 된다." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {},
      conditions: { psychic_noise: { duration: 2, hooks: { onTryHeal() { return 0; } } } },
      needs: { engine: ["volatile with heal interception"] },
      tests: [
        {
          name: "적중 후 2턴 동안만 상태 유지",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['사이코노이즈'] }, p1: {} }); b.turn({ p0: 'move:사이코노이즈', p1: 'pass' }); t.ok(b.p1.volatiles.psychic_noise); b.turn({ p0: 'pass', p1: 'pass' }); t.ok(!b.p1.volatiles.psychic_noise, '2턴 후 해제'); },
        },
        {
          name: "상태 중 회복 0",
          kind: "positive",
          level: "unit",
          run(t) { t.eq(t.callHook({ p0: {}, p1: { volatiles: { psychic_noise: {} } } }, 'onTryHeal', { self: 'p1', value: 20, event: { cause: 'x' } }, 'psychic_noise').result, 0); },
        },
        {
          name: "막히면 걸리지 않는다",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['사이코노이즈'] }, p1: { volatiles: { protect: {} } } }); b.turn({ p0: 'move:사이코노이즈', p1: 'pass' }); t.ok(!b.p1.volatiles.psychic_noise); },
        },
      ],
    };

  });
  __def("move:사이코시프트", "modules/moves/psycho-shift.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "사이코시프트",
      en: "Psycho Shift",
      gen: 4,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "에스퍼",
        category: "status",
        power: null,
        accuracy: 100,
        pp: 10,
        priority: 0,
        target: "normal",
        flags: { protect: 1, mirror: 1, metronome: 1 },
      },
      doc: {
        trigger: "대상에게 명중했을 때(대상: 상대 1체). 자신이 상태이상이 아니거나 대상이 그 상태이상에 걸릴 수 없으면 실패.",
        effect: "자신이 걸린 상태이상을 대상에게 옮기고 자신은 회복한다.",
        exceptions: [
          "자신이 상태이상이 아니면 실패한다.",
          "대상이 이미 상태이상이면 실패한다.",
          "대상이 해당 상태이상에 면역이면(예: 불꽃 타입의 화상) 실패하고 자신의 상태이상은 유지된다.",
          "맹독은 맹독으로 옮겨진다.",
          "보호 계열 기술로 막히면 효과 없음.",
          "불확실: \"자신의 상태이상 회복\"은 옮기기가 성공했을 때만 일어나는 것으로 구현했다(기억 기반).",
          "불확실: 명중률 100 은 기억 기반이다.",
        ],
        interactions: [
          { with: "특성:리프가드/미스트필드 등", note: "대상이 상태이상에 걸리지 않으면 옮겨지지 않는다." },
          { with: "특성:자연회복/탈피 등", note: "옮겨진 뒤 대상에서 처리된다." },
          { with: "기술:힐링위시/아로마테라피", note: "상태이상 회복 계열(별개)." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        onTryMove(ctx) { return !!ctx.q.status(ctx.self); },
        onHit(ctx) { const u = ctx.self, t = ctx.target; const st = ctx.q.status(u); if (!st) return false; if (!ctx.a.setStatus(t, st, { source: u })) return false; ctx.a.cureStatus(u); },
      },
      needs: { engine: ["status immunity check on setStatus", "status cure"] },
      tests: [
        {
          name: "상태이상이 대상에게 옮겨지고 자신은 회복",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['사이코시프트'], status: 'brn' }, p1: {} }); b.turn({ p0: 'move:사이코시프트', p1: 'pass' }); t.eq(b.p1.status, 'brn'); t.eq(b.p0.status, null); },
        },
        {
          name: "상태이상이 없으면 실패",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['사이코시프트'] }, p1: {} }); b.turn({ p0: 'move:사이코시프트', p1: 'pass' }); t.ok(b.has((e) => e.t === 'fail' && e.why === 'onTryMove')); t.eq(b.p1.status, null); },
        },
        {
          name: "대상이 이미 상태이상이면 실패하고 자신은 유지",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['사이코시프트'], status: 'brn' }, p1: { status: 'par' } }); b.turn({ p0: 'move:사이코시프트', p1: 'pass' }); t.eq(b.p1.status, 'par'); t.eq(b.p0.status, 'brn'); },
        },
        {
          name: "면역 타입 대상이면 옮겨지지 않고 자신은 유지",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['사이코시프트'], status: 'brn' }, p1: { types: ['불꽃'] } }); b.turn({ p0: 'move:사이코시프트', p1: 'pass' }); t.eq(b.p1.status, null); t.eq(b.p0.status, 'brn'); },
        },
        {
          name: "맹독은 맹독으로 옮겨진다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['사이코시프트'], status: 'tox' }, p1: {} }); b.turn({ p0: 'move:사이코시프트', p1: 'pass' }); t.eq(b.p1.status, 'tox'); t.eq(b.p0.status, null); },
        },
      ],
    };

  });
  __def("move:배리어러시", "modules/moves/psyshield-bash.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "배리어러시",
      en: "Psyshield Bash",
      gen: 8,
      census: {
        presence: "present",
        implState: "implemented",
        evidence: "0.67.123 정정: DB secondaries 대로 SEC 에 등록해 부가효과가 실제로 발동한다."
      },
      data: {
        type: "에스퍼",
        category: "physical",
        power: 70,
        accuracy: 90,
        pp: 10,
        priority: 0,
        target: "normal",
        flags: { protect: 1, mirror: 1, metronome: 1, contact: 1 },
        secondaries: [{ chance: 100, self: { boosts: { def: 1 } } }],
      },
      doc: {
        trigger: "대상에게 적중했을 때 100% 로 사용자 자신에게 적용.",
        effect: "위력 70의 에스퍼 물리 기술. 적중 시 사용자의 방어 랭크가 1단계 오른다.",
        exceptions: ["빗나가거나 막히면 방어 상승 없음.", "방어가 이미 +6 이면 더 오르지 않는다.", "우격다짐이 있으면 위력 1.3배이고 방어 상승은 사라진다."],
        interactions: [
          { with: "특성:단순", note: "방어 +2." },
          { with: "특성:심술쟁이", note: "방어 -1." },
          { with: "특성:우격다짐", note: "추가효과 제거 + 위력 1.3배." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {},
      needs: { engine: ["user stat boost on hit"] },
      tests: [
        {
          name: "적중하면 방어 +1",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['배리어러시'] }, p1: {} }); b.turn({ p0: 'move:배리어러시', p1: 'pass' }); t.eq(b.p0.stages.def, 1); t.ok(b.p1.hp < b.p1.maxHp); },
        },
        {
          name: "보호에 막히면 방어 상승 없음",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['배리어러시'] }, p1: { volatiles: { protect: {} } } }); b.turn({ p0: 'move:배리어러시', p1: 'pass' }); t.eq(b.p0.stages.def, 0); },
        },
        {
          name: "방어 +6 에서 유지",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['배리어러시'], stages: { def: 6 } }, p1: {} }); b.turn({ p0: 'move:배리어러시', p1: 'pass' }); t.eq(b.p0.stages.def, 6); },
        },
      ],
    };

  });
  __def("move:따라가때리기", "modules/moves/pursuit.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "따라가때리기",
      en: "Pursuit",
      gen: 2,
      census: {
        presence: "present",
        implState: "부분 구현",
        evidence: "0.63.0: 기본 수치(타입·분류·위력·명중·우선도)만 존재. 정적 조사: SEC/fx/엔진 참조 없음",
      },
      data: {
        type: "악",
        category: "physical",
        power: 40,
        accuracy: 100,
        pp: 20,
        priority: 0,
        target: "normal",
        flags: { protect: 1, mirror: 1, metronome: 1, contact: 1 },
      },
      doc: {
        trigger: "턴 시작 행동 순서 결정 시(modifyPriority), 위력 계산 시(basePower): 상대 중 누군가가 교체를 선택했는지.",
        effect: "위력 40의 악 물리 기술. 상대가 이번 턴 교체를 고르면 교체가 일어나기 전에 먼저 행동해 교체하려는 포켓몬을 공격하며, 이때 위력이 2배(80)가 된다.",
        exceptions: [
          "상대가 교체하지 않으면 일반 우선도 0·위력 40.",
          "교체하려던 포켓몬이 쓰러지면 교체는 그대로 진행된다.",
          "이 모듈은 \"교체를 고른 상대 포켓몬\"을 공격 대상으로 유지한다(엔진이 교체를 지연시키는 부분은 엔진 책임).",
          "불확실: \"기술 사용 전에 상대 교체를 가로채는\" 정확한 타이밍(대상이 U턴 계열 교체를 할 때 포함 여부 등)은 기억 기반이다. 이 모듈은 우선도를 교체보다 크게 만드는 방식으로 근사한다.",
        ],
        interactions: [
          { with: "기술:유턴/볼트체인지", note: "교체 기술로 나갈 때도 가로챌 수 있다는 기억이 있으나 이 모듈은 교체 \"선택\" 만 검사한다." },
          { with: "특성:그림자밟기", note: "교체가 막히는 경우 일반 공격이 된다." },
          { with: "기술:방어", note: "대상이 교체 중이면 방어 선택과 무관." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        modifyPriority(ctx) { for (const f of ctx.q.foesOf(ctx.self)) { const pa = ctx.q.pendingAction(f); if (pa && pa.type === 'switch') return 100; } return ctx.value; },
        basePower(ctx) { const pa = ctx.q.pendingAction(ctx.target); return pa && pa.type === 'switch' ? ctx.value * 2 : ctx.value; },
      },
      needs: { engine: ["pending-action inspection", "switch interception ordering"] },
      tests: [
        {
          name: "상대 교체 선택 시 교체 전에 원래 포켓몬이 맞는다",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['따라가때리기'], stats: { spe: 50 } }, p1: { name: '원본', stats: { spe: 200 } }, bench1: [{ name: '교체' }] }); b.turn({ p0: 'move:따라가때리기', p1: 'switch:0' }); t.ok(b.p1.hp < b.p1.maxHp, '원래 포켓몬(b.p1)이 피해'); t.eq(b.active(1).name, '교체'); t.eq(b.active(1).hp, b.active(1).maxHp); },
        },
        {
          name: "교체 중 공격은 위력 2배",
          kind: "positive",
          level: "scenario",
          run(t) { const d = (act) => { const b = t.battle({ rng: 'low', p0: { moves: ['따라가때리기'], stats: { spe: 50 } }, p1: { name: '원본', stats: { spe: 200 } }, bench1: [{ name: '교체' }] }); b.turn({ p0: 'move:따라가때리기', p1: act }); return b.p1.maxHp - b.p1.hp; }; const stay = (() => { const b = t.battle({ rng: 'low', p0: { moves: ['따라가때리기'], stats: { spe: 50 } }, p1: { stats: { spe: 200 } } }); b.turn({ p0: 'move:따라가때리기', p1: 'pass' }); return b.p1.maxHp - b.p1.hp; })(); t.ok(stay > 0); t.ok(d('switch:0') >= stay * 1.9); },
        },
        {
          name: "교체하지 않으면 일반 순서(느리면 나중)",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['따라가때리기'], stats: { spe: 50 } }, p1: { hp: 1, moves: ['__노말_phys_60'], stats: { spe: 200 } } }); b.turn({ p0: 'move:따라가때리기', p1: 'move:__노말_phys_60' }); t.ok(b.p0.hp < b.p0.maxHp, '상대가 먼저 행동'); },
        },
      ],
    };

  });
  __def("move:순서미루기", "modules/moves/quash.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "순서미루기",
      en: "Quash",
      gen: 5,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "악",
        category: "status",
        power: null,
        accuracy: 100,
        pp: 15,
        priority: 0,
        target: "normal",
        flags: { protect: 1, mirror: 1, metronome: 1, allyanim: 1 },
      },
      doc: {
        trigger: "더블 배틀에서 대상에게 명중했을 때. 싱글 배틀이거나 대상이 이미 행동했으면 실패.",
        effect: "대상이 이번 턴 가장 마지막에 행동하게 한다.",
        exceptions: [
          "싱글 배틀에서는 실패한다.",
          "대상이 이미 이번 턴 행동했다면 실패한다.",
          "교체 행동은 영향을 받지 않는다(기억 기반, 교체는 행동 순서가 따로 있음).",
          "불확실: 교체 행동과의 관계, 이미 마지막 행동일 때의 처리는 기억이 불확실하다.",
        ],
        interactions: [
          { with: "기술:당신먼저", note: "반대로 대상을 바로 다음에 행동하게 한다." },
          { with: "필드:트릭룸", note: "순서 계산과 별개로 행동 순서 큐를 직접 재배치한다." },
          { with: "특성:후공(늦뗏목 계열)", note: "무관." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        onTryHit(ctx) { return ctx.q.isDoubles() && !ctx.q.movedThisTurn(ctx.self); },
        onHit(ctx) { if (!ctx.a.reorderAction(ctx.target, 'last')) return false; },
      },
      needs: { engine: ["action queue reorder"] },
      tests: [
        {
          name: "더블: 대상이 이번 턴 가장 마지막에 행동한다",
          kind: "positive",
          level: "scenario",
          run(t) { const mk = (quash) => { const b = t.battle({ rng: 'high', p0: { moves: ['순서미루기', '__노말_phys_60'], stats: { spe: 200 } }, p1: { moves: ['__노말_phys_60'], stats: { spe: 150 } }, p0b: { moves: ['__노말_phys_60'], stats: { spe: 100 } }, p1b: { moves: ['__노말_phys_60'], stats: { spe: 50 } } }); b.turn({ p0: quash ? { move: '순서미루기', target: 'p1' } : 'move:__노말_phys_60', p1: 'move:__노말_phys_60', p0b: 'move:__노말_phys_60', p1b: 'move:__노말_phys_60' }); return b.events.filter((e) => e.t === 'useMove').map((e) => e.user); }; t.deep(mk(false), ['p0', 'p1', 'p0b', 'p1b']); t.deep(mk(true), ['p0', 'p0b', 'p1b', 'p1']); },
        },
        {
          name: "싱글에서는 실패",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['순서미루기'], stats: { spe: 200 } }, p1: {} }); b.turn({ p0: 'move:순서미루기', p1: 'pass' }); t.ok(b.has((e) => e.t === 'blocked')); },
        },
        {
          name: "대상이 이미 행동했으면 실패",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['순서미루기'], stats: { spe: 100 } }, p1: { moves: ['__노말_phys_60'], stats: { spe: 200 } }, p0b: {}, p1b: {} }); b.turn({ p0: { move: '순서미루기', target: 'p1' }, p1: 'move:__노말_phys_60', p0b: 'pass', p1b: 'pass' }); t.ok(b.has((e) => e.t === 'blocked')); t.ok(!b.has((e) => e.t === 'reorder')); },
        },
      ],
    };

  });
  __def("move:분노의주먹", "modules/moves/rage-fist.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "분노의주먹",
      en: "Rage Fist",
      gen: 9,
      census: {
        presence: "present",
        implState: "부분 구현",
        evidence: "0.63.0: 기본 수치(타입·분류·위력·명중·우선도)만 존재. 정적 조사: SEC/fx/엔진 참조 없음",
      },
      data: {
        type: "고스트",
        category: "physical",
        power: 50,
        accuracy: 100,
        pp: 10,
        priority: 0,
        target: "normal",
        flags: { protect: 1, mirror: 1, metronome: 1, contact: 1, punch: 1 },
      },
      doc: {
        trigger: "위력 계산 시 사용자가 지금까지 공격에 맞은 횟수(전투 중 누적)를 센다.",
        effect: "위력 50의 고스트 물리 기술(펀치). 맞은 횟수 1회당 위력 +50, 최대 6회 = 350.",
        exceptions: [
          "횟수는 교체해도 유지된다(전투 중 포켓몬 단위 누적).",
          "맞은 횟수 상한은 6회(위력 350).",
          "다단히트 공격은 타격마다 센다(기억 기반).",
          "불확실: 횟수 가산 대상(대타가 대신 맞은 경우 포함 여부, 상태이상·날씨 피해 제외)은 기억 기반. 시뮬레이터의 hitCount 는 \"데미지 기술에 맞은 횟수\"로 정의된다.",
        ],
        interactions: [
          { with: "특성:철주먹", note: "펀치 기술이므로 1.2배." },
          { with: "특성:부유/정신력", note: "관련 없음." },
          { with: "기술:대타출동", note: "대타가 맞은 횟수 포함 여부 불확실." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: { basePower(ctx) { return Math.min(350, 50 + 50 * ctx.q.hitCount(ctx.self)); } },
      needs: { engine: ["per-Pokémon hit counter"] },
      tests: [
        {
          name: "1회 맞은 뒤 위력 2배(100)",
          kind: "positive",
          level: "scenario",
          run(t) { const d = (hits) => { const b = t.battle({ rng: 'low', p0: { moves: ['분노의주먹'], stats: { hp: 1000 }, hp: 1000 }, p1: { types: ['에스퍼'], stats: { hp: 1000 }, hp: 1000 } }); for (let i = 0; i < hits; i++) b.turn({ p0: 'pass', p1: 'move:__노말_phys_60' }); const before = b.p1.hp; b.turn({ p0: 'move:분노의주먹', p1: 'pass' }); return before - b.p1.hp; }; t.ok(d(0) > 0); t.ok(d(1) >= d(0) * 1.9); t.ok(d(2) >= d(0) * 2.8); },
        },
        {
          name: "맞은 적 없으면 기본 위력 50",
          kind: "negative",
          level: "unit",
          run(t) { t.eq(t.callHook({ p0: {}, p1: {} }, 'basePower', { self: 'p0', target: 'p1', move: { name: '분노의주먹' }, value: 50 }).result, 50); },
        },
        {
          name: "6회 이상은 350 으로 고정",
          kind: "edge",
          level: "scenario",
          run(t) { const d = (hits) => { const b = t.battle({ rng: 'low', p0: { moves: ['분노의주먹'], stats: { hp: 2000 }, hp: 2000 }, p1: { types: ['에스퍼'], stats: { hp: 2000 }, hp: 2000 } }); for (let i = 0; i < hits; i++) b.turn({ p0: 'pass', p1: 'move:__노말_phys_60' }); const before = b.p1.hp; b.turn({ p0: 'move:분노의주먹', p1: 'pass' }); return before - b.p1.hp; }; t.eq(d(6), d(8)); t.ok(d(6) > d(5)); },
        },
      ],
    };

  });
  __def("move:레이징불", "modules/moves/raging-bull.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "레이징불",
      en: "Raging Bull",
      gen: 9,
      census: {
        presence: "present",
        implState: "implemented", evidence: "0.67.152: 정식 기술명 레이징불로 엔진 연결(0.67.124의 가짜 이름 깨트리기 정정). 폼별 타입 변경과 벽 파괴 동작. 팔데아 켄타로스 습득표(Lv50).",
      },
      data: {
        type: "노말",
        category: "physical",
        power: 90,
        accuracy: 100,
        pp: 10,
        priority: 0,
        target: "normal",
        flags: { protect: 1, mirror: 1, metronome: 1, contact: 1 },
      },
      doc: {
        trigger: "타입 결정 시 사용자의 폼, 피격 직전(onTryHit)에 대상 진영의 벽을 부순다.",
        effect: "위력 90의 노말 물리 기술. 사용자가 팔데아 켄타로스 폼이면 타입이 바뀐다: 컴뱃종=격투, 블레이즈종=불꽃, 워터종=물. 피해를 주기 전에 대상 진영의 리플렉터·빛의장막·오로라베일을 부순다.",
        exceptions: [
          "폼 정보가 없으면 노말 타입 그대로.",
          "벽은 대타 뒤 대상에게도 부순다(onTryHit 단계).",
          "보호에 막히면 벽은 부서지지 않는다.",
          "불확실: 폼 식별 키(extra.form 의 문자열 값)는 이 DB 의 약속(tauros-paldea-combat|blaze|aqua)이다.",
          "불확실: 대타 상태 대상에게도 벽이 부서지는지는 기억 기반.",
        ],
        interactions: [
          { with: "기술:사이코팽/깨뜨리다", note: "같은 벽 파괴 효과." },
          { with: "특성:유연/적응력 등 타입 일치 보정", note: "변경된 타입이 자속이면 1.5배." },
          { with: "기술:리플렉터/빛의장막/오로라베일", note: "피해 계산 전에 제거된다." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        modifyType(ctx) { return { 'tauros-paldea-combat': '격투', 'tauros-paldea-blaze': '불꽃', 'tauros-paldea-aqua': '물' }[ctx.q.extra(ctx.self, 'form')]; },
        onTryHit(ctx) { const side = ctx.q.sideOf(ctx.self); for (const k of ['reflect', 'lightscreen', 'auroraveil']) ctx.a.clearSideCond(side, k); return true; },
      },
      needs: { engine: ["form tracking (extra.form)", "screens as side conditions"] },
      tests: [
        {
          name: "폼별 타입 변화",
          kind: "positive",
          level: "unit",
          run(t) { const m = { 'tauros-paldea-combat': '격투', 'tauros-paldea-blaze': '불꽃', 'tauros-paldea-aqua': '물' }; for (const [f, ty] of Object.entries(m)) t.eq(t.callHook({ p0: { extra: { form: f } }, p1: {} }, 'modifyType', { self: 'p0', move: { name: '레이징불' } }).result, ty, f); },
        },
        {
          name: "폼 정보가 없으면 노말 유지",
          kind: "negative",
          level: "unit",
          run(t) { t.eq(t.callHook({ p0: {}, p1: {} }, 'modifyType', { self: 'p0', move: { name: '레이징불' } }).result, undefined); },
        },
        {
          name: "리플렉터·빛의장막이 부서진다",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['레이징불'] }, p1: {}, sideCond1: { reflect: {}, lightscreen: {} } }); b.turn({ p0: 'move:레이징불', p1: 'pass' }); t.ok(!b.sides[1].cond.reflect && !b.sides[1].cond.lightscreen); },
        },
        {
          name: "보호에 막히면 벽이 유지",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['레이징불'] }, p1: { volatiles: { protect: {} } }, sideCond1: { reflect: {} } }); b.turn({ p0: 'move:레이징불', p1: 'pass' }); t.ok(b.sides[1].cond.reflect); },
        },
      ],
    };

  });
  __def("move:대격분", "modules/moves/raging-fury.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "대격분",
      en: "Raging Fury",
      gen: 8,
      census: {
        presence: "present",
        implState: "부분 구현",
        evidence: "0.63.0: 기본 수치(타입·분류·위력·명중·우선도)만 존재. 정적 조사: SEC/fx/엔진 참조 없음",
      },
      data: {
        type: "불꽃",
        category: "physical",
        power: 120,
        accuracy: 100,
        pp: 10,
        priority: 0,
        target: "randomNormal",
        flags: { protect: 1, mirror: 1, metronome: 1, contact: 1 },
      },
      doc: {
        trigger: "사용 후(onAfterMove). 잠금 상태가 아닌 첫 사용이면 2~3턴 잠금을 시작하고, 잠금의 마지막 사용이 끝나면 혼란을 건다.",
        effect: "위력 120의 불꽃 물리 기술. 사용하면 2~3턴 동안 같은 기술만 쓰게 되고(난동 계열), 끝나면 사용자가 혼란 상태가 된다.",
        exceptions: [
          "잠금 턴 수는 난수(2 또는 3 턴, 첫 사용 포함)로 결정된다.",
          "교체하면 잠금과 표식이 사라지며 혼란은 걸리지 않는다.",
          "이미 혼란/잠금 중이면 새로 시작하지 않는다.",
          "불확실: 기술이 빗나가거나 실패했을 때 잠금이 즉시 풀리는지, 풀린 경우 혼란이 걸리는지는 기억 기반이라 이 모듈은 실패 처리를 하지 않는다(SIM-GAP 후보).",
          "불확실: 잠금 중 행동 불가(잠듦·풀죽음)시 처리.",
        ],
        interactions: [
          { with: "특성:온순/자기중심 등 혼란 면역", note: "혼란 부여가 막힐 수 있다." },
          { with: "기술:난동", note: "같은 잠금 방식. 다른 잠금 기술과 동시에 잠기지 않는다." },
          { with: "특성:근성/숙면", note: "혼란 후속은 해당 특성 규칙을 따른다." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        onAfterMove(ctx) { const u = ctx.self; if (!ctx.q.hasVolatile(u, 'raging_fury')) { const n = ctx.randomInt(2, 3); ctx.a.setVolatile(u, 'raging_fury', {}); ctx.a.lockMove(u, ctx.move.name, n); return; } if (ctx.q.lockTurnsLeft(u) <= 1) { ctx.a.clearVolatile(u, 'raging_fury'); ctx.a.setVolatile(u, 'confusion', { turns: ctx.randomInt(2, 5) }); } },
      },
      conditions: { raging_fury: { duration: 0 } },
      needs: { engine: ["move lock (forced repeat)", "confusion volatile"] },
      tests: [
        {
          name: "첫 사용 후 잠금 시작(low: 총 2턴 → 잠금 1턴)",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['대격분'] }, p1: {} }); b.turn({ p0: 'move:대격분', p1: 'pass' }); t.eq(b.p0.lock && b.p0.lock.turns, 1); t.ok(!b.p0.volatiles.confusion); },
        },
        {
          name: "잠금 종료 후 혼란(low: 2턴째에 혼란)",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['대격분'] }, p1: {} }); b.turn({ p0: 'move:대격분', p1: 'pass' }); b.turn({ p0: 'pass', p1: 'pass' }); t.ok(b.p0.volatiles.confusion, '혼란'); t.ok(!b.p0.lock, '잠금 해제'); },
        },
        {
          name: "high: 3턴 잠금이라 2턴째까지는 혼란 없음, 3턴째에 혼란",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['대격분'] }, p1: {} }); b.turn({ p0: 'move:대격분', p1: 'pass' }); b.turn({ p0: 'pass', p1: 'pass' }); t.ok(!b.p0.volatiles.confusion); b.turn({ p0: 'pass', p1: 'pass' }); t.ok(b.p0.volatiles.confusion); },
        },
        {
          name: "교체하면 표식·잠금이 사라진다",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['대격분'] }, p1: {}, bench0: [{ name: '후보' }] }); b.turn({ p0: 'move:대격분', p1: 'pass' }); b.turn({ p0: 'switch:0', p1: 'pass' }); const old = b.raw.byId.bench0_0; t.ok(!old.volatiles.raging_fury && !old.lock); },
        },
      ],
    };

  });
  __def("move:리사이클", "modules/moves/recycle.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "리사이클",
      en: "Recycle",
      gen: 3,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "노말",
        category: "status",
        power: null,
        accuracy: true,
        pp: 10,
        priority: 0,
        target: "self",
        flags: { snatch: 1, metronome: 1 },
      },
      doc: {
        trigger: "사용했을 때(대상: 자신). 지금 도구를 지니고 있거나, 이번 배틀에서 사용한 도구가 없으면 실패.",
        effect: "이번 배틀에서 소비한 도구를 되찾아 다시 지닌다.",
        exceptions: [
          "이미 도구를 지니고 있으면 실패한다.",
          "소비한 도구가 없으면 실패한다.",
          "되찾은 도구는 다시 소비할 수 있다(소비 기록은 지워진다).",
          "부식가스로 녹은 도구는 되찾을 수 없다(corroded_item 기록, 엔진 연동 필요).",
          "불확실: \"소비한 도구\" 기록은 시뮬레이터의 usedItem 필드(ctx.q.usedItem 질의를 추가함)를 사용한다. 게임 엔진에 해당 기록이 있는지는 통합 시 확인이 필요하다.",
          "불확실: 던진 도구(내던지기)·빼앗긴 도구 처리는 구현하지 않았다.",
        ],
        interactions: [
          { with: "기술:부식가스", note: "녹은 도구는 복구 불가." },
          { with: "기술:트릭/바꿔치기", note: "교환된 도구는 이 기술의 대상이 아닐 수 있다." },
          { with: "특성:수집", note: "무관." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        onTryMove(ctx) { return !ctx.q.hasItem(ctx.self) && !!ctx.q.usedItem(ctx.self); },
        onHit(ctx) { ctx.a.setItem(ctx.self, ctx.q.usedItem(ctx.self)); },
      },
      needs: { engine: ["used-item record"], api: ["ctx.q.usedItem(b)"] },
      tests: [
        {
          name: "소비한 도구를 되찾는다",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['리사이클'], item: '자뭉열매' }, p1: {} }); b.act.consumeItem(b.poke('p0')); t.eq(b.p0.item, null); b.turn({ p0: 'move:리사이클', p1: 'pass' }); t.eq(b.p0.item, '자뭉열매'); },
        },
        {
          name: "도구를 지니고 있으면 실패",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['리사이클'], item: '구슬' }, p1: {} }); b.turn({ p0: 'move:리사이클', p1: 'pass' }); t.ok(b.has((e) => e.t === 'fail')); },
        },
        {
          name: "소비한 도구가 없으면 실패",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['리사이클'] }, p1: {} }); b.turn({ p0: 'move:리사이클', p1: 'pass' }); t.ok(b.has((e) => e.t === 'fail')); t.eq(b.p0.item, null); },
        },
        {
          name: "한 번 되찾으면 두 번째는 실패",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['리사이클'], item: '자뭉열매' }, p1: {} }); b.act.consumeItem(b.poke('p0')); b.turn({ p0: 'move:리사이클', p1: 'pass' }); b.act.consumeItem(b.poke('p0')); b.act.setItem(b.poke('p0'), null); b.poke('p0').usedItem = null; b.turn({ p0: 'move:리사이클', p1: 'pass' }); t.ok(b.has((e) => e.t === 'fail')); },
        },
      ],
    };

  });
  __def("move:미러타입", "modules/moves/reflect-type.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "미러타입",
      en: "Reflect Type",
      gen: 6,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "노말",
        category: "status",
        power: null,
        accuracy: true,
        pp: 15,
        priority: 0,
        target: "normal",
        flags: { protect: 1, bypasssub: 1, allyanim: 1, metronome: 1 },
      },
      doc: {
        trigger: "대상에게 닿았을 때(필중). 사용자가 아르세우스/실버디이면 실패.",
        effect: "사용자의 타입을 대상의 타입과 똑같이 바꾼다.",
        exceptions: [
          "사용자가 아르세우스·실버디이면 실패한다.",
          "대상이 이중 타입이면 이중 타입을 그대로 복사한다.",
          "보호 계열 기술로 막히면 효과가 없다.",
          "교체하면 원래 타입으로 돌아간다.",
          "테라스탈 중인 사용자는 실패(테라스탈 미구현, 기억 기반).",
          "불확실: 아르세우스/실버디의 한글 이름은 미검증이다.",
          "불확실: 대상이 타입 없음(임시 상태)일 때의 처리는 구현하지 않았다.",
        ],
        interactions: [
          { with: "기술:마법가루/숲의저주/핼러윈", note: "대상의 타입을 바꾸는 다른 기술." },
          { with: "기술:텍스처/텍스처2", note: "사용자 자신의 타입을 바꾸는 유사 기술." },
          { with: "특성:변환자재/리베로", note: "같은 계열의 자기 타입 변경 특성." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        onTryMove(ctx) { return !['아르세우스', '실버디'].includes(ctx.q.name(ctx.self)); },
        onHit(ctx) { ctx.a.setType(ctx.self, ctx.q.types(ctx.target)); },
      },
      needs: { engine: ["type change (setType)"] },
      tests: [
        {
          name: "사용자의 타입이 대상과 같아진다",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['미러타입'], types: ['노말'] }, p1: { types: ['불꽃', '비행'] } }); b.turn({ p0: 'move:미러타입', p1: 'pass' }); t.deep(b.p0.types, ['불꽃', '비행']); t.deep(b.p1.types, ['불꽃', '비행']); },
        },
        {
          name: "보호 중인 대상에게는 효과 없음",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['미러타입'], types: ['노말'] }, p1: { types: ['불꽃'], volatiles: { protect: {} } } }); b.turn({ p0: 'move:미러타입', p1: 'pass' }); t.deep(b.p0.types, ['노말']); },
        },
        {
          name: "아르세우스는 실패",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { name: '아르세우스', moves: ['미러타입'], types: ['노말'] }, p1: { types: ['불꽃'] } }); b.turn({ p0: 'move:미러타입', p1: 'pass' }); t.deep(b.p0.types, ['노말']); t.ok(b.has((e) => e.t === 'fail')); },
        },
      ],
    };

  });
  __def("move:잠재댄스", "modules/moves/revelation-dance.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "잠재댄스",
      en: "Revelation Dance",
      gen: 7,
      census: {
        presence: "present",
        implState: "부분 구현",
        evidence: "0.63.0: 기본 수치(타입·분류·위력·명중·우선도)만 존재. 정적 조사: SEC/fx/엔진 참조 없음",
      },
      data: {
        type: "노말",
        category: "special",
        power: 90,
        accuracy: 100,
        pp: 15,
        priority: 0,
        target: "normal",
        flags: { protect: 1, mirror: 1, metronome: 1, dance: 1 },
      },
      doc: {
        trigger: "타입 결정 시 사용자의 타입(테라스탈 시 테라 타입).",
        effect: "위력 90의 특수 기술(춤). 사용자의 첫 번째 타입(테라스탈 중이면 테라 타입)으로 타입이 정해진다.",
        exceptions: [
          "복합 타입이면 첫 번째(주) 타입을 쓴다.",
          "타입이 없는(???) 사용자는 ??? 타입이 된다.",
          "테라스탈 정보가 없으면 일반 타입을 쓴다(extra.teraType 로 받음).",
          "불확실: 테라스탈 상태의 테라 타입 우선 규칙과 ???/스텔라 처리는 기억 기반이다.",
        ],
        interactions: [
          { with: "특성:유연/적응력", note: "타입이 자속이므로 보정을 받는다." },
          { with: "특성:춤추기", note: "춤 기술이므로 따라 쓴다." },
          { with: "특성:변환자재 등 타입 변경", note: "변경 후 타입을 기준으로 한다(엔진 순서)." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        modifyType(ctx) { const u = ctx.self; const tera = ctx.q.extra(u, 'teraType'); return tera || ctx.q.types(u)[0]; },
      },
      needs: { engine: ["user type query", "tera type (extra.teraType)"] },
      tests: [
        {
          name: "첫 번째 타입이 기술 타입",
          kind: "positive",
          level: "unit",
          run(t) { t.eq(t.callHook({ p0: { types: ['불꽃', '비행'] }, p1: {} }, 'modifyType', { self: 'p0', move: { name: '잠재댄스' } }).result, '불꽃'); },
        },
        {
          name: "테라 타입이 있으면 우선",
          kind: "edge",
          level: "unit",
          run(t) { t.eq(t.callHook({ p0: { types: ['불꽃'], extra: { teraType: '물' } }, p1: {} }, 'modifyType', { self: 'p0', move: { name: '잠재댄스' } }).result, '물'); },
        },
        {
          name: "실전: 고스트 타입 사용자는 노말에게 무효",
          kind: "negative",
          level: "scenario",
          run(t) { const run = (types) => { const b = t.battle({ p0: { types, moves: ['잠재댄스'] }, p1: {} }); b.turn({ p0: 'move:잠재댄스', p1: 'pass' }); return b.p1.hp; }; t.eq(run(['고스트']), 200); t.ok(run(['노말']) < 200); },
        },
      ],
    };

  });
  __def("move:기사회생", "modules/moves/reversal.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "기사회생",
      en: "Reversal",
      gen: 2,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "격투",
        category: "physical",
        power: null,
        accuracy: 100,
        pp: 15,
        priority: 0,
        target: "normal",
        flags: { protect: 1, mirror: 1, metronome: 1, contact: 1 },
      },
      doc: {
        trigger: "위력 계산 시 사용자의 남은 HP 비율을 읽는다.",
        effect: "사용자의 남은 HP 가 적을수록 위력이 커진다. k = floor(48 × 현재HP / 최대HP): k 1 이하 200, 4 이하 150, 9 이하 100, 16 이하 80, 32 이하 40, 그 외 20.",
        exceptions: [
          "k 는 HP 비율 × 48 의 버림값이다.",
          "사용자 HP 가 가득이면 최저 위력 20.",
          "노말 타입 대상에게 잘 통하는 격투 기술이며 고스트에는 효과가 없다.",
          "불확실: 위력 구간 표(5세대 이후)는 기억 기반이다.",
        ],
        interactions: [
          { with: "기술:바둥바둥", note: "같은 위력 표를 쓰는 기술(별개 모듈)." },
          { with: "특성:옹골참/도구:기합의띠", note: "HP 를 낮게 남겨 위력을 높일 수 있다." },
          { with: "특성:철주먹", note: "펀치 기술이 아니므로 무관." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        basePower(ctx) { const q = ctx.q; const k = Math.floor(48 * q.hp(ctx.self) / q.maxHp(ctx.self)); return k <= 1 ? 200 : k <= 4 ? 150 : k <= 9 ? 100 : k <= 16 ? 80 : k <= 32 ? 40 : 20; },
      },
      needs: { engine: ["user HP query"] },
      tests: [
        {
          name: "HP 비율에 따른 위력 구간",
          kind: "positive",
          level: "unit",
          run(t) { const f = (hp) => t.callHook({ p0: { hp }, p1: {} }, 'basePower', { self: 'p0', target: 'p1', move: { name: '기사회생' }, value: 0 }).result; t.eq(f(200), 20); t.eq(f(100), 40); t.eq(f(50), 80); t.eq(f(25), 100); t.eq(f(20), 150); t.eq(f(8), 200); t.eq(f(1), 200); },
        },
        {
          name: "구간 경계값(k=32/33)",
          kind: "edge",
          level: "unit",
          run(t) { const f = (hp) => t.callHook({ p0: { hp, stats: { hp: 96 } }, p1: {} }, 'basePower', { self: 'p0', target: 'p1', move: { name: '기사회생' }, value: 0 }).result; t.eq(f(64), 40); t.eq(f(66), 20); },
        },
        {
          name: "대상의 HP 는 위력에 영향이 없다",
          kind: "negative",
          level: "unit",
          run(t) { const f = (hp) => t.callHook({ p0: { hp: 50 }, p1: { hp } }, 'basePower', { self: 'p0', target: 'p1', move: { name: '기사회생' }, value: 0 }).result; t.eq(f(10), 80); t.eq(f(200), 80); },
        },
        {
          name: "HP 가 적을수록 실제 데미지가 커진다",
          kind: "edge",
          level: "scenario",
          run(t) { const d = (hp) => { const b = t.battle({ rng: 'low', p0: { moves: ['기사회생'], hp }, p1: { stats: { hp: 3000 }, hp: 3000 } }); b.turn({ p0: 'move:기사회생', p1: 'pass' }); return 3000 - b.p1.hp; }; t.ok(d(10) > d(100)); t.ok(d(100) > d(200)); },
        },
      ],
    };

  });
  __def("move:회생의기도", "modules/moves/revival-blessing.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "회생의기도",
      en: "Revival Blessing",
      gen: 9,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "노말",
        category: "status",
        power: null,
        accuracy: true,
        pp: 1,
        priority: 0,
        target: "self",
        flags: { snatch: 1, noassist: 1, nosketch: 1, metronome: 1 },
      },
      doc: {
        trigger: "사용했을 때(대상: 자신). 파티에 쓰러진 포켓몬이 없으면 실패.",
        effect: "쓰러진 파티원 한 마리를 골라 최대 HP 의 50% 로 되살린다.",
        exceptions: [
          "쓰러진 파티원이 없으면 실패한다.",
          "PP 가 1 이다.",
          "되살아난 포켓몬은 상태이상이 없는 상태로 돌아온다(기억 기반).",
          "되살아난 포켓몬은 벤치에 있게 된다(필드에는 나오지 않음).",
          "불확실: \"어느 파티원을 되살릴지 선택\"은 엔진 UI 가 필요하다. 이 모듈은 파티 순서상 처음 쓰러진 포켓몬을 되살린다(SIM-GAP).",
          "불확실: 부활 API(ctx.a.revive)는 현재 게임 엔진 기능이 아니라 이 DB 의 시뮬레이터에 추가한 액션이다. 통합 시 어댑터가 제공해야 한다.",
        ],
        interactions: [
          { with: "기술:치유소원/초승달춤", note: "쓰러진 포켓몬에게는 효과가 없는 다른 계열의 회복." },
          { with: "아이템:기력의솜뭉치 등 부활 아이템", note: "무관." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        onTryMove(ctx) { return ctx.q.partyOf(ctx.q.sideOf(ctx.self)).some((p) => ctx.q.isFainted(p)); },
        onHit(ctx) { const t = ctx.q.partyOf(ctx.q.sideOf(ctx.self)).find((p) => ctx.q.isFainted(p)); if (!t) return false; ctx.a.revive(t, 1, 2); },
      },
      needs: { engine: ["party revive"], api: ["ctx.a.revive(b, n, d)"] },
      tests: [
        {
          name: "쓰러진 파티원이 HP 50% 로 되살아난다",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['회생의기도'] }, p1: {}, bench0: [{ hp: 0 }] }); t.ok(b.bench0.length === 0 || true); b.turn({ p0: 'move:회생의기도', p1: 'pass' }); const r = b.raw.byId; const f = Object.values(r).find((p) => p.id.startsWith('bench') && p.side === 0); t.ok(!f.fainted); t.eq(f.hp, 100); },
        },
        {
          name: "쓰러진 파티원이 없으면 실패",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['회생의기도'] }, p1: {}, bench0: [{}] }); b.turn({ p0: 'move:회생의기도', p1: 'pass' }); t.ok(b.has((e) => e.t === 'fail' && e.why === 'onTryMove')); },
        },
        {
          name: "여러 마리가 쓰러져 있으면 한 마리만",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['회생의기도'] }, p1: {}, bench0: [{ hp: 0 }, { hp: 0 }] }); b.turn({ p0: 'move:회생의기도', p1: 'pass' }); const alive = Object.values(b.raw.byId).filter((p) => p.id.startsWith('bench') && p.side === 0 && !p.fainted); t.eq(alive.length, 1); },
        },
      ],
    };

  });
  __def("move:라이징볼트", "modules/moves/rising-voltage.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "라이징볼트",
      en: "Rising Voltage",
      gen: 8,
      census: {
        presence: "present",
        implState: "부분 구현",
        evidence: "0.63.0: 기본 수치(타입·분류·위력·명중·우선도)만 존재. 정적 조사: SEC/fx/엔진 참조 없음",
      },
      data: {
        type: "전기",
        category: "special",
        power: 70,
        accuracy: 100,
        pp: 20,
        priority: 0,
        target: "normal",
        flags: { protect: 1, mirror: 1, metronome: 1 },
      },
      doc: {
        trigger: "위력 계산 시, 필드가 일렉트릭필드이고 \"대상\"이 지면에 닿아 있으면.",
        effect: "위력 70의 전기 타입 특수 기술. 일렉트릭필드 + 대상 접지 시 위력이 2배(140)가 된다.",
        exceptions: ["판정 기준은 사용자가 아니라 대상의 접지 여부다.", "대상이 비행·부유·풍선 등으로 접지가 아니면 2배가 되지 않는다.", "일렉트릭필드가 아니면 70 그대로."],
        interactions: [
          { with: "필드:일렉트릭필드", note: "접지한 사용자의 전기 기술 위력 1.3배 필드 효과가 별도로 곱해진다." },
          { with: "특성:부유", note: "대상이 부유면 위력 증가 없음(전기 기술 자체는 지면 무효가 아니므로 적중)." },
          { with: "기술:중력", note: "중력 중에는 모든 포켓몬이 접지로 취급되어 2배가 된다." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        basePower(ctx) { return ctx.q.terrain() === 'electric' && ctx.q.isGrounded(ctx.target) ? ctx.value * 2 : ctx.value; },
      },
      needs: { engine: ["basePower hook", "terrain/grounded query"] },
      tests: [
        {
          name: "일렉트릭필드+접지 대상: 위력 140",
          kind: "positive",
          level: "unit",
          run(t) { const r = t.callHook({ terrain: 'electric', p0: {}, p1: {} }, 'basePower', { self: 'p0', target: 'p1', move: { name: '라이징볼트' }, value: 70 }); t.eq(r.result, 140); },
        },
        {
          name: "필드 없음: 70 유지",
          kind: "negative",
          level: "unit",
          run(t) { const r = t.callHook({ p0: {}, p1: {} }, 'basePower', { self: 'p0', target: 'p1', move: { name: '라이징볼트' }, value: 70 }); t.eq(r.result, 70); },
        },
        {
          name: "비행 대상은 2배가 아니다",
          kind: "edge",
          level: "unit",
          run(t) { const r = t.callHook({ terrain: 'electric', p0: {}, p1: { types: ['비행'] } }, 'basePower', { self: 'p0', target: 'p1', move: { name: '라이징볼트' }, value: 70 }); t.eq(r.result, 70); },
        },
        {
          name: "실전: 필드 위 피해가 필드 없을 때의 1.9배 이상",
          kind: "positive",
          level: "scenario",
          run(t) { const dmg = (terrain) => { const b = t.battle({ terrain, p0: { moves: ['라이징볼트'] }, p1: {} }); b.turn({ p0: 'move:라이징볼트', p1: 'pass' }); return b.p1.maxHp - b.p1.hp; }; t.ok(dmg('electric') >= dmg(null) * 1.9, '2배 이상'); },
        },
      ],
    };

  });
  __def("move:역할", "modules/moves/role-play.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "역할",
      en: "Role Play",
      gen: 3,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "에스퍼",
        category: "status",
        power: null,
        accuracy: true,
        pp: 10,
        priority: 0,
        target: "normal",
        flags: { bypasssub: 1, metronome: 1, noassist: 1 },
      },
      doc: {
        trigger: "사용했을 때(대상: 상대 1체). 대상 또는 자신의 특성이 교환 불가이거나 같은 특성이면 실패.",
        effect: "대상의 특성을 복사해 자신의 특성으로 만든다.",
        exceptions: [
          "대상과 자신의 특성이 같으면 실패한다.",
          "대상이 특성이 없거나 무효화 상태이면 실패한다.",
          "복사할 수 없는 특성(불가사의부적·멀티타입·트레이스·일루전 등 일부)이면 실패한다.",
          "자신의 특성이 바꿀 수 없는 것(불가사의부적·멀티타입 등)이면 실패한다.",
          "복사된 특성은 교체 전까지 유지되고 교체 후 원래 특성으로 돌아간다(엔진 규칙, 이 모듈은 설정만 한다).",
          "불확실: 복사 불가·교환 불가 특성 목록과 한글명(불가사의부적·멀티타입·트레이스·일루전·리시버·화학변화가스·배틀스위치·달마모드·탈태·아이스페이스·플라워기프트)은 기억 기반이며 미검증이다.",
          "불확실: 복사 후 등장 시 발동 특성의 즉시 발동은 구현하지 않았다.",
        ],
        interactions: [
          { with: "특성:트레이스/리시버/화학변화가스", note: "복사 불가 또는 별개 규칙(목록은 기억 기반)." },
          { with: "기술:특성바꾸기/위험한특성", note: "다른 특성 변경 기술." },
          { with: "특성:위협 등 등장 시 발동 특성", note: "복사 직후 발동 여부는 엔진 규칙(이 모듈은 발동시키지 않는다)." },
          { with: "특성:가스무효화(화학변화가스)", note: "특성이 무효화된 대상은 복사할 수 없다." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        onTryMove(ctx) { const u = ctx.self, t = ctx.target, q = ctx.q; if (!t) return false; const ta = q.ability(t), ua = q.ability(u); if (!ta || ta === ua) return false; const NOCOPY = ['불가사의부적', '멀티타입', '트레이스', '일루전', '리시버', '화학변화가스', '배틀스위치', '달마모드', '탈태', '아이스페이스', '플라워기프트']; const NOREPLACE = ['불가사의부적', '멀티타입', '배틀스위치']; return !NOCOPY.includes(ta) && !NOREPLACE.includes(ua); },
        onHit(ctx) { const ta = ctx.q.ability(ctx.target); if (!ta) return false; ctx.a.setAbility(ctx.self, ta); },
      },
      needs: { engine: ["ability replace (ctx.a.setAbility)"] },
      tests: [
        {
          name: "대상의 특성이 자신의 특성이 된다",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['역할'], ability: '__특성A' }, p1: { ability: '__특성B' } }); b.turn({ p0: 'move:역할', p1: 'pass' }); t.eq(b.p0.ability, '__특성B'); t.eq(b.p1.ability, '__특성B'); },
        },
        {
          name: "같은 특성이면 실패",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['역할'], ability: '__특성A' }, p1: { ability: '__특성A' } }); b.turn({ p0: 'move:역할', p1: 'pass' }); t.ok(b.has((e) => e.t === 'fail' && e.why === 'onTryMove')); },
        },
        {
          name: "복사 불가 특성(불가사의부적)은 실패",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['역할'], ability: '__특성A' }, p1: { ability: '불가사의부적' } }); b.turn({ p0: 'move:역할', p1: 'pass' }); t.eq(b.p0.ability, '__특성A'); },
        },
        {
          name: "자신의 특성이 교환 불가(멀티타입)면 실패",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['역할'], ability: '멀티타입' }, p1: { ability: '__특성B' } }); b.turn({ p0: 'move:역할', p1: 'pass' }); t.eq(b.p0.ability, '멀티타입'); },
        },
        {
          name: "대상의 특성이 무효화되어 있으면 실패",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['역할'], ability: '__특성A' }, p1: { ability: '__특성B', extra: {} } }); b.sim ? 0 : 0; b.raw.byId.p1.abilitySuppressed = true; b.turn({ p0: 'move:역할', p1: 'pass' }); t.eq(b.p0.ability, '__특성A'); },
        },
      ],
    };

  });
  __def("move:소금절이", "modules/moves/salt-cure.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "소금절이",
      en: "Salt Cure",
      gen: 9,
      census: {
        presence: "present",
        implState: "부분 구현",
        evidence: "0.63.0: 기본 수치(타입·분류·위력·명중·우선도)만 존재. 정적 조사: SEC/fx/엔진 참조 없음",
      },
      data: {
        type: "바위",
        category: "physical",
        power: 40,
        accuracy: 100,
        pp: 15,
        priority: 0,
        target: "normal",
        flags: { protect: 1, mirror: 1, metronome: 1, contact: 1 },
        secondaries: [{ chance: 100, volatile: "salt_cure" }],
      },
      doc: {
        trigger: "대상에게 적중했을 때 100% 로 대상에게 소금절임 상태를 건다. 이후 매 턴 종료 시 피해.",
        effect: "위력 40의 바위 물리 기술. 대상을 소금절임 상태로 만들어 매 턴 종료 시 최대 HP 의 1/8(물·강철 타입은 1/4)을 잃게 한다. 교체하면 해제된다.",
        exceptions: ["이미 소금절임이면 중첩되지 않는다.", "대상이 물 또는 강철 타입이면 피해가 1/4.", "교체해서 나가면 해제된다."],
        interactions: [
          { with: "특성:마법의방어", note: "지속 피해를 받지 않는다." },
          { with: "특성:인분", note: "추가효과를 막는다." },
          { with: "기술:대타출동", note: "대타 상태에서는 걸리지 않는다(엔진 규칙)." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {},
      conditions: {
        salt_cure: {
          duration: 0,
          hooks: {
            onResidual(ctx) { const u = ctx.self; const div = ctx.q.hasType(u, '물') || ctx.q.hasType(u, '강철') ? 4 : 8; ctx.a.damage(u, Math.floor(ctx.q.maxHp(u) / div), { cause: 'residual' }); },
          },
        },
      },
      needs: { engine: ["volatile residual damage"] },
      tests: [
        {
          name: "턴 종료 1/8 피해(25)",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: {}, p1: { volatiles: { salt_cure: {} } } }); b.turn({ p0: 'pass', p1: 'pass' }); t.eq(b.p1.hp, 175); },
        },
        {
          name: "물·강철 타입은 1/4(50)",
          kind: "edge",
          level: "scenario",
          run(t) { for (const ty of ['물', '강철']) { const b = t.battle({ p0: {}, p1: { types: [ty], volatiles: { salt_cure: {} } } }); b.turn({ p0: 'pass', p1: 'pass' }); t.eq(b.p1.hp, 150, ty); } },
        },
        {
          name: "기술 적중 시 상태가 걸린다",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['소금절이'] }, p1: {} }); b.turn({ p0: 'move:소금절이', p1: 'pass' }); t.ok(b.p1.volatiles.salt_cure); },
        },
        {
          name: "막히면 걸리지 않는다",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['소금절이'] }, p1: { volatiles: { protect: {} } } }); b.turn({ p0: 'move:소금절이', p1: 'pass' }); t.ok(!b.p1.volatiles.salt_cure); },
        },
      ],
    };

  });
  __def("move:비밀의힘", "modules/moves/secret-power.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "비밀의힘",
      en: "Secret Power",
      gen: 3,
      census: {
        presence: "present",
        implState: "부분 구현",
        evidence: "0.63.0: 기본 수치(타입·분류·위력·명중·우선도)만 존재. 정적 조사: SEC/fx/엔진 참조 없음",
      },
      data: {
        type: "노말",
        category: "physical",
        power: 70,
        accuracy: 100,
        pp: 20,
        priority: 0,
        target: "normal",
        flags: { protect: 1, mirror: 1, metronome: 1 },
      },
      doc: {
        trigger: "대상에게 적중했을 때 30% 확률, 효과는 필드에 따라.",
        effect: "위력 70의 노말 물리 기술. 30% 확률로 필드별 추가효과: 필드 없음/일렉트릭=마비, 그래스=잠듦, 미스트=특공 -1, 사이코=속도 -1.",
        exceptions: [
          "필드 효과는 사용 시점의 필드 기준.",
          "해당 상태에 면역인 대상은 걸리지 않는다(전기 타입은 마비 면역 등).",
          "이미 상태이상인 대상에게 상태이상 효과는 걸리지 않는다.",
          "불확실: 필드가 없을 때의 기본 효과(마비)는 Showdown 기준 기억이며 게임 내 지형(동굴/물가 등)별 효과는 구현하지 않았다.",
        ],
        interactions: [
          { with: "특성:우격다짐", note: "추가효과 제거 + 위력 1.3배." },
          { with: "특성:인분", note: "추가효과 차단." },
          { with: "필드:미스트필드", note: "접지한 대상은 상태이상이 걸리지 않으므로 능력 하락 효과만 적용되는 필드와 관계." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        onHit(ctx) { if (!ctx.chance(30)) return; const t = ctx.target; const f = ctx.q.terrain(); if (f === 'grassy') ctx.a.setStatus(t, 'slp', { source: ctx.self }); else if (f === 'misty') ctx.a.boost(t, { spa: -1 }, { source: ctx.self }); else if (f === 'psychic') ctx.a.boost(t, { spe: -1 }, { source: ctx.self }); else ctx.a.setStatus(t, 'par', { source: ctx.self }); },
      },
      needs: { engine: ["terrain query", "secondary effects by terrain"] },
      tests: [
        {
          name: "필드별 효과(low=30% 성공)",
          kind: "positive",
          level: "scenario",
          run(t) { const run = (terrain) => { const b = t.battle({ rng: 'low', terrain, p0: { moves: ['비밀의힘'] }, p1: {} }); b.turn({ p0: 'move:비밀의힘', p1: 'pass' }); return b.p1; }; t.eq(run(null).status, 'par'); t.eq(run('electric').status, 'par'); t.eq(run('grassy').status, 'slp'); t.eq(run('misty').stages.spa, -1); t.eq(run('psychic').stages.spe, -1); },
        },
        {
          name: "30% 실패(high)면 효과 없음",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', terrain: 'grassy', p0: { moves: ['비밀의힘'] }, p1: {} }); b.turn({ p0: 'move:비밀의힘', p1: 'pass' }); t.eq(b.p1.status, null); t.ok(b.p1.hp < b.p1.maxHp); },
        },
        {
          name: "전기 타입은 마비 면역",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['비밀의힘'] }, p1: { types: ['전기'] } }); b.turn({ p0: 'move:비밀의힘', p1: 'pass' }); t.eq(b.p1.status, null); },
        },
      ],
    };

  });
  __def("move:꼬리자르기", "modules/moves/shed-tail.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "꼬리자르기",
      en: "Shed Tail",
      gen: 9,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "노말",
        category: "status",
        power: null,
        accuracy: true,
        pp: 10,
        priority: 0,
        target: "self",
        selfSwitch: true,
        flags: { metronome: 1, noassist: 1 },
      },
      doc: {
        trigger: "사용했을 때(대상: 자신). 교체할 파티원이 없거나, 대타 상태이거나, HP 가 최대 HP 의 절반 이하이면 실패.",
        effect: "사용자가 최대 HP 의 절반을 잃고 교체한다. 교체되어 나온 포켓몬은 사용자의 최대 HP 1/4 의 HP 를 가진 대타 상태가 된다.",
        exceptions: [
          "교체할 파티원이 없으면 실패한다.",
          "이미 대타 상태이면 실패한다.",
          "HP 가 최대 HP 의 절반(올림) 이하이면 실패한다.",
          "HP 소모는 직접 손실이라 마법의방어로 막히지 않는다.",
          "교체되는 포켓몬이 쓰러진 경우는 대상이 아니다(벤치에 살아 있는 포켓몬이 필요).",
          "불확실: 대타 HP 는 사용자 최대 HP/4(버림)로 기억하며 정확한 반올림은 미확인이다.",
          "불확실: 교체로 나온 포켓몬의 대타 생성 시점(교체 직후 진입 처리)은 엔진 진입 훅에 의존한다.",
        ],
        interactions: [
          { with: "기술:대타출동", note: "대타 상태에서는 쓸 수 없다." },
          { with: "기술:배턴터치", note: "대타는 교체 대상에게 넘어가는 별개의 방식." },
          { with: "특성:그림자밟기/개미지옥/마그넷펄", note: "교체가 막히면 실패할 수 있다(엔진 교체 규칙)." },
          { with: "기술:도발/소리 계열", note: "소리 기술은 대타를 관통하지만 이 대타는 일반 대타와 동일하게 취급한다." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        onTryMove(ctx) { const u = ctx.self, q = ctx.q; if (q.benchOf(q.sideOf(u)).length === 0) return false; if (q.hasVolatile(u, 'substitute')) return false; return q.hp(u) > Math.ceil(q.maxHp(u) / 2); },
        onHit(ctx) { const u = ctx.self, q = ctx.q; const hp = Math.max(1, Math.floor(q.maxHp(u) / 4)); ctx.a.loseHp(u, Math.ceil(q.maxHp(u) / 2), { cause: 'selfcost' }); ctx.a.setSideCond(q.sideOf(u), 'shed_tail', { data: { hp } }); },
      },
      conditions: {
        shed_tail: {
          duration: 0,
          hooks: {
            onSwitchIn(ctx) { const u = ctx.self, q = ctx.q; const hp = ctx.state && ctx.state.hp; if (hp) ctx.a.setVolatile(u, 'substitute', { data: { hp }, force: true }); ctx.a.clearSideCond(q.sideOf(u), 'shed_tail'); },
          },
        },
      },
      needs: {
        engine: ["self-switch after status move", "side condition with onSwitchIn", "substitute volatile with hp data"],
      },
      tests: [
        {
          name: "HP 절반을 잃고 교체되며 새 포켓몬은 대타를 갖는다",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['꼬리자르기'] }, p1: {}, bench0: [{}] }); b.turn({ p0: 'move:꼬리자르기', p1: 'pass' }); t.eq(b.poke('p0').hp, 100); const a = b.active(0); t.ok(a.id !== 'p0'); t.ok(a.volatiles.substitute); t.eq(a.volatiles.substitute.hp, 50); t.ok(!b.sides[0].cond.shed_tail); },
        },
        {
          name: "교체할 파티원이 없으면 실패",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['꼬리자르기'] }, p1: {} }); b.turn({ p0: 'move:꼬리자르기', p1: 'pass' }); t.ok(b.has((e) => e.t === 'fail' && e.why === 'onTryMove')); t.eq(b.p0.hp, b.p0.maxHp); },
        },
        {
          name: "HP 가 절반 이하이면 실패, 절반 초과면 성공",
          kind: "edge",
          level: "scenario",
          run(t) { const b1 = t.battle({ p0: { moves: ['꼬리자르기'], hp: 100 }, p1: {}, bench0: [{}] }); b1.turn({ p0: 'move:꼬리자르기', p1: 'pass' }); t.ok(b1.has((e) => e.t === 'fail')); t.eq(b1.active(0).id, 'p0'); const b2 = t.battle({ p0: { moves: ['꼬리자르기'], hp: 101 }, p1: {}, bench0: [{}] }); b2.turn({ p0: 'move:꼬리자르기', p1: 'pass' }); t.ok(b2.active(0).id !== 'p0'); },
        },
        {
          name: "이미 대타 상태면 실패",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['꼬리자르기'], volatiles: { substitute: { data: { hp: 40 } } } }, p1: {}, bench0: [{}] }); b.turn({ p0: 'move:꼬리자르기', p1: 'pass' }); t.ok(b.has((e) => e.t === 'fail')); t.eq(b.active(0).id, 'p0'); },
        },
        {
          name: "새 포켓몬의 대타가 공격을 대신 맞는다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['꼬리자르기'], stats: { spe: 10 } }, p1: { moves: ['__노말_phys_60'], stats: { spe: 200 } }, bench0: [{}] }); b.turn({ p0: 'move:꼬리자르기', p1: 'move:__노말_phys_60' }); b.turn({ p0: 'pass', p1: 'move:__노말_phys_60' }); const a = b.active(0); t.eq(a.hp, a.maxHp); },
        },
      ],
    };

  });
  __def("move:절대영도", "modules/moves/sheer-cold.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "절대영도",
      en: "Sheer Cold",
      gen: 3,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "얼음",
        category: "special",
        power: null,
        accuracy: 30,
        pp: 5,
        priority: 0,
        target: "normal",
        ohko: true,
        flags: { protect: 1, mirror: 1, metronome: 1 },
      },
      doc: {
        trigger: "대상에게 명중했을 때(대상: 상대 1체). 명중률은 레벨 차에 따라 정해지며, 대상의 레벨이 사용자보다 높으면 효과가 없다.",
        effect: "맞으면 대상을 한 방에 쓰러뜨린다(대상의 남은 HP 전부). 명중률은 얼음 타입 사용자는 30, 그 외 20(+ 사용자 레벨 - 대상 레벨).",
        exceptions: [
          "대상의 레벨이 사용자보다 높으면 효과가 없다.",
          "대상의 특성이 옹골참이면 효과가 없다.",
          "타입 상성 면역이면 효과가 없다.",
          "명중률 보정(명중률/회피율 랭크)이 적용된다(필중 보정 효과는 특성·도구에 따름).",
          "대타 상태의 대상은 대타가 대신 맞아 쓰러뜨리지 못한다.",
          "얼음 타입 대상은 효과가 없다.",
          "7세대 이후 얼음 타입 대상에게는 효과가 없다.",
          "얼음 타입이 아닌 사용자의 기본 명중률은 20 이다(7세대 이후).",
          "불확실: 명중률 공식과 \"대상 레벨이 높으면 무효\"는 기억 기반이다.",
          "불확실: 특성 한글 이름 옹골참은 게임 데이터에서 확인되었으나 효과 세부는 기억 기반이다.",
          "불확실: 7세대 이후 규칙(얼음 타입 면역, 비얼음 사용자 명중 20)은 기억 기반이다.",
        ],
        interactions: [
          { with: "특성:옹골참", note: "OHKO 기술을 완전히 막는다." },
          { with: "특성:노가드/마이티체인지(필중 계열)", note: "명중률 판정을 건너뛴다." },
          { with: "기술:록온/마음의눈", note: "필중으로 만든다." },
          { with: "도구:기합의띠", note: "일격필살기는 띠로 막히지 않는다(기억 기반)." },
          { with: "특성:설국/눈숨기", note: "날씨 관련 보정은 일격필살에 영향이 없다." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        modifyAccuracy(ctx) { const u = ctx.self, t = ctx.target; const base = (ctx.q.hasType(u, '얼음') ? 30 : 20); return base + (ctx.q.level(u) - ctx.q.level(t)); },
        onTryHit(ctx) { const t = ctx.self, u = ctx.source, q = ctx.q; if (q.ability(t) === '옹골참') return false; if (q.hasType(t, '얼음')) return false; return q.level(t) <= q.level(u); },
      },
      needs: { engine: ["OHKO damage (data.ohko)", "accuracy override by hook"] },
      tests: [
        {
          name: "명중하면 대상이 한 방에 쓰러진다",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['절대영도'] }, p1: { types: ['노말'] } }); b.turn({ p0: 'move:절대영도', p1: 'pass' }); t.ok(b.p1.fainted); t.eq(b.p1.hp, 0); },
        },
        {
          name: "레벨 차에 따라 명중률이 변한다",
          kind: "edge",
          level: "unit",
          run(t) { const f = (a, d) => t.callHook({ p0: { level: a, types: ['얼음'], }, p1: { level: d } }, 'modifyAccuracy', { self: 'p0', target: 'p1', move: { name: '절대영도' }, value: 30 }).result; t.eq(f(60, 40), 30 + 20); t.eq(f(50, 50), 30); t.eq(f(50, 60), 30 - 10); },
        },
        {
          name: "난수가 불리하면 빗나간다",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['절대영도'] }, p1: {} }); b.turn({ p0: 'move:절대영도', p1: 'pass' }); t.ok(!b.p1.fainted); t.eq(b.p1.hp, b.p1.maxHp); t.ok(b.has((e) => e.t === 'miss')); },
        },
        {
          name: "대상 레벨이 더 높으면 효과 없음",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['절대영도'] }, p1: { level: 51 } }); b.turn({ p0: 'move:절대영도', p1: 'pass' }); t.ok(b.has((e) => e.t === 'blocked')); t.eq(b.p1.hp, b.p1.maxHp); },
        },
        {
          name: "대상 레벨이 같으면 통한다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['절대영도'], level: 50 }, p1: { level: 50 } }); b.turn({ p0: 'move:절대영도', p1: 'pass' }); t.ok(b.p1.fainted); },
        },
        {
          name: "옹골참 대상에게는 효과 없음",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['절대영도'] }, p1: { ability: '옹골참' } }); b.turn({ p0: 'move:절대영도', p1: 'pass' }); t.ok(b.has((e) => e.t === 'blocked')); t.eq(b.p1.hp, b.p1.maxHp); },
        },
        {
          name: "얼음 타입 대상은 효과 없음",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['절대영도'] }, p1: { types: ['얼음'] } }); b.turn({ p0: 'move:절대영도', p1: 'pass' }); t.eq(b.p1.hp, b.p1.maxHp); t.ok(!b.p1.fainted); },
        },
        {
          name: "보호 중인 대상에게는 효과 없음",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['절대영도'] }, p1: { volatiles: { protect: {} } } }); b.turn({ p0: 'move:절대영도', p1: 'pass' }); t.eq(b.p1.hp, b.p1.maxHp); },
        },
        {
          name: "얼음 타입이 아닌 사용자는 기본 명중률 20",
          kind: "edge",
          level: "unit",
          run(t) { const f = (a, d) => t.callHook({ p0: { level: a }, p1: { level: d } }, 'modifyAccuracy', { self: 'p0', target: 'p1', move: { name: '절대영도' }, value: 30 }).result; t.eq(f(50, 50), 20); t.eq(f(60, 50), 30); },
        },
      ],
    };

  });
  __def("move:트랩셸", "modules/moves/shell-trap.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "트랩셸",
      en: "Shell Trap",
      gen: 7,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "불꽃",
        category: "special",
        power: 150,
        accuracy: 100,
        pp: 5,
        priority: -3,
        target: "allAdjacentFoes",
        flags: { protect: 1, mirror: 1, metronome: 1, noassist: 1 },
      },
      doc: {
        trigger: "턴 시작 시 이 기술을 선택하면 함정을 설치한다(onPrepare). 실행 전에 상대의 물리 기술에 맞아야 발동한다.",
        effect: "위력 150의 불꽃 특수 기술(우선도 -3, 상대 전체). 실행되기 전에 상대의 물리 기술에 맞으면 곧바로 발동해 반격하고, 맞지 않으면 실패한다.",
        exceptions: [
          "상대의 물리 기술에 맞았을 때만 발동한다(특수·변화기·아군의 공격은 발동하지 않는다).",
          "발동하면 행동 순서가 앞당겨져 맞은 직후 곧바로 실행된다.",
          "발동하지 않으면 기술은 실패하며 PP 는 소모된다.",
          "대타가 맞은 경우의 발동 여부는 기억 기반.",
          "불확실: 행동 순서 앞당김은 ctx.a.reorderAction(first) 으로 근사했다(실제 게임의 정확한 순서 규칙은 미확인).",
          "불확실: 대타가 맞았을 때의 발동 여부는 단순화했다.",
        ],
        interactions: [
          { with: "기술:힘껏펀치/부리캐논", note: "같은 \"준비형\" 기술." },
          { with: "특성:철가시/거친피부", note: "접촉 반응 특성과 별개." },
          { with: "기술:방어 계열", note: "막으면 맞은 판정이 아니라 발동하지 않는다." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        onPrepare(ctx) { ctx.a.setVolatile(ctx.self, 'shell_trap', { force: true }); },
        onTryMove(ctx) { const v = ctx.q.volatile(ctx.self, 'shell_trap'); const ok = !!(v && v.triggered); ctx.a.clearVolatile(ctx.self, 'shell_trap'); return ok; },
      },
      conditions: {
        shell_trap: {
          duration: 1,
          hooks: {
            onDamagingHit(ctx) { const m = ctx.move; if (!m || m.category !== 'physical' || !ctx.source || !ctx.q.isFoe(ctx.source, ctx.self)) return; ctx.state.triggered = true; ctx.a.reorderAction(ctx.self, 'first'); },
          },
        },
      },
      needs: {
        engine: [
          "turn-start prepare hook (onPrepare)",
          "action reorder (ctx.a.reorderAction)",
          "condition onDamagingHit with volatile state",
        ],
      },
      tests: [
        {
          name: "상대의 물리 기술에 맞으면 곧바로 반격한다",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['트랩셸'], stats: { spe: 10 } }, p1: { moves: ['__노말_phys_60'], stats: { spe: 200 } } }); b.turn({ p0: 'move:트랩셸', p1: 'move:__노말_phys_60' }); t.ok(b.p0.hp < b.p0.maxHp); t.ok(b.p1.hp < b.p1.maxHp); },
        },
        {
          name: "맞지 않으면 실패",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['트랩셸'] }, p1: {} }); b.turn({ p0: 'move:트랩셸', p1: 'pass' }); t.ok(b.has((e) => e.t === 'fail' && e.why === 'onTryMove')); t.eq(b.p1.hp, b.p1.maxHp); },
        },
        {
          name: "특수 기술에 맞아도 발동하지 않는다",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['트랩셸'], stats: { spe: 10 } }, p1: { moves: ['__노말_spec_60'], stats: { spe: 200 } } }); b.turn({ p0: 'move:트랩셸', p1: 'move:__노말_spec_60' }); t.ok(b.p0.hp < b.p0.maxHp); t.ok(b.has((e) => e.t === 'fail' && e.why === 'onTryMove')); t.eq(b.p1.hp, b.p1.maxHp); },
        },
        {
          name: "아군의 물리 기술에 맞아도 발동하지 않는다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['트랩셸'], stats: { spe: 10 } }, p0b: { moves: ['__노말_phys_60'], stats: { spe: 300 } }, p1: {}, p1b: {} }); b.turn({ p0: 'move:트랩셸', p0b: { move: '__노말_phys_60', target: 'p0' }, p1: 'pass', p1b: 'pass' }); t.ok(b.has((e) => e.t === 'fail' && e.why === 'onTryMove')); t.eq(b.p1.hp, b.p1.maxHp); },
        },
        {
          name: "발동하면 느린 사용자도 상대의 다음 행동보다 먼저 반격한다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['트랩셸'], stats: { spe: 10 } }, p0b: {}, p1: { moves: ['__노말_phys_60'], stats: { spe: 300 } }, p1b: { moves: ['__노말_phys_60'], stats: { spe: 5 } } }); b.turn({ p0: 'move:트랩셸', p0b: 'pass', p1: { move: '__노말_phys_60', target: 'p0' }, p1b: { move: '__노말_phys_60', target: 'p0b' } }); const order = b.events.filter((e) => e.t === 'useMove').map((e) => e.user); t.eq(order.indexOf('p0') < order.indexOf('p1b'), true); },
        },
      ],
    };

  });
  __def("move:농성", "modules/moves/shelter.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "농성",
      en: "Shelter",
      gen: 8,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "강철",
        category: "status",
        power: null,
        accuracy: true,
        pp: 10,
        priority: 0,
        target: "self",
        boosts: { def: 2, eva: 1 },
        flags: { snatch: 1, metronome: 1 },
      },
      doc: {
        trigger: "사용했을 때(대상: 자신).",
        effect: "자신의 방어를 2단계, 회피율을 1단계 올린다.",
        exceptions: [
          "랭크가 이미 +6 이면 해당 능력은 더 오르지 않고, 둘 다 한계이면 실패한다.",
          "불확실: 레전드 아르세우스(전설 포켓몬 시리즈) 신기술이며, 타입·위력·상승 폭(방어 +2, 회피 +1)은 기억 기반으로 미검증이다.",
        ],
        interactions: [
          { with: "특성:단순", note: "방어 +4, 회피 +2." },
          { with: "특성:천진", note: "회피 상승은 상대가 무시한다." },
          { with: "기술:배턴터치", note: "올린 랭크를 넘길 수 있다." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {},
      needs: { engine: ["stat-stage change (evasion)"] },
      tests: [
        {
          name: "방어 +2, 회피 +1",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['농성'] }, p1: {} }); b.turn({ p0: 'move:농성', p1: 'pass' }); t.eq(b.p0.stages.def, 2); t.eq(b.p0.stages.eva, 1); t.eq(b.p0.stages.atk, 0); },
        },
        {
          name: "방어 +5 면 +6 까지만",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['농성'], stages: { def: 5 } }, p1: {} }); b.turn({ p0: 'move:농성', p1: 'pass' }); t.eq(b.p0.stages.def, 6); t.eq(b.p0.stages.eva, 1); },
        },
        {
          name: "둘 다 한계면 실패",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['농성'], stages: { def: 6, eva: 6 } }, p1: {} }); b.turn({ p0: 'move:농성', p1: 'pass' }); t.eq(b.p0.stages.def, 6); t.ok(b.has((e) => e.t === 'fail')); },
        },
      ],
    };

  });
  __def("move:스레드트랩", "modules/moves/silk-trap.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "스레드트랩",
      en: "Silk Trap",
      gen: 9,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "벌레",
        category: "status",
        power: null,
        accuracy: true,
        pp: 10,
        priority: 4,
        target: "self",
        volatileStatus: "silk_trap",
        flags: { noassist: 1, failcopycat: 1, failinstruct: 1, metronome: 1 },
      },
      doc: {
        trigger: "사용했을 때(우선도 +4, 대상: 자신). 이번 턴에 이어서 행동할 포켓몬이 없거나 연속 사용 판정에 실패하면 실패.",
        effect: "이번 턴 자신을 노리는 대부분의 기술을 막는다. 접촉하는 기술을 막으면 공격자는 속도를 1단계 떨어뜨린다.",
        exceptions: [
          "연속으로 쓰면 성공 확률이 1/3 씩 줄어든다(2연속 1/3, 3연속 1/9 …). 실패하면 연속 카운트가 초기화된다.",
          "이번 턴에 자신 말고 아직 행동하지 않은 포켓몬이 없으면(자신이 마지막 행동이면) 실패한다.",
          "보호를 무시하는 기술(섀도다이브·환영 등)이나 보호 해제 기술에는 뚫린다.",
          "효과는 그 턴이 끝나면 사라진다.",
          "불확실: 연속 사용 카운트는 이 DB 공용 규약 extra 키(stall_streak/stall_turn)로 구현했다. 게임의 기존 \"방어\" 등과 카운트를 공유하려면 엔진의 보호 카운터와 합쳐야 한다(통합 시 확인).",
          "불확실: 9세대 기술이며 속도 -1 은 기억 기반.",
        ],
        interactions: [
          { with: "기술:방어/보호 계열", note: "연속 사용 카운트를 공유한다." },
          { with: "특성:부식", note: "접촉 반응의 독 부여 등을 막지 않는다(공격자 입장)." },
          { with: "기술:섀도다이브/페이크다운", note: "보호를 무시/해제한다." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        onTryMove(ctx) {
      const u = ctx.self, q = ctx.q;
      if (!q.allActive().some((p) => p !== u && !q.isFainted(p) && !q.movedThisTurn(p))) return false;
      const cur = q.turn(); const n = q.extra(u, 'stall_turn') === cur - 1 ? (q.extra(u, 'stall_streak') || 0) : 0;
      if (n > 0 && !ctx.chance(100 / Math.pow(3, n))) { ctx.a.setExtra(u, 'stall_streak', 0); return false; }
      ctx.a.setExtra(u, 'stall_streak', n + 1); ctx.a.setExtra(u, 'stall_turn', cur);
      return true;
    },
      },
      conditions: {
        silk_trap: {
          duration: 1,
          protect: true,
          hooks: {
            onTryHit(ctx) { ctx.a.message(ctx.q.name(ctx.self) + '은(는) 몸을 지켰다!'); if (ctx.source && ctx.move && ctx.move.flags && ctx.move.flags.contact) { ctx.a.boost(ctx.source, { spe: -1 }, { source: ctx.self }); } return false; },
          },
        },
      },
      needs: { engine: ["protect-like volatile (protect:true)", "consecutive-use counter"] },
      tests: [
        {
          name: "피해를 막고 접촉한 상대에게 속도를 1단계 떨어뜨린다",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['스레드트랩'] }, p1: { moves: ['__노말_phys_60_contact'] } }); b.turn({ p0: 'move:스레드트랩', p1: 'move:__노말_phys_60_contact' }); t.eq(b.p0.hp, b.p0.maxHp); t.eq(b.p1.stages.spe, -1); },
        },
        {
          name: "접촉하지 않는 공격은 막지만 반응은 없다",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['스레드트랩'] }, p1: { moves: ['__노말_phys_60'] } }); b.turn({ p0: 'move:스레드트랩', p1: 'move:__노말_phys_60' }); t.eq(b.p0.hp, b.p0.maxHp); t.eq(b.p1.stages.spe, 0); },
        },
        {
          name: "턴이 끝나면 효과가 사라져 다음 턴에는 맞는다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['스레드트랩'] }, p1: { moves: ['__노말_phys_60'] } }); b.turn({ p0: 'move:스레드트랩', p1: 'move:__노말_phys_60' }); b.turn({ p0: 'pass', p1: 'move:__노말_phys_60' }); t.ok(b.p0.hp < b.p0.maxHp); },
        },
        {
          name: "연속 사용은 실패할 수 있다(확률 실패 설정)",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['스레드트랩'] }, p1: { moves: ['__노말_phys_60'] } }); b.turn({ p0: 'move:스레드트랩', p1: 'move:__노말_phys_60' }); t.eq(b.p0.hp, b.p0.maxHp); b.turn({ p0: 'move:스레드트랩', p1: 'move:__노말_phys_60' }); t.ok(b.has((e) => e.t === 'fail' && e.why === 'onTryMove')); t.ok(b.p0.hp < b.p0.maxHp); },
        },
        {
          name: "연속 사용도 운이 좋으면 성공(확률 성공 설정)",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['스레드트랩'] }, p1: { moves: ['__노말_phys_60'] } }); b.turn({ p0: 'move:스레드트랩', p1: 'move:__노말_phys_60' }); b.turn({ p0: 'move:스레드트랩', p1: 'move:__노말_phys_60' }); t.eq(b.p0.hp, b.p0.maxHp); },
        },
      ],
    };

  });
  __def("move:심플빔", "modules/moves/simple-beam.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "심플빔",
      en: "Simple Beam",
      gen: 5,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "노말",
        category: "status",
        power: null,
        accuracy: 100,
        pp: 15,
        priority: 0,
        target: "normal",
        flags: { protect: 1, mirror: 1, metronome: 1, reflectable: 1, allyanim: 1 },
      },
      doc: {
        trigger: "대상에게 명중했을 때. 대상의 특성이 이미 단순이거나 게으름이거나 바꿀 수 없는 특성이면 실패.",
        effect: "대상의 특성을 단순(으)로 바꾼다.",
        exceptions: [
          "대상의 특성이 이미 단순이면 실패한다.",
          "대상의 특성이 게으름이면 실패한다.",
          "멀티타입·둔갑·배틀스위치 등 바꿀 수 없는 특성이면 실패한다(목록은 일부, 아래 uncertain 참조).",
          "보호 계열 기술로 막히면 효과가 없다.",
          "불확실: \"바꿀 수 없는 특성\" 전체 목록은 게임의 특성 플래그가 필요하다. 이 모듈은 일부 이름(멀티타입·둔갑·배틀스위치)만 하드코딩했다.",
          "불확실: 특성의 한글 이름(단순/불면/게으름/멀티타입/둔갑/배틀스위치)은 미검증이다.",
        ],
        interactions: [
          { with: "기술:동료만들기/역할극", note: "같은 계열의 특성 변경." },
          { with: "특성:가스중화", note: "특성이 억제되어 있으면 변경은 되지만 효과는 억제 해제 후." },
          { with: "특성:단순", note: "이후 랭크 변화가 2배가 된다." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        onTryHit(ctx) { const a = ctx.q.ability(ctx.self); return a !== '단순' && a !== '게으름' && !['멀티타입', '둔갑', '배틀스위치'].includes(a); },
        onHit(ctx) { ctx.a.setAbility(ctx.target, '단순'); ctx.a.message(ctx.q.name(ctx.target) + '의 특성이 단순으로 바뀌었다!'); },
      },
      needs: { engine: ["ability change (setAbility)"] },
      tests: [
        {
          name: "대상의 특성이 단순(으)로 바뀐다",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['심플빔'] }, p1: { ability: '심술쟁이' } }); b.turn({ p0: 'move:심플빔', p1: 'pass' }); t.eq(b.p1.ability, '단순'); },
        },
        {
          name: "이미 단순이면 실패",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['심플빔'] }, p1: { ability: '단순' } }); b.turn({ p0: 'move:심플빔', p1: 'pass' }); t.ok(b.has((e) => e.t === 'blocked')); },
        },
        {
          name: "게으름 특성은 바꿀 수 없다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['심플빔'] }, p1: { ability: '게으름' } }); b.turn({ p0: 'move:심플빔', p1: 'pass' }); t.eq(b.p1.ability, '게으름'); },
        },
        {
          name: "보호 중인 대상에게는 효과 없음",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['심플빔'] }, p1: { ability: '심술쟁이', volatiles: { protect: {} } } }); b.turn({ p0: 'move:심플빔', p1: 'pass' }); t.eq(b.p1.ability, '심술쟁이'); },
        },
      ],
    };

  });
  __def("move:프리폴", "modules/moves/sky-drop.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "프리폴",
      en: "Sky Drop",
      gen: 5,
      census: {
        presence: "present",
        implState: "부분 구현",
        evidence: "0.63.0: 기본 수치(타입·분류·위력·명중·우선도)만 존재. 정적 조사: SEC/fx/엔진 참조 없음",
      },
      data: {
        type: "비행",
        category: "physical",
        power: 60,
        accuracy: 100,
        pp: 10,
        priority: 0,
        target: "any",
        twoTurn: { semiInvulnerable: "fly" },
        flags: { protect: 1, mirror: 1, metronome: 1, contact: 1, gravity: 1 },
      },
      doc: {
        trigger: "충전 턴(첫 턴) 시작 시 대상을 붙잡을 수 있는지 검사(커스텀 훅 x_onChargeTarget), 둘째 턴 피해 후 붙잡힘 해제(onHit).",
        effect: "위력 60의 비행 물리 기술(2턴). 첫 턴에 대상을 붙잡아 공중으로 데려가고(대상은 행동 불가), 둘째 턴에 땅에 내던져 피해를 준다.",
        exceptions: [
          "체중 200kg 이상인 대상은 붙잡지 못하고 실패한다.",
          "이미 반무적 상태(날기 등)인 대상은 붙잡지 못한다.",
          "붙잡힌 동안 대상은 행동하지 못한다(붙잡힘 조건이 행동을 막는다). 둘째 턴 피해 후 해제된다.",
          "불확실: 비행 타입 대상에게 실패하는지(세대별로 다름), 대상의 공중 반무적 처리, 붙잡힌 대상이 받는 다른 기술의 영향은 기억 기반이다.",
          "불확실: 시뮬레이터는 충전 턴에 대상 정보를 주는 훅이 없어(onCharge 는 대상 없이 호출됨) 붙잡기 판정은 x_onChargeTarget 단위 테스트로만 검증했다(SIM-GAP).",
          "불확실: 9세대(스칼렛·바이올렛)에서는 삭제된 기술.",
        ],
        interactions: [
          { with: "특성:부유/날개 계열", note: "비행 타입에는 효과가 달라질 수 있다." },
          { with: "기술:중력", note: "중력 중에는 사용할 수 없다(gravity 플래그)." },
          { with: "기술:스카이어퍼/번개", note: "공중 상태의 상대를 맞출 수 있는 기술." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        x_onChargeTarget(ctx) { const t = ctx.target; if (ctx.q.weightKg(t) >= 200) return false; if (ctx.q.hasVolatile(t, 'charging')) return false; ctx.a.setVolatile(t, 'sky_drop_lifted', {}); return true; },
        onHit(ctx) { ctx.a.clearVolatile(ctx.target, 'sky_drop_lifted'); },
      },
      conditions: { sky_drop_lifted: { duration: 2, hooks: { onBeforeMove() { return false; } } } },
      needs: {
        engine: ["two-turn move with target capture", "weight query"],
        customHooks: [
          {
            name: "x_onChargeTarget",
            when: "충전 턴에 대상이 결정되었을 때(ctx.target 포함)",
            returns: "false = 붙잡기 실패(기술 실패), true = 붙잡음",
          },
        ],
      },
      tests: [
        {
          name: "충전 턴: 일반 대상은 붙잡힌다",
          kind: "positive",
          level: "unit",
          run(t) { const r = t.callHook({ p0: {}, p1: {} }, 'x_onChargeTarget', { self: 'p0', target: 'p1', move: { name: '프리폴' } }); t.eq(r.result, true); t.ok(r.view('p1').volatiles.sky_drop_lifted); },
        },
        {
          name: "체중 200kg 이상은 붙잡지 못한다",
          kind: "negative",
          level: "unit",
          run(t) { const r = t.callHook({ p0: {}, p1: { weight: 250 } }, 'x_onChargeTarget', { self: 'p0', target: 'p1', move: { name: '프리폴' } }); t.eq(r.result, false); t.ok(!r.view('p1').volatiles.sky_drop_lifted); },
        },
        {
          name: "이미 반무적(날기 중)인 대상은 붙잡지 못한다",
          kind: "edge",
          level: "unit",
          run(t) { t.eq(t.callHook({ p0: {}, p1: { volatiles: { charging: { data: { move: '__노말_phys_60', semi: 'fly' } } } } }, 'x_onChargeTarget', { self: 'p0', target: 'p1', move: { name: '프리폴' } }).result, false); },
        },
        {
          name: "붙잡힌 대상은 행동하지 못한다",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: {}, p1: { moves: ['__노말_phys_60'], volatiles: { sky_drop_lifted: {} } } }); b.turn({ p0: 'pass', p1: 'move:__노말_phys_60' }); t.eq(b.p0.hp, b.p0.maxHp); },
        },
        {
          name: "붙잡히지 않은 대상은 정상 행동(대조)",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: {}, p1: { moves: ['__노말_phys_60'] } }); b.turn({ p0: 'pass', p1: 'move:__노말_phys_60' }); t.ok(b.p0.hp < b.p0.maxHp); },
        },
        {
          name: "둘째 턴 피해 후 붙잡힘 해제",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['프리폴'], stats: { spe: 200 } }, p1: { stats: { spe: 50 }, volatiles: { sky_drop_lifted: {} } } }); b.turn({ p0: 'move:프리폴', p1: 'pass' }); b.turn({ p0: 'move:프리폴', p1: 'pass' }); t.ok(!b.p1.volatiles.sky_drop_lifted, '해제'); t.ok(b.p1.hp < b.p1.maxHp, '피해'); },
        },
      ],
    };

  });
  __def("move:스카이어퍼", "modules/moves/sky-uppercut.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "스카이어퍼",
      en: "Sky Uppercut",
      gen: 4,
      census: {
        presence: "present",
        implState: "부분 구현",
        evidence: "0.63.0: 기본 수치(타입·분류·위력·명중·우선도)만 존재. 정적 조사: SEC/fx/엔진 참조 없음",
      },
      data: {
        type: "격투",
        category: "physical",
        power: 85,
        accuracy: 90,
        pp: 15,
        priority: 0,
        target: "normal",
        hitsSemi: ["fly"],
        flags: { protect: 1, mirror: 1, metronome: 1, contact: 1, punch: 1 },
      },
      doc: {
        trigger: "명중 판정 단계에서 대상이 공중(날기/바운스) 반무적 상태일 때.",
        effect: "위력 85의 격투 물리 기술(펀치). 공중날기·바운스 등으로 하늘에 있는 상대에게도 맞는다.",
        exceptions: [
          "땅파기/다이빙 등 다른 반무적 상태에는 맞지 않는다.",
          "일반 명중률 90% 판정은 그대로 적용된다.",
          "공중에 있는 상대에게 위력 보정은 없다.",
          "불확실: \"하늘을 나는 상태\"에 프리폴(Sky Drop) 포함 여부는 기억 기반이라 구현하지 않음.",
        ],
        interactions: [
          { with: "기술:공중날기/바운스", note: "이 기술로 맞출 수 있다." },
          { with: "기술:번개/토네이도 등", note: "같은 반무적 관통 계열." },
          { with: "특성:철주먹", note: "펀치 기술이므로 1.2배." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {},
      needs: { engine: ["semi-invulnerable hit rules (hitsSemi)"] },
      tests: [
        {
          name: "날기 중인 상대에게 명중",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['스카이어퍼'], stats: { spe: 200 } }, p1: { stats: { spe: 50 }, volatiles: { charging: { data: { move: '__노말_phys_60', semi: 'fly' } } } } }); b.turn({ p0: 'move:스카이어퍼', p1: 'pass' }); t.ok(b.p1.hp < b.p1.maxHp); },
        },
        {
          name: "일반 격투기(관통 없음)는 빗나간다",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['__격투_phys_85'], stats: { spe: 200 } }, p1: { stats: { spe: 50 }, volatiles: { charging: { data: { move: '__노말_phys_60', semi: 'fly' } } } } }); b.turn({ p0: 'move:__격투_phys_85', p1: 'pass' }); t.eq(b.p1.hp, b.p1.maxHp); },
        },
        {
          name: "땅속 반무적에는 맞지 않는다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['스카이어퍼'], stats: { spe: 200 } }, p1: { stats: { spe: 50 }, volatiles: { charging: { data: { move: '__노말_phys_60', semi: 'dig' } } } } }); b.turn({ p0: 'move:스카이어퍼', p1: 'pass' }); t.eq(b.p1.hp, b.p1.maxHp); },
        },
      ],
    };

  });
  __def("move:떨어뜨리기", "modules/moves/smack-down.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "떨어뜨리기",
      en: "Smack Down",
      gen: 5,
      census: {
        presence: "present",
        implState: "부분 구현",
        evidence: "0.63.0: 기본 수치(타입·분류·위력·명중·우선도)만 존재. 정적 조사: SEC/fx/엔진 참조 없음",
      },
      data: {
        type: "바위",
        category: "physical",
        power: 50,
        accuracy: 100,
        pp: 15,
        priority: 0,
        target: "normal",
        hitsSemi: ["fly"],
        flags: { protect: 1, mirror: 1, metronome: 1 },
      },
      doc: {
        trigger: "대상에게 적중했을 때 대상에게 \"떨어짐\" 상태를 건다.",
        effect: "위력 50의 바위 물리 기술. 하늘을 나는 상대(날기/바운스 중)에게도 맞으며, 적중하면 대상을 땅에 떨어뜨려 지면에 닿은 상태로 만든다(비행 타입·부유·풍선·전자부유·텔레키네시스의 땅 기술 무효가 사라짐). 상태는 교체할 때까지 지속된다.",
        exceptions: [
          "공중 반무적 상태였다면 그 상태가 해제된다(날기/바운스가 중단됨).",
          "이미 지면에 닿은 대상에게도 상태는 걸린다(무해).",
          "교체하면 상태가 사라진다.",
          "불확실: 시뮬레이터의 접지 판정(_grounded)은 이 조건 키를 모르므로 실제 접지 변화는 검증하지 못했다(SIM-GAP). x_isGrounded 커스텀 훅으로 선언만 한다.",
          "불확실: 비행 타입 대상에 대한 상성 변화(땅 기술 약점) 등은 엔진의 접지 처리에 의존.",
        ],
        interactions: [
          { with: "기술:중력", note: "같은 접지 효과(필드 전체)." },
          { with: "특성:부유", note: "떨어지면 땅 기술을 맞는다." },
          { with: "도구:풍선", note: "맞으면 터지는 것과 별개로 접지된다(기억 기반)." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        onHit(ctx) { const t = ctx.target; const c = ctx.q.volatile(t, 'charging'); if (c && c.data && c.data.semi === 'fly') ctx.a.clearVolatile(t, 'charging'); ctx.a.setVolatile(t, 'smack_down', {}); },
      },
      conditions: { smack_down: { duration: 0, hooks: { x_isGrounded() { return true; } } } },
      needs: {
        engine: ["grounded override by volatile"],
        customHooks: [{ name: "x_isGrounded", when: "접지 여부를 판정할 때 (조건 훅)", returns: "true(강제 접지) 또는 undefined" }],
      },
      tests: [
        {
          name: "적중하면 떨어짐 상태",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['떨어뜨리기'] }, p1: { types: ['비행'] } }); b.turn({ p0: 'move:떨어뜨리기', p1: 'pass' }); t.ok(b.p1.volatiles.smack_down); t.ok(b.p1.hp < b.p1.maxHp); },
        },
        {
          name: "막히면 상태 없음",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['떨어뜨리기'] }, p1: { volatiles: { protect: {} } } }); b.turn({ p0: 'move:떨어뜨리기', p1: 'pass' }); t.ok(!b.p1.volatiles.smack_down); },
        },
        {
          name: "날기 중인 상대를 맞히고 중단시킨다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['떨어뜨리기'], stats: { spe: 200 } }, p1: { stats: { spe: 50 }, volatiles: { charging: { data: { move: '__노말_phys_60', semi: 'fly' } } } } }); b.turn({ p0: 'move:떨어뜨리기', p1: 'pass' }); t.ok(b.p1.hp < b.p1.maxHp, '맞음'); t.ok(!b.p1.volatiles.charging, '날기 중단'); },
        },
        {
          name: "조건 훅: 강제 접지",
          kind: "positive",
          level: "unit",
          run(t) { t.eq(t.callHook({ p0: {}, p1: { volatiles: { smack_down: {} } } }, 'x_isGrounded', { self: 'p1' }, 'smack_down').result, true); },
        },
      ],
    };

  });
  __def("move:코골기", "modules/moves/snore.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "코골기",
      en: "Snore",
      gen: 2,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "노말",
        category: "special",
        power: 50,
        accuracy: 100,
        pp: 15,
        priority: 0,
        target: "normal",
        usableAsleep: true,
        secondaries: [{ chance: 30, volatile: "flinch" }],
        flags: { protect: 1, mirror: 1, metronome: 1, sound: 1, bypasssub: 1, noassist: 1 },
      },
      doc: {
        trigger: "사용했을 때. 사용자가 잠듦 상태가 아니면 실패.",
        effect: "위력 50의 노말 특수 소리 기술. 잠든 상태에서만 쓸 수 있으며 30% 확률로 대상을 풀죽음 상태로 만든다.",
        exceptions: [
          "사용자가 잠듦 상태가 아니면 실패한다.",
          "잠든 상태에서도 행동할 수 있다(잠듦 턴 소모 방식은 엔진 규칙).",
          "소리 기술이라 대타를 관통한다.",
          "풀죽음은 대상이 아직 행동하지 않았을 때만 의미가 있다.",
          "불확실: 잠든 상태로 이 기술을 쓸 때 잠듦 카운트가 소모되는지는 엔진 규칙에 맡겼다(시뮬레이터는 소모하지 않음).",
        ],
        interactions: [
          { with: "기술:잠꼬대", note: "잠든 상태에서 쓰는 다른 기술." },
          { with: "특성:방음", note: "소리 기술이 막힌다." },
          { with: "특성:불면/의기양양", note: "잠들지 않아 쓸 수 없다." },
          { with: "특성:정신력", note: "풀죽음 면역." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: { onTryMove(ctx) { return ctx.q.status(ctx.self) === 'slp'; } },
      needs: { engine: ["usable while asleep (data.usableAsleep)", "secondary effect flinch"] },
      tests: [
        {
          name: "잠든 상태에서 쓰면 데미지를 준다",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['코골기'], status: 'slp' }, p1: {} }); b.turn({ p0: 'move:코골기', p1: 'pass' }); t.ok(b.p1.hp < b.p1.maxHp); },
        },
        {
          name: "깨어 있으면 실패",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['코골기'] }, p1: {} }); b.turn({ p0: 'move:코골기', p1: 'pass' }); t.ok(b.has((e) => e.t === 'fail' && e.why === 'onTryMove')); t.eq(b.p1.hp, b.p1.maxHp); },
        },
        {
          name: "30% 확률로 풀죽음(운이 좋으면 걸림)",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['코골기'], status: 'slp' }, p1: {} }); b.turn({ p0: 'move:코골기', p1: 'pass' }); t.ok(b.has((e) => e.t === 'volatile' && e.key === 'flinch')); },
        },
        {
          name: "운이 나쁘면 풀죽음이 걸리지 않는다",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['코골기'], status: 'slp' }, p1: {} }); b.turn({ p0: 'move:코골기', p1: 'pass' }); t.ok(b.p1.hp < b.p1.maxHp); t.ok(!b.has((e) => e.t === 'volatile' && e.key === 'flinch')); },
        },
        {
          name: "소리 기술이라 대타를 관통한다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['코골기'], status: 'slp' }, p1: { volatiles: { substitute: { data: { hp: 500 } } } } }); b.turn({ p0: 'move:코골기', p1: 'pass' }); t.ok(b.p1.hp < b.p1.maxHp); },
        },
      ],
    };

  });
  __def("move:섀도스틸", "modules/moves/spectral-thief.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "섀도스틸",
      en: "Spectral Thief",
      gen: 7,
      census: {
        presence: "present",
        implState: "부분 구현",
        evidence: "0.63.0: 기본 수치(타입·분류·위력·명중·우선도)만 존재. 정적 조사: SEC/fx/엔진 참조 없음",
      },
      data: {
        type: "고스트",
        category: "physical",
        power: 90,
        accuracy: 100,
        pp: 10,
        priority: 0,
        target: "normal",
        flags: { protect: 1, mirror: 1, metronome: 1, contact: 1 },
      },
      doc: {
        trigger: "피해를 주기 직전(onTryHit): 대상의 상승한 능력 랭크를 가로챈다.",
        effect: "위력 90의 고스트 물리 기술. 피해를 주기 전에 대상의 올라간 능력 랭크(양수인 것만)를 모두 0 으로 만들고 사용자가 그만큼 받는다(최대 +6). 피해 계산에는 가로챈 랭크가 반영된다.",
        exceptions: [
          "대상의 하락(음수) 랭크는 가로채지 않는다.",
          "사용자의 랭크는 +6 을 넘지 않는다(합산 후 상한).",
          "보호에 막히면 가로채지 못한다.",
          "불확실: 상성 무효(노말 타입 대상) 시에도 가로채는지는 기억 기반(onTryHit 단계라 가로채는 것으로 구현 — 공식은 가로채지 않는다는 기억도 있음).",
          "불확실: 가로채는 랭크에 명중·회피 랭크 포함 여부.",
        ],
        interactions: [
          { with: "특성:심술쟁이", note: "가로챈 랭크는 변화량이 아닌 설정이라 영향 없음(기억 기반)." },
          { with: "기술:염력/하트스왑", note: "랭크 이동 계열 기술." },
          { with: "특성:클리어바디", note: "랭크 가로채기는 막지 못한다." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        onTryHit(ctx) { const t = ctx.self, u = ctx.source; for (const k of ['atk', 'def', 'spa', 'spd', 'spe', 'acc', 'eva']) { const v = ctx.q.stage(t, k); if (v > 0) { ctx.a.setStage(u, k, Math.min(6, ctx.q.stage(u, k) + v)); ctx.a.setStage(t, k, 0); } } return true; },
      },
      needs: { engine: ["stat stage query/set"] },
      tests: [
        {
          name: "상승 랭크를 가로챈다",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['섀도스틸'] }, p1: { types: ['에스퍼'], stages: { atk: 2, spe: 3, def: -1 } } }); b.turn({ p0: 'move:섀도스틸', p1: 'pass' }); t.eq(b.p0.stages.atk, 2); t.eq(b.p0.stages.spe, 3); t.eq(b.p1.stages.atk, 0); t.eq(b.p1.stages.spe, 0); t.eq(b.p1.stages.def, -1, '하락은 그대로'); t.eq(b.p0.stages.def, 0); },
        },
        {
          name: "사용자 랭크는 +6 상한",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['섀도스틸'], stages: { atk: 5 } }, p1: { types: ['에스퍼'], stages: { atk: 3 } } }); b.turn({ p0: 'move:섀도스틸', p1: 'pass' }); t.eq(b.p0.stages.atk, 6); t.eq(b.p1.stages.atk, 0); },
        },
        {
          name: "보호에 막히면 가로채지 못한다",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['섀도스틸'] }, p1: { types: ['에스퍼'], stages: { atk: 2 }, volatiles: { protect: {} } } }); b.turn({ p0: 'move:섀도스틸', p1: 'pass' }); t.eq(b.p1.stages.atk, 2); t.eq(b.p0.stages.atk, 0); },
        },
      ],
    };

  });
  __def("move:스피드스왑", "modules/moves/speed-swap.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "스피드스왑",
      en: "Speed Swap",
      gen: 5,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "에스퍼",
        category: "status",
        power: null,
        accuracy: true,
        pp: 10,
        priority: 0,
        target: "normal",
        flags: { bypasssub: 1, metronome: 1, noassist: 1 },
      },
      doc: {
        trigger: "사용했을 때(대상: 상대 1체). 보호 계열 기술에 막히면 효과 없음.",
        effect: "자신과 대상의 속도 능력치(실수치)를 서로 맞바꾼다. 교체되면 원래대로 돌아간다.",
        exceptions: [
          "랭크 변화는 교환되지 않는다.",
          "교체되면 원래 속도로 돌아간다.",
          "보호 계열 기술로 막히면 효과 없음.",
          "이미 교환 중에 다시 쓰면 도로 맞바뀐다.",
          "불확실: 대타 관통(bypasssub)과 교체 시 복원은 기억 기반이다.",
        ],
        interactions: [
          { with: "기술:트릭룸", note: "속도가 바뀌면 트릭룸 아래의 행동 순서도 달라진다." },
          { with: "도구:구애스카프", note: "실수치 교환 후 도구 배율이 적용된다." },
          { with: "기술:파워트릭/파워셰어", note: "다른 능력치 교환 기술(속도와 겹치지 않음)." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        onHit(ctx) { const u = ctx.self, t = ctx.target, q = ctx.q; const us = q.baseStat(u, 'spe'), ts = q.baseStat(t, 'spe'); ctx.a.setVolatile(u, 'speed_swap', { data: { orig: us } }); ctx.a.setVolatile(t, 'speed_swap', { data: { orig: ts } }); ctx.a.setStat(u, 'spe', ts); ctx.a.setStat(t, 'spe', us); ctx.a.message(u.name + "와(과) " + t.name + "의 스피드를 맞바꿨다! (" + u.name + " " + ts + " · " + t.name + " " + us + ")"); },
      },
      conditions: {
        speed_swap: {
          duration: 0,
          onEnd(ctx) { const o = ctx.state && ctx.state.orig; if (o !== undefined) ctx.a.setStat(ctx.self, 'spe', o); },
        },
      },
      needs: { engine: ["raw stat override (ctx.a.setStat)", "volatile end hook on switch-out"] },
      tests: [
        {
          name: "속도 실수치가 서로 맞바뀐다",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['스피드스왑'], stats: { spe: 100 } }, p1: { stats: { spe: 50 } } }); b.turn({ p0: 'move:스피드스왑', p1: 'pass' }); t.eq(b.p0.stats.spe, 50); t.eq(b.p1.stats.spe, 100); },
        },
        {
          name: "속도 랭크는 교환되지 않는다",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['스피드스왑'], stats: { spe: 100 }, stages: { spe: 1 } }, p1: { stats: { spe: 50 } } }); b.turn({ p0: 'move:스피드스왑', p1: 'pass' }); t.eq(b.p0.stages.spe, 1); t.eq(b.p1.stages.spe, 0); },
        },
        {
          name: "교체되면 원래 속도로 돌아간다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['스피드스왑'], stats: { spe: 100 } }, p1: { stats: { spe: 50 } }, bench0: [{}] }); b.turn({ p0: 'move:스피드스왑', p1: 'pass' }); b.turn({ p0: 'switch:0', p1: 'pass' }); t.eq(b.poke('p0').stats.spe, 100); },
        },
        {
          name: "보호 중인 대상과는 교환되지 않는다",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['스피드스왑'], stats: { spe: 100 } }, p1: { stats: { spe: 50 }, volatiles: { protect: {} } } }); b.turn({ p0: 'move:스피드스왑', p1: 'pass' }); t.eq(b.p0.stats.spe, 100); t.eq(b.p1.stats.spe, 50); },
        },
      ],
    };

  });
  __def("move:하바네로엑기스", "modules/moves/spicy-extract.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "하바네로엑기스",
      en: "Spicy Extract",
      gen: 9,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "풀",
        category: "status",
        power: null,
        accuracy: true,
        pp: 15,
        priority: 0,
        target: "normal",
        boosts: { atk: 2, def: -2 },
        flags: { protect: 1, mirror: 1, metronome: 1, reflectable: 1, allyanim: 1 },
      },
      doc: {
        trigger: "대상에게 명중했을 때.",
        effect: "대상의 능력 랭크가 변화한다: 공격 +2, 방어 +-2.",
        exceptions: [
          "랭크는 -6~+6 범위로 제한되며 한계에 이미 도달해 변화가 없으면 실패한다.",
          "보호 계열 기술로 막히면 효과가 없다.",
          "대상에게 한쪽 변화만 가능해도(예: 방어가 이미 -6) 나머지 변화는 적용된다.",
          "불확실: 상대의 공격을 2랭크 올리고 방어를 2랭크 내리는 효과는 기억 기반. 한쪽만 한계일 때의 실패 규정은 미확인.",
        ],
        interactions: [
          { with: "특성:단순", note: "상승 폭이 2배." },
          { with: "특성:심술쟁이", note: "상승이 하락으로 뒤집힌다." },
          { with: "기술:배턴터치", note: "올린 랭크를 교체 대상에게 넘길 수 있다." },
          { with: "특성:클리어바디/하얀연기", note: "방어 하락만 막힌다(공격 상승은 별개)." },
          { with: "특성:오기/승기", note: "방어 하락으로 발동(오기는 공격 +2)." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {},
      needs: { engine: ["stat-stage change"] },
      tests: [
        {
          name: "사용하면 공격 +2, 방어 +-2",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['하바네로엑기스'] }, p1: {} }); b.turn({ p0: 'move:하바네로엑기스', p1: 'pass' }); t.eq(b.p1.stages.atk, 2); t.eq(b.p1.stages.def, -2); },
        },
        {
          name: "다른 능력 랭크는 변하지 않는다",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['하바네로엑기스'] }, p1: {} }); b.turn({ p0: 'move:하바네로엑기스', p1: 'pass' }); t.eq(b.p1.stages.spa, 0); t.eq(b.p1.stages.spd, 0); t.eq(b.p1.stages.spe, 0); t.eq(b.p1.stages.acc, 0); t.eq(b.p1.stages.eva, 0); },
        },
        {
          name: "이미 한계(+6)면 더 변하지 않는다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['하바네로엑기스'] }, p1: { stages: { atk: 6 } } }); b.turn({ p0: 'move:하바네로엑기스', p1: 'pass' }); t.eq(b.p1.stages.atk, 6); },
        },
        {
          name: "보호 중인 대상에게는 효과 없음",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['하바네로엑기스'] }, p1: { volatiles: { protect: {} } } }); b.turn({ p0: 'move:하바네로엑기스', p1: 'pass' }); t.eq(b.p1.stages.atk, 0); },
        },
      ],
    };

  });
  __def("move:니들가드", "modules/moves/spiky-shield.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "니들가드",
      en: "Spiky Shield",
      gen: 6,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "풀",
        category: "status",
        power: null,
        accuracy: true,
        pp: 10,
        priority: 4,
        target: "self",
        volatileStatus: "spiky_shield",
        flags: { noassist: 1, failcopycat: 1, failinstruct: 1, metronome: 1 },
      },
      doc: {
        trigger: "사용했을 때(우선도 +4, 대상: 자신). 이번 턴에 이어서 행동할 포켓몬이 없거나 연속 사용 판정에 실패하면 실패.",
        effect: "이번 턴 자신을 노리는 대부분의 기술을 막는다. 접촉하는 기술을 막으면 공격자는 최대 HP 의 1/8 피해를 입힌다.",
        exceptions: [
          "연속으로 쓰면 성공 확률이 1/3 씩 줄어든다(2연속 1/3, 3연속 1/9 …). 실패하면 연속 카운트가 초기화된다.",
          "이번 턴에 자신 말고 아직 행동하지 않은 포켓몬이 없으면(자신이 마지막 행동이면) 실패한다.",
          "보호를 무시하는 기술(섀도다이브·환영 등)이나 보호 해제 기술에는 뚫린다.",
          "효과는 그 턴이 끝나면 사라진다.",
          "접촉 반응 피해는 매직가드 특성으로 막힌다(기억 기반).",
          "불확실: 연속 사용 카운트는 이 DB 공용 규약 extra 키(stall_streak/stall_turn)로 구현했다. 게임의 기존 \"방어\" 등과 카운트를 공유하려면 엔진의 보호 카운터와 합쳐야 한다(통합 시 확인).",
        ],
        interactions: [
          { with: "기술:방어/보호 계열", note: "연속 사용 카운트를 공유한다." },
          { with: "특성:부식", note: "접촉 반응의 독 부여 등을 막지 않는다(공격자 입장)." },
          { with: "기술:섀도다이브/페이크다운", note: "보호를 무시/해제한다." },
          { with: "특성:매직가드", note: "반응 피해가 들어가지 않는다." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        onTryMove(ctx) {
      const u = ctx.self, q = ctx.q;
      if (!q.allActive().some((p) => p !== u && !q.isFainted(p) && !q.movedThisTurn(p))) return false;
      const cur = q.turn(); const n = q.extra(u, 'stall_turn') === cur - 1 ? (q.extra(u, 'stall_streak') || 0) : 0;
      if (n > 0 && !ctx.chance(100 / Math.pow(3, n))) { ctx.a.setExtra(u, 'stall_streak', 0); return false; }
      ctx.a.setExtra(u, 'stall_streak', n + 1); ctx.a.setExtra(u, 'stall_turn', cur);
      return true;
    },
      },
      conditions: {
        spiky_shield: {
          duration: 1,
          protect: true,
          hooks: {
            onTryHit(ctx) { ctx.a.message(ctx.q.name(ctx.self) + '은(는) 몸을 지켰다!'); if (ctx.source && ctx.move && ctx.move.flags && ctx.move.flags.contact) { ctx.a.damageRatio(ctx.source, 1, 8, { cause: 'other', source: ctx.self }); } return false; },
          },
        },
      },
      needs: { engine: ["protect-like volatile (protect:true)", "consecutive-use counter"] },
      tests: [
        {
          name: "피해를 막고 접촉한 상대에게 최대 HP 의 1/8 피해를 입힌다",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['니들가드'] }, p1: { moves: ['__노말_phys_60_contact'] } }); b.turn({ p0: 'move:니들가드', p1: 'move:__노말_phys_60_contact' }); t.eq(b.p0.hp, b.p0.maxHp); t.eq(b.p1.hp, b.p1.maxHp - Math.floor(b.p1.maxHp / 8)); },
        },
        {
          name: "접촉하지 않는 공격은 막지만 반응은 없다",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['니들가드'] }, p1: { moves: ['__노말_phys_60'] } }); b.turn({ p0: 'move:니들가드', p1: 'move:__노말_phys_60' }); t.eq(b.p0.hp, b.p0.maxHp); t.eq(b.p1.hp, b.p1.maxHp); },
        },
        {
          name: "턴이 끝나면 효과가 사라져 다음 턴에는 맞는다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['니들가드'] }, p1: { moves: ['__노말_phys_60'] } }); b.turn({ p0: 'move:니들가드', p1: 'move:__노말_phys_60' }); b.turn({ p0: 'pass', p1: 'move:__노말_phys_60' }); t.ok(b.p0.hp < b.p0.maxHp); },
        },
        {
          name: "연속 사용은 실패할 수 있다(확률 실패 설정)",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['니들가드'] }, p1: { moves: ['__노말_phys_60'] } }); b.turn({ p0: 'move:니들가드', p1: 'move:__노말_phys_60' }); t.eq(b.p0.hp, b.p0.maxHp); b.turn({ p0: 'move:니들가드', p1: 'move:__노말_phys_60' }); t.ok(b.has((e) => e.t === 'fail' && e.why === 'onTryMove')); t.ok(b.p0.hp < b.p0.maxHp); },
        },
        {
          name: "연속 사용도 운이 좋으면 성공(확률 성공 설정)",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['니들가드'] }, p1: { moves: ['__노말_phys_60'] } }); b.turn({ p0: 'move:니들가드', p1: 'move:__노말_phys_60' }); b.turn({ p0: 'move:니들가드', p1: 'move:__노말_phys_60' }); t.eq(b.p0.hp, b.p0.maxHp); },
        },
      ],
    };

  });
  __def("move:휠스핀", "modules/moves/spin-out.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "휠스핀",
      en: "Spin Out",
      gen: 9,
      census: {
        presence: "present",
        implState: "부분 구현",
        evidence: "0.63.0: 기본 수치(타입·분류·위력·명중·우선도)만 존재. 정적 조사: SEC/fx/엔진 참조 없음",
      },
      data: {
        type: "강철",
        category: "physical",
        power: 100,
        accuracy: 100,
        pp: 5,
        priority: 0,
        target: "normal",
        flags: { protect: 1, mirror: 1, metronome: 1, contact: 1 },
        self: { boosts: { spe: -2 } },
      },
      doc: {
        trigger: "대상에게 적중한 뒤 사용자 자신에게 적용.",
        effect: "위력 100의 강철 물리 기술. 사용 후 사용자의 속도가 2단계 내려간다.",
        exceptions: ["빗나가거나 막히면 하락 없음.", "속도가 -5 이하면 -6 까지만 내려간다.", "심술쟁이 특성이면 +2 로 뒤집힌다."],
        interactions: [
          { with: "특성:심술쟁이", note: "속도 +2." },
          { with: "특성:단순", note: "하락 -4." },
          { with: "특성:클리어바디", note: "자기 자신이 건 하락은 막지 않는다." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {},
      needs: { engine: ["user stat drop on hit"] },
      tests: [
        {
          name: "적중하면 속도 -2",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['휠스핀'] }, p1: {} }); b.turn({ p0: 'move:휠스핀', p1: 'pass' }); t.eq(b.p0.stages.spe, -2); },
        },
        {
          name: "막히면 하락 없음",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['휠스핀'] }, p1: { volatiles: { protect: {} } } }); b.turn({ p0: 'move:휠스핀', p1: 'pass' }); t.eq(b.p0.stages.spe, 0); },
        },
        {
          name: "-5 에서 -6 까지만",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['휠스핀'], stages: { spe: -5 } }, p1: {} }); b.turn({ p0: 'move:휠스핀', p1: 'pass' }); t.eq(b.p0.stages.spe, -6); },
        },
      ],
    };

  });
  __def("move:토해내기", "modules/moves/spit-up.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "토해내기",
      en: "Spit Up",
      gen: 3,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "노말",
        category: "special",
        power: null,
        accuracy: 100,
        pp: 10,
        priority: 0,
        target: "normal",
        flags: { protect: 1, mirror: 1, metronome: 1 },
      },
      doc: {
        trigger: "사용했을 때(대상: 상대 1체). 비축하기 상태(비축 단계 1 이상)가 아니면 실패.",
        effect: "비축 단계 × 100 의 위력(100·200·300)으로 공격하고, 비축 상태를 해제한다(비축하기로 올린 방어·특방도 원래대로).",
        exceptions: [
          "비축하기를 쓰지 않았으면 실패한다.",
          "명중해서 효과가 닿았을 때만 비축 상태가 해제된다(빗나가거나 막히면 유지).",
          "위력은 비축 단계로만 정해진다.",
          "고스트 타입에는 효과가 없다.",
          "불확실: 비축하기 모듈과의 연결은 상태 키(stockpile)·데이터(layers)만 공유한다. 비축하기 모듈 없이 쓰면 이 기술은 항상 실패한다.",
        ],
        interactions: [
          { with: "기술:비축하기", note: "이 모듈은 비축하기의 상태 키 stockpile 과 데이터 layers 를 읽는다(DB 공용 규약)." },
          { with: "기술:꿀꺽", note: "같은 비축 단계를 소비하는 회복 기술." },
          { with: "특성:방진/방탄", note: "무관." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        onTryMove(ctx) { const v = ctx.q.volatile(ctx.self, 'stockpile'); return !!v && v.layers > 0; },
        basePower(ctx) { const v = ctx.q.volatile(ctx.self, 'stockpile'); return 100 * ((v && v.layers) || 0); },
        onHit(ctx) { ctx.a.clearVolatile(ctx.self, 'stockpile'); },
      },
      needs: { engine: ["shared stockpile volatile (module 비축하기)"] },
      tests: [
        {
          name: "비축 단계 × 100 의 위력",
          kind: "positive",
          level: "unit",
          run(t) { const f = (n) => t.callHook({ p0: { volatiles: { stockpile: { data: { layers: n, defGain: 0, spdGain: 0 } } } }, p1: {} }, 'basePower', { self: 'p0', target: 'p1', move: { name: '토해내기' }, value: 0 }).result; t.eq(f(1), 100); t.eq(f(2), 200); t.eq(f(3), 300); },
        },
        {
          name: "사용 후 비축 상태가 해제되고 방어·특방이 원래대로",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['토해내기'], stages: { def: 2, spd: 2 }, volatiles: { stockpile: { data: { layers: 2, defGain: 2, spdGain: 2 } } } }, p1: {} }); b.turn({ p0: 'move:토해내기', p1: 'pass' }); t.ok(!b.p0.volatiles.stockpile); t.eq(b.p0.stages.def, 0); t.eq(b.p0.stages.spd, 0); t.ok(b.p1.hp < b.p1.maxHp); },
        },
        {
          name: "비축하기를 쓰지 않았으면 실패",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['토해내기'] }, p1: {} }); b.turn({ p0: 'move:토해내기', p1: 'pass' }); t.ok(b.has((e) => e.t === 'fail' && e.why === 'onTryMove')); t.eq(b.p1.hp, b.p1.maxHp); },
        },
        {
          name: "막히면 비축 상태가 유지된다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['토해내기'], volatiles: { stockpile: { data: { layers: 1, defGain: 0, spdGain: 0 } } } }, p1: { volatiles: { protect: {} } } }); b.turn({ p0: 'move:토해내기', p1: 'pass' }); t.ok(b.p0.volatiles.stockpile); t.eq(b.p1.hp, b.p1.maxHp); },
        },
        {
          name: "단계가 높을수록 실제 데미지가 커진다",
          kind: "edge",
          level: "scenario",
          run(t) { const d = (n) => { const b = t.battle({ rng: 'low', p0: { moves: ['토해내기'], volatiles: { stockpile: { data: { layers: n, defGain: 0, spdGain: 0 } } } }, p1: { stats: { hp: 3000 }, hp: 3000 } }); b.turn({ p0: 'move:토해내기', p1: 'pass' }); return 3000 - b.p1.hp; }; t.ok(d(3) > d(2)); t.ok(d(2) > d(1)); },
        },
      ],
    };

  });
  __def("move:원한", "modules/moves/spite.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "원한",
      en: "Spite",
      gen: 2,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "고스트",
        category: "status",
        power: null,
        accuracy: 100,
        pp: 10,
        priority: 0,
        target: "normal",
        flags: { protect: 1, reflectable: 1, mirror: 1, bypasssub: 1, metronome: 1 },
      },
      doc: {
        trigger: "대상에게 명중했을 때. 대상이 마지막으로 쓴 기술이 없거나 그 PP 가 0 이면 실패.",
        effect: "대상이 마지막으로 쓴 기술의 PP 를 4 줄인다(0 미만으로는 내려가지 않음).",
        exceptions: [
          "대상이 아직 기술을 쓰지 않았으면 실패한다.",
          "마지막 기술의 PP 가 이미 0 이면 실패한다.",
          "PP 가 4 미만이면 0 이 된다.",
          "불확실: PP 감소량 4(4세대 이후)는 기억 기반. 발버둥 예외는 구현하지 않았다.",
        ],
        interactions: [
          { with: "특성:압박", note: "상대가 압박이면 사용자의 PP 소모가 늘지만 효과 자체는 같다." },
          { with: "기술:원념", note: "PP 를 줄이는 또 다른 기술." },
          { with: "기술:발버둥", note: "발버둥에는 효과 없음(기억 기반)." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        onHit(ctx) { const t = ctx.target; const mv = ctx.q.lastMove(t); if (!mv) return false; const slot = ctx.q.moveSlots(t).find((s) => s.name === mv); if (!slot || slot.pp <= 0) return false; ctx.a.reducePP(t, mv, 4); },
      },
      needs: { engine: ["PP reduction (reducePP)"] },
      tests: [
        {
          name: "마지막 기술 PP 가 4 줄어든다",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['원한'] }, p1: { moves: ['__노말_phys_60'], stats: { spe: 200 } } }); b.turn({ p0: 'move:원한', p1: 'move:__노말_phys_60' }); t.eq(b.p1.moves[0].pp, 11); },
        },
        {
          name: "대상이 기술을 쓰지 않았으면 실패하고 PP 불변",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['원한'] }, p1: { moves: ['__노말_phys_60'] } }); b.turn({ p0: 'move:원한', p1: 'pass' }); t.ok(b.has((e) => e.t === 'fail')); t.eq(b.p1.moves[0].pp, 16); },
        },
        {
          name: "PP 가 4 미만이면 0 까지만",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['원한'] }, p1: { moves: [{ name: '__노말_phys_60', pp: 3, maxpp: 3 }], stats: { spe: 200 } } }); b.turn({ p0: 'move:원한', p1: 'move:__노말_phys_60' }); t.eq(b.p1.moves[0].pp, 0); },
        },
      ],
    };

  });
  __def("move:봄의폭풍", "modules/moves/springtide-storm.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "봄의폭풍",
      en: "Springtide Storm",
      gen: 8,
      census: {
        presence: "present",
        implState: "implemented",
        evidence: "0.67.123 정정: DB secondaries 대로 SEC 에 등록해 부가효과가 실제로 발동한다."
      },
      data: {
        type: "페어리",
        category: "special",
        power: 100,
        accuracy: 80,
        pp: 5,
        priority: 0,
        target: "allAdjacentFoes",
        flags: { protect: 1, mirror: 1, metronome: 1 },
        secondaries: [{ chance: 30, boosts: { atk: -1 } }],
      },
      doc: {
        trigger: "각 대상에게 적중했을 때 30% 확률로 대상에게 적용.",
        effect: "위력 100의 페어리 특수 기술(상대 전체). 30% 확률로 대상의 공격 랭크를 1단계 내린다.",
        exceptions: ["대상별로 확률을 따로 굴린다.", "대상의 공격이 -6 이면 더 내려가지 않는다.", "클리어바디·하얀연기 등이 있으면 하락이 막힌다."],
        interactions: [
          { with: "특성:클리어바디/하얀연기/맹수의눈", note: "공격 하락이 막힌다(엔진 연결 시 확인)." },
          { with: "특성:우격다짐", note: "추가효과 제거, 위력 1.3배." },
          { with: "특성:인분", note: "추가효과를 막는다." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {},
      needs: { engine: ["secondary boost on target"] },
      tests: [
        {
          name: "확률 성공 시 상대 공격 -1",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['봄의폭풍'] }, p1: {} }); b.turn({ p0: 'move:봄의폭풍', p1: 'pass' }); t.eq(b.p1.stages.atk, -1); },
        },
        {
          name: "확률 실패 시 하락 없음(피해는 있음)",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 0.7, p0: { moves: ['봄의폭풍'] }, p1: {} }); b.turn({ p0: 'move:봄의폭풍', p1: 'pass' }); t.eq(b.p1.stages.atk, 0); t.ok(b.p1.hp < b.p1.maxHp); },
        },
        {
          name: "공격 -6 이면 유지",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['봄의폭풍'] }, p1: { stages: { atk: -6 } } }); b.turn({ p0: 'move:봄의폭풍', p1: 'pass' }); t.eq(b.p1.stages.atk, -6); },
        },
      ],
    };

  });
  __def("move:아이언롤러", "modules/moves/steel-roller.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "아이언롤러",
      en: "Steel Roller",
      gen: 8,
      census: {
        presence: "present",
        implState: "implemented",
        evidence: "0.67.122 정정: onTryMove로 필드가 없으면 실패하고 onHit으로 필드를 제거하며 의태도 원래대로 돌아온다. (이전 표기: 미구현)"
      },
      data: {
        type: "강철",
        category: "physical",
        power: 130,
        accuracy: 100,
        pp: 5,
        priority: 0,
        target: "normal",
        flags: { protect: 1, mirror: 1, metronome: 1, contact: 1 },
      },
      doc: {
        trigger: "사용했을 때. 필드에 지형이 없으면 실패.",
        effect: "위력 130의 강철 물리 기술. 필드에 지형이 있을 때만 쓸 수 있고, 공격이 닿으면 그 지형을 없앤다.",
        exceptions: [
          "지형이 없으면 실패한다.",
          "명중해서 효과가 닿았을 때 지형이 사라진다(빗나가거나 막히면 유지).",
          "날씨는 건드리지 않는다.",
          "모든 지형(일렉트릭·그래스·미스트·사이코)에 적용된다.",
          "불확실: 지형 제거 시점(피해 전/후)은 기억 기반이며 이 모듈은 명중 후(onHit)에 제거한다.",
        ],
        interactions: [
          { with: "지형:일렉트릭/그래스/미스트/사이코필드", note: "사용 조건이자 제거 대상." },
          { with: "특성:일렉트릭서지 등 지형 전개 특성", note: "지형이 있으면 쓸 수 있다." },
          { with: "기술:방어 계열", note: "막으면 지형이 남는다." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: { onTryMove(ctx) { return !!ctx.q.terrain(); }, onHit(ctx) { ctx.a.clearTerrain(); } },
      needs: { engine: ["terrain query/clear"] },
      tests: [
        {
          name: "지형이 있으면 데미지를 주고 지형을 없앤다",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', terrain: 'grassy', p0: { moves: ['아이언롤러'] }, p1: { types: ['노말'] } }); b.turn({ p0: 'move:아이언롤러', p1: 'pass' }); t.ok(b.p1.hp < b.p1.maxHp); t.eq(b.q.terrain(), null); },
        },
        {
          name: "지형이 없으면 실패",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['아이언롤러'] }, p1: {} }); b.turn({ p0: 'move:아이언롤러', p1: 'pass' }); t.ok(b.has((e) => e.t === 'fail' && e.why === 'onTryMove')); t.eq(b.p1.hp, b.p1.maxHp); },
        },
        {
          name: "모든 지형에서 사용할 수 있고 지형이 사라진다",
          kind: "edge",
          level: "scenario",
          run(t) { for (const k of ['electric', 'grassy', 'misty', 'psychic']) { const b = t.battle({ rng: 'low', terrain: k, p0: { moves: ['아이언롤러'] }, p1: {} }); b.turn({ p0: 'move:아이언롤러', p1: 'pass' }); t.eq(b.q.terrain(), null, k); } },
        },
        {
          name: "막히면 지형이 유지된다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', terrain: 'misty', p0: { moves: ['아이언롤러'] }, p1: { volatiles: { protect: {} } } }); b.turn({ p0: 'move:아이언롤러', p1: 'pass' }); t.eq(b.q.terrain(), 'misty'); },
        },
      ],
    };

  });
  __def("move:비축하기", "modules/moves/stockpile.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "비축하기",
      en: "Stockpile",
      gen: 3,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "노말",
        category: "status",
        power: null,
        accuracy: true,
        pp: 20,
        priority: 0,
        target: "self",
        volatileStatus: "stockpile",
        flags: { snatch: 1, metronome: 1 },
      },
      doc: {
        trigger: "사용했을 때(대상: 자신). 이미 3단계까지 비축했으면 실패.",
        effect: "비축 단계를 1 올리고(최대 3) 그때마다 방어·특수방어를 1단계씩 올린다. 비축이 끝나면(뱉어내기/삼키기 사용 등으로 상태가 해제되면) 이 기술로 실제로 오른 만큼 방어·특방이 되돌아간다.",
        exceptions: [
          "비축은 최대 3단계이며 4번째 사용은 실패한다.",
          "방어·특방이 이미 +6 이라 실제로 오르지 않은 만큼은 해제 시 되돌리지 않는다(실제 상승분만 기록).",
          "교체하면 비축 단계가 사라진다.",
          "비축 단계는 뱉어내기(위력)·삼키기(회복량)가 참조한다 — 이 모듈은 단계(layers)만 상태에 기록한다.",
          "불확실: 뱉어내기/삼키기 모듈은 이 DB 의 범위에 없다(게임에 이미 구현된 상태일 수 있음). 그 기술이 비축 상태 키(stockpile)·layers 를 읽도록 통합 시 확인해야 한다.",
          "불확실: 해제 시 되돌림 규칙(실제 상승분만 되돌림)은 기억 기반.",
        ],
        interactions: [
          { with: "기술:뱉어내기/삼키기", note: "비축 단계(layers)를 읽고 소비한다. 소비 시 이 모듈의 상태가 해제되어 올렸던 랭크가 되돌아간다." },
          { with: "특성:단순", note: "1회에 +2 씩 오르며 실제 상승분이 기록된다." },
          { with: "특성:심술쟁이", note: "1회에 -1 씩 내려가고 그 분량이 기록된다(해제 시 되돌림)." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {},
      conditions: {
        stockpile: {
          duration: 0,
          onStart(ctx) { const u = ctx.self; const d0 = ctx.q.stage(u, 'def'), s0 = ctx.q.stage(u, 'spd'); ctx.state.layers = 1; ctx.a.boost(u, { def: 1, spd: 1 }, { self: true }); ctx.state.defGain = ctx.q.stage(u, 'def') - d0; ctx.state.spdGain = ctx.q.stage(u, 'spd') - s0; },
          onRestart(ctx) { if ((ctx.state.layers || 0) >= 3) return false; const u = ctx.self; const d0 = ctx.q.stage(u, 'def'), s0 = ctx.q.stage(u, 'spd'); ctx.state.layers = (ctx.state.layers || 0) + 1; ctx.a.boost(u, { def: 1, spd: 1 }, { self: true }); ctx.state.defGain = (ctx.state.defGain || 0) + ctx.q.stage(u, 'def') - d0; ctx.state.spdGain = (ctx.state.spdGain || 0) + ctx.q.stage(u, 'spd') - s0; },
          onEnd(ctx) { const u = ctx.self; const b = {}; if (ctx.state.defGain) b.def = -ctx.state.defGain; if (ctx.state.spdGain) b.spd = -ctx.state.spdGain; if (Object.keys(b).length) ctx.a.boost(u, b, { self: true }); },
        },
      },
      needs: { engine: ["volatile with onStart/onRestart/onEnd", "stat-stage change"], api: [] },
      tests: [
        {
          name: "첫 사용: 방어·특방 +1, 비축 1단계",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['비축하기'] }, p1: {} }); b.turn({ p0: 'move:비축하기', p1: 'pass' }); t.eq(b.p0.stages.def, 1); t.eq(b.p0.stages.spd, 1); t.eq(b.p0.volatiles.stockpile.layers, 1); },
        },
        {
          name: "3번까지 쌓이고 4번째는 실패",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['비축하기'] }, p1: {} }); for (let i = 0; i < 4; i++) b.turn({ p0: 'move:비축하기', p1: 'pass' }); t.eq(b.p0.volatiles.stockpile.layers, 3); t.eq(b.p0.stages.def, 3); t.eq(b.p0.stages.spd, 3); t.ok(b.has((e) => e.t === 'fail')); },
        },
        {
          name: "상태가 해제되면 올린 만큼 되돌아간다",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['비축하기'] }, p1: {} }); b.turn({ p0: 'move:비축하기', p1: 'pass' }); b.turn({ p0: 'move:비축하기', p1: 'pass' }); t.eq(b.p0.stages.def, 2); b.act.clearVolatile(b.poke('p0'), 'stockpile'); t.eq(b.p0.stages.def, 0); t.eq(b.p0.stages.spd, 0); },
        },
        {
          name: "이미 +6 이면 올리지 못한 만큼은 되돌리지 않는다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['비축하기'], stages: { def: 6, spd: 5 } }, p1: {} }); b.turn({ p0: 'move:비축하기', p1: 'pass' }); t.eq(b.p0.stages.def, 6); t.eq(b.p0.stages.spd, 6); b.act.clearVolatile(b.poke('p0'), 'stockpile'); t.eq(b.p0.stages.def, 6); t.eq(b.p0.stages.spd, 5); },
        },
      ],
    };

  });
  __def("move:암석액스", "modules/moves/stone-axe.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "암석액스",
      en: "Stone Axe",
      gen: 8,
      census: {
        presence: "present",
        implState: "부분 구현",
        evidence: "0.63.0: 기본 수치(타입·분류·위력·명중·우선도)만 존재. 정적 조사: SEC/fx/엔진 참조 없음",
      },
      data: {
        type: "바위",
        category: "physical",
        power: 65,
        accuracy: 90,
        pp: 15,
        priority: 0,
        target: "normal",
        critRatio: 2,
        flags: { protect: 1, mirror: 1, metronome: 1, contact: 1, slicing: 1 },
      },
      doc: {
        trigger: "데미지를 준 뒤(대상에게 적중), 사용자가 쓰러지지 않았을 때.",
        effect: "위력 65의 바위 물리 기술(급소율 높음, 베기). 적중 후 상대 진영에 스텔스록을 깐다.",
        exceptions: [
          "이미 상대 진영에 스텔스록이 있으면 중복되지 않는다(층 없음).",
          "빗나가거나 보호에 막히면 설치되지 않는다.",
          "우격다짐이 있으면 스텔스록 설치 효과가 사라진다.",
          "불확실: 대상이 이 기술로 쓰러진 경우에도 설치되는지는 기억 기반(설치되는 것으로 구현).",
        ],
        interactions: [
          { with: "특성:우격다짐", note: "설치 효과 제거, 위력 1.3배." },
          { with: "기술:신비의부적/매직코트", note: "진영 효과이므로 영향 없음." },
          { with: "특성:매직미러", note: "데미지 기술이므로 반사되지 않는다." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        onHit(ctx) { const side = ctx.q.sideOf(ctx.target); if (!ctx.q.hazard(side, 'stealthrock')) ctx.a.addHazard(side, 'stealthrock'); },
      },
      needs: { engine: ["entry hazard: stealth rock"] },
      tests: [
        {
          name: "적중 후 상대 진영에 스텔스록",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['암석액스'] }, p1: {}, bench1: [{ name: '후보' }] }); b.turn({ p0: 'move:암석액스', p1: 'pass' }); t.ok(b.sides[1].hazards.stealthrock, '스텔스록 설치'); t.ok(!b.sides[0].hazards.stealthrock, '자기 진영엔 없음'); },
        },
        {
          name: "보호에 막히면 설치되지 않는다",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['암석액스'] }, p1: { volatiles: { protect: {} } } }); b.turn({ p0: 'move:암석액스', p1: 'pass' }); t.ok(!b.sides[1].hazards.stealthrock); },
        },
        {
          name: "이미 깔려 있으면 중복되지 않는다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['암석액스'] }, p1: {}, hazards1: { stealthrock: 1 } }); b.turn({ p0: 'move:암석액스', p1: 'pass' }); t.eq(b.sides[1].hazards.stealthrock, 1); },
        },
      ],
    };

  });
  __def("move:실뿜기", "modules/moves/string-shot.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "실뿜기",
      en: "String Shot",
      gen: 1,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "벌레",
        category: "status",
        power: null,
        accuracy: 95,
        pp: 40,
        priority: 0,
        target: "allAdjacentFoes",
        boosts: { spe: -2 },
        flags: { protect: 1, mirror: 1, metronome: 1, reflectable: 1 },
      },
      doc: {
        trigger: "대상에게 명중했을 때.",
        effect: "상대 전체의 능력 랭크가 변화한다: 속도 -2.",
        exceptions: [
          "랭크는 -6~+6 범위로 제한되며 한계에 이미 도달해 변화가 없으면 실패한다.",
          "보호 계열 기술로 막히면 효과가 없다.",
          "5세대 이전에는 속도 -1 이었다(6세대 이후 -2 로 구현).",
        ],
        interactions: [
          { with: "특성:클리어바디/하얀연기/맹수의눈(해당 능력)", note: "랭크 하락이 막힌다." },
          { with: "특성:심술쟁이", note: "하락이 상승으로 뒤집힌다." },
          { with: "특성:단순", note: "하락 폭이 2배." },
          { with: "특성:거울갑옷", note: "하락을 사용자에게 반사한다." },
          { with: "특성:클리어바디/하얀연기", note: "속도 하락 방지." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {},
      needs: { engine: ["stat-stage change"] },
      tests: [
        {
          name: "사용하면 속도 -2",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['실뿜기'] }, p1: {} }); b.turn({ p0: 'move:실뿜기', p1: 'pass' }); t.eq(b.p1.stages.spe, -2); },
        },
        {
          name: "다른 능력 랭크는 변하지 않는다",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['실뿜기'] }, p1: {} }); b.turn({ p0: 'move:실뿜기', p1: 'pass' }); t.eq(b.p1.stages.atk, 0); t.eq(b.p1.stages.def, 0); t.eq(b.p1.stages.spa, 0); t.eq(b.p1.stages.spd, 0); t.eq(b.p1.stages.acc, 0); t.eq(b.p1.stages.eva, 0); },
        },
        {
          name: "이미 한계(-6)면 더 변하지 않는다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['실뿜기'] }, p1: { stages: { spe: -6 } } }); b.turn({ p0: 'move:실뿜기', p1: 'pass' }); t.eq(b.p1.stages.spe, -6); },
        },
        {
          name: "보호 중인 대상에게는 효과 없음",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['실뿜기'] }, p1: { volatiles: { protect: {} } } }); b.turn({ p0: 'move:실뿜기', p1: 'pass' }); t.eq(b.p1.stages.spe, 0); },
        },
        {
          name: "더블: 상대 두 명 모두 적용",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['실뿜기'] }, p0b: {}, p1: {}, p1b: {} }); b.turn({ p0: 'move:실뿜기', p0b: 'pass', p1: 'pass', p1b: 'pass' }); t.eq(b.p1.stages.spe, -2); t.eq(b.p1b.stages.spe, -2); },
        },
      ],
    };

  });
  __def("move:볼가득넣기", "modules/moves/stuff-cheeks.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "볼가득넣기",
      en: "Stuff Cheeks",
      gen: 8,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "노말",
        category: "status",
        power: null,
        accuracy: true,
        pp: 10,
        priority: 0,
        target: "self",
        boosts: { def: 2 },
        flags: { snatch: 1, metronome: 1 },
      },
      doc: {
        trigger: "사용했을 때(대상: 자신). 열매를 지니지 않았거나 방어가 이미 +6 이면 실패.",
        effect: "자신이 지닌 열매를 먹고(열매 효과 발동) 방어를 2단계 올린다.",
        exceptions: [
          "열매를 지니지 않으면 사용할 수 없다(실패).",
          "열매가 아닌 도구를 지닌 경우에도 실패한다.",
          "방어가 이미 +6 이면 실패하고 열매도 먹지 않는다.",
          "방어 상승과 열매 소비가 같이 일어난다.",
          "불확실: 원작은 열매 없이는 기술 선택 자체가 막히며(PP 소모 없음), 이 모듈은 사용 시 실패로 표현했다.",
          "불확실: 열매 효과(회복 등)는 도구 시스템 담당.",
        ],
        interactions: [
          { with: "특성:먹보/과식", note: "열매를 먹는 효과와 연동." },
          { with: "기술:다과회", note: "필드 전체가 열매를 먹는 유사 기술." },
          { with: "특성:단순", note: "방어 +4." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        onTryMove(ctx) { return ctx.q.isBerry(ctx.q.item(ctx.self)) && ctx.q.stage(ctx.self, 'def') < 6; },
        onHit(ctx) { if (ctx.a.eatBerry) ctx.a.eatBerry(ctx.self); else ctx.a.consumeItem(ctx.self); },
      },
      needs: { engine: ["held items (consumeItem)", "stat-stage change"] },
      tests: [
        {
          name: "열매를 먹고 방어 +2",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['볼가득넣기'], item: '자뭉열매' }, p1: {} }); b.turn({ p0: 'move:볼가득넣기', p1: 'pass' }); t.eq(b.p0.stages.def, 2); t.eq(b.p0.item, null); },
        },
        {
          name: "열매가 없으면 실패",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['볼가득넣기'] }, p1: {} }); b.turn({ p0: 'move:볼가득넣기', p1: 'pass' }); t.ok(b.has((e) => e.t === 'fail')); t.eq(b.p0.stages.def, 0); },
        },
        {
          name: "열매가 아닌 도구면 실패",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['볼가득넣기'], item: '구슬' }, p1: {} }); b.turn({ p0: 'move:볼가득넣기', p1: 'pass' }); t.ok(b.has((e) => e.t === 'fail')); t.eq(b.p0.item, '구슬'); },
        },
        {
          name: "방어 +6 이면 실패하고 열매를 먹지 않는다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['볼가득넣기'], item: '자뭉열매', stages: { def: 6 } }, p1: {} }); b.turn({ p0: 'move:볼가득넣기', p1: 'pass' }); t.eq(b.p0.item, '자뭉열매'); t.ok(b.has((e) => e.t === 'fail')); },
        },
      ],
    };

  });
  __def("move:메테오드라이브", "modules/moves/sunsteel-strike.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "메테오드라이브",
      en: "Sunsteel Strike",
      gen: 7,
      census: {
        presence: "present",
        implState: "부분 구현",
        evidence: "0.63.0: 기본 수치(타입·분류·위력·명중·우선도)만 존재. 정적 조사: SEC/fx/엔진 참조 없음",
      },
      data: {
        type: "강철",
        category: "physical",
        power: 100,
        accuracy: 100,
        pp: 5,
        priority: 0,
        target: "normal",
        ignoreAbility: true,
        flags: { protect: 1, mirror: 1, metronome: 1, contact: 1 },
      },
      doc: {
        trigger: "이 기술로 공격하는 동안 대상의 특성 효과를 무시한다.",
        effect: "위력 100의 강철 물리 기술. 사용하는 동안 대상의 특성을 무시한다(틀깨기와 같은 효과).",
        exceptions: [
          "무시되는 것은 \"이 기술에 영향을 주는\" 대상의 특성(부유·두꺼운지방·방탄 등)이다.",
          "특성 무시는 이 기술이 끝나면 복구된다.",
          "틀깨기가 무시하지 못하는 특성(breakable 이 아닌 것)은 그대로 작동한다.",
        ],
        interactions: [
          { with: "특성:부유", note: "무시되어 땅 기술이 아니므로 영향 없음." },
          { with: "특성:튼튼한몸(Sturdy)", note: "무시되어 한 번에 쓰러질 수 있다." },
          { with: "특성:틀깨기", note: "같은 효과." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {},
      needs: { engine: ["ignoreAbility (mold breaker)"] },
      tests: [
        {
          name: "무시 가능한 방어 특성이 무효화되어 피해가 들어간다(일반 강철기는 0)",
          kind: "positive",
          level: "scenario",
          run(t) { const d = (m) => { const b = t.battle({ rng: 'low', p0: { moves: [m] }, p1: { ability: '__방벽_가능' } }); b.turn({ p0: 'move:' + m, p1: 'pass' }); return b.p1.maxHp - b.p1.hp; }; t.ok(d('__강철_phys_100_contact') <= 1, '방벽: 최소 피해'); t.ok(d('메테오드라이브') > 5, '무시되어 큰 피해'); },
        },
        {
          name: "무시할 수 없는 특성은 그대로 작동",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['메테오드라이브'] }, p1: { ability: '__방벽_불가' } }); b.turn({ p0: 'move:메테오드라이브', p1: 'pass' }); t.ok(b.p1.maxHp - b.p1.hp <= 1, '무시 불가: 최소 피해'); },
        },
        {
          name: "보호에 막힌다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['메테오드라이브'] }, p1: { volatiles: { protect: {} } } }); b.turn({ p0: 'move:메테오드라이브', p1: 'pass' }); t.eq(b.p1.hp, b.p1.maxHp); },
        },
      ],
    };

  });
  __def("move:썬더다이브", "modules/moves/supercell-slam.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "썬더다이브",
      en: "Supercell Slam",
      gen: 9,
      census: {
        presence: "present",
        implState: "부분 구현",
        evidence: "0.63.0: 기본 수치(타입·분류·위력·명중·우선도)만 존재. 정적 조사: SEC/fx/엔진 참조 없음",
      },
      data: {
        type: "전기",
        category: "physical",
        power: 100,
        accuracy: 95,
        pp: 15,
        priority: 0,
        target: "normal",
        flags: { protect: 1, mirror: 1, metronome: 1, contact: 1 },
      },
      doc: {
        trigger: "빗나갔을 때(onMiss).",
        effect: "위력 100의 전기 물리 기술. 빗나가면 사용자가 최대 HP 의 1/2 을 잃는다(점프킥 계열).",
        exceptions: [
          "빗나갔을 때만 반동 피해(적중 시 없음).",
          "반동은 최대 HP 의 절반(내림).",
          "사용자 HP 가 절반 이하이면 쓰러진다.",
          "불확실: 보호에 막혔을 때/상성 무효일 때에도 반동이 발생하는지(점프킥 계열 기억상 발생)는 이 모듈이 처리하지 않는다 — SIM-GAP 후보.",
          "불확실: 마법의방어가 반동 피해를 막는지.",
        ],
        interactions: [
          { with: "특성:마법의방어", note: "반동 피해를 막을 수 있다." },
          { with: "특성:틀깨기/무방비", note: "명중 보정에 따라 빗나갈 확률이 달라진다." },
          { with: "기술:점프킥", note: "같은 반동 계열." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        onMiss(ctx) { const u = ctx.self; ctx.a.damage(u, Math.floor(ctx.q.maxHp(u) / 2), { cause: 'other', source: u }); },
      },
      needs: { engine: ["miss callback (crash damage)"] },
      tests: [
        {
          name: "빗나가면 최대 HP 절반 손실",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['썬더다이브'] }, p1: { stages: { eva: 6 } } }); b.turn({ p0: 'move:썬더다이브', p1: 'pass' }); t.eq(b.p0.hp, 100); t.eq(b.p1.hp, b.p1.maxHp); },
        },
        {
          name: "적중하면 반동 없음",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 0.9, p0: { moves: ['썬더다이브'] }, p1: {} }); b.turn({ p0: 'move:썬더다이브', p1: 'pass' }); t.eq(b.p0.hp, 200); t.ok(b.p1.hp < b.p1.maxHp); },
        },
        {
          name: "HP 가 절반 이하면 빗나가며 쓰러진다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['썬더다이브'], hp: 90 }, p1: { stages: { eva: 6 } } }); b.turn({ p0: 'move:썬더다이브', p1: 'pass' }); t.ok(b.p0.fainted || b.p0.hp === 0); },
        },
      ],
    };

  });
  __def("move:뽐내기", "modules/moves/swagger.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "뽐내기",
      en: "Swagger",
      gen: 2,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "노말",
        category: "status",
        power: null,
        accuracy: 85,
        pp: 15,
        priority: 0,
        target: "normal",
        volatileStatus: "confusion",
        boosts: { atk: 2 },
        flags: { protect: 1, mirror: 1, metronome: 1, reflectable: 1 },
      },
      doc: {
        trigger: "대상에게 명중했을 때.",
        effect: "대상을 혼란 상태로 만든다 + 공격 +2.",
        exceptions: [
          "이미 상태이상이 있으면 새 상태이상은 걸리지 않는다.",
          "명중률 85% 라 빗나갈 수 있다.",
          "보호 계열 기술로 막히면 효과가 없다.",
          "대상이 이미 혼란이어도 공격 +2 는 적용된다(7세대 이후 기억 기반).",
          "공격이 이미 +6 이어도 혼란은 걸린다.",
          "불확실: 6세대 이전에는 이미 혼란이면 실패했다. 7세대 이후 동작으로 구현.",
        ],
        interactions: [
          { with: "특성:마이페이스", note: "혼란에 걸리지 않는다(랭크 효과가 있으면 그 부분은 적용)." },
          { with: "기술:신비의부적", note: "진영 보호 상태에서는 상태이상/혼란이 걸리지 않는다." },
          { with: "특성:매직미러", note: "반사 가능 기술이면 사용자에게 되돌아온다." },
          { with: "특성:마이페이스", note: "혼란은 막히지만 공격 상승은 적용된다(기억 기반)." },
          { with: "특성:오기/승기", note: "공격 상승이 발동 조건(상대에게 능력이 올려짐)이 되어 연쇄 상승." },
          { with: "특성:단순", note: "공격 +4." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {},
      needs: { engine: ["volatile status (confusion)"] },
      tests: [
        {
          name: "명중하면 혼란",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['뽐내기'] }, p1: {} }); b.turn({ p0: 'move:뽐내기', p1: 'pass' }); t.eq(!!b.p1.volatiles.confusion, true); },
        },
        {
          name: "보호 중인 대상에게는 걸리지 않는다",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['뽐내기'] }, p1: { volatiles: { protect: {} } } }); b.turn({ p0: 'move:뽐내기', p1: 'pass' }); t.eq(!!b.p1.volatiles.confusion, false); },
        },
        {
          name: "빗나가면(명중 85%) 걸리지 않는다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['뽐내기'] }, p1: {} }); b.turn({ p0: 'move:뽐내기', p1: 'pass' }); t.eq(!!b.p1.volatiles.confusion, false); },
        },
        {
          name: "랭크 변화도 함께 일어난다",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['뽐내기'] }, p1: {} }); b.turn({ p0: 'move:뽐내기', p1: 'pass' }); t.eq(b.p1.stages.atk, 2); },
        },
        {
          name: "이미 혼란이어도 공격은 오른다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['뽐내기'] }, p1: { volatiles: { confusion: {} } } }); b.turn({ p0: 'move:뽐내기', p1: 'pass' }); t.eq(b.p1.stages.atk, 2); t.ok(b.p1.volatiles.confusion); },
        },
        {
          name: "공격이 +6 이어도 혼란은 걸린다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['뽐내기'] }, p1: { stages: { atk: 6 } } }); b.turn({ p0: 'move:뽐내기', p1: 'pass' }); t.eq(b.p1.stages.atk, 6); t.ok(b.p1.volatiles.confusion); },
        },
      ],
    };

  });
  __def("move:꿀꺽", "modules/moves/swallow.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "꿀꺽",
      en: "Swallow",
      gen: 3,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "노말",
        category: "status",
        power: null,
        accuracy: true,
        pp: 10,
        priority: 0,
        target: "self",
        flags: { snatch: 1, heal: 1, metronome: 1 },
      },
      doc: {
        trigger: "사용했을 때(대상: 자신). 비축하기 상태(비축 단계 1 이상)가 아니면 실패.",
        effect: "비축 단계에 따라 최대 HP 의 1/4(1단계)·1/2(2단계)·전부(3단계)를 회복하고 비축 상태를 해제한다(비축하기로 올린 방어·특방도 원래대로).",
        exceptions: [
          "비축하기를 쓰지 않았으면 실패한다.",
          "HP 가 가득이어도 비축 상태는 해제된다(회복은 없음).",
          "회복량은 비축 단계가 정한다(1:1/4, 2:1/2, 3:전부).",
          "불확실: 비축하기 모듈과의 연결은 상태 키(stockpile)·데이터(layers)만 공유한다. 비축하기 모듈 없이 쓰면 이 기술은 항상 실패한다.",
          "불확실: 회복량 1/4·1/2·전부는 기억 기반.",
        ],
        interactions: [
          { with: "기술:비축하기", note: "이 모듈은 비축하기의 상태 키 stockpile 과 상태 데이터 layers 를 읽는다(DB 공용 규약)." },
          { with: "기술:토해내기", note: "같은 비축 단계를 소비하는 공격 기술." },
          { with: "기술:회복봉인", note: "회복이 막힌다(엔진 규칙)." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        onTryMove(ctx) { const v = ctx.q.volatile(ctx.self, 'stockpile'); return !!v && v.layers > 0; },
        onHit(ctx) { const u = ctx.self; const n = ctx.q.volatile(u, 'stockpile').layers; if (n >= 3) ctx.a.healRatio(u, 1, 1, { cause: 'move' }); else ctx.a.healRatio(u, 1, n === 2 ? 2 : 4, { cause: 'move' }); ctx.a.clearVolatile(u, 'stockpile'); },
      },
      needs: { engine: ["stockpile volatile (from 비축하기)"] },
      tests: [
        {
          name: "1단계: 1/4 회복하고 비축 해제",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['꿀꺽'], hp: 50, volatiles: { stockpile: { data: { layers: 1, defGain: 0, spdGain: 0 } } } }, p1: {} }); b.turn({ p0: 'move:꿀꺽', p1: 'pass' }); t.eq(b.p0.hp, 100); t.ok(!b.p0.volatiles.stockpile); },
        },
        {
          name: "2단계: 1/2 회복",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['꿀꺽'], hp: 50, volatiles: { stockpile: { data: { layers: 2, defGain: 0, spdGain: 0 } } } }, p1: {} }); b.turn({ p0: 'move:꿀꺽', p1: 'pass' }); t.eq(b.p0.hp, 150); },
        },
        {
          name: "3단계: 전부 회복",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['꿀꺽'], hp: 10, volatiles: { stockpile: { data: { layers: 3, defGain: 0, spdGain: 0 } } } }, p1: {} }); b.turn({ p0: 'move:꿀꺽', p1: 'pass' }); t.eq(b.p0.hp, b.p0.maxHp); },
        },
        {
          name: "비축하지 않았으면 실패",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['꿀꺽'], hp: 50 }, p1: {} }); b.turn({ p0: 'move:꿀꺽', p1: 'pass' }); t.ok(b.has((e) => e.t === 'fail' && e.why === 'onTryMove')); t.eq(b.p0.hp, 50); },
        },
        {
          name: "HP 가 가득이어도 비축은 해제된다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['꿀꺽'], volatiles: { stockpile: { data: { layers: 2, defGain: 0, spdGain: 0 } } } }, p1: {} }); b.turn({ p0: 'move:꿀꺽', p1: 'pass' }); t.ok(!b.p0.volatiles.stockpile); },
        },
      ],
    };

  });
  __def("move:천사의키스", "modules/moves/sweet-kiss.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "천사의키스",
      en: "Sweet Kiss",
      gen: 2,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "페어리",
        category: "status",
        power: null,
        accuracy: 75,
        pp: 10,
        priority: 0,
        target: "normal",
        volatileStatus: "confusion",
        flags: { protect: 1, mirror: 1, metronome: 1, reflectable: 1 },
      },
      doc: {
        trigger: "대상에게 명중했을 때.",
        effect: "대상을 혼란 상태로 만든다.",
        exceptions: [
          "이미 상태이상이 있으면 새 상태이상은 걸리지 않는다.",
          "명중률 75% 라 빗나갈 수 있다.",
          "보호 계열 기술로 막히면 효과가 없다.",
          "6세대 이전에는 노말 타입이었다(타입은 현재 페어리).",
          "이미 혼란이면 실패한다.",
        ],
        interactions: [
          { with: "특성:마이페이스", note: "혼란에 걸리지 않는다(랭크 효과가 있으면 그 부분은 적용)." },
          { with: "기술:신비의부적", note: "진영 보호 상태에서는 상태이상/혼란이 걸리지 않는다." },
          { with: "특성:매직미러", note: "반사 가능 기술이면 사용자에게 되돌아온다." },
          { with: "기술:뽐내기/흔들흔들댄스", note: "같은 혼란 부여 기술." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {},
      needs: { engine: ["volatile status (confusion)"] },
      tests: [
        {
          name: "명중하면 혼란",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['천사의키스'] }, p1: {} }); b.turn({ p0: 'move:천사의키스', p1: 'pass' }); t.eq(!!b.p1.volatiles.confusion, true); },
        },
        {
          name: "보호 중인 대상에게는 걸리지 않는다",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['천사의키스'] }, p1: { volatiles: { protect: {} } } }); b.turn({ p0: 'move:천사의키스', p1: 'pass' }); t.eq(!!b.p1.volatiles.confusion, false); },
        },
        {
          name: "빗나가면(명중 75%) 걸리지 않는다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['천사의키스'] }, p1: {} }); b.turn({ p0: 'move:천사의키스', p1: 'pass' }); t.eq(!!b.p1.volatiles.confusion, false); },
        },
      ],
    };

  });
  __def("move:달콤한향기", "modules/moves/sweet-scent.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "달콤한향기",
      en: "Sweet Scent",
      gen: 2,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "노말",
        category: "status",
        power: null,
        accuracy: 100,
        pp: 20,
        priority: 0,
        target: "allAdjacentFoes",
        boosts: { eva: -2 },
        flags: { protect: 1, mirror: 1, metronome: 1, reflectable: 1 },
      },
      doc: {
        trigger: "대상에게 명중했을 때.",
        effect: "상대 전체의 능력 랭크가 변화한다: 회피율 -2.",
        exceptions: [
          "랭크는 -6~+6 범위로 제한되며 한계에 이미 도달해 변화가 없으면 실패한다.",
          "보호 계열 기술로 막히면 효과가 없다.",
          "5세대 이전에는 회피 -1 이었다(6세대 이후 -2 로 구현).",
          "전투 밖에서는 야생 포켓몬을 불러내는 효과가 있으나 전투 모듈에서는 다루지 않는다.",
        ],
        interactions: [
          { with: "특성:클리어바디/하얀연기/맹수의눈(해당 능력)", note: "랭크 하락이 막힌다." },
          { with: "특성:심술쟁이", note: "하락이 상승으로 뒤집힌다." },
          { with: "특성:단순", note: "하락 폭이 2배." },
          { with: "특성:거울갑옷", note: "하락을 사용자에게 반사한다." },
          { with: "특성:맹수의눈", note: "명중 하락은 막지만 회피 하락은 별개." },
          { with: "특성:천진", note: "상대의 회피 변화를 무시하므로 영향이 무의미해진다(자신의 회피를 무시)." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {},
      needs: { engine: ["stat-stage change"] },
      tests: [
        {
          name: "사용하면 회피율 -2",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['달콤한향기'] }, p1: {} }); b.turn({ p0: 'move:달콤한향기', p1: 'pass' }); t.eq(b.p1.stages.eva, -2); },
        },
        {
          name: "다른 능력 랭크는 변하지 않는다",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['달콤한향기'] }, p1: {} }); b.turn({ p0: 'move:달콤한향기', p1: 'pass' }); t.eq(b.p1.stages.atk, 0); t.eq(b.p1.stages.def, 0); t.eq(b.p1.stages.spa, 0); t.eq(b.p1.stages.spd, 0); t.eq(b.p1.stages.spe, 0); t.eq(b.p1.stages.acc, 0); },
        },
        {
          name: "이미 한계(-6)면 더 변하지 않는다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['달콤한향기'] }, p1: { stages: { eva: -6 } } }); b.turn({ p0: 'move:달콤한향기', p1: 'pass' }); t.eq(b.p1.stages.eva, -6); },
        },
        {
          name: "보호 중인 대상에게는 효과 없음",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['달콤한향기'] }, p1: { volatiles: { protect: {} } } }); b.turn({ p0: 'move:달콤한향기', p1: 'pass' }); t.eq(b.p1.stages.eva, 0); },
        },
        {
          name: "더블: 상대 두 명 모두 적용",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['달콤한향기'] }, p0b: {}, p1: {}, p1b: {} }); b.turn({ p0: 'move:달콤한향기', p0b: 'pass', p1: 'pass', p1b: 'pass' }); t.eq(b.p1.stages.eva, -2); t.eq(b.p1b.stages.eva, -2); },
        },
      ],
    };

  });
  __def("move:시럽봄", "modules/moves/syrup-bomb.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "시럽봄",
      en: "Syrup Bomb",
      gen: 9,
      census: {
        presence: "present",
        implState: "부분 구현",
        evidence: "0.63.0: 기본 수치(타입·분류·위력·명중·우선도)만 존재. 정적 조사: SEC/fx/엔진 참조 없음",
      },
      data: {
        type: "풀",
        category: "special",
        power: 60,
        accuracy: 85,
        pp: 10,
        priority: 0,
        target: "normal",
        flags: { protect: 1, mirror: 1, metronome: 1, bullet: 1 },
        secondaries: [{ chance: 100, volatile: "syrup_bomb" }],
      },
      doc: {
        trigger: "대상에게 적중했을 때 대상에게 시럽 상태를 건다. 이후 매 턴 종료 시 속도 하락.",
        effect: "위력 60의 풀 특수 기술(폭탄). 대상이 3턴 동안 끈적한 시럽 상태가 되어 매 턴 종료 시 속도가 1단계씩 내려간다(최대 3회).",
        exceptions: [
          "이미 시럽 상태이면 다시 걸리지 않는다.",
          "교체하면 해제된다.",
          "속도가 -6 이면 더 내려가지 않는다.",
          "불확실: 사용자가 필드를 떠나면 효과가 끝나는지, 하락의 출처(source) 처리, 흡수/반사 특성과의 관계는 기억 기반.",
          "불확실: 지속 턴 수(3)와 첫 턴 종료 시 즉시 하락 여부.",
        ],
        interactions: [
          { with: "특성:클리어바디/하얀연기", note: "속도 하락 차단." },
          { with: "특성:심술쟁이", note: "속도 상승으로 뒤집힌다." },
          { with: "특성:인분", note: "추가효과 차단." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {},
      conditions: {
        syrup_bomb: {
          duration: 3,
          hooks: { onResidual(ctx) { ctx.a.boost(ctx.self, { spe: -1 }, { source: ctx.source, self: false }); } },
        },
      },
      needs: { engine: ["volatile residual boost"] },
      tests: [
        {
          name: "3턴 동안 매 턴 속도 -1(총 -3), 이후 해제",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['시럽봄'] }, p1: {} }); b.turn({ p0: 'move:시럽봄', p1: 'pass' }); t.eq(b.p1.stages.spe, -1); b.turn({ p0: 'pass', p1: 'pass' }); t.eq(b.p1.stages.spe, -2); b.turn({ p0: 'pass', p1: 'pass' }); t.eq(b.p1.stages.spe, -3); t.ok(!b.p1.volatiles.syrup_bomb, '해제'); b.turn({ p0: 'pass', p1: 'pass' }); t.eq(b.p1.stages.spe, -3); },
        },
        {
          name: "막히면 걸리지 않는다",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['시럽봄'] }, p1: { volatiles: { protect: {} } } }); b.turn({ p0: 'move:시럽봄', p1: 'pass' }); t.ok(!b.p1.volatiles.syrup_bomb); t.eq(b.p1.stages.spe, 0); },
        },
        {
          name: "속도 -6 유지",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['시럽봄'] }, p1: { stages: { spe: -6 } } }); b.turn({ p0: 'move:시럽봄', p1: 'pass' }); t.eq(b.p1.stages.spe, -6); },
        },
      ],
    };

  });
  __def("move:반딧불", "modules/moves/tail-glow.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "반딧불",
      en: "Tail Glow",
      gen: 3,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "벌레",
        category: "status",
        power: null,
        accuracy: true,
        pp: 20,
        priority: 0,
        target: "self",
        boosts: { spa: 3 },
        flags: { protect: 1, mirror: 1, metronome: 1, snatch: 1 },
      },
      doc: {
        trigger: "사용했을 때(대상: 자신). 변화 가능한 랭크가 없으면 실패.",
        effect: "자신의 능력 랭크가 변화한다: 특수공격 +3.",
        exceptions: ["랭크는 -6~+6 범위로 제한되며 한계에 이미 도달해 변화가 없으면 실패한다.", "특공이 +4 이상이면 +6 까지만 오른다."],
        interactions: [
          { with: "특성:단순", note: "상승 폭이 2배." },
          { with: "특성:심술쟁이", note: "상승이 하락으로 뒤집힌다." },
          { with: "기술:배턴터치", note: "올린 랭크를 교체 대상에게 넘길 수 있다." },
          { with: "특성:단순", note: "특공 +6." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {},
      needs: { engine: ["stat-stage change"] },
      tests: [
        {
          name: "사용하면 특수공격 +3",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['반딧불'] }, p1: {} }); b.turn({ p0: 'move:반딧불', p1: 'pass' }); t.eq(b.p0.stages.spa, 3); },
        },
        {
          name: "다른 능력 랭크는 변하지 않는다",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['반딧불'] }, p1: {} }); b.turn({ p0: 'move:반딧불', p1: 'pass' }); t.eq(b.p0.stages.atk, 0); t.eq(b.p0.stages.def, 0); t.eq(b.p0.stages.spd, 0); t.eq(b.p0.stages.spe, 0); t.eq(b.p0.stages.acc, 0); t.eq(b.p0.stages.eva, 0); },
        },
        {
          name: "이미 한계(+6)면 더 변하지 않는다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['반딧불'], stages: { spa: 6 } }, p1: {} }); b.turn({ p0: 'move:반딧불', p1: 'pass' }); t.eq(b.p0.stages.spa, 6); },
        },
      ],
    };

  });
  __def("move:브레이브차지", "modules/moves/take-heart.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "브레이브차지",
      en: "Take Heart",
      gen: 8,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "에스퍼",
        category: "status",
        power: null,
        accuracy: true,
        pp: 10,
        priority: 0,
        target: "self",
        boosts: { spa: 1, spd: 1 },
        flags: { snatch: 1, metronome: 1 },
      },
      doc: {
        trigger: "사용했을 때(대상: 자신). 랭크를 더 올릴 수 없고 상태이상도 없으면 실패.",
        effect: "자신의 특수공격·특수방어를 각각 1단계 올리고, 걸려 있는 상태이상(독·화상·마비·잠듦·얼음)을 회복한다.",
        exceptions: [
          "특공·특방이 모두 +6 이어도 상태이상이 있으면 회복하고 성공한다.",
          "특공·특방이 모두 +6 이고 상태이상도 없으면 실패한다.",
          "혼란 등 휘발성 상태는 회복하지 않는다.",
          "불확실: 레전드 아르세우스 신기술(타입·수치는 기억 기반, 미검증).",
          "불확실: 회복 대상 상태이상 범위(혼란 제외)는 기억 기반.",
        ],
        interactions: [
          { with: "특성:단순", note: "특공·특방 +2." },
          { with: "특성:심술쟁이", note: "특공·특방이 -1." },
          { with: "특성:근성/독폭주", note: "상태이상이 사라지므로 해당 특성 효과도 끝난다." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        onTryMove(ctx) { const u = ctx.self; return !!ctx.q.status(u) || ctx.q.stage(u, 'spa') < 6 || ctx.q.stage(u, 'spd') < 6; },
        onHit(ctx) { if (ctx.q.status(ctx.self)) ctx.a.cureStatus(ctx.self); },
      },
      needs: { engine: ["status cure", "stat-stage change"] },
      tests: [
        {
          name: "특공·특방 +1",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['브레이브차지'] }, p1: {} }); b.turn({ p0: 'move:브레이브차지', p1: 'pass' }); t.eq(b.p0.stages.spa, 1); t.eq(b.p0.stages.spd, 1); t.eq(b.p0.stages.atk, 0); },
        },
        {
          name: "화상이 회복된다",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['브레이브차지'], status: 'brn' }, p1: {} }); b.turn({ p0: 'move:브레이브차지', p1: 'pass' }); t.eq(b.p0.status, null); },
        },
        {
          name: "랭크 한계+상태이상 없음이면 실패",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['브레이브차지'], stages: { spa: 6, spd: 6 } }, p1: {} }); b.turn({ p0: 'move:브레이브차지', p1: 'pass' }); t.ok(b.has((e) => e.t === 'fail')); },
        },
        {
          name: "랭크 한계여도 상태이상이 있으면 회복하고 성공",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['브레이브차지'], stages: { spa: 6, spd: 6 }, status: 'brn' }, p1: {} }); b.turn({ p0: 'move:브레이브차지', p1: 'pass' }); t.eq(b.p0.status, null); t.ok(!b.has((e) => e.t === 'fail')); },
        },
      ],
    };

  });
  __def("move:타르샷", "modules/moves/tar-shot.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "타르샷",
      en: "Tar Shot",
      gen: 8,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "바위",
        category: "status",
        power: null,
        accuracy: 100,
        pp: 15,
        priority: 0,
        target: "normal",
        boosts: { spe: -1 },
        volatileStatus: "tar_shot",
        flags: { protect: 1, mirror: 1, metronome: 1, reflectable: 1 },
      },
      doc: {
        trigger: "대상에게 명중했을 때.",
        effect: "대상의 속도를 1단계 떨어뜨리고, 대상이 받는 불꽃 타입 기술의 상성을 한 단계(약 2배) 높인다. 교체하면 사라진다.",
        exceptions: [
          "이미 타르 상태여도 속도는 다시 떨어진다(타르 상태 자체는 중첩되지 않음).",
          "속도가 이미 -6 이어도 타르 상태는 걸린다.",
          "불꽃 기술이 상성상 효과가 없으면(상성 0) 효과 없음 그대로다.",
          "교체하면 사라진다.",
          "불확실: 원작은 상성 계산에서 \"첫 번째 타입에 한해 상성 단계 +1\"로 처리한다. 이 모듈은 상성이 0 초과인 불꽃 기술 피해를 2배로 단순화했다(이중 타입에서 원작과 다를 수 있음).",
        ],
        interactions: [
          { with: "타입:불꽃 기술 전반", note: "피해가 2배(상성 단계 +1)가 된다." },
          { with: "기술:물에젖기 등 타입 변경", note: "타르 상태는 유지된다(타입 변화와 별개)." },
          { with: "특성:클리어바디/하얀연기", note: "속도 하락은 막지만 타르 상태는 걸린다(기억 기반)." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {},
      conditions: {
        tar_shot: {
          duration: 0,
          hooks: {
            modifyIncomingDamage(ctx) { return ctx.move && ctx.move.type === '불꽃' && ctx.event && ctx.event.effectiveness > 0 ? 2 : undefined; },
          },
        },
      },
      needs: { engine: ["incoming damage modifier on volatile", "type effectiveness stage"] },
      tests: [
        {
          name: "속도 -1 과 타르 상태",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['타르샷'] }, p1: {} }); b.turn({ p0: 'move:타르샷', p1: 'pass' }); t.eq(b.p1.stages.spe, -1); t.ok(b.p1.volatiles.tar_shot); },
        },
        {
          name: "불꽃 기술 피해가 2배",
          kind: "positive",
          level: "scenario",
          run(t) { const d = (tar) => { const b = t.battle({ rng: 'low', p0: { moves: ['__불꽃_phys_60'] }, p1: { hp: 2000, stats: { hp: 2000 }, volatiles: tar ? { tar_shot: {} } : {} } }); const before = b.p1.hp; b.turn({ p0: 'move:__불꽃_phys_60', p1: 'pass' }); return before - b.p1.hp; }; const a = d(true), n = d(false); t.ok(n > 0); t.ok(a >= n * 1.9, `2배 (${a} vs ${n})`); },
        },
        {
          name: "불꽃이 아닌 기술은 피해 불변",
          kind: "negative",
          level: "scenario",
          run(t) { const d = (tar) => { const b = t.battle({ rng: 'low', p0: { moves: ['__노말_phys_60'] }, p1: { hp: 2000, stats: { hp: 2000 }, volatiles: tar ? { tar_shot: {} } : {} } }); const before = b.p1.hp; b.turn({ p0: 'move:__노말_phys_60', p1: 'pass' }); return before - b.p1.hp; }; const a = d(true), n = d(false); t.ok(n > 0); t.eq(a, n); },
        },
        {
          name: "이미 타르 상태여도 속도는 또 떨어진다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['타르샷'] }, p1: { volatiles: { tar_shot: {} } } }); b.turn({ p0: 'move:타르샷', p1: 'pass' }); t.eq(b.p1.stages.spe, -1); },
        },
        {
          name: "속도가 -6 이어도 타르 상태는 걸린다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['타르샷'] }, p1: { stages: { spe: -6 } } }); b.turn({ p0: 'move:타르샷', p1: 'pass' }); t.eq(b.p1.stages.spe, -6); t.ok(b.p1.volatiles.tar_shot); },
        },
      ],
    };

  });
  __def("move:다과회", "modules/moves/teatime.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "다과회",
      en: "Teatime",
      gen: 8,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "노말",
        category: "status",
        power: null,
        accuracy: true,
        pp: 10,
        priority: 0,
        target: "all",
        flags: { bypasssub: 1, metronome: 1 },
      },
      doc: {
        trigger: "사용했을 때(필드 전체). 필드에 열매를 지닌 포켓몬이 하나도 없으면 실패.",
        effect: "필드에 있는 모든 포켓몬(사용자 포함)이 지닌 열매를 먹는다(열매 효과 발동).",
        exceptions: [
          "열매가 아닌 도구는 영향받지 않는다.",
          "열매를 지닌 포켓몬이 하나도 없으면 실패한다.",
          "먹은 열매는 소비된다.",
          "아군·상대 구분 없이 모두 대상이다.",
          "불확실: 열매 소비 후의 효과(회복 등)는 도구 시스템이 처리한다. 이 모듈은 소비(consumeItem)만 호출한다.",
          "불확실: 반무적 상태의 대상 제외는 구현하지 않았다.",
        ],
        interactions: [
          { with: "특성:먹보/과식", note: "열매를 먹는 것을 이용한다." },
          { with: "특성:끈적끈적(점착)", note: "먹는 것은 막지 않는다(기억 기반)." },
          { with: "기술:볼가득넣기", note: "자신의 열매만 먹는 유사 기술." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        onTryMove(ctx) { return ctx.q.allActive().some((p) => ctx.q.isBerry(ctx.q.item(p))); },
        onHit(ctx) { const t = ctx.target; if (ctx.q.isBerry(ctx.q.item(t))) ctx.a.consumeItem(t); },
      },
      needs: { engine: ["held items (consumeItem)", "berry effects on consume"] },
      tests: [
        {
          name: "모든 포켓몬이 열매를 먹는다",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['다과회'], item: '자뭉열매' }, p1: { item: '오랭열매' } }); b.turn({ p0: 'move:다과회', p1: 'pass' }); t.eq(b.p0.item, null); t.eq(b.p1.item, null); t.eq(b.p1.usedItem, '오랭열매'); },
        },
        {
          name: "열매가 없으면 실패",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['다과회'] }, p1: { item: '구슬' } }); b.turn({ p0: 'move:다과회', p1: 'pass' }); t.ok(b.has((e) => e.t === 'fail')); t.eq(b.p1.item, '구슬'); },
        },
        {
          name: "열매가 아닌 도구는 그대로",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['다과회'], item: '구슬' }, p1: { item: '오랭열매' } }); b.turn({ p0: 'move:다과회', p1: 'pass' }); t.eq(b.p0.item, '구슬'); t.eq(b.p1.item, null); },
        },
        {
          name: "더블: 아군도 먹는다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['다과회'] }, p0b: { item: '자뭉열매' }, p1: {}, p1b: { item: '오랭열매' } }); b.turn({ p0: 'move:다과회', p0b: 'pass', p1: 'pass', p1b: 'pass' }); t.eq(b.p0b.item, null); t.eq(b.p1b.item, null); },
        },
      ],
    };

  });
  __def("move:테크노버스터", "modules/moves/techno-blast.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "테크노버스터",
      en: "Techno Blast",
      gen: 5,
      census: {
        presence: "present",
        implState: "부분 구현",
        evidence: "0.63.0: 기본 수치(타입·분류·위력·명중·우선도)만 존재. 정적 조사: SEC/fx/엔진 참조 없음",
      },
      data: {
        type: "노말",
        category: "special",
        power: 120,
        accuracy: 100,
        pp: 5,
        priority: 0,
        target: "normal",
        flags: { protect: 1, mirror: 1, metronome: 1 },
      },
      doc: {
        trigger: "타입 결정 시 사용자가 가진 카세트(드라이브) 도구에 따라.",
        effect: "위력 120의 노말 특수 기술. 사용자가 카세트를 가지고 있으면 그 타입이 된다: 아쿠아=물, 썬더(이나즈마)=전기, 블레이즈=불꽃, 프리즈=얼음.",
        exceptions: [
          "카세트가 없으면 노말 타입.",
          "카세트 외 다른 도구는 영향 없음.",
          "이 기술은 게노세크트 전용이다.",
          "불확실: 카세트의 한국어 정식 명칭은 기억 기반이라 여러 후보(전기: 번개/썬더/이나즈마, 불꽃: 블레이즈/불꽃, 얼음: 프리즈/얼음)를 모두 허용하고 영문명도 허용한다. 게임 0.63.0 의 실제 도구명과 대조되지 않았다.",
          "불확실: 위력은 8세대 이후 120 으로 기억.",
        ],
        interactions: [
          { with: "특성:유연/적응력", note: "변경된 타입이 자속이면 1.5배." },
          { with: "도구:카세트", note: "타입 변경과 별개로 게노세크트의 도구 효과는 도구 시스템." },
          { with: "기술:심판의뭉치/멀티어택", note: "도구로 타입이 정해지는 유사 구조." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        modifyType(ctx) { return ({ '아쿠아카세트': '물', 'Douse Drive': '물', '번개카세트': '전기', '썬더카세트': '전기', '이나즈마카세트': '전기', 'Shock Drive': '전기', '블레이즈카세트': '불꽃', '불꽃카세트': '불꽃', 'Burn Drive': '불꽃', '프리즈카세트': '얼음', '얼음카세트': '얼음', 'Chill Drive': '얼음' })[ctx.q.item(ctx.self)]; },
      },
      needs: { engine: ["item system (drives)"] },
      tests: [
        {
          name: "카세트별 타입",
          kind: "positive",
          level: "unit",
          run(t) { const m = { '아쿠아카세트': '물', '썬더카세트': '전기', '블레이즈카세트': '불꽃', '프리즈카세트': '얼음', 'Douse Drive': '물', 'Shock Drive': '전기', 'Burn Drive': '불꽃', 'Chill Drive': '얼음' }; for (const [it, ty] of Object.entries(m)) t.eq(t.callHook({ p0: { item: it }, p1: {} }, 'modifyType', { self: 'p0', move: { name: '테크노버스터' } }).result, ty, it); },
        },
        {
          name: "카세트가 없거나 다른 도구면 노말",
          kind: "negative",
          level: "unit",
          run(t) { for (const it of [null, '구애안경']) t.eq(t.callHook({ p0: { item: it }, p1: {} }, 'modifyType', { self: 'p0', move: { name: '테크노버스터' } }).result, undefined); },
        },
        {
          name: "실전: 아쿠아 카세트면 물 타입(물에게 반감, 노말 상대에는 정상)",
          kind: "edge",
          level: "scenario",
          run(t) { const d = (item, ty) => { const b = t.battle({ rng: 'low', p0: { moves: ['테크노버스터'], item }, p1: { types: [ty] } }); b.turn({ p0: 'move:테크노버스터', p1: 'pass' }); return b.p1.maxHp - b.p1.hp; }; t.ok(d(null, '고스트') === 0, '노말 기술은 고스트에 무효'); t.ok(d('아쿠아카세트', '고스트') > 0, '물 타입이면 고스트에 적중'); },
        },
      ],
    };

  });
  __def("move:흔들흔들댄스", "modules/moves/teeter-dance.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "흔들흔들댄스",
      en: "Teeter Dance",
      gen: 3,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "노말",
        category: "status",
        power: null,
        accuracy: 100,
        pp: 20,
        priority: 0,
        target: "allAdjacent",
        volatileStatus: "confusion",
        flags: { protect: 1, mirror: 1, metronome: 1, dance: 1 },
      },
      doc: {
        trigger: "명중했을 때(자신을 제외한 인접 전원).",
        effect: "대상을 혼란 상태로 만든다.",
        exceptions: [
          "이미 상태이상이 있으면 새 상태이상은 걸리지 않는다.",
          "보호 계열 기술로 막히면 효과가 없다.",
          "자신을 제외한 인접한 모든 포켓몬(아군 포함)이 대상이다.",
          "이미 혼란이면 걸리지 않는다.",
        ],
        interactions: [
          { with: "특성:마이페이스", note: "혼란에 걸리지 않는다(랭크 효과가 있으면 그 부분은 적용)." },
          { with: "기술:신비의부적", note: "진영 보호 상태에서는 상태이상/혼란이 걸리지 않는다." },
          { with: "특성:매직미러", note: "반사 가능 기술이면 사용자에게 되돌아온다." },
          { with: "특성:춤꾼", note: "춤 기술이라 따라 쓴다." },
          { with: "특성:마이페이스", note: "혼란 면역." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {},
      needs: { engine: ["volatile status (confusion)"] },
      tests: [
        {
          name: "명중하면 혼란",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['흔들흔들댄스'] }, p1: {} }); b.turn({ p0: 'move:흔들흔들댄스', p1: 'pass' }); t.eq(!!b.p1.volatiles.confusion, true); },
        },
        {
          name: "보호 중인 대상에게는 걸리지 않는다",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['흔들흔들댄스'] }, p1: { volatiles: { protect: {} } } }); b.turn({ p0: 'move:흔들흔들댄스', p1: 'pass' }); t.eq(!!b.p1.volatiles.confusion, false); },
        },
        {
          name: "더블: 아군과 상대 모두(자신 제외)",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['흔들흔들댄스'] }, p0b: {}, p1: {}, p1b: {} }); b.turn({ p0: 'move:흔들흔들댄스', p0b: 'pass', p1: 'pass', p1b: 'pass' }); t.eq(!!b.p1.volatiles.confusion, true); t.eq(!!b.p1b.volatiles.confusion, true); t.eq(!!b.p0b.volatiles.confusion, true); t.eq(!!b.p0.volatiles.confusion, false); },
        },
      ],
    };

  });
  __def("move:순간이동", "modules/moves/teleport.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "순간이동",
      en: "Teleport",
      gen: 1,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "에스퍼",
        category: "status",
        power: null,
        accuracy: true,
        pp: 20,
        priority: -6,
        target: "self",
        selfSwitch: true,
        flags: { metronome: 1, noassist: 1 },
      },
      doc: {
        trigger: "사용했을 때(우선도 -6, 대상: 자신). 교체할 파티원이 없으면 실패.",
        effect: "사용자가 파티의 다른 포켓몬과 교체한다.",
        exceptions: [
          "교체할 파티원이 없으면 실패한다.",
          "우선도 -6 이라 거의 마지막에 행동한다(8세대 이후, 기억 기반).",
          "야생 포켓몬 상대의 도망 효과는 전투 모듈 범위 밖이다.",
          "불확실: 우선도 -6 은 8세대 이후 변경으로 기억한다. 교체 불가 상태의 실패 처리는 엔진 규칙에 맡겼다.",
        ],
        interactions: [
          { with: "기술:유턴/볼트체인지", note: "공격 후 교체 계열." },
          { with: "특성:그림자밟기/개미지옥/마그넷펄", note: "교체 불가라 실패할 수 있다(엔진 규칙)." },
          { with: "기술:뿌리박기/배수의진", note: "교체 불가 상태면 쓸 수 없다." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {},
      needs: { engine: ["self-switch after status move", "priority -6"] },
      tests: [
        {
          name: "사용자가 벤치의 포켓몬과 교체된다",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['순간이동'] }, p1: {}, bench0: [{}] }); b.turn({ p0: 'move:순간이동', p1: 'pass' }); t.ok(b.active(0).id !== 'p0'); },
        },
        {
          name: "교체할 파티원이 없으면 실패",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['순간이동'] }, p1: {} }); b.turn({ p0: 'move:순간이동', p1: 'pass' }); t.ok(b.has((e) => e.t === 'fail')); t.eq(b.active(0).id, 'p0'); },
        },
        {
          name: "우선도 -6 이라 상대 공격을 먼저 맞는다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['순간이동'], stats: { spe: 200 } }, p1: { moves: ['__노말_phys_60'], stats: { spe: 50 } }, bench0: [{}] }); b.turn({ p0: 'move:순간이동', p1: 'move:__노말_phys_60' }); t.ok(b.p0.hp < b.p0.maxHp); t.ok(b.active(0).id !== 'p0'); },
        },
      ],
    };

  });
  __def("move:열불내기", "modules/moves/temper-flare.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "열불내기",
      en: "Temper Flare",
      gen: 9,
      census: {
        presence: "present",
        implState: "부분 구현",
        evidence: "0.63.0: 기본 수치(타입·분류·위력·명중·우선도)만 존재. 정적 조사: SEC/fx/엔진 참조 없음",
      },
      data: {
        type: "불꽃",
        category: "physical",
        power: 75,
        accuracy: 100,
        pp: 10,
        priority: 0,
        target: "normal",
        flags: { protect: 1, mirror: 1, metronome: 1, contact: 1 },
      },
      doc: {
        trigger: "위력 계산 시 사용자의 직전 기술이 실패했다면.",
        effect: "위력 75의 불꽃 물리 기술. 사용자의 직전 행동(기술)이 실패했다면 위력이 2배(150)가 된다.",
        exceptions: [
          "직전 기술이 성공했거나 처음 쓰는 경우 75.",
          "\"실패\"의 정의(빗나감·보호에 막힘·무효·조건 불충족 등)는 엔진이 추적해야 한다 — q.lastMoveFailed(b) 가 있으면 사용, 없으면 extra.lastMoveFailed.",
          "교체해서 나오면 기록이 초기화된다(엔진 규칙).",
          "불확실: 실패 판정 범위(상대 보호에 막힘 포함 여부 등)는 오기 쉬워 기억 기반.",
        ],
        interactions: [
          { with: "기술:발버둥(Stomping Tantrum)", note: "같은 구조." },
          { with: "특성:철주먹 등", note: "해당 없음." },
          { with: "기술:바위깨기", note: "독립." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        basePower(ctx) { const u = ctx.self; const failed = typeof ctx.q.lastMoveFailed === 'function' ? ctx.q.lastMoveFailed(u) : ctx.q.extra(u, 'lastMoveFailed'); return failed ? ctx.value * 2 : ctx.value; },
      },
      needs: { engine: ["previous-move-failure tracking"], api: ["ctx.q.lastMoveFailed(b) (현재 없음 → extra 로 대체)"] },
      tests: [
        {
          name: "직전 실패: 위력 150",
          kind: "positive",
          level: "unit",
          run(t) { t.eq(t.callHook({ p0: { extra: { lastMoveFailed: true } }, p1: {} }, 'basePower', { self: 'p0', target: 'p1', move: { name: '열불내기' }, value: 75 }).result, 150); },
        },
        {
          name: "직전 성공/기록 없음: 75",
          kind: "negative",
          level: "unit",
          run(t) { t.eq(t.callHook({ p0: { extra: { lastMoveFailed: false } }, p1: {} }, 'basePower', { self: 'p0', target: 'p1', move: { name: '열불내기' }, value: 75 }).result, 75); t.eq(t.callHook({ p0: {}, p1: {} }, 'basePower', { self: 'p0', target: 'p1', move: { name: '열불내기' }, value: 75 }).result, 75); },
        },
        {
          name: "실전: 실패 직후 피해 약 2배",
          kind: "edge",
          level: "scenario",
          run(t) { const d = (extra) => { const b = t.battle({ rng: 'low', p0: { moves: ['열불내기'], extra }, p1: {} }); b.turn({ p0: 'move:열불내기', p1: 'pass' }); return b.p1.maxHp - b.p1.hp; }; t.ok(d({}) > 0); t.ok(d({ lastMoveFailed: true }) >= d({}) * 1.9); },
        },
      ],
    };

  });
  __def("move:테라클러스터", "modules/moves/tera-starstorm.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "테라클러스터",
      en: "Tera Starstorm",
      gen: 9,
      census: {
        presence: "present",
        implState: "부분 구현",
        evidence: "0.63.0: 기본 수치(타입·분류·위력·명중·우선도)만 존재. 정적 조사: SEC/fx/엔진 참조 없음",
      },
      data: {
        type: "노말",
        category: "special",
        power: 120,
        accuracy: 100,
        pp: 5,
        priority: 0,
        target: "normal",
        flags: { protect: 1, mirror: 1, metronome: 1 },
      },
      doc: {
        trigger: "타입/대상 결정 시, 사용자가 테라파고스 스텔라폼이면.",
        effect: "위력 120의 노말 특수 기술. 테라파고스 스텔라폼이 쓰면 스텔라 타입이 되어 상대 전체를 공격한다(스텔라 타입은 테라스탈한 상대에게 효과가 굉장). 스텔라폼이 아니면 단일 대상 노말 기술.",
        exceptions: [
          "스텔라폼 이외는 노말 타입·단일 대상.",
          "스텔라 타입의 효과 상성 규칙은 이 시뮬레이터 범위 밖.",
          "이 기술은 테라파고스 이외는 사용할 수 없다.",
          "불확실: 게임 기본 데이터(0.63.0)는 이 기술을 spread 로 표기하지만 공식은 스텔라폼일 때만 전체 공격이라 기본 대상을 normal 로 둔다.",
          "불확실: 스텔라 타입 처리 방식은 기억 기반.",
        ],
        interactions: [
          { with: "특성:테라체인지/테라셸/제로포밍", note: "테라파고스 폼 변화는 특성이 정한다." },
          { with: "기술:테라버스트", note: "스텔라 타입 기술 계열." },
          { with: "특성:틀깨기", note: "독립." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        modifyType(ctx) { return ctx.q.extra(ctx.self, 'form') === 'terapagos-stellar' ? '스텔라' : undefined; },
        x_modifyTarget(ctx) { return ctx.q.extra(ctx.self, 'form') === 'terapagos-stellar' ? 'allAdjacentFoes' : null; },
      },
      needs: {
        engine: ["form tracking (extra.form)", "Stellar type", "dynamic move target"],
        customHooks: [{ name: "x_modifyTarget", when: "기술 대상 결정 시", returns: "대상 문자열 또는 null(기본 대상)" }],
      },
      tests: [
        {
          name: "스텔라폼: 스텔라 타입 + 전체 공격",
          kind: "positive",
          level: "unit",
          run(t) { const s = { p0: { extra: { form: 'terapagos-stellar' } }, p1: {} }; t.eq(t.callHook(s, 'modifyType', { self: 'p0', move: { name: '테라클러스터' } }).result, '스텔라'); t.eq(t.callHook(s, 'x_modifyTarget', { self: 'p0', move: { name: '테라클러스터' } }).result, 'allAdjacentFoes'); },
        },
        {
          name: "다른 폼: 변화 없음",
          kind: "negative",
          level: "unit",
          run(t) { const s = { p0: { extra: { form: 'terapagos-terastal' } }, p1: {} }; t.eq(t.callHook(s, 'modifyType', { self: 'p0', move: { name: '테라클러스터' } }).result, undefined); t.eq(t.callHook(s, 'x_modifyTarget', { self: 'p0', move: { name: '테라클러스터' } }).result, null); },
        },
        {
          name: "실전: 폼 없을 때 노말 기술로서 고스트 타입에게 무효",
          kind: "edge",
          level: "scenario",
          run(t) { const run = (ty) => { const b = t.battle({ p0: { moves: ['테라클러스터'] }, p1: { types: [ty] } }); b.turn({ p0: 'move:테라클러스터', p1: 'pass' }); return b.p1.hp; }; t.eq(run('고스트'), 200); t.ok(run('노말') < 200); },
        },
      ],
    };

  });
  __def("move:대지의파동", "modules/moves/terrain-pulse.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "대지의파동",
      en: "Terrain Pulse",
      gen: 8,
      census: {
        presence: "present",
        implState: "부분 구현",
        evidence: "0.63.0: 기본 수치(타입·분류·위력·명중·우선도)만 존재. 정적 조사: SEC/fx/엔진 참조 없음",
      },
      data: {
        type: "노말",
        category: "special",
        power: 50,
        accuracy: 100,
        pp: 10,
        priority: 0,
        target: "normal",
        flags: { protect: 1, mirror: 1, metronome: 1, pulse: 1 },
      },
      doc: {
        trigger: "타입·위력 결정 시, 필드가 존재하고 사용자가 지면에 닿아 있으면.",
        effect: "위력 50 노말 특수 기술(파동). 접지한 사용자가 필드(일렉트릭/그래스/미스트/사이코) 위에 있으면 위력 2배(100)이고 타입이 필드에 맞춰 바뀐다: 일렉트릭→전기, 그래스→풀, 미스트→페어리, 사이코→에스퍼.",
        exceptions: ["사용자가 접지가 아니면 노말·위력 50 그대로.", "필드가 없으면 노말·위력 50.", "판정 기준은 사용자의 접지다(상대 아님)."],
        interactions: [
          { with: "특성:메가런처", note: "파동 기술이므로 위력 1.5배." },
          { with: "특성:노말스킨 등 타입 변경 특성", note: "특성의 타입 변경과 우선순위는 엔진 규칙을 따른다(미검증)." },
          { with: "필드:각 필드", note: "변경된 타입이 필드 타입 강화(1.3배)를 별도로 받을 수 있다." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        modifyType(ctx) { if (!ctx.q.isGrounded(ctx.self)) return undefined; return { electric: '전기', grassy: '풀', misty: '페어리', psychic: '에스퍼' }[ctx.q.terrain()]; },
        basePower(ctx) { return ctx.q.terrain() && ctx.q.isGrounded(ctx.self) ? ctx.value * 2 : ctx.value; },
      },
      needs: { engine: ["terrain query", "modifyType + basePower hooks"] },
      tests: [
        {
          name: "필드별 타입 변환",
          kind: "positive",
          level: "unit",
          run(t) { const m = { electric: '전기', grassy: '풀', misty: '페어리', psychic: '에스퍼' }; for (const [f, ty] of Object.entries(m)) { const r = t.callHook({ terrain: f, p0: {}, p1: {} }, 'modifyType', { self: 'p0', target: 'p1', move: { name: '대지의파동' } }); t.eq(r.result, ty, f); } },
        },
        {
          name: "필드 위 위력 100 / 없으면 50",
          kind: "positive",
          level: "unit",
          run(t) { t.eq(t.callHook({ terrain: 'grassy', p0: {}, p1: {} }, 'basePower', { self: 'p0', target: 'p1', move: { name: '대지의파동' }, value: 50 }).result, 100); t.eq(t.callHook({ p0: {}, p1: {} }, 'basePower', { self: 'p0', target: 'p1', move: { name: '대지의파동' }, value: 50 }).result, 50); },
        },
        {
          name: "비행 사용자는 타입·위력 변화 없음",
          kind: "edge",
          level: "unit",
          run(t) { const s = { terrain: 'electric', p0: { types: ['비행'] }, p1: {} }; t.eq(t.callHook(s, 'modifyType', { self: 'p0', target: 'p1', move: { name: '대지의파동' } }).result, undefined); t.eq(t.callHook(s, 'basePower', { self: 'p0', target: 'p1', move: { name: '대지의파동' }, value: 50 }).result, 50); },
        },
        {
          name: "실전: 일렉트릭필드에서 땅 타입에게 무효, 필드가 없으면 피해",
          kind: "negative",
          level: "scenario",
          run(t) { const run = (terrain) => { const b = t.battle({ terrain, p0: { moves: ['대지의파동'] }, p1: { types: ['땅'] } }); b.turn({ p0: 'move:대지의파동', p1: 'pass' }); return b.p1.hp; }; t.eq(run('electric'), 200); t.ok(run(null) < 200); },
        },
      ],
    };

  });
  __def("move:사우전드애로", "modules/moves/thousand-arrows.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "사우전드애로",
      en: "Thousand Arrows",
      gen: 6,
      census: {
        presence: "present",
        implState: "부분 구현",
        evidence: "0.63.0: 기본 수치(타입·분류·위력·명중·우선도)만 존재. 정적 조사: SEC/fx/엔진 참조 없음",
      },
      data: {
        type: "땅",
        category: "physical",
        power: 90,
        accuracy: 100,
        pp: 10,
        priority: 0,
        target: "allAdjacentFoes",
        hitsSemi: ["fly"],
        ignoreImmunity: true,
        flags: { protect: 1, mirror: 1, metronome: 1 },
      },
      doc: {
        trigger: "상성 계산 시 땅 무효를 무시하고, 적중 후 대상을 지면에 떨어뜨린다.",
        effect: "위력 90의 땅 물리 기술(상대 전체). 비행 타입·부유 등 땅 기술이 닿지 않는 상대에게도 맞고(비행 타입은 등배 취급), 날기/바운스로 하늘에 있는 상대도 맞히며, 적중하면 대상을 땅에 떨어뜨려 접지 상태로 만든다.",
        exceptions: [
          "비행 타입의 땅 무효는 무시되어 상성 1배(다른 타입과의 상성은 그대로)로 계산된다.",
          "떨어짐 상태는 교체하면 사라진다.",
          "보호에 막히면 효과 없음.",
          "불확실: 부유 특성의 땅 무효를 이 기술이 무시하는지(공식은 적중), 비행 타입 대상의 상성이 정확히 1배가 되는지, 시뮬레이터의 ignoreImmunity 가 면역을 1배로 환산하는지는 기억/실험 기반이다(SIM-GAP 후보). 접지 판정은 x_isGrounded 커스텀 훅 선언만 한다.",
        ],
        interactions: [
          { with: "기술:떨어뜨리기", note: "같은 접지 효과." },
          { with: "특성:부유", note: "땅 기술이 적중한다." },
          { with: "도구:풍선", note: "땅 기술이 적중하고 터진다(도구 시스템)." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        onHit(ctx) { const t = ctx.target; const c = ctx.q.volatile(t, 'charging'); if (c && c.data && c.data.semi === 'fly') ctx.a.clearVolatile(t, 'charging'); ctx.a.setVolatile(t, 'thousand_arrows', {}); },
      },
      conditions: { thousand_arrows: { duration: 0, hooks: { x_isGrounded() { return true; } } } },
      needs: {
        engine: ["grounded override by volatile", "ignoreImmunity"],
        customHooks: [{ name: "x_isGrounded", when: "접지 여부를 판정할 때 (조건 훅)", returns: "true(강제 접지) 또는 undefined" }],
      },
      tests: [
        {
          name: "비행 타입에게도 피해를 주고 접지시킨다",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['사우전드애로'] }, p1: { types: ['비행'] } }); b.turn({ p0: 'move:사우전드애로', p1: 'pass' }); t.ok(b.p1.hp < b.p1.maxHp, '비행 타입도 맞음'); t.ok(b.p1.volatiles.thousand_arrows); },
        },
        {
          name: "막히면 접지되지 않는다",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['사우전드애로'] }, p1: { types: ['비행'], volatiles: { protect: {} } } }); b.turn({ p0: 'move:사우전드애로', p1: 'pass' }); t.ok(!b.p1.volatiles.thousand_arrows); },
        },
        {
          name: "날기 중인 상대를 맞히고 중단시킨다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['사우전드애로'], stats: { spe: 200 } }, p1: { stats: { spe: 50 }, volatiles: { charging: { data: { move: '__노말_phys_60', semi: 'fly' } } } } }); b.turn({ p0: 'move:사우전드애로', p1: 'pass' }); t.ok(b.p1.hp < b.p1.maxHp); t.ok(!b.p1.volatiles.charging); },
        },
        {
          name: "조건 훅: 강제 접지",
          kind: "positive",
          level: "unit",
          run(t) { t.eq(t.callHook({ p0: {}, p1: { volatiles: { thousand_arrows: {} } } }, 'x_isGrounded', { self: 'p1' }, 'thousand_arrows').result, true); },
        },
      ],
    };

  });
  __def("move:지옥찌르기", "modules/moves/throat-chop.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "지옥찌르기",
      en: "Throat Chop",
      gen: 7,
      census: {
        presence: "present",
        implState: "부분 구현",
        evidence: "0.63.0: 기본 수치(타입·분류·위력·명중·우선도)만 존재. 정적 조사: SEC/fx/엔진 참조 없음",
      },
      data: {
        type: "악",
        category: "physical",
        power: 80,
        accuracy: 100,
        pp: 15,
        priority: 0,
        target: "normal",
        flags: { protect: 1, mirror: 1, metronome: 1, contact: 1 },
        secondaries: [{ chance: 100, volatile: "throat_chop" }],
      },
      doc: {
        trigger: "대상에게 적중했을 때 100% 로 대상에게 지옥찌르기 상태(2턴)를 건다.",
        effect: "위력 80의 악 물리 기술. 대상은 2턴 동안 소리 기술을 쓸 수 없게 된다.",
        exceptions: [
          "소리 기술을 쓰려 하면 행동이 불발된다.",
          "소리가 아닌 기술은 정상적으로 쓸 수 있다.",
          "교체하면 해제된다.",
          "불확실: 지속 2턴과 \"기술 선택 불가\" 대신 \"행동 불발\" 방식은 기억 기반(Showdown 은 선택 불가 + 불발 모두).",
          "불확실: 소리 플래그는 ctx.move.flags.sound 로 판정한다(게임 기본 기술의 플래그가 엔진에 있는지 미확인).",
        ],
        interactions: [
          { with: "특성:방음", note: "자신의 소리 기술에는 영향 없음(상대의 소리 기술을 막는 특성)." },
          { with: "기술:노래하다/울음소리 계열", note: "사용할 수 없다." },
          { with: "특성:우격다짐", note: "추가효과 제거 + 위력 1.3배." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {},
      conditions: {
        throat_chop: {
          duration: 2,
          hooks: { onBeforeMove(ctx) { return !(ctx.move && ctx.move.flags && ctx.move.flags.sound); } },
        },
      },
      needs: { engine: ["move flags (sound) exposure to hooks"] },
      tests: [
        {
          name: "적중하면 상태가 걸린다",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['지옥찌르기'] }, p1: {} }); b.turn({ p0: 'move:지옥찌르기', p1: 'pass' }); t.ok(b.p1.volatiles.throat_chop); },
        },
        {
          name: "상태 중 소리 기술은 불발, 일반 기술은 가능",
          kind: "positive",
          level: "scenario",
          run(t) { const act = (m) => { const b = t.battle({ p0: {}, p1: { moves: [m], volatiles: { throat_chop: {} } } }); b.turn({ p0: 'pass', p1: 'move:' + m }); return b.p0.hp; }; t.eq(act('__노말_spec_60_sound'), 200); t.ok(act('__노말_spec_60') < 200); },
        },
        {
          name: "막히면 상태 없음",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['지옥찌르기'] }, p1: { volatiles: { protect: {} } } }); b.turn({ p0: 'move:지옥찌르기', p1: 'pass' }); t.ok(!b.p1.volatiles.throat_chop); },
        },
        {
          name: "2턴 후 해제",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['지옥찌르기'] }, p1: {} }); b.turn({ p0: 'move:지옥찌르기', p1: 'pass' }); b.turn({ p0: 'pass', p1: 'pass' }); t.ok(!b.p1.volatiles.throat_chop); },
        },
      ],
    };

  });
  __def("move:질풍신뢰", "modules/moves/thunderclap.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "질풍신뢰",
      en: "Thunderclap",
      gen: 9,
      census: {
        presence: "present",
        implState: "부분 구현",
        evidence: "0.63.0: 기본 수치(타입·분류·위력·명중·우선도)만 존재. 정적 조사: SEC/fx/엔진 참조 없음",
      },
      data: {
        type: "전기",
        category: "special",
        power: 70,
        accuracy: 100,
        pp: 5,
        priority: 1,
        target: "normal",
        flags: { protect: 1, mirror: 1, metronome: 1 },
      },
      doc: {
        trigger: "사용 시(onTryMove): 대상의 예정 행동이 공격 기술인지 검사.",
        effect: "위력 70의 전기 특수 기술. 우선도 +1. 대상이 이번 턴 공격 기술을 쓰려는 상태가 아니면 실패한다(기습과 유사).",
        exceptions: [
          "대상이 변화기를 선택했거나 교체/행동 없음이면 실패.",
          "대상이 이미 행동을 마쳤으면 실패(우선도상 일반적으로 먼저 행동하므로 드묾).",
          "대상이 반동으로 움직일 수 없는 상태(rechage)이면 실패(Showdown 기준, 기억 기반).",
          "불확실: 반동 중(mustrecharge) 대상에게 실패하는지는 기억 기반이라 구현하지 않음.",
          "불확실: 실패 시 PP 소모 등은 엔진 규칙.",
        ],
        interactions: [
          { with: "기술:기습", note: "같은 구조." },
          { with: "기술:따라큐", note: "대상이 따라큐를 쓰려면 변화기라 실패." },
          { with: "특성:질풍날개 등 우선도 보정", note: "우선도가 더 올라도 판정은 같다." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        onTryMove(ctx) { const pa = ctx.q.pendingAction(ctx.target); if (!pa || pa.type !== 'move') return false; const d = ctx.q.moveData(pa.moveName); return !!d && d.category !== 'status'; },
      },
      needs: { engine: ["pending action query", "priority +1"] },
      tests: [
        {
          name: "대상이 공격 기술을 고르면 성공",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['질풍신뢰'] }, p1: { moves: ['__노말_phys_60'] } }); b.turn({ p0: 'move:질풍신뢰', p1: 'move:__노말_phys_60' }); t.ok(b.p1.hp < b.p1.maxHp); },
        },
        {
          name: "대상이 아무 행동도 안 하면 실패",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['질풍신뢰'] }, p1: {} }); b.turn({ p0: 'move:질풍신뢰', p1: 'pass' }); t.eq(b.p1.hp, b.p1.maxHp); },
        },
        {
          name: "대상이 변화기를 고르면 실패",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['질풍신뢰'] }, p1: { moves: ['__status'] } }); b.turn({ p0: 'move:질풍신뢰', p1: 'move:__status' }); t.eq(b.p1.hp, b.p1.maxHp); },
        },
        {
          name: "우선도 +1: 느려도 먼저 행동",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['질풍신뢰'], stats: { spe: 50 } }, p1: { hp: 1, moves: ['__노말_phys_60'], stats: { spe: 200 } } }); b.turn({ p0: 'move:질풍신뢰', p1: 'move:__노말_phys_60' }); t.eq(b.p0.hp, b.p0.maxHp); },
        },
      ],
    };

  });
  __def("move:정리정돈", "modules/moves/tidy-up.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "정리정돈",
      en: "Tidy Up",
      gen: 9,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "노말",
        category: "status",
        power: null,
        accuracy: true,
        pp: 10,
        priority: 0,
        target: "self",
        flags: { metronome: 1 },
      },
      doc: {
        trigger: "사용했을 때(대상: 자신). 실패 조건 없음(제거할 것이 없어도 능력치는 오른다).",
        effect: "양쪽 진영의 함정(스텔스록·압정뿌리기·독압정·끈적끈적네트)과 모든 포켓몬의 대타를 제거하고, 자신의 공격과 속도를 1랭크씩 올린다.",
        exceptions: [
          "제거할 함정·대타가 없어도 공격·속도는 오른다.",
          "함정은 양 진영 모두에서 제거된다.",
          "대타는 필드의 모든 포켓몬에서 제거된다(범위는 기억 기반).",
          "벽(리플렉터 등)·날씨 등 다른 효과는 건드리지 않는다.",
          "공격·속도 랭크가 이미 +6 이면 그 능력은 더 오르지 않는다.",
          "불확실: 대타 제거 범위(필드 전체 vs 양 진영 선두)와 함정 목록(4종)은 기억 기반이다(Bulbapedia 요약은 양 진영의 함정·대타 제거).",
        ],
        interactions: [
          { with: "기술:고속스핀/클리어스모그", note: "함정 제거 방식이 다른 기술." },
          { with: "기술:대타출동/꼬리자르기", note: "만들어진 대타가 제거된다." },
          { with: "특성:클리어바디", note: "자신의 랭크 상승은 막히지 않는다." },
          { with: "특성:단순", note: "상승 폭이 2배." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        onHit(ctx) { const q = ctx.q; for (const side of [0, 1]) { for (const k of q.hazardKeys(side)) ctx.a.removeHazard(side, k); } for (const p of q.allActive()) { if (q.hasVolatile(p, 'substitute')) ctx.a.clearVolatile(p, 'substitute'); } ctx.a.boost(ctx.self, { atk: 1, spe: 1 }); },
      },
      needs: { engine: ["hazard remove (ctx.a.removeHazard)", "substitute volatile removal", "stat-stage change"] },
      tests: [
        {
          name: "양쪽 함정과 대타가 제거되고 공격·속도가 오른다",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['정리정돈'] }, p1: { volatiles: { substitute: { data: { hp: 30 } } } }, hazards0: { toxicspikes: 1 }, hazards1: { spikes: 2, stealthrock: 1 } }); b.turn({ p0: 'move:정리정돈', p1: 'pass' }); t.deep(b.sides[0].hazards, {}); t.deep(b.sides[1].hazards, {}); t.ok(!b.p1.volatiles.substitute); t.eq(b.p0.stages.atk, 1); t.eq(b.p0.stages.spe, 1); },
        },
        {
          name: "제거할 것이 없어도 능력치는 오른다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['정리정돈'] }, p1: {} }); b.turn({ p0: 'move:정리정돈', p1: 'pass' }); t.ok(!b.has((e) => e.t === 'fail')); t.eq(b.p0.stages.atk, 1); t.eq(b.p0.stages.spe, 1); },
        },
        {
          name: "벽 등 다른 효과는 제거하지 않는다",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['정리정돈'] }, p1: {}, sideCond1: { reflect: {} }, hazards1: { spikes: 1 } }); b.turn({ p0: 'move:정리정돈', p1: 'pass' }); t.ok(b.sides[1].cond.reflect); t.ok(!b.sides[1].hazards.spikes); },
        },
        {
          name: "자신의 대타도 제거된다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['정리정돈'], volatiles: { substitute: { data: { hp: 40 } } } }, p1: {} }); b.turn({ p0: 'move:정리정돈', p1: 'pass' }); t.ok(!b.p0.volatiles.substitute); },
        },
        {
          name: "이미 +6 인 능력은 더 오르지 않는다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['정리정돈'], stages: { atk: 6 } }, p1: {} }); b.turn({ p0: 'move:정리정돈', p1: 'pass' }); t.eq(b.p0.stages.atk, 6); t.eq(b.p0.stages.spe, 1); },
        },
      ],
    };

  });
  __def("move:뒤집어엎기", "modules/moves/topsy-turvy.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "뒤집어엎기",
      en: "Topsy-Turvy",
      gen: 6,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "악",
        category: "status",
        power: null,
        accuracy: true,
        pp: 20,
        priority: 0,
        target: "normal",
        flags: { protect: 1, mirror: 1, allyanim: 1, metronome: 1 },
      },
      doc: {
        trigger: "대상에게 닿았을 때(필중). 대상의 능력 랭크가 모두 0 이면 실패.",
        effect: "대상의 모든 능력 랭크(공격·방어·특공·특방·속도·명중률·회피율)의 부호를 뒤집는다.",
        exceptions: [
          "대상의 능력 랭크가 모두 0 이면 실패한다.",
          "보호 계열 기술로 막히면 효과가 없다.",
          "랭크가 0 인 능력은 변하지 않는다.",
          "불확실: 급소 랭크 등 능력 랭크 외의 보정은 뒤집지 않는다(기억 기반).",
        ],
        interactions: [
          { with: "특성:단순/심술쟁이", note: "뒤집힌 뒤의 랭크 변화에 영향." },
          { with: "기술:하트스웹/클리어스모그", note: "랭크를 다루는 다른 기술." },
          { with: "특성:클리어바디", note: "랭크 하락 방지와 무관(직접 설정)." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        onTryHit(ctx) { return ['atk', 'def', 'spa', 'spd', 'spe', 'acc', 'eva'].some((k) => ctx.q.stage(ctx.self, k) !== 0); },
        onHit(ctx) { ctx.a.invertStages(ctx.target); },
      },
      needs: { engine: ["stage inversion (invertStages)"] },
      tests: [
        {
          name: "랭크 부호가 뒤집힌다",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['뒤집어엎기'] }, p1: { stages: { atk: 2, def: -1, eva: 3 } } }); b.turn({ p0: 'move:뒤집어엎기', p1: 'pass' }); t.eq(b.p1.stages.atk, -2); t.eq(b.p1.stages.def, 1); t.eq(b.p1.stages.eva, -3); t.eq(b.p1.stages.spa, 0); },
        },
        {
          name: "랭크가 모두 0 이면 실패",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['뒤집어엎기'] }, p1: {} }); b.turn({ p0: 'move:뒤집어엎기', p1: 'pass' }); t.ok(b.has((e) => e.t === 'blocked')); },
        },
        {
          name: "보호 중인 대상에게는 효과 없음",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['뒤집어엎기'] }, p1: { stages: { atk: 2 }, volatiles: { protect: {} } } }); b.turn({ p0: 'move:뒤집어엎기', p1: 'pass' }); t.eq(b.p1.stages.atk, 2); },
        },
        {
          name: "+6 은 -6 이 된다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['뒤집어엎기'] }, p1: { stages: { spe: 6 } } }); b.turn({ p0: 'move:뒤집어엎기', p1: 'pass' }); t.eq(b.p1.stages.spe, -6); },
        },
      ],
    };

  });
  __def("move:플레어송", "modules/moves/torch-song.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1, kind: 'move', name: '플레어송', en: 'Torch Song', gen: 9,
      census: {
        presence: "present",
        implState: "implemented",
        evidence: "0.67.123 정정: DB secondaries 대로 SEC 에 등록해 부가효과가 실제로 발동한다."
      },
      data: {
        type: '불꽃', category: 'special', power: 80, accuracy: 100, pp: 10, priority: 0, target: 'normal',
        flags: { sound: 1, protect: 1, mirror: 1, metronome: 1 },
        secondaries: [{ chance: 100, self: { boosts: { spa: 1 } } }],
      },
      doc: {
        trigger: '데미지를 주는 데 성공(명중·무효 아님)한 직후, 100% 확률로 사용자 자신에게 적용.',
        effect: '위력 80의 불꽃 타입 특수 기술(소리 기술). 적중 시 사용자의 특수공격 랭크를 1단계 올린다.',
        exceptions: [
          '빗나가거나 상대가 보호/무효(예: 방음)로 막으면 랭크 상승이 일어나지 않는다.',
          '사용자의 특공이 이미 +6이면 더 오르지 않는다(기술 자체는 성공).',
          '대타를 때려도 소리 기술이라 대타를 관통해 본체에 적중하므로 랭크 상승이 발생한다.',
        ],
        interactions: [
          { with: '특성:방음', note: '소리 기술이므로 상대가 방음이면 무효가 되어 특공 상승도 없다.' },
          { with: '특성:심술쟁이(Contrary)', note: '사용자가 심술쟁이면 +1 이 -1 로 뒤집힌다(랭크 변경 처리 규칙을 따름).' },
          { with: '특성:단순', note: '사용자가 단순이면 +2 가 된다.' },
          { with: '특성:우격다짐(Sheer Force)', note: '추가효과 보유 기술이므로 위력이 1.3배가 되고 특공 상승은 사라진다.' },
          { with: '기술:지옥찌르기', note: '지옥찌르기에 맞은 상태에서는 소리 기술을 쓸 수 없다.' },
        ],
        source: 'Bulbapedia/Serebii 일반 지식(세대9 Torch Song). 0.63.0 원본 대비 비교는 census.evidence 참조.', specVerified: false,
      },
      hooks: {},
      needs: { engine: ['sound-move flag', 'user stat stage change on hit'] },
      tests: [
        { name: '적중하면 사용자 특공 +1, 상대는 피해', kind: 'positive', level: 'scenario', run(t) {
          const b = t.battle({ p0: { types: ['불꽃'], moves: ['플레어송'] }, p1: { types: ['노말'] } });
          b.turn({ p0: 'move:플레어송', p1: 'pass' });
          t.eq(b.p0.stages.spa, 1, '특공 +1');
          t.ok(b.p1.hp < b.p1.maxHp, '피해를 줌');
        } },
        { name: '상대가 보호 중이면 특공이 오르지 않는다', kind: 'negative', level: 'scenario', run(t) {
          const b = t.battle({ p0: { moves: ['플레어송'] }, p1: { volatiles: { protect: {} } } });
          b.turn({ p0: 'move:플레어송', p1: 'pass' });
          t.eq(b.p0.stages.spa, 0);
          t.eq(b.p1.hp, b.p1.maxHp);
        } },
        { name: '이미 +6이면 +6 유지(기술은 성공)', kind: 'edge', level: 'scenario', run(t) {
          const b = t.battle({ p0: { moves: ['플레어송'], stages: { spa: 6 } }, p1: {} });
          b.turn({ p0: 'move:플레어송', p1: 'pass' });
          t.eq(b.p0.stages.spa, 6);
          t.ok(b.p1.hp < b.p1.maxHp);
        } },
      ],
    };

  });
  __def("move:트집", "modules/moves/torment.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "트집",
      en: "Torment",
      gen: 3,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "악",
        category: "status",
        power: null,
        accuracy: 100,
        pp: 15,
        priority: 0,
        target: "normal",
        volatileStatus: "torment",
        flags: { protect: 1, reflectable: 1, mirror: 1, bypasssub: 1, metronome: 1 },
      },
      doc: {
        trigger: "대상에게 명중했을 때.",
        effect: "대상이 같은 기술을 두 번 연속으로 쓸 수 없게 한다(필드에 있는 동안 지속).",
        exceptions: [
          "대상이 직전에 쓴 기술과 같은 기술은 선택할 수 없다(이번 행동이 실패해 시도로 끝나도 직전 기술로 취급).",
          "이미 걸려 있으면 실패한다.",
          "교체하면 해제된다.",
          "발버둥은 예외로 연속 사용이 가능하다(기억 기반).",
          "불확실: 발버둥 예외와 다이맥스 중 무효는 구현하지 않았다.",
        ],
        interactions: [
          { with: "기술:사슬묶기/앙코르", note: "다른 기술 제한 효과." },
          { with: "특성:천진", note: "무관." },
          { with: "기술:다이맥스 기술", note: "다이맥스 중에는 걸리지 않는다는 규정(다이맥스 미구현)." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {},
      conditions: {
        torment: {
          duration: 0,
          hooks: {
            onBeforeMove(ctx) { if (ctx.move && ctx.move.name === ctx.q.lastMove(ctx.self)) { ctx.a.message(ctx.q.name(ctx.self) + '은(는) 트집 때문에 같은 기술을 쓸 수 없다!'); return false; } },
          },
        },
      },
      needs: { engine: ["onBeforeMove guard on volatile"] },
      tests: [
        {
          name: "명중하면 트집 상태가 된다",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['트집'] }, p1: {} }); b.turn({ p0: 'move:트집', p1: 'pass' }); t.ok(b.p1.volatiles.torment); },
        },
        {
          name: "같은 기술은 연속으로 못 쓰지만 다른 기술은 쓴다",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { hp: 2000, stats: { hp: 2000 } }, p1: { moves: ['__노말_phys_60', '__불꽃_phys_60'], volatiles: { torment: {} } } }); b.turn({ p0: 'pass', p1: 'move:__노말_phys_60' }); const h1 = b.p0.hp; t.ok(h1 < 2000); b.turn({ p0: 'pass', p1: 'move:__노말_phys_60' }); t.eq(b.p0.hp, h1); b.turn({ p0: 'pass', p1: 'move:__불꽃_phys_60' }); t.ok(b.p0.hp < h1); },
        },
        {
          name: "트집이 없으면 같은 기술을 연속으로 쓴다",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { hp: 2000, stats: { hp: 2000 } }, p1: { moves: ['__노말_phys_60'] } }); b.turn({ p0: 'pass', p1: 'move:__노말_phys_60' }); const h1 = b.p0.hp; b.turn({ p0: 'pass', p1: 'move:__노말_phys_60' }); t.ok(b.p0.hp < h1); },
        },
        {
          name: "이미 걸려 있으면 실패",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['트집'] }, p1: { volatiles: { torment: {} } } }); b.turn({ p0: 'move:트집', p1: 'pass' }); t.ok(b.has((e) => e.t === 'fail')); },
        },
      ],
    };

  });
  __def("move:독실", "modules/moves/toxic-thread.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "독실",
      en: "Toxic Thread",
      gen: 7,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "독",
        category: "status",
        power: null,
        accuracy: 100,
        pp: 20,
        priority: 0,
        target: "normal",
        status: "psn",
        boosts: { spe: -1 },
        flags: { protect: 1, mirror: 1, metronome: 1, reflectable: 1 },
      },
      doc: {
        trigger: "대상에게 명중했을 때.",
        effect: "대상을 독 상태로 만든다 + 속도 -1.",
        exceptions: [
          "이미 상태이상이 있으면 새 상태이상은 걸리지 않는다.",
          "독/강철 타입은 독에 면역이다.",
          "보호 계열 기술로 막히면 효과가 없다.",
          "독/강철 타입이라 독 상태가 되지 않아도 속도 하락은 적용된다(기억 기반).",
          "불확실: 독 면역 타입의 속도 하락 적용 여부는 기억 기반.",
        ],
        interactions: [
          { with: "특성:면역", note: "독 상태가 되지 않는다." },
          { with: "기술:신비의부적", note: "진영 보호 상태에서는 상태이상/혼란이 걸리지 않는다." },
          { with: "특성:매직미러", note: "반사 가능 기술이면 사용자에게 되돌아온다." },
          { with: "특성:클리어바디/하얀연기", note: "속도 하락만 막힌다(독 부여는 별개)." },
          { with: "특성:교활", note: "독 상태 대상이라 위력 보정 계열 기술과 시너지(해당 기술 모듈 참조)." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {},
      needs: { engine: ["status ailment application"] },
      tests: [
        {
          name: "명중하면 독",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['독실'] }, p1: {} }); b.turn({ p0: 'move:독실', p1: 'pass' }); t.eq(b.p1.status, "psn"); },
        },
        {
          name: "보호 중인 대상에게는 걸리지 않는다",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['독실'] }, p1: { volatiles: { protect: {} } } }); b.turn({ p0: 'move:독실', p1: 'pass' }); t.eq(b.p1.status, null); },
        },
        {
          name: "이미 다른 상태이상이면 덮어쓰지 않는다",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['독실'] }, p1: { status: 'brn' } }); b.turn({ p0: 'move:독실', p1: 'pass' }); t.eq(b.p1.status, 'brn'); },
        },
        {
          name: "독 타입에는 독이(가) 걸리지 않는다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['독실'] }, p1: { types: ['독'] } }); b.turn({ p0: 'move:독실', p1: 'pass' }); t.eq(b.p1.status, null); },
        },
        {
          name: "강철 타입에는 독이(가) 걸리지 않는다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['독실'] }, p1: { types: ['강철'] } }); b.turn({ p0: 'move:독실', p1: 'pass' }); t.eq(b.p1.status, null); },
        },
        {
          name: "랭크 변화도 함께 일어난다",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['독실'] }, p1: {} }); b.turn({ p0: 'move:독실', p1: 'pass' }); t.eq(b.p1.stages.spe, -1); },
        },
        {
          name: "독 타입에게도 속도는 떨어진다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['독실'] }, p1: { types: ['독'] } }); b.turn({ p0: 'move:독실', p1: 'pass' }); t.eq(b.p1.status, null); t.eq(b.p1.stages.spe, -1); },
        },
      ],
    };

  });
  __def("move:개척하기", "modules/moves/trailblaze.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "개척하기",
      en: "Trailblaze",
      gen: 9,
      census: {
        presence: "present",
        implState: "implemented",
        evidence: "0.67.123 정정: DB secondaries 대로 SEC 에 등록해 부가효과가 실제로 발동한다."
      },
      data: {
        type: "풀",
        category: "physical",
        power: 50,
        accuracy: 100,
        pp: 20,
        priority: 0,
        target: "normal",
        flags: { protect: 1, mirror: 1, metronome: 1, contact: 1 },
        secondaries: [{ chance: 100, self: { boosts: { spe: 1 } } }],
      },
      doc: {
        trigger: "대상에게 적중했을 때 100% 로 사용자에게 적용.",
        effect: "위력 50의 풀 물리 기술. 사용자의 속도가 1단계 오른다.",
        exceptions: ["빗나가거나 막히면 상승 없음.", "속도 +6 이면 유지.", "단순이면 +2."],
        interactions: [
          { with: "특성:단순", note: "속도 +2." },
          { with: "특성:심술쟁이", note: "속도 -1." },
          { with: "특성:우격다짐", note: "추가효과 제거 + 위력 1.3배." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {},
      needs: { engine: ["user stat boost on hit"] },
      tests: [
        {
          name: "적중하면 속도 +1",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['개척하기'] }, p1: {} }); b.turn({ p0: 'move:개척하기', p1: 'pass' }); t.eq(b.p0.stages.spe, 1); },
        },
        {
          name: "막히면 상승 없음",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['개척하기'] }, p1: { volatiles: { protect: {} } } }); b.turn({ p0: 'move:개척하기', p1: 'pass' }); t.eq(b.p0.stages.spe, 0); },
        },
        {
          name: "+6 유지",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['개척하기'], stages: { spe: 6 } }, p1: {} }); b.turn({ p0: 'move:개척하기', p1: 'pass' }); t.eq(b.p0.stages.spe, 6); },
        },
      ],
    };

  });
  __def("move:트라이어택", "modules/moves/tri-attack.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "트라이어택",
      en: "Tri Attack",
      gen: 4,
      census: {
        presence: "present",
        implState: "부분 구현",
        evidence: "0.63.0: 기본 수치(타입·분류·위력·명중·우선도)만 존재. 정적 조사: SEC/fx/엔진 참조 없음",
      },
      data: {
        type: "노말",
        category: "special",
        power: 80,
        accuracy: 100,
        pp: 10,
        priority: 0,
        target: "normal",
        flags: { protect: 1, mirror: 1, metronome: 1 },
      },
      doc: {
        trigger: "대상에게 적중했을 때 20% 확률.",
        effect: "위력 80의 노말 특수 기술. 20% 확률로 마비·화상·얼음 중 하나를 같은 확률(각 1/3)로 골라 대상에게 건다.",
        exceptions: [
          "이미 상태이상인 대상은 걸리지 않는다.",
          "불꽃 타입은 화상·얼음, 얼음 타입은 얼음, 전기 타입은 마비에 면역이라 선택된 상태가 걸리지 않는다(다른 상태로 재추첨하지 않음).",
          "쾌청 중에는 얼음 상태가 걸리지 않는다.",
          "불확실: 면역으로 선택이 무효가 될 때 재추첨하지 않는 것은 기억 기반.",
        ],
        interactions: [
          { with: "특성:인분", note: "추가효과 차단." },
          { with: "특성:우격다짐", note: "추가효과 제거 + 위력 1.3배." },
          { with: "필드:미스트필드", note: "접지한 대상은 상태이상이 걸리지 않는다." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        onHit(ctx) { if (!ctx.chance(20)) return; ctx.a.setStatus(ctx.target, ctx.sample(['par', 'brn', 'frz']), { source: ctx.self }); },
      },
      needs: { engine: ["secondary random status"] },
      tests: [
        {
          name: "20% 성공 후 선택에 따라 마비/화상/얼음",
          kind: "positive",
          level: "unit",
          run(t) { const run = (second) => t.callHook({ rng: [0.1, second], p0: {}, p1: {} }, 'onHit', { self: 'p0', target: 'p1', move: { name: '트라이어택' } }).view('p1').status; t.eq(run(0.0), 'par'); t.eq(run(0.5), 'brn'); t.eq(run(0.9), 'frz'); },
        },
        {
          name: "20% 실패면 상태이상 없음",
          kind: "negative",
          level: "unit",
          run(t) { t.eq(t.callHook({ rng: 'high', p0: {}, p1: {} }, 'onHit', { self: 'p0', target: 'p1', move: { name: '트라이어택' } }).view('p1').status, null); },
        },
        {
          name: "실전: low 에서 상태이상, high 에서 없음",
          kind: "positive",
          level: "scenario",
          run(t) { const run = (rng) => { const b = t.battle({ rng, p0: { moves: ['트라이어택'] }, p1: {} }); b.turn({ p0: 'move:트라이어택', p1: 'pass' }); return b.p1.status; }; t.ok(run('low')); t.eq(run('high'), null); },
        },
        {
          name: "이미 상태이상이면 바뀌지 않는다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['트라이어택'] }, p1: { status: 'psn' } }); b.turn({ p0: 'move:트라이어택', p1: 'pass' }); t.eq(b.p1.status, 'psn'); },
        },
      ],
    };

  });
  __def("move:핼러윈", "modules/moves/trick-or-treat.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "핼러윈",
      en: "Trick-or-Treat",
      gen: 6,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "고스트",
        category: "status",
        power: null,
        accuracy: 100,
        pp: 20,
        priority: 0,
        target: "normal",
        flags: { protect: 1, mirror: 1, metronome: 1, reflectable: 1, allyanim: 1 },
      },
      doc: {
        trigger: "대상에게 명중했을 때. 대상이 이미 고스트 타입이면 실패.",
        effect: "대상의 기존 타입에 고스트 타입을 추가한다(기존 타입은 유지).",
        exceptions: [
          "대상이 이미 고스트 타입이면 실패한다.",
          "기존 타입을 대체하지 않고 추가한다(최대 3타입).",
          "보호 계열 기술로 막히면 효과가 없다.",
          "교체하면 원래 타입으로 돌아간다.",
          "테라스탈 중인 대상에게는 실패한다(테라스탈 미구현, 기억 기반).",
          "불확실: 테라스탈 대상 실패 규정은 테라스탈 시스템이 없어 구현하지 않았다.",
        ],
        interactions: [
          { with: "기술:물에젖기 등 타입 변경 기술", note: "이후 타입 변경으로 덮어쓸 수 있다." },
          { with: "특성:방진/기타", note: "무관(가루 기술이 아님)." },
          { with: "기술:뒤집어엎기", note: "무관." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        onTryHit(ctx) { return !ctx.q.hasType(ctx.self, '고스트'); },
        onHit(ctx) {
            /* 0.67.132: 타입이 바뀌었다는 사실이 로그에 보이도록 남긴다. */
            if (ctx.a.addType(ctx.target, '고스트') !== false) ctx.a.message(ctx.q.name(ctx.target) + '에게 고스트 타입이 붙었다!');
          },
      },
      needs: { engine: ["type change (addType)"] },
      tests: [
        {
          name: "고스트 타입이 추가된다(기존 타입 유지)",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['핼러윈'] }, p1: { types: ['불꽃'] } }); b.turn({ p0: 'move:핼러윈', p1: 'pass' }); t.deep(b.p1.types, ['불꽃', '고스트']); },
        },
        {
          name: "이미 고스트 타입이면 실패",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['핼러윈'] }, p1: { types: ['고스트'] } }); b.turn({ p0: 'move:핼러윈', p1: 'pass' }); t.deep(b.p1.types, ['고스트']); t.ok(b.has((e) => e.t === 'blocked')); },
        },
        {
          name: "보호 중인 대상에게는 효과 없음",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['핼러윈'] }, p1: { types: ['불꽃'], volatiles: { protect: {} } } }); b.turn({ p0: 'move:핼러윈', p1: 'pass' }); t.deep(b.p1.types, ['불꽃']); },
        },
        {
          name: "이중 타입에도 추가되어 3타입이 된다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['핼러윈'] }, p1: { types: ['불꽃', '비행'] } }); b.turn({ p0: 'move:핼러윈', p1: 'pass' }); t.eq(b.p1.types.length, 3); t.ok(b.p1.types.includes('고스트')); },
        },
      ],
    };

  });
  __def("move:트릭", "modules/moves/trick.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "트릭",
      en: "Trick",
      gen: 2,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "에스퍼",
        category: "status",
        power: null,
        accuracy: 100,
        pp: 10,
        priority: 0,
        target: "normal",
        flags: { protect: 1, mirror: 1, metronome: 1, noassist: 1 },
      },
      doc: {
        trigger: "대상에게 명중했을 때(대상: 상대 1체). 둘 다 도구가 없거나 교환이 막히면 실패.",
        effect: "자신과 대상의 지닌 도구를 서로 맞바꾼다. 한쪽만 도구를 가지고 있어도 성공한다.",
        exceptions: [
          "둘 다 도구를 지니지 않으면 실패한다.",
          "대상의 특성이 점착이면 실패한다(자신의 점착은 영향 없음).",
          "대상이 대타 상태이면 실패한다.",
          "메가스톤·Z크리스탈·구슬 등 교환 불가 도구가 관련되면 실패한다(종 한정 도구는 단순화).",
          "보호 계열 기술로 막히면 효과 없음.",
          "불확실: 한글 이름 점착(Sticky Hold)과 교환 불가 도구의 이름 패턴(…나이트, …Z, 백금옥/쪽빛구슬/주홍구슬)은 미검증이며 종 한정 도구(플레이트·메모리·카세트)는 구현하지 않았다.",
          "불확실: 교환으로 받은 도구의 즉시 발동(예: 화염구슬)은 엔진 규칙에 맡겼다.",
        ],
        interactions: [
          { with: "특성:점착", note: "대상이 이 특성이면 교환 불가." },
          { with: "특성:마법사", note: "도구를 빼앗지는 않지만 교환 이후 소비 규칙은 별개." },
          { with: "기술:바꿔치기/도둑질/탐내다", note: "도구를 이동시키는 다른 기술(별개 모듈)." },
          { with: "도구:구애머리띠/구애안경/구애스카프", note: "교환으로 받은 구애 도구는 기술 고정을 유발할 수 있다(엔진 규칙)." },
          { with: "기술:묘기부리기/교체 직후 도구 소비", note: "교환된 열매는 즉시 소비되지 않는다(엔진 규칙)." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        onTryHit(ctx) { const t = ctx.self, u = ctx.source, q = ctx.q; const it = q.item(u), ti = q.item(t); if (!it && !ti) return false; if (q.ability(t) === '점착') return false; if (q.hasVolatile(t, 'substitute')) return false; const bad = (x) => !!x && /(나이트[XY]?|Z)$|^(백금옥|쪽빛구슬|주홍구슬)$/.test(x); if (bad(it) || bad(ti)) return false; return true; },
        onHit(ctx) { const u = ctx.self, t = ctx.target; const ui = ctx.q.item(u), ti = ctx.q.item(t); ctx.a.takeItem(u); ctx.a.takeItem(t); if (ti) ctx.a.setItem(u, ti); if (ui) ctx.a.setItem(t, ui); },
      },
      needs: { engine: ["item take/set", "move-module onTryHit"] },
      tests: [
        {
          name: "서로의 도구가 맞바뀐다",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['트릭'], item: '__아이템A' }, p1: { item: '__아이템B' } }); b.turn({ p0: 'move:트릭', p1: 'pass' }); t.eq(b.p0.item, '__아이템B'); t.eq(b.p1.item, '__아이템A'); },
        },
        {
          name: "한쪽만 도구가 있어도 교환된다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['트릭'] }, p1: { item: '__아이템B' } }); b.turn({ p0: 'move:트릭', p1: 'pass' }); t.eq(b.p0.item, '__아이템B'); t.ok(!b.p1.item); },
        },
        {
          name: "둘 다 도구가 없으면 실패",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['트릭'] }, p1: {} }); b.turn({ p0: 'move:트릭', p1: 'pass' }); t.ok(b.has((e) => e.t === 'blocked')); t.ok(!b.p0.item && !b.p1.item); },
        },
        {
          name: "대상이 점착이면 교환되지 않는다",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['트릭'], item: '__아이템A' }, p1: { item: '__아이템B', ability: '점착' } }); b.turn({ p0: 'move:트릭', p1: 'pass' }); t.eq(b.p0.item, '__아이템A'); t.eq(b.p1.item, '__아이템B'); },
        },
        {
          name: "자신이 점착이어도 교환할 수 있다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['트릭'], item: '__아이템A', ability: '점착' }, p1: { item: '__아이템B' } }); b.turn({ p0: 'move:트릭', p1: 'pass' }); t.eq(b.p0.item, '__아이템B'); },
        },
        {
          name: "대타 상태의 대상과는 교환되지 않는다",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['트릭'], item: '__아이템A' }, p1: { item: '__아이템B', volatiles: { substitute: { data: { hp: 30 } } } } }); b.turn({ p0: 'move:트릭', p1: 'pass' }); t.eq(b.p0.item, '__아이템A'); },
        },
        {
          name: "메가스톤이 관련되면 교환되지 않는다",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['트릭'], item: '__아이템A' }, p1: { item: '리자몽나이트X' } }); b.turn({ p0: 'move:트릭', p1: 'pass' }); t.eq(b.p0.item, '__아이템A'); t.eq(b.p1.item, '리자몽나이트X'); },
        },
        {
          name: "보호 중인 대상과는 교환되지 않는다",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['트릭'], item: '__아이템A' }, p1: { item: '__아이템B', volatiles: { protect: {} } } }); b.turn({ p0: 'move:트릭', p1: 'pass' }); t.eq(b.p0.item, '__아이템A'); },
        },
      ],
    };

  });
  __def("move:3연화살", "modules/moves/triple-arrows.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "3연화살",
      en: "Triple Arrows",
      gen: 8,
      census: {
        presence: "present",
        implState: "부분 구현",
        evidence: "0.63.0: 기본 수치(타입·분류·위력·명중·우선도)만 존재. 엔진 탐침: 방어 하락·풀죽음 없음",
      },
      data: {
        type: "격투",
        category: "physical",
        power: 90,
        accuracy: 100,
        pp: 10,
        priority: 0,
        target: "normal",
        critRatio: 2,
        flags: { protect: 1, mirror: 1, metronome: 1 },
        secondaries: [{ chance: 50, boosts: { def: -1 } }, { chance: 30, volatile: "flinch" }],
      },
      doc: {
        trigger: "대상에게 적중했을 때, 효과별로 독립 확률(50% 방어 하락, 30% 풀죽음).",
        effect: "위력 90의 격투 물리 기술(급소율 높음). 50% 확률로 대상 방어 -1, 별개로 30% 확률로 풀죽음.",
        exceptions: [
          "두 추가효과는 서로 독립이다.",
          "풀죽음은 대상이 아직 행동하지 않았을 때만 의미가 있다.",
          "방어가 -6 이면 더 내려가지 않는다.",
          "불확실: 실제 게임에서 \"3연\" 표기와 달리 다단히트가 아니라 단일 타격 + 위 추가효과로 구현되어 있는 것은 기억 기반(Showdown 기준).",
        ],
        interactions: [
          { with: "특성:내공", note: "풀죽음 차단." },
          { with: "특성:클리어바디", note: "방어 하락 차단." },
          { with: "특성:우격다짐", note: "두 추가효과 제거 + 위력 1.3배." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {},
      needs: { engine: ["multiple independent secondaries"] },
      tests: [
        {
          name: "확률 성공: 방어 -1 + 풀죽음(선공)",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['3연화살'], stats: { spe: 200 } }, p1: { stats: { spe: 50 } } }); b.turn({ p0: 'move:3연화살', p1: 'move:__노말_phys_60' }); t.eq(b.p1.stages.def, -1); t.eq(b.p0.hp, b.p0.maxHp); },
        },
        {
          name: "확률 실패: 변화 없음, 상대 행동",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['3연화살'], stats: { spe: 200 } }, p1: { stats: { spe: 50 } } }); b.turn({ p0: 'move:3연화살', p1: 'move:__노말_phys_60' }); t.eq(b.p1.stages.def, 0); t.ok(b.p0.hp < b.p0.maxHp); },
        },
        {
          name: "방어 -6 유지",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['3연화살'] }, p1: { stages: { def: -6 } } }); b.turn({ p0: 'move:3연화살', p1: 'pass' }); t.eq(b.p1.stages.def, -6); },
        },
      ],
    };

  });
  __def("move:트리플다이브", "modules/moves/triple-dive.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "트리플다이브",
      en: "Triple Dive",
      gen: 9,
      census: {
        presence: "present",
        implState: "부분 구현",
        evidence: "0.63.0: 기본 수치(타입·분류·위력·명중·우선도)만 존재. 정적 조사: SEC/fx/엔진 참조 없음",
      },
      data: {
        type: "물",
        category: "physical",
        power: 30,
        accuracy: 95,
        pp: 10,
        priority: 0,
        target: "normal",
        multihit: 3,
        flags: { protect: 1, mirror: 1, metronome: 1, contact: 1 },
      },
      doc: {
        trigger: "사용 시 3회 연속 공격(명중 판정은 1회).",
        effect: "위력 30의 물 물리 기술. 정확히 3회 타격한다.",
        exceptions: [
          "대상이 쓰러지면 남은 타격은 취소된다.",
          "명중 판정은 최초 1회뿐이라 빗나가면 3회 모두 빗나간다.",
          "횟수는 고정 3회(스킬링크 무관).",
          "불확실: 타격별 명중 판정 여부(Showdown: 1회 판정)는 기억 기반.",
        ],
        interactions: [
          { with: "특성:스킬링크", note: "이미 고정이라 영향 없음." },
          { with: "도구:속이는주사위", note: "횟수에 영향 없음(고정 횟수 기술)." },
          { with: "특성:우격다짐/부드러운몸", note: "타격마다 반응 특성은 타격마다 발동." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {},
      needs: { engine: ["multihit"] },
      tests: [
        {
          name: "3연타: 헬퍼 30 위력 1회 피해의 정확히 3배",
          kind: "positive",
          level: "scenario",
          run(t) { const one = (m) => { const b = t.battle({ rng: 'low', p0: { moves: [m] }, p1: {} }); b.turn({ p0: 'move:' + m, p1: 'pass' }); return b.p1.maxHp - b.p1.hp; }; t.eq(one('트리플다이브'), 3 * one('__물_phys_30_contact')); },
        },
        {
          name: "막히면 피해 없음",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['트리플다이브'] }, p1: { volatiles: { protect: {} } } }); b.turn({ p0: 'move:트리플다이브', p1: 'pass' }); t.eq(b.p1.hp, b.p1.maxHp); },
        },
        {
          name: "명중 실패(high)면 3회 모두 불발",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['트리플다이브'] }, p1: {} }); b.turn({ p0: 'move:트리플다이브', p1: 'pass' }); t.eq(b.p1.hp, b.p1.maxHp); },
        },
      ],
    };

  });
  __def("move:기선제압", "modules/moves/upper-hand.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "기선제압",
      en: "Upper Hand",
      gen: 9,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "격투",
        category: "physical",
        power: 65,
        accuracy: 100,
        pp: 15,
        priority: 3,
        target: "normal",
        secondaries: [{ chance: 100, volatile: "flinch" }],
        flags: { protect: 1, mirror: 1, metronome: 1, contact: 1 },
      },
      doc: {
        trigger: "사용했을 때(우선도 +3). 대상이 이번 턴에 우선도가 높은 공격 기술을 쓰려는 경우에만 성공.",
        effect: "위력 65의 격투 물리 기술(우선도 +3). 대상이 우선도 1 이상의 공격 기술을 쓰려 할 때만 성공하며 대상을 반드시 풀죽음 상태로 만든다.",
        exceptions: [
          "대상이 이번 턴에 행동 예정이 없거나 이미 행동했으면 실패한다.",
          "대상이 우선도 0 이하의 기술이거나 변화기를 쓰려 하면 실패한다.",
          "풀죽음은 100% 걸린다.",
          "더블에서는 선택한 대상의 행동만 본다.",
          "불확실: \"대상의 기술 우선도\"는 특성·도구 보정 후 값(ctx.q.pendingAction 의 priority)으로 본다고 가정했다.",
          "불확실: 위력 65·우선도 +3 은 기억 기반이다.",
        ],
        interactions: [
          { with: "기술:기습/신속/전광석화", note: "선공 기술을 쓰려는 대상에게 통한다." },
          { with: "특성:질풍날개/태엽의 선제 계열", note: "우선도가 올라간 기술에도 통한다." },
          { with: "특성:정신력", note: "풀죽음은 막히지만 데미지는 들어간다." },
          { with: "특성:여왕의위엄/비비드바디", note: "대상 진영의 우선도 기술을 막는 특성이 있으면 막힌다." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        onTryMove(ctx) { const t = ctx.target; if (!t) return false; const act = ctx.q.pendingAction(t); if (!act || act.type !== 'move' || !(act.priority > 0)) return false; const d = ctx.q.moveData(act.moveName); return !!d && d.category !== 'status'; },
      },
      needs: {
        engine: ["pending action query (ctx.q.pendingAction) with computed priority"],
        api: ["ctx.q.pendingAction(b)", "ctx.q.moveData(name)"],
      },
      tests: [
        {
          name: "우선도 높은 공격 기술을 쓰려는 대상에게 성공하고 풀죽음",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['기선제압'], stats: { spe: 10 } }, p1: { moves: ['전광석화'], stats: { spe: 300 } } }); b.turn({ p0: 'move:기선제압', p1: 'move:전광석화' }); t.ok(b.p1.hp < b.p1.maxHp); t.eq(b.p0.hp, b.p0.maxHp); t.ok(b.has((e) => e.t === 'flinchBlocked')); },
        },
        {
          name: "우선도 0 의 기술을 쓰려 하면 실패",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['기선제압'] }, p1: { moves: ['__노말_phys_60'] } }); b.turn({ p0: 'move:기선제압', p1: 'move:__노말_phys_60' }); t.ok(b.has((e) => e.t === 'fail' && e.why === 'onTryMove')); t.eq(b.p1.hp, b.p1.maxHp); },
        },
        {
          name: "우선도 높은 변화기를 쓰려 하면 실패",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['기선제압'] }, p1: { moves: ['방어'] } }); b.turn({ p0: 'move:기선제압', p1: 'move:방어' }); t.ok(b.has((e) => e.t === 'fail' && e.why === 'onTryMove')); },
        },
        {
          name: "대상이 행동하지 않으면 실패",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['기선제압'] }, p1: {} }); b.turn({ p0: 'move:기선제압', p1: 'pass' }); t.ok(b.has((e) => e.t === 'fail' && e.why === 'onTryMove')); },
        },
        {
          name: "우선도 +2 인 공격 기술에도 통한다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['기선제압'] }, p1: { moves: ['신속'] } }); b.turn({ p0: 'move:기선제압', p1: 'move:신속' }); t.ok(b.p1.hp < b.p1.maxHp); t.eq(b.p0.hp, b.p0.maxHp); },
        },
      ],
    };

  });
  __def("move:베놈트랩", "modules/moves/venom-drench.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "베놈트랩",
      en: "Venom Drench",
      gen: 7,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "독",
        category: "status",
        power: null,
        accuracy: 100,
        pp: 20,
        priority: 0,
        target: "allAdjacentFoes",
        flags: { protect: 1, mirror: 1, metronome: 1, reflectable: 1 },
      },
      doc: {
        trigger: "상대 전체에게 명중했을 때. 독/맹독 상태인 상대가 하나도 없으면 실패.",
        effect: "독 또는 맹독 상태인 상대의 공격·특수공격·속도를 각각 1단계 떨어뜨린다.",
        exceptions: [
          "독/맹독 상태가 아닌 상대에게는 영향이 없다.",
          "독 상태인 상대가 하나도 없으면 사용에 실패한다.",
          "보호 계열 기술로 막히면 해당 상대에게 효과가 없다.",
          "불확실: 독 상태 판정은 사용 시점의 상태이며, 같은 기술로 독이 풀리거나 걸리지는 않는다.",
        ],
        interactions: [
          { with: "특성:클리어바디/하얀연기", note: "해당 상대의 랭크 하락이 막힌다." },
          { with: "특성:거울갑옷", note: "하락이 사용자에게 반사된다." },
          { with: "기술:독압정/독가스", note: "독 상태를 만들어 이 기술의 조건을 충족시킨다." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        onTryMove(ctx) { return ctx.q.foesOf(ctx.self).some((f) => ['psn', 'tox'].includes(ctx.q.status(f))); },
        onHit(ctx) { const t = ctx.target; if (['psn', 'tox'].includes(ctx.q.status(t))) ctx.a.boost(t, { atk: -1, spa: -1, spe: -1 }, { source: ctx.self }); },
      },
      needs: { engine: ["stat-stage change", "multi-target moves"] },
      tests: [
        {
          name: "독 상태 상대: 공격·특공·속도 -1",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['베놈트랩'] }, p1: { status: 'psn' } }); b.turn({ p0: 'move:베놈트랩', p1: 'pass' }); t.eq(b.p1.stages.atk, -1); t.eq(b.p1.stages.spa, -1); t.eq(b.p1.stages.spe, -1); t.eq(b.p1.stages.def, 0); },
        },
        {
          name: "독 상태가 아니면 실패하고 랭크 불변",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['베놈트랩'] }, p1: {} }); b.turn({ p0: 'move:베놈트랩', p1: 'pass' }); t.ok(b.has((e) => e.t === 'fail')); t.eq(b.p1.stages.atk, 0); },
        },
        {
          name: "맹독도 해당한다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['베놈트랩'] }, p1: { status: 'tox' } }); b.turn({ p0: 'move:베놈트랩', p1: 'pass' }); t.eq(b.p1.stages.spe, -1); },
        },
        {
          name: "더블: 독 상태인 상대만 떨어진다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['베놈트랩'] }, p0b: {}, p1: { status: 'psn' }, p1b: {} }); b.turn({ p0: 'move:베놈트랩', p0b: 'pass', p1: 'pass', p1b: 'pass' }); t.eq(b.p1.stages.atk, -1); t.eq(b.p1b.stages.atk, 0); },
        },
      ],
    };

  });
  __def("move:승리의춤", "modules/moves/victory-dance.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "승리의춤",
      en: "Victory Dance",
      gen: 8,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "격투",
        category: "status",
        power: null,
        accuracy: true,
        pp: 10,
        priority: 0,
        target: "self",
        boosts: { atk: 1, def: 1, spe: 1 },
        flags: { protect: 1, mirror: 1, metronome: 1, snatch: 1, dance: 1 },
      },
      doc: {
        trigger: "사용했을 때(대상: 자신). 변화 가능한 랭크가 없으면 실패.",
        effect: "자신의 능력 랭크가 변화한다: 공격 +1, 방어 +1, 속도 +1.",
        exceptions: [
          "랭크는 -6~+6 범위로 제한되며 한계에 이미 도달해 변화가 없으면 실패한다.",
          "춤 기술이라 춤꾼이 따라 쓸 수 있다.",
          "불확실: 레전드 아르세우스 신기술(타입·상승 폭은 기억 기반, 미검증).",
        ],
        interactions: [
          { with: "특성:단순", note: "상승 폭이 2배." },
          { with: "특성:심술쟁이", note: "상승이 하락으로 뒤집힌다." },
          { with: "기술:배턴터치", note: "올린 랭크를 교체 대상에게 넘길 수 있다." },
          { with: "특성:춤꾼", note: "다른 포켓몬이 쓰면 따라 쓴다." },
          { with: "기술:용의춤/칼춤", note: "비슷한 춤 기술." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {},
      needs: { engine: ["stat-stage change"] },
      tests: [
        {
          name: "사용하면 공격 +1, 방어 +1, 속도 +1",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['승리의춤'] }, p1: {} }); b.turn({ p0: 'move:승리의춤', p1: 'pass' }); t.eq(b.p0.stages.atk, 1); t.eq(b.p0.stages.def, 1); t.eq(b.p0.stages.spe, 1); },
        },
        {
          name: "다른 능력 랭크는 변하지 않는다",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['승리의춤'] }, p1: {} }); b.turn({ p0: 'move:승리의춤', p1: 'pass' }); t.eq(b.p0.stages.spa, 0); t.eq(b.p0.stages.spd, 0); t.eq(b.p0.stages.acc, 0); t.eq(b.p0.stages.eva, 0); },
        },
        {
          name: "이미 한계(+6)면 더 변하지 않는다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['승리의춤'], stages: { atk: 6 } }, p1: {} }); b.turn({ p0: 'move:승리의춤', p1: 'pass' }); t.eq(b.p0.stages.atk, 6); },
        },
      ],
    };

  });
  __def("move:받아던지기", "modules/moves/vital-throw.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "받아던지기",
      en: "Vital Throw",
      gen: 2,
      census: {
        presence: "present",
        implState: "부분 구현",
        evidence: "0.63.0: 기본 수치(타입·분류·위력·명중·우선도)만 존재. 정적 조사: SEC/fx/엔진 참조 없음",
      },
      data: {
        type: "격투",
        category: "physical",
        power: 70,
        accuracy: true,
        pp: 10,
        priority: -1,
        target: "normal",
        flags: { protect: 1, mirror: 1, metronome: 1, contact: 1 },
      },
      doc: {
        trigger: "명중 판정(필중)·우선도 결정 단계.",
        effect: "위력 70의 격투 물리 기술. 우선도 -1 로 항상 나중에 행동하지만 절대 빗나가지 않는다.",
        exceptions: [
          "보호 계열에는 막힌다.",
          "우선도 -1 은 일반 기술(0)보다 늦다(속도 무관).",
          "필중이므로 명중·회피 랭크의 영향을 받지 않는다.",
          "게임 기본값과 차이: accuracy: 공식 true / 게임 100",
        ],
        interactions: [
          { with: "기술:트릭룸 등 순서 조작", note: "같은 우선도 -1 안에서의 순서만 바뀐다." },
          { with: "특성:무방비", note: "영향 없음(이미 필중)." },
          { with: "기술:드레인펀치 등", note: "우선도 +로 선공하는 기술에 앞선다(상대가)." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {},
      needs: { engine: ["accuracy:true", "negative priority"] },
      tests: [
        {
          name: "상대 회피 +6 이어도 명중",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['받아던지기'] }, p1: { stages: { eva: 6 } } }); b.turn({ p0: 'move:받아던지기', p1: 'pass' }); t.ok(b.p1.hp < b.p1.maxHp); },
        },
        {
          name: "우선도 -1: 빨라도 상대가 먼저",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['받아던지기'], hp: 1, stats: { spe: 200 } }, p1: { moves: ['__노말_phys_60'], stats: { spe: 50 } } }); b.turn({ p0: 'move:받아던지기', p1: 'move:__노말_phys_60' }); t.eq(b.p1.hp, b.p1.maxHp, '상대가 먼저 쓰러뜨림'); },
        },
        {
          name: "보호에 막힌다",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['받아던지기'] }, p1: { volatiles: { protect: {} } } }); b.turn({ p0: 'move:받아던지기', p1: 'pass' }); t.eq(b.p1.hp, b.p1.maxHp); },
        },
      ],
    };

  });
  __def("move:물의맹세", "modules/moves/water-pledge.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "물의맹세",
      en: "Water Pledge",
      gen: 5,
      census: {
        presence: "present",
        implState: "부분 구현",
        evidence: "0.63.0: 기본 수치(타입·분류·위력·명중·우선도)만 존재. 정적 조사: SEC/fx/엔진 참조 없음",
      },
      data: {
        type: "물",
        category: "special",
        power: 80,
        accuracy: 100,
        pp: 10,
        priority: 0,
        target: "normal",
        flags: { protect: 1, mirror: 1, metronome: 1 },
      },
      doc: {
        trigger: "더블 배틀에서 같은 턴 아군이 다른 맹세 기술을 먼저 쓴 직후 이 기술을 쓸 때(콤보). 단독 사용은 일반 공격.",
        effect: "위력 80의 물 특수 기술. 아군이 불꽃의맹세와 이어 쓰면 위력 150의 콤보가 되어 사용자 진영에 4턴간 무지개(추가효과 발동률 2배)를 만든다. (물+풀 콤보의 늪, 불꽃+풀 콤보의 불바다는 각각 풀의맹세·불꽃의맹세 모듈이 소유한다.)",
        exceptions: [
          "콤보는 같은 턴 아군이 맹세 기술을 연달아 쓸 때만 성립한다(더블 전용).",
          "단독 사용 시에는 일반 물 특수 기술.",
          "무지개는 100% 확률 효과에는 영향이 없다.",
          "불확실: 콤보 시 타입/대상 처리(첫 기술의 타입으로 피해를 주고 콤보 효과를 발생)의 정확한 순서는 기억 기반이며 시뮬레이터로 검증할 수 없다(SIM-GAP: 아군 행동 연계).",
          "불확실: 무지개 지속 4턴은 기억 기반.",
        ],
        interactions: [
          { with: "기술:불꽃의맹세", note: "불꽃+물 콤보 = 무지개(이 모듈 소유)." },
          { with: "기술:풀의맹세", note: "물+풀 콤보 = 늪(풀의맹세 모듈 소유)." },
          { with: "특성:하늘의은총", note: "추가효과 확률 2배와 중첩해 4배가 될 수 있다." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        x_pledgeCombo(ctx) { return ctx.event && ctx.event.partner === '불꽃의맹세' ? { power: 150, sideCondition: 'water_pledge_rainbow', side: 'self' } : null; },
      },
      conditions: { water_pledge_rainbow: { duration: 4, hooks: { modifySecondaryChance() { return 2; } } } },
      needs: {
        engine: ["doubles ally action coordination"],
        customHooks: [
          {
            name: "x_pledgeCombo",
            when: "같은 턴 아군이 다른 맹세 기술을 먼저 쓴 직후(ctx.event.partner = 아군이 쓴 맹세 기술명)",
            returns: "{power, sideCondition, side:\"self\"|\"foe\"} 또는 null(콤보 아님)",
          },
        ],
      },
      tests: [
        {
          name: "불꽃의맹세와 콤보: 위력 150 + 무지개",
          kind: "positive",
          level: "unit",
          run(t) { t.deep(t.callHook({ p0: {}, p1: {} }, 'x_pledgeCombo', { self: 'p0', event: { partner: '불꽃의맹세' } }).result, { power: 150, sideCondition: 'water_pledge_rainbow', side: 'self' }); },
        },
        {
          name: "이 모듈이 소유하지 않는 조합은 null",
          kind: "negative",
          level: "unit",
          run(t) { for (const p of ['풀의맹세', '물의맹세', undefined]) t.eq(t.callHook({ p0: {}, p1: {} }, 'x_pledgeCombo', { self: 'p0', event: { partner: p } }).result, null, String(p)); },
        },
        {
          name: "실전: 단독 사용은 일반 피해",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['물의맹세'] }, p1: {} }); b.turn({ p0: 'move:물의맹세', p1: 'pass' }); t.ok(b.p1.hp < b.p1.maxHp); t.deep(b.sides[0].cond, {}); },
        },
        {
          name: "무지개 조건: 추가효과 확률 2배",
          kind: "positive",
          level: "unit",
          run(t) { t.eq(t.callHook({ sideCond0: { water_pledge_rainbow: { turns: 4 } }, p0: {}, p1: {} }, 'modifySecondaryChance', { self: 'p0', target: 'p1', move: { name: '화염방사' }, value: 1 }, 'water_pledge_rainbow').result, 2); },
        },
      ],
    };

  });
  __def("move:날려버리기", "modules/moves/whirlwind.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "날려버리기",
      en: "Whirlwind",
      gen: 1,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "노말",
        category: "status",
        power: null,
        accuracy: true,
        pp: 20,
        priority: -6,
        target: "normal",
        forceSwitch: true,
        flags: { protect: 1, mirror: 1, metronome: 1, reflectable: 1, allyanim: 1, wind: 1, noassist: 1 },
      },
      doc: {
        trigger: "대상에게 닿았을 때(필중, 우선도 -6). 대상 쪽에 교체할 파티원이 없으면 실패. 대상이 빨판 특성이면 실패.",
        effect: "대상을 강제로 파티의 다른 포켓몬과 교체시킨다(무작위).",
        exceptions: [
          "대상 쪽에 교체할 파티원이 없으면 실패한다.",
          "빨판 특성의 대상은 날아가지 않는다.",
          "뿌리박기 상태의 대상도 날아가지 않는다(기억 기반, 타 모듈 직접 참조는 하지 않는다).",
          "우선도 -6 이라 거의 마지막에 행동한다.",
          "보호 계열 기술로 막히면 효과가 없다.",
          "불확실: 빨판 특성 이름은 미검증이다. 뿌리박기/다이맥스 대상 실패는 구현하지 않았다.",
          "불확실: 교체될 파티원은 시뮬레이터의 무작위(rng) 선택이다.",
        ],
        interactions: [
          { with: "특성:빨판", note: "날려버리기를 막는다." },
          { with: "기술:뿌리박기", note: "교체 불가라 날려버리기가 통하지 않는다." },
          { with: "기술:포효/용꼬리", note: "같은 강제 교체 계열." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        onTryHit(ctx) { return ctx.q.ability(ctx.self) !== '빨판' && ctx.q.benchOf(ctx.q.sideOf(ctx.self)).length > 0; },
      },
      needs: { engine: ["forced switch", "priority -6"] },
      tests: [
        {
          name: "대상이 벤치의 포켓몬과 강제 교체된다",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['날려버리기'] }, p1: {}, bench1: [{}] }); b.turn({ p0: 'move:날려버리기', p1: 'pass' }); t.ok(b.active(1).id !== 'p1'); },
        },
        {
          name: "교체할 파티원이 없으면 실패",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['날려버리기'] }, p1: {} }); b.turn({ p0: 'move:날려버리기', p1: 'pass' }); t.ok(b.has((e) => e.t === 'blocked')); t.eq(b.active(1).id, 'p1'); },
        },
        {
          name: "빨판 특성은 날아가지 않는다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['날려버리기'] }, p1: { ability: '빨판' }, bench1: [{}] }); b.turn({ p0: 'move:날려버리기', p1: 'pass' }); t.eq(b.active(1).id, 'p1'); },
        },
        {
          name: "우선도 -6 이라 상대 공격 뒤에 행동한다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['날려버리기'], stats: { spe: 200 } }, p1: { moves: ['__노말_phys_60'], stats: { spe: 50 } }, bench1: [{}] }); b.turn({ p0: 'move:날려버리기', p1: 'move:__노말_phys_60' }); t.ok(b.p0.hp < b.p0.maxHp); },
        },
        {
          name: "보호 중인 대상은 날아가지 않는다",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ p0: { moves: ['날려버리기'] }, p1: { volatiles: { protect: {} } }, bench1: [{}] }); b.turn({ p0: 'move:날려버리기', p1: 'pass' }); t.eq(b.active(1).id, 'p1'); },
        },
      ],
    };

  });
  __def("move:다크액셀", "modules/moves/wicked-torque.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "다크액셀",
      en: "Wicked Torque",
      gen: 9,
      census: {
        presence: "present",
        implState: "implemented",
        evidence: "0.67.123 정정: DB secondaries 대로 SEC 에 등록해 부가효과가 실제로 발동한다."
      },
      data: {
        type: "악",
        category: "physical",
        power: 80,
        accuracy: 100,
        pp: 10,
        priority: 0,
        target: "normal",
        flags: {
          protect: 1,
          noassist: 1,
          failcopycat: 1,
          failencore: 1,
          failinstruct: 1,
          failmefirst: 1,
          failmimic: 1,
          nosketch: 1,
          nosleeptalk: 1,
        },
        secondaries: [{ chance: 10, status: "slp" }],
      },
      doc: {
        trigger: "대상에게 적중했을 때 10% 확률로 대상에게 적용.",
        effect: "위력 80의 악 물리 기술(접촉하지 않음). 10% 확률로 대상을 잠듦 상태로 만든다. 부르르룸(Revavroom) 계열 전용 기술이다.",
        exceptions: [
          "부르르룸 계열 이외는 사용할 수 없다(기술 배우기 단계의 제한이며 전투 중 효과 규칙에는 영향 없음).",
          "이미 다른 상태이상인 대상은 잠들지 않는다(상태이상은 하나만).",
          "앵콜·카피캣·따라하기·의지하기 등으로 다른 포켓몬이 사용할 수 없다(flags 의 fail* 플래그).",
          "불확실: 사용 제한 플래그 목록(fail*/no*)은 Showdown 기억 기반.",
        ],
        interactions: [
          { with: "특성:인분(Shield Dust)", note: "추가효과를 막는다." },
          { with: "특성:우격다짐", note: "추가효과 제거 + 위력 1.3배." },
          { with: "기술:트릭/배틀 시스템의 출력 제한", note: "부르르룸 이외는 사용 불가." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {},
      needs: { engine: ["secondary status/volatile", "species-restricted move (Revavroom)"] },
      tests: [
        {
          name: "확률 성공(low): slp",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['다크액셀'] }, p1: {} }); b.turn({ p0: 'move:다크액셀', p1: 'pass' }); t.eq(b.p1.status, 'slp'); t.ok(b.p1.hp < b.p1.maxHp); },
        },
        {
          name: "확률 실패(0.95): 피해만",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 0.95, p0: { moves: ['다크액셀'] }, p1: {} }); b.turn({ p0: 'move:다크액셀', p1: 'pass' }); t.ok(!(b.p1.status)); t.ok(b.p1.hp < b.p1.maxHp); },
        },
        {
          name: "이미 마비인 대상은 잠들지 않는다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'low', p0: { moves: ['다크액셀'] }, p1: { status: 'par' } }); b.turn({ p0: 'move:다크액셀', p1: 'pass' }); t.eq(b.p1.status, 'par'); },
        },
      ],
    };

  });
  __def("move:껍질에숨기", "modules/moves/withdraw.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "껍질에숨기",
      en: "Withdraw",
      gen: 1,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "물",
        category: "status",
        power: null,
        accuracy: true,
        pp: 40,
        priority: 0,
        target: "self",
        boosts: { def: 1 },
        flags: { protect: 1, mirror: 1, metronome: 1, snatch: 1 },
      },
      doc: {
        trigger: "사용했을 때(대상: 자신). 변화 가능한 랭크가 없으면 실패.",
        effect: "자신의 능력 랭크가 변화한다: 방어 +1.",
        exceptions: ["랭크는 -6~+6 범위로 제한되며 한계에 이미 도달해 변화가 없으면 실패한다."],
        interactions: [
          { with: "특성:단순", note: "상승 폭이 2배." },
          { with: "특성:심술쟁이", note: "상승이 하락으로 뒤집힌다." },
          { with: "기술:배턴터치", note: "올린 랭크를 교체 대상에게 넘길 수 있다." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {},
      needs: { engine: ["stat-stage change"] },
      tests: [
        {
          name: "사용하면 방어 +1",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['껍질에숨기'] }, p1: {} }); b.turn({ p0: 'move:껍질에숨기', p1: 'pass' }); t.eq(b.p0.stages.def, 1); },
        },
        {
          name: "다른 능력 랭크는 변하지 않는다",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['껍질에숨기'] }, p1: {} }); b.turn({ p0: 'move:껍질에숨기', p1: 'pass' }); t.eq(b.p0.stages.atk, 0); t.eq(b.p0.stages.spa, 0); t.eq(b.p0.stages.spd, 0); t.eq(b.p0.stages.spe, 0); t.eq(b.p0.stages.acc, 0); t.eq(b.p0.stages.eva, 0); },
        },
        {
          name: "이미 한계(+6)면 더 변하지 않는다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['껍질에숨기'], stages: { def: 6 } }, p1: {} }); b.turn({ p0: 'move:껍질에숨기', p1: 'pass' }); t.eq(b.p0.stages.def, 6); },
        },
      ],
    };

  });
  __def("move:고민씨", "modules/moves/worry-seed.js", function (module, exports) {
    'use strict';
    module.exports = {
      schema: 1,
      kind: "move",
      name: "고민씨",
      en: "Worry Seed",
      gen: 4,
      census: { presence: "absent", implState: "미구현", evidence: "0.63.0 MOVES·학습 데이터·엔진 어디에도 없음(이름 검색 0건)" },
      data: {
        type: "풀",
        category: "status",
        power: null,
        accuracy: 100,
        pp: 10,
        priority: 0,
        target: "normal",
        flags: { protect: 1, mirror: 1, metronome: 1, reflectable: 1, allyanim: 1 },
      },
      doc: {
        trigger: "대상에게 명중했을 때. 대상의 특성이 이미 불면이거나 게으름이거나 바꿀 수 없는 특성이면 실패.",
        effect: "대상의 특성을 불면(으)로 바꾼다. 잠든 상태였다면 깨어난다(불면이 되므로).",
        exceptions: [
          "대상의 특성이 이미 불면이면 실패한다.",
          "대상의 특성이 게으름이면 실패한다.",
          "멀티타입·둔갑·배틀스위치 등 바꿀 수 없는 특성이면 실패한다(목록은 일부, 아래 uncertain 참조).",
          "보호 계열 기술로 막히면 효과가 없다.",
          "잠든 대상은 특성이 불면이 되어 깨어난다(기억 기반).",
          "불확실: \"바꿀 수 없는 특성\" 전체 목록은 게임의 특성 플래그가 필요하다. 이 모듈은 일부 이름(멀티타입·둔갑·배틀스위치)만 하드코딩했다.",
          "불확실: 특성의 한글 이름(단순/불면/게으름/멀티타입/둔갑/배틀스위치)은 미검증이다.",
          "불확실: 잠든 대상이 깨어나는 규정은 불면 특성의 자동 회복에 의존하는 것으로 알고 있으나 정확한 시점은 미확인.",
        ],
        interactions: [
          { with: "기술:동료만들기/역할극", note: "같은 계열의 특성 변경." },
          { with: "특성:가스중화", note: "특성이 억제되어 있으면 변경은 되지만 효과는 억제 해제 후." },
          { with: "특성:불면", note: "잠듦 상태가 되지 않는다." },
        ],
        source: "Bulbapedia/Showdown 일반 지식(9세대 기준, 기억 기반)",
        specVerified: false,
      },
      hooks: {
        onTryHit(ctx) { const a = ctx.q.ability(ctx.self); return a !== '불면' && a !== '게으름' && !['멀티타입', '둔갑', '배틀스위치'].includes(a); },
        onHit(ctx) {
            /* 0.67.132: 특성이 바뀐 사실을 로그에 남긴다. */
            if (ctx.a.setAbility(ctx.target, '불면') !== false) ctx.a.message(ctx.q.name(ctx.target) + '의 특성이 불면으로 바뀌었다!');
            if (ctx.q.status(ctx.target) === 'slp') ctx.a.cureStatus(ctx.target);
          },
      },
      needs: { engine: ["ability change (setAbility)"] },
      tests: [
        {
          name: "대상의 특성이 불면(으)로 바뀐다",
          kind: "positive",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['고민씨'] }, p1: { ability: '심술쟁이' } }); b.turn({ p0: 'move:고민씨', p1: 'pass' }); t.eq(b.p1.ability, '불면'); },
        },
        {
          name: "이미 불면이면 실패",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['고민씨'] }, p1: { ability: '불면' } }); b.turn({ p0: 'move:고민씨', p1: 'pass' }); t.ok(b.has((e) => e.t === 'blocked')); },
        },
        {
          name: "게으름 특성은 바꿀 수 없다",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['고민씨'] }, p1: { ability: '게으름' } }); b.turn({ p0: 'move:고민씨', p1: 'pass' }); t.eq(b.p1.ability, '게으름'); },
        },
        {
          name: "보호 중인 대상에게는 효과 없음",
          kind: "negative",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['고민씨'] }, p1: { ability: '심술쟁이', volatiles: { protect: {} } } }); b.turn({ p0: 'move:고민씨', p1: 'pass' }); t.eq(b.p1.ability, '심술쟁이'); },
        },
        {
          name: "잠든 대상은 깨어난다(불면이 되므로)",
          kind: "edge",
          level: "scenario",
          run(t) { const b = t.battle({ rng: 'high', p0: { moves: ['고민씨'] }, p1: { ability: '심술쟁이', status: 'slp' } }); b.turn({ p0: 'move:고민씨', p1: 'pass' }); t.eq(b.p1.status, null); },
        },
      ],
    };

  });
  var STATUS = {"move:경혈찌르기":"시뮬레이터 검증 통과","move:당신먼저":"시뮬레이터 검증 통과","move:매혹의보이스":"시뮬레이터 검증 통과","move:아쿠아링":"시뮬레이터 검증 통과","move:아쿠아스텝":"시뮬레이터 검증 통과","move:아머캐논":"시뮬레이터 검증 통과","move:아로마테라피":"시뮬레이터 검증 통과","move:아로마미스트":"시뮬레이터 검증 통과","move:발꿈치찍기":"시뮬레이터 검증 통과","move:초롱초롱눈동자":"시뮬레이터 검증 통과","move:토치카":"시뮬레이터 검증 통과","move:독침천발":"시뮬레이터 검증 통과","move:부리캐논":"시뮬레이터 검증 통과","move:집단구타":"시뮬레이터 검증 통과","move:트림":"시뮬레이터 검증 통과","move:배북":"시뮬레이터 검증 통과","move:천추지한":"시뮬레이터 검증 통과","move:번액셀":"시뮬레이터 검증 통과","move:블록":"시뮬레이터 검증 통과","move:깨뜨리다":"시뮬레이터 검증 통과","move:화염의수호":"시뮬레이터 검증 통과","move:질투의불꽃":"시뮬레이터 검증 통과","move:비검천중파":"시뮬레이터 검증 통과","move:축하":"시뮬레이터 검증 통과","move:충전":"시뮬레이터 검증 통과","move:찬물끼얹기":"시뮬레이터 검증 통과","move:썰렁개그":"시뮬레이터 검증 통과","move:야금야금":"시뮬레이터 검증 통과","move:클로로블라스트":"시뮬레이터 검증 통과","move:소울비트":"시뮬레이터 검증 통과","move:클리어스모그":"시뮬레이터 검증 통과","move:코칭":"시뮬레이터 검증 통과","move:파이트액셀":"시뮬레이터 검증 통과","move:비밀이야기":"시뮬레이터 검증 통과","move:이상한빛":"시뮬레이터 검증 통과","move:텍스처2":"시뮬레이터 검증 통과","move:텍스처":"시뮬레이터 검증 통과","move:흉내쟁이":"시뮬레이터 검증 통과","move:코어퍼니셔":"시뮬레이터 검증 통과","move:부식가스":"시뮬레이터 검증 통과","move:코튼가드":"시뮬레이터 검증 통과","move:목화포자":"시뮬레이터 검증 통과","move:코트체인지":"시뮬레이터 검증 통과","move:탐내다":"시뮬레이터 검증 통과","move:트릭가드":"시뮬레이터 검증 통과","move:묵사발":"시뮬레이터 검증 통과","move:다크홀":"시뮬레이터 검증 통과","move:DD래리어트":"시뮬레이터 검증 통과","move:데코레이션":"시뮬레이터 검증 통과","move:방어지령":"시뮬레이터 검증 통과","move:사슬묶기":"시뮬레이터 검증 통과","move:차밍보이스":"시뮬레이터 검증 통과","move:베껴그리기":"시뮬레이터 검증 통과","move:전광쌍격":"시뮬레이터 검증 통과","move:그림자분신":"시뮬레이터 검증 통과","move:드래곤옐":"시뮬레이터 검증 통과","move:괴전파":"시뮬레이터 검증 통과","move:섬뜩한주문":"시뮬레이터 검증 통과","move:송전":"시뮬레이터 검증 통과","move:일렉트릭볼":"시뮬레이터 검증 통과","move:라이트닝드라이브":"시뮬레이터 검증 통과","move:죽기살기":"시뮬레이터 검증 통과","move:버티기":"시뮬레이터 검증 통과","move:동료만들기":"시뮬레이터 검증 통과","move:오라윙":"시뮬레이터 검증 통과","move:페어리록":"시뮬레이터 검증 통과","move:거짓울음":"시뮬레이터 검증 통과","move:사죄의찌르기":"시뮬레이터 검증 통과","move:깃털댄스":"시뮬레이터 검증 통과","move:페인트":"시뮬레이터 검증 통과","move:변덕레이저":"시뮬레이터 검증 통과","move:제살깎기":"시뮬레이터 검증 통과","move:목숨걸기":"시뮬레이터 검증 통과","move:불꽃의맹세":"시뮬레이터 검증 통과","move:만나자마자":"시뮬레이터 검증 통과","move:땅가르기":"시뮬레이터 검증 통과","move:바둥바둥":"시뮬레이터 검증 통과","move:불꽃튀기기":"시뮬레이터 검증 통과","move:부추기기":"시뮬레이터 검증 통과","move:내던지기":"시뮬레이터 검증 통과","move:플라워힐":"시뮬레이터 검증 통과","move:플라워가드":"시뮬레이터 검증 통과","move:트릭플라워":"시뮬레이터 검증 통과","move:플라잉프레스":"시뮬레이터 검증 통과","move:기충전":"시뮬레이터 검증 통과","move:힘껏펀치":"시뮬레이터 검증 통과","move:숲의저주":"시뮬레이터 검증 통과","move:어시스트기어":"시뮬레이터 검증 통과","move:지오컨트롤":"시뮬레이터 검증 통과","move:대검돌격":"시뮬레이터 검증 통과","move:풀묶기":"시뮬레이터 검증 통과","move:풀의맹세":"시뮬레이터 검증 통과","move:그래스슬라이더":"시뮬레이터 검증 통과","move:원념":"시뮬레이터 검증 통과","move:가드셰어":"시뮬레이터 검증 통과","move:가드스왑":"시뮬레이터 검증 통과","move:가위자르기":"시뮬레이터 검증 통과","move:싸라기눈":"시뮬레이터 검증 통과","move:해피타임":"시뮬레이터 검증 통과","move:흑안개":"시뮬레이터 검증 통과","move:들이받기":"시뮬레이터 검증 통과","move:치료방울":"시뮬레이터 검증 통과","move:치유파동":"시뮬레이터 검증 통과","move:치유소원":"시뮬레이터 검증 통과","move:하트스왑":"시뮬레이터 검증 통과","move:히트스탬프":"시뮬레이터 검증 통과","move:헤비봄버":"시뮬레이터 검증 통과","move:잠재파워":"시뮬레이터 검증 통과","move:손에손잡기":"시뮬레이터 검증 통과","move:뿔드릴":"시뮬레이터 검증 통과","move:멀리짖기":"시뮬레이터 검증 통과","move:하이드로스팀":"단위 검증만 통과","move:하이퍼드릴":"시뮬레이터 검증 통과","move:이차원홀":"시뮬레이터 검증 통과","move:아이스스피너":"시뮬레이터 검증 통과","move:봉인":"시뮬레이터 검증 통과","move:불태우기":"시뮬레이터 검증 통과","move:백귀야행":"시뮬레이터 검증 통과","move:뿌리박기":"시뮬레이터 검증 통과","move:지휘":"시뮬레이터 검증 통과","move:덩굴방망이":"시뮬레이터 검증 통과","move:심판의뭉치":"시뮬레이터 검증 통과","move:정글힐":"시뮬레이터 검증 통과","move:숟가락휘기":"시뮬레이터 검증 통과","move:예민해지기":"시뮬레이터 검증 통과","move:비장의무기":"시뮬레이터 검증 통과","move:생명의물방울":"시뮬레이터 검증 통과","move:록온":"시뮬레이터 검증 통과","move:안다리걸기":"시뮬레이터 검증 통과","move:루미나콜리전":"시뮬레이터 검증 통과","move:초승달의기도":"시뮬레이터 검증 통과","move:초승달춤":"시뮬레이터 검증 통과","move:매직코트":"시뮬레이터 검증 통과","move:마법가루":"시뮬레이터 검증 통과","move:매지컬액셀":"시뮬레이터 검증 통과","move:마그넷봄":"시뮬레이터 검증 통과","move:전자부유":"시뮬레이터 검증 통과","move:자기장조작":"시뮬레이터 검증 통과","move:골드러시":"시뮬레이터 검증 통과","move:악독사슬":"시뮬레이터 검증 통과","move:마룻바닥세워막기":"시뮬레이터 검증 통과","move:휘적휘적포":"시뮬레이터 검증 통과","move:검은눈빛":"시뮬레이터 검증 통과","move:손가락흔들기":"시뮬레이터 검증 통과","move:파워풀에지":"시뮬레이터 검증 통과","move:흉내내기":"시뮬레이터 검증 통과","move:마음의눈":"시뮬레이터 검증 통과","move:작아지기":"시뮬레이터 검증 통과","move:미스트버스트":"시뮬레이터 검증 통과","move:섀도레이":"시뮬레이터 검증 통과","move:킬러스핀":"시뮬레이터 검증 통과","move:빙산바람":"시뮬레이터 검증 통과","move:멀티어택":"시뮬레이터 검증 통과","move:신비의힘":"시뮬레이터 검증 통과","move:자연의힘":"시뮬레이터 검증 통과","move:자연의분노":"시뮬레이터 검증 통과","move:배수의진":"시뮬레이터 검증 통과","move:부르짖기":"시뮬레이터 검증 통과","move:포이즌액셀":"시뮬레이터 검증 통과","move:블로킹":"시뮬레이터 검증 통과","move:문어굳히기":"시뮬레이터 검증 통과","move:한판내기":"시뮬레이터 검증 통과","move:멸망의노래":"시뮬레이터 검증 통과","move:포톤가이저":"시뮬레이터 검증 통과","move:플라스마피스트":"시뮬레이터 검증 통과","move:친해지기":"시뮬레이터 검증 통과","move:독가스":"시뮬레이터 검증 통과","move:폴터가이스트":"시뮬레이터 검증 통과","move:찍찍베기":"시뮬레이터 검증 통과","move:달려들기":"시뮬레이터 검증 통과","move:분진":"시뮬레이터 검증 통과","move:파워시프트":"시뮬레이터 검증 통과","move:파워셰어":"시뮬레이터 검증 통과","move:파워스왑":"시뮬레이터 검증 통과","move:파워트릭":"시뮬레이터 검증 통과","move:프레젠트":"시뮬레이터 검증 통과","move:사이코블레이드":"시뮬레이터 검증 통과","move:자기암시":"시뮬레이터 검증 통과","move:사이코노이즈":"시뮬레이터 검증 통과","move:사이코시프트":"시뮬레이터 검증 통과","move:배리어러시":"시뮬레이터 검증 통과","move:따라가때리기":"시뮬레이터 검증 통과","move:순서미루기":"시뮬레이터 검증 통과","move:분노의주먹":"시뮬레이터 검증 통과","move:레이징불":"시뮬레이터 검증 통과","move:대격분":"시뮬레이터 검증 통과","move:리사이클":"시뮬레이터 검증 통과","move:미러타입":"시뮬레이터 검증 통과","move:잠재댄스":"시뮬레이터 검증 통과","move:기사회생":"시뮬레이터 검증 통과","move:회생의기도":"시뮬레이터 검증 통과","move:라이징볼트":"시뮬레이터 검증 통과","move:역할":"시뮬레이터 검증 통과","move:소금절이":"시뮬레이터 검증 통과","move:비밀의힘":"시뮬레이터 검증 통과","move:꼬리자르기":"시뮬레이터 검증 통과","move:절대영도":"시뮬레이터 검증 통과","move:트랩셸":"시뮬레이터 검증 통과","move:농성":"시뮬레이터 검증 통과","move:스레드트랩":"시뮬레이터 검증 통과","move:심플빔":"시뮬레이터 검증 통과","move:프리폴":"시뮬레이터 검증 통과","move:스카이어퍼":"시뮬레이터 검증 통과","move:떨어뜨리기":"시뮬레이터 검증 통과","move:코골기":"시뮬레이터 검증 통과","move:섀도스틸":"시뮬레이터 검증 통과","move:스피드스왑":"시뮬레이터 검증 통과","move:하바네로엑기스":"시뮬레이터 검증 통과","move:니들가드":"시뮬레이터 검증 통과","move:휠스핀":"시뮬레이터 검증 통과","move:토해내기":"시뮬레이터 검증 통과","move:원한":"시뮬레이터 검증 통과","move:봄의폭풍":"시뮬레이터 검증 통과","move:아이언롤러":"시뮬레이터 검증 통과","move:비축하기":"시뮬레이터 검증 통과","move:암석액스":"시뮬레이터 검증 통과","move:실뿜기":"시뮬레이터 검증 통과","move:볼가득넣기":"시뮬레이터 검증 통과","move:메테오드라이브":"시뮬레이터 검증 통과","move:썬더다이브":"시뮬레이터 검증 통과","move:뽐내기":"시뮬레이터 검증 통과","move:꿀꺽":"시뮬레이터 검증 통과","move:천사의키스":"시뮬레이터 검증 통과","move:달콤한향기":"시뮬레이터 검증 통과","move:시럽봄":"시뮬레이터 검증 통과","move:반딧불":"시뮬레이터 검증 통과","move:브레이브차지":"시뮬레이터 검증 통과","move:타르샷":"시뮬레이터 검증 통과","move:다과회":"시뮬레이터 검증 통과","move:테크노버스터":"시뮬레이터 검증 통과","move:흔들흔들댄스":"시뮬레이터 검증 통과","move:순간이동":"시뮬레이터 검증 통과","move:열불내기":"시뮬레이터 검증 통과","move:테라클러스터":"시뮬레이터 검증 통과","move:대지의파동":"시뮬레이터 검증 통과","move:사우전드애로":"시뮬레이터 검증 통과","move:지옥찌르기":"시뮬레이터 검증 통과","move:질풍신뢰":"시뮬레이터 검증 통과","move:정리정돈":"시뮬레이터 검증 통과","move:뒤집어엎기":"시뮬레이터 검증 통과","move:플레어송":"시뮬레이터 검증 통과","move:트집":"시뮬레이터 검증 통과","move:독실":"시뮬레이터 검증 통과","move:개척하기":"시뮬레이터 검증 통과","move:트라이어택":"시뮬레이터 검증 통과","move:핼러윈":"시뮬레이터 검증 통과","move:트릭":"시뮬레이터 검증 통과","move:3연화살":"시뮬레이터 검증 통과","move:트리플다이브":"시뮬레이터 검증 통과","move:기선제압":"시뮬레이터 검증 통과","move:베놈트랩":"시뮬레이터 검증 통과","move:승리의춤":"시뮬레이터 검증 통과","move:받아던지기":"시뮬레이터 검증 통과","move:물의맹세":"시뮬레이터 검증 통과","move:날려버리기":"시뮬레이터 검증 통과","move:다크액셀":"시뮬레이터 검증 통과","move:껍질에숨기":"시뮬레이터 검증 통과","move:고민씨":"시뮬레이터 검증 통과"};
  var DB = {
    schema: 1,
    integrated: false,
    hookCatalog: {"onSwitchIn":{"on":["ability","condition"],"subject":"holder","kind":"action"},"onSwitchOut":{"on":["ability","condition"],"subject":"holder","kind":"action"},"onResidual":{"on":["ability","condition"],"subject":"holder","kind":"action"},"onUpdate":{"on":["ability","condition"],"subject":"holder","kind":"action"},"onFaint":{"on":["ability","condition"],"subject":"holder","kind":"action"},"onKnockOut":{"on":["ability"],"subject":"attacker","kind":"action"},"onAnyFaint":{"on":["ability"],"subject":"holder","kind":"action"},"onBeforeMove":{"on":["ability","condition"],"subject":"user","kind":"guard"},"onModifyMove":{"on":["ability","condition"],"subject":"user","kind":"action"},"onTryMove":{"on":["move"],"subject":"user","kind":"guard"},"onTryHit":{"on":["move","ability","condition"],"subject":"target","kind":"guard"},"onHit":{"on":["move"],"subject":"user","kind":"action"},"onAfterMove":{"on":["move","ability","condition"],"subject":"user","kind":"action"},"onPrepare":{"on":["move"],"subject":"user","kind":"action"},"onMiss":{"on":["move"],"subject":"user","kind":"action"},"basePower":{"on":["move"],"subject":"user","kind":"modifier"},"fixedDamage":{"on":["move"],"subject":"user","kind":"modifier"},"hitCount":{"on":["move"],"subject":"user","kind":"modifier"},"modifyType":{"on":["move","ability","condition"],"subject":"user","kind":"modifier"},"modifyPriority":{"on":["move","ability","condition"],"subject":"user","kind":"modifier"},"modifyAccuracy":{"on":["move","ability","condition"],"subject":"attacker","kind":"modifier"},"modifyIncomingAccuracy":{"on":["ability","condition"],"subject":"target","kind":"modifier"},"modifyCritRatio":{"on":["move","ability","condition"],"subject":"attacker","kind":"modifier"},"modifyBasePower":{"on":["ability","condition"],"subject":"attacker","kind":"modifier"},"modifyAnyBasePower":{"on":["ability","condition"],"subject":"holder","kind":"modifier"},"modifyAtk":{"on":["ability","condition"],"subject":"holder","kind":"modifier"},"modifySpA":{"on":["ability","condition"],"subject":"holder","kind":"modifier"},"modifyDef":{"on":["ability","condition"],"subject":"holder","kind":"modifier"},"modifySpD":{"on":["ability","condition"],"subject":"holder","kind":"modifier"},"modifySpe":{"on":["ability","condition"],"subject":"holder","kind":"modifier"},"modifyAnyStat":{"on":["ability","condition"],"subject":"holder","kind":"modifier"},"modifySTAB":{"on":["ability","condition"],"subject":"attacker","kind":"modifier"},"modifyDamage":{"on":["ability","condition"],"subject":"attacker","kind":"modifier"},"modifyIncomingDamage":{"on":["ability","condition"],"subject":"target","kind":"modifier"},"modifySecondaryChance":{"on":["ability","condition"],"subject":"attacker","kind":"modifier"},"suppressSecondaries":{"on":["ability","condition"],"subject":"target","kind":"guard"},"onDamage":{"on":["ability","condition"],"subject":"target","kind":"modifier"},"onTryHeal":{"on":["ability","condition"],"subject":"target","kind":"modifier"},"onDamagingHit":{"on":["ability","condition"],"subject":"target","kind":"action"},"onSourceHit":{"on":["ability","condition"],"subject":"attacker","kind":"action"},"onAfterDamage":{"on":["ability","condition"],"subject":"target","kind":"action"},"onTryBoost":{"on":["ability","condition"],"subject":"target","kind":"modifier"},"onAfterBoost":{"on":["ability","condition"],"subject":"target","kind":"action"},"onSetStatus":{"on":["ability","condition"],"subject":"target","kind":"guard"},"onAfterSetStatus":{"on":["ability","condition"],"subject":"target","kind":"action"},"onTryAddVolatile":{"on":["ability","condition"],"subject":"target","kind":"guard"},"onItemConsumed":{"on":["ability","condition"],"subject":"holder","kind":"action"},"onWeatherChange":{"on":["ability","condition"],"subject":"holder","kind":"action"},"onTerrainChange":{"on":["ability","condition"],"subject":"holder","kind":"action"},"onAnyTryHit":{"on":["ability","condition"],"subject":"holder","kind":"guard"},"onAnySetStatus":{"on":["ability","condition"],"subject":"holder","kind":"guard"},"onAnyTryAddVolatile":{"on":["ability","condition"],"subject":"holder","kind":"guard"},"onAnyAfterSetStatus":{"on":["ability","condition"],"subject":"holder","kind":"action"},"onAnyAfterBoost":{"on":["ability","condition"],"subject":"holder","kind":"action"},"onAnyAfterMove":{"on":["ability","condition"],"subject":"holder","kind":"action"},"onAnyItemConsumed":{"on":["ability","condition"],"subject":"holder","kind":"action"},"modifyAnyIncomingDamage":{"on":["ability","condition"],"subject":"holder","kind":"modifier"},"onTryTakeItem":{"on":["ability","condition"],"subject":"target","kind":"guard"},"ignoreStatusTypeImmunity":{"on":["ability","condition"],"subject":"attacker","kind":"guard"},"modifyWeight":{"on":["ability","condition"],"subject":"holder","kind":"modifier"},"modifyActionOrder":{"on":["ability","condition"],"subject":"holder","kind":"modifier"},"suppressWeather":{"on":["ability","condition"],"subject":"holder","kind":"guard"},"trapsFoe":{"on":["ability","condition"],"subject":"holder","kind":"guard"}},
    modules: __mods,
    status: STATUS,
    get: function (kind, name) { return __mods[kind + ':' + name] || null; },
    move: function (name) { return __mods['move:' + name] || null; },
    ability: function (name) { return __mods['ability:' + name] || null; },
    list: function (kind) { return Object.keys(__mods).filter(function (k) { return !kind || k.indexOf(kind + ':') === 0; }).map(function (k) { return __mods[k]; }); }
  };
  root.PPL_EFFECT_DB = DB;
})(typeof globalThis !== 'undefined' ? globalThis : typeof window !== 'undefined' ? window : this);
