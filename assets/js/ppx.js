/* ============================================================================
 * PPX — Pokémon Pro League 효과 DB 연결 어댑터 (0.67.1 사본 전용)
 *  - PPL_EFFECT_DB(기술 모듈 번들)의 ctx.q / ctx.a 인터페이스를 게임 엔진의 유닛·env 구조에 연결한다.
 *  - 게임 전역(MV, MOVES, bstat, applyAil, lowerStage, hasAbility, activeMons, CUR_ENV …)을 직접 사용한다.
 *  - DB 기술은 fx:"pplx" (변화기) 또는 이름 기반 훅(공격기)으로 분기한다. 비활성 시 기존 동작과 100% 동일.
 * ========================================================================== */
const PPX=(()=>{
"use strict";
const DB=globalThis.PPL_EFFECT_DB;
const CFG={enabled:true,debug:false};
const BOOST_MAP={acc:"acc",accuracy:"acc",eva:"eva",evasion:"eva"};
const STAGE_KEYS=["atk","def","spa","spd","spe","acc","eva"];
const TYPE_ORDER=null;
const EN_WEATHER={sun:"sun",rain:"rain",sand:"sand",snow:"snow",hail:"snow",thunder:"thunder"};
let LOG=[];                       // 현재 전투 로그(진입점에서 갱신)
let ENV=null;
const rngf=()=>Math.random();
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const msg=(t)=>{LOG.push(t)};
const envNow=()=>ENV||CUR_ENV;
const X=(u)=>u._px||(u._px={vol:{},extra:{},abilityState:{}});
const sideOf=(u)=>u.s;
const act2=(s)=>{const e=envNow();return e&&e.teams&&e.teams[s]?e.teams[s].slice(0,2).filter(p=>p.hpNow>0):[]};
const allActive=()=>[...act2(0),...act2(1)];
const mod=(name)=>DB&&DB.move?DB.move(name):null;

/* ───────── 조건(휘발성/진영/필드) 레지스트리 ───────── */
const COND={};   // key → def  (기술 모듈의 conditions 합본)
const COND_OWNER={};
function registerConditions(){
  if(!DB)return;
  for(const m of DB.list("move")){
    for(const [k,def] of Object.entries(m.conditions||{})){COND[k]=def;COND_OWNER[k]=m.name}
  }
}
const BUILTIN={flinch:{duration:1},confusion:{duration:4},substitute:{duration:0},trapped:{duration:0},embargo:{duration:5},charging:{duration:0},magicroom:{duration:5}};
const condDef=(k)=>COND[k]||BUILTIN[k]||null;

/* ───────── ctx 구성 ───────── */
function mkCtx(holder,fields,state,label){
  return Object.assign({self:holder,target:undefined,source:undefined,move:undefined,damage:undefined,value:undefined,event:undefined,
    state:state||{},effectName:label||"",q:Q,a:A,rng:rngf,chance:(p)=>p>=100?true:p<=0?false:rngf()*100<p,
    randomInt:(lo,hi)=>lo+Math.floor(rngf()*(hi-lo+1)),sample:(arr)=>arr[Math.floor(rngf()*arr.length)%arr.length]},fields||{});
}
let depth=0;
function call(fn,holder,fields,state,label){
  if(++depth>60){depth=0;throw new Error("PPX 훅 재귀 깊이 초과: "+label)}
  try{return fn(mkCtx(holder,fields,state,label))}finally{depth--}
}

/* 홀더(유닛)가 가진 핸들러 수집: 휘발성 조건 + 진영 조건 + 필드 조건 */
function handlers(holder,name){
  const out=[];const env=envNow();
  if(holder&&holder._px){for(const [k,inst] of Object.entries(holder._px.vol)){const def=condDef(k);if(def&&def.hooks&&typeof def.hooks[name]==="function")out.push({fn:def.hooks[name],state:inst.data,label:"volatile:"+k,holder,key:k,def,inst})}}
  if(env&&env._px&&holder){
    const S=env._px.side[holder.s];
    if(S)for(const [k,inst] of Object.entries(S.cond)){const def=condDef(k);if(def&&def.hooks&&typeof def.hooks[name]==="function")out.push({fn:def.hooks[name],state:inst.data,label:"side:"+k,holder,key:k,def,inst})}
    for(const [k,inst] of Object.entries(env._px.pseudo)){const def=condDef(k);if(def&&def.hooks&&typeof def.hooks[name]==="function")out.push({fn:def.hooks[name],state:inst.data,label:"field:"+k,holder,key:k,def,inst})}
  }
  return out;
}
const fire=(n,h,f)=>{for(const x of handlers(h,n))call(x.fn,x.holder,f,x.state,x.label)};
const guard=(n,h,f)=>{let ok=true;for(const x of handlers(h,n)){if(call(x.fn,x.holder,f,x.state,x.label)===false)ok=false}return ok};
const anyTrue=(n,h,f)=>{for(const x of handlers(h,n)){if(call(x.fn,x.holder,f,x.state,x.label)===true)return true}return false};
const multOf=(n,h,f,base=1)=>{let v=base;for(const x of handlers(h,n)){const r=call(x.fn,x.holder,Object.assign({value:v},f),x.state,x.label);if(typeof r==="number")v*=r}return v};

/* ───────── 기술 뷰 ───────── */
const KO_CAT={p:"physical",s:"special",x:"status"};
function viewMove(name){
  const mdl=mod(name);const g=MV[name];
  let v;
  if(mdl){const d=mdl.data||{};v=Object.assign({},d,{name,type:d.type,category:d.category,power:d.power==null?null:d.power,accuracy:d.accuracy,priority:d.priority||0,target:d.target||"normal",flags:Object.assign({},d.flags||{})});v._module=mdl}
  else if(g){v={name,type:g.t,category:KO_CAT[g.c]||"status",power:g.p||null,accuracy:g.q===0?true:g.q,priority:g.pr||0,target:g.a?"allAdjacentFoes":"normal",flags:{}};if(CONTACT_MOVES.has(name))v.flags.contact=1;v._game=true}
  else return null;
  v.effectivePriority=v.priority;return v;
}

/* ───────── 질의 q ───────── */
const gstatus=(b)=>b.ail==="psn"?(b.tox>0?"tox":"psn"):(b.ail||null);
const Q={
  hp:(b)=>b.hpNow,maxHp:(b)=>b.stats.hp,hpRatio:(b)=>b.hpNow/Math.max(1,b.stats.hp),level:(b)=>Number(b.level)||50,
  weightKg:(b)=>{const form=b.giratinaForm||b.shayminForm||b.hoopaForm,formWeight=globalThis.PPL_POKEMON_FORM_WEIGHT_KG?.[b.dex]?.[form],raw=b.weightKg??b._weight??formWeight??globalThis.PPL_POKEMON_WEIGHT_KG?.[b.dex],w=Number.isFinite(Number(raw))?Number(raw):estWeight(b);return Math.max(0.1,Math.floor(w*10)/10)},
  enteredThisTurn:(b)=>b.lastSwitchTurn===(envNow().turn||0)&&b.lastSwitchTurn>0,gender:(b)=>b.gender,name:(b)=>b._species||b.name,
  stat:(b,k)=>bstat(b,k),baseStat:(b,k)=>b.stats[k],stage:(b,k)=>(b.st&&b.st[BOOST_MAP[k]||k])||0,speed:(b)=>bstat(b,"spe"),
  types:(b)=>(b.type||[]).slice(),hasType:(b,t)=>(b.type||[]).includes(t),
  status:gstatus,ability:(b)=>abilitySuppressed(b,envNow())?"":(b.ability||""),item:(b)=>b.item||null,hasItem:(b)=>!!b.item,
  usedItem:(b)=>b._usedItem||null,
  maxPP:(b,n)=>ppMax(b,n),isBerry:(i)=>typeof i==="string"&&i.endsWith("열매"),
  isGrounded:(b)=>isGrounded(b),isFainted:(b)=>b.hpNow<=0,
  volatile:(b,k)=>{if(k==="substitute")return b.subHP>0?{hp:b.subHP}:undefined;if(k==="confusion")return b.conf>0?{turns:b.conf}:undefined;const i=X(b).vol[k];return i?i.data:undefined},
  hasVolatile:(b,k)=>{if(k==="substitute")return b.subHP>0;if(k==="confusion")return b.conf>0;if(k==="flinch")return !!b.flinch;if(k==="taunt")return b.taunt>0;return !!X(b).vol[k]},
  volatileTurns:(b,k)=>{const i=X(b).vol[k];return i?i.turns:0},
  moveSlots:(b)=>(b.moves||[]).map(n=>({name:n,pp:ppLeft(b,n),maxpp:ppMax(b,n),disabled:b.disabledMove===n?1:0,used:!!(X(b).extra["used:"+n])})),
  hasMove:(b,n)=>(b.moves||[]).includes(n),
  lastMove:(b)=>b.lastMove||null,lastMoveTurn:(b)=>b.actedTurn||-1,
  lastMoveAny:()=>{const e=envNow();return e&&e._px&&e._px.lastMoveAny?e._px.lastMoveAny.name:null},
  prevMoveAny:()=>{const e=envNow();return e&&e._px&&e._px.prevMoveAny?e._px.prevMoveAny.name:null},
  lastMoveFailed:(b)=>b._curFail===true||b._prevFail===true,
  movedThisTurn:(b)=>b.actedTurn===envNow().turn,
  turnsOnField:(b)=>Math.max(0,(envNow().turn||0)-(b.lastSwitchTurn||0)-(b.lastSwitchTurn?0:0)),
  isFirstTurn:(b)=>{const e=envNow();const t=b._px&&b._px.enterTurn;return t===undefined?false:(e.turn||0)===t+1},
  damagedThisTurn:(b)=>b.dmgTurn===envNow().turn?(b._px&&b._px.dmgAmt)||1:0,
  hitCount:(b)=>b._px&&b._px.hits||0,lastDamageTaken:(b)=>b.lastDmgBy||null,
  lockTurnsLeft:(b)=>b._px&&b._px.lock?b._px.lock.turns:0,
  sideOf:(b)=>b.s,isAlly:(a,b)=>a!==b&&a.s===b.s,isFoe:(a,b)=>a.s!==b.s,
  foesOf:(b)=>act2(1-b.s),alliesOf:(b)=>act2(b.s).filter(x=>x!==b),activeOf:(s)=>act2(s),
  partyOf:(s)=>envNow().teams[s].filter(p=>!p._ph),benchOf:(s)=>envNow().teams[s].slice(2).filter(p=>p.hpNow>0),
  isDoubles:()=>true,allActive:()=>allActive(),
  weather:()=>{const e=envNow();return (typeof weatherSuppressed==="function"&&weatherSuppressed(e))||!WEATHER||!WEATHER.id?null:WEATHER.id},
  rawWeather:()=>WEATHER&&WEATHER.id||null,weatherTurns:()=>envNow().weatherTurns||0,
  terrain:()=>envNow().terrain||null,terrainTurns:()=>envNow().terrainTurns||0,
  pseudoWeather:(k)=>{const i=envNow()._px.pseudo[k];return i?i.data:undefined},hasPseudoWeather:(k)=>!!envNow()._px.pseudo[k],
  trickRoom:()=>envNow().tr>0,gravity:()=>envNow().grav>0,turn:()=>envNow().turn||0,
  /* 0.67.127: 앱은 리플렉터·빛의장막·순풍 등을 네이티브 필드(env.side[s].rf 등)에 저장한다. DB 모듈이 sideCond 로 조회할 때 이 필드도 함께 본다(코트체인지가 설치기를 못 찾던 원인). */
  sideCond:(s,k)=>{const i=envNow()._px.side[s].cond[k];if(i)return i.data;const nv=sideNative(s,k);return nv===undefined?undefined:{turns:nv}},hasSideCond:(s,k)=>!!envNow()._px.side[s].cond[k]||sideNative(s,k)!==undefined,
  sideCondKeys:(s)=>{const out=Object.keys(envNow()._px.side[s].cond);for(const k of Object.keys(SIDE_COND_NATIVE))if(sideNative(s,k)!==undefined&&!out.includes(k))out.push(k);return out},
  
  hazard:(s,k)=>hazGet(s,k),hazardKeys:(s)=>hazKeys(s),
  typeEffectiveness:(mt,dt)=>typeMultiplier(mt,dt),
  moveData:(n)=>viewMove(n),allMoveNames:()=>MOVES.map(m=>m.n),
  isUsingMoveCategory:()=>envNow()._px.curMove?envNow()._px.curMove.category:null,
  pendingAction:(b)=>{const e=envNow();const a=e&&e._acts&&e._acts.find(x=>x.u===b);if(!a||b.actedTurn===e.turn)return null;if(a.swap)return {type:'switch',priority:a.pr||0};return a.c&&a.c.m?{type:'move',moveName:a.c.m.n,priority:a.pr||0}:null},
  didThisTurnTakeDamageFrom:(b)=>(b.extra&&b.extra.hitBy)||[],
  extra:(b,k)=>X(b).extra[k],
  statsRaisedThisTurn:(b)=>(b._px&&b._px.raisedTurn===envNow().turn)?Object.values(b._px.raised||{}).reduce((s,v)=>s+Math.max(0,v),0):0,
};
/* 실제 도감 몸무게가 없는 테스트 더미 등에 한해 종족값 기반 근사치를 보조값으로 사용한다. */
function estWeight(b){const st=b.baseStats||b.stats;const bulk=(st.hp||50)+(st.def||50)+(st.spd||50);return Math.max(1,Math.round(bulk*bulk/900*(b.type&&b.type.includes("강철")?1.6:1)))}
/* 설치기: 게임 env.hazards[s] = {rock,spikes,toxic,web} ↔ DB 키 */
const HZ_MAP={stealthrock:"rock",spikes:"spikes",toxicspikes:"toxic",stickyweb:"web"};
function hazGet(s,k){const h=envNow().hazards[s];const g=HZ_MAP[k];if(!g)return (envNow()._px.side[s].hz||{})[k]||0;const v=h[g];return v===true?1:(v||0)}
function hazKeys(s){const h=envNow().hazards[s];const out=[];for(const [dk,gk] of Object.entries(HZ_MAP)){if(h[gk])out.push(dk)}for(const k of Object.keys(envNow()._px.side[s].hz||{}))out.push(k);return out}

/* ───────── 액션 a ───────── */
function faintCheck(b,o){if(b.hpNow<=0){b.hpNow=0;if(o&&o.cause)b._faintCause=o.cause;msg(b.name+" 전투불능!")}}
function recordDamage(b,real,o){const e=envNow();b.dmgTurn=e.turn;X(b).dmgAmt=(X(b).dmgAmt||0)+real;if(o&&o.source&&o.source!==b)b.lastDmgBy={src:o.source,dmg:real,turn:e.turn}}
function applyBoostOne(b,k,d,src){
  k=BOOST_MAP[k]||k;if(!STAGE_KEYS.includes(k))return 0;
  /* 자기 능력 변화는 단순·심술꾸러기와 실제 하락 여부를 공통 처리한다.
     다른 포켓몬이 주는 상승은 기존 처리와 같이 하락 방지 특성에 막히지 않는다. */
  if(d<0||!src||src===b){const before=b.st[k]||0;lowerStage(b,k,d,src||b,LOG,envNow());return (b.st[k]||0)-before}
  const old=b.st[k]||0;b.st[k]=clamp(old+d,-6,6);return b.st[k]-old;
}
const KO_STAT={atk:"공격",def:"방어",spa:"특수공격",spd:"특수방어",spe:"스피드",acc:"명중률",eva:"회피율"};
const A={
  message:(t)=>msg(t),
  fail:(why)=>{msg("하지만 실패했다!");const e=envNow();if(e._px.flow)e._px.flow.failed=true;return false},
  damage:(b,n,o)=>{o=o||{};if(b.hpNow<=0||n<=0)return 0;let v=Math.floor(n);if(!o.direct&&b.item&&false){}
    const real=Math.min(v,b.hpNow);b.hpNow-=real;syncMiniorForm(b,LOG);recordDamage(b,real,o);msg(o.msg||(b.name+"은(는) "+real+" 피해를 입었다."));faintCheck(b,o);return real},
  damageRatio:(b,n,d,o)=>A.damage(b,Math.max(1,Math.floor(b.stats.hp*n/d)),o||{}),
  loseHp:(b,n,o)=>A.damage(b,n,Object.assign({direct:true,cause:"selfcost"},o||{})),
  heal:(b,n,o)=>{o=o||{};if(b.hpNow<=0)return 0;let v=Math.floor(n);if(b._px&&b._px.vol){const h=handlers(b,"onTryHeal");for(const x of h){const r=call(x.fn,x.holder,{value:v,event:{cause:o.cause||"other"}},x.state,x.label);if(r!==undefined)v=Math.floor(Number(r)||0)}}
    if(v<=0)return 0;const real=Math.min(v,b.stats.hp-b.hpNow);if(real<=0)return 0;b.hpNow+=real;syncMiniorForm(b,LOG);msg(b.name+"의 HP가 "+real+" 회복되었다.");return real},
  healRatio:(b,n,d,o)=>A.heal(b,Math.max(1,Math.floor(b.stats.hp*n/d)),o||{}),
  setHp:(b,n)=>{b.hpNow=clamp(Math.floor(n),0,b.stats.hp);faintCheck(b,{})},
  faint:(b,o)=>{if(b.hpNow<=0)return false;b.hpNow=0;recordDamage(b,1,o||{});faintCheck(b,Object.assign({cause:"selfdestruct"},o||{}));return true},
  setStatus:(b,st,o)=>{o=o||{};const bad=st==="tox";const f=bad?"psn":st;if(f==="par"&&o.move&&o.move.type==="전기"&&(b.type||[]).includes("땅"))return false;if(o.source&&o.source!==b&&b.subHP>0&&!o.ignoreSub){return false}
    return applyAil(b,f,LOG,envNow().terrain,bad)},
  cureStatus:(b)=>{if(!b.ail)return false;const old=b.ail;b.ail=null;b.ailT=0;b.tox=0;msg(b.name+"의 상태이상이 회복되었다.");return old},
  boost:(b,boosts,o)=>{o=o||{};const applied={};if(b.hpNow<=0)return applied;const src=o.source||b;
    for(const [k,d] of Object.entries(boosts)){if(!d)continue;const r=applyBoostOne(b,k,d,src);if(r){applied[k]=r;msg(b.name+"의 "+(KO_STAT[BOOST_MAP[k]||k]||k)+(Math.abs(r)>=2?(r>0?"이(가) 크게 올랐다!":"이(가) 크게 떨어졌다!"):(r>0?"이(가) 올랐다!":"이(가) 떨어졌다!")))}}
    if(Object.keys(applied).length){const x=X(b);if(x.raisedTurn!==envNow().turn){x.raisedTurn=envNow().turn;x.raised={}}for(const [k,v] of Object.entries(applied))x.raised[k]=(x.raised[k]||0)+v}
    return applied},
  setStage:(b,k,v)=>{k=BOOST_MAP[k]||k;b.st[k]=clamp(v,-6,6)},
  clearStages:(b)=>{b.st={}},
  copyStages:(from,to)=>{to.st=Object.assign({},from.st)},
  invertStages:(b)=>{for(const k of Object.keys(b.st))b.st[k]=-b.st[k]},
  setVolatile:(b,key,o)=>setVolatile(b,key,o||{}),
  clearVolatile:(b,key)=>clearVolatile(b,key),
  setWeather:(w,turns,o)=>{const id=EN_WEATHER[w]||w;if(WEATHER&&WEATHER.id===id)return false;const e=envNow();const W=WEATHERS.find(x=>x.id===id);if(!W)return false;WEATHER=W;e.weatherTurns=turns===undefined?5:turns;msg("날씨가 "+W.name+"(으)로 바뀌었다.");return true},
  clearWeather:()=>{const e=envNow();if(!WEATHER||!WEATHER.id)return false;WEATHER=null;e.weatherTurns=0;msg("날씨가 원래대로 돌아왔다.");return true},
  setTerrain:(t,turns,o)=>{const e=envNow();if(e.terrain===t)return false;e.terrain=t;e.terrainTurns=turns===undefined?5:turns;msg((typeof TNAME!=="undefined"&&TNAME[t]||t)+"이(가) 펼쳐졌다!");return true},
  clearTerrain:()=>{const e=envNow();if(!e.terrain)return false;e.terrain=null;e.terrainTurns=0;msg("필드가 사라졌다.");return true},
  setPseudoWeather:(k,o)=>setPseudo(k,o||{}),clearPseudoWeather:(k)=>clearPseudo(k),
  setSideCond:(s,k,o)=>setSideCond(s,k,o||{}),clearSideCond:(s,k)=>clearSideCond(s,k),
  addHazard:(s,k)=>addHazard(s,k),removeHazard:(s,k)=>removeHazard(s,k),
  setType:(b,t)=>{if(!b._origType)b._origType=[...b.type];b.type=t.slice()},
  addType:(b,t)=>{if(b.type.includes(t))return false;if(!b._origType)b._origType=[...b.type];b.type=[...b.type,t];return true},
  removeType:(b,t)=>{const i=b.type.indexOf(t);if(i<0)return false;if(!b._origType)b._origType=[...b.type];b.type=b.type.filter(x=>x!==t);return true},
  setAbility:(b,n)=>{b.ability=n;X(b).abilityState={}},
  suppressAbility:(b,on=true)=>{b._px.abilityOff=on},
  setItem:(b,n)=>{b.item=n||null;if(n&&b._usedItem===n)b._usedItem=null},
  takeItem:(b,o)=>{const it=b.item;if(!it)return null;b.item=null;return it},
  consumeItem:(b)=>{const it=b.item;if(!it)return null;b.item=null;b.consumed=true;b._usedItem=it;return it},
  /* 0.67.199: 열매를 먹는다(볼가득넣기 등) — HP 조건과 상관없이 열매 효과가 발동하고 볼주머니·되새김질도 이어진다. */
  eatBerry:(b)=>{const it=b.item;if(!it||!/열매$/.test(it))return null;b.item=null;b.consumed=true;b._usedItem=it;try{if(typeof eatBerry==="function")eatBerry(b,it,LOG)}catch(e){}return it},
  revive:(b,n=1,d=2)=>{if(b.hpNow>0)return false;b.hpNow=Math.max(1,Math.floor(b.stats.hp*n/d));b.ail=null;b.ailT=0;b.tox=0;b.fseq=null;return true},
  reducePP:(b,n,k)=>{const l=ppLeft(b,n);const d=Math.min(l,k);b.pp[n]=l-d;return d},
  setMovePP:(b,n,pp)=>{b.pp[n]=clamp(pp,0,ppMax(b,n))},
  disableMove:(b,n,t)=>{b.disabledMove=n;b.disabledUntil=(envNow().turn||0)+t;return true},
  lockMove:(b,n,t)=>{X(b).lock={name:n,turns:t}},unlockMove:(b)=>{X(b).lock=null},
  setStat:(b,k,v)=>{b.stats[k]=Math.max(1,Math.floor(v))},
  swapStats:(x,y,keys)=>{for(const k of keys){const t=x.stats[k];x.stats[k]=y.stats[k];y.stats[k]=t}},
  setExtra:(b,k,v)=>{X(b).extra[k]=v},
  replaceMove:(b,idx,name,o)=>{const old=b.moves[idx];b.moves=b.moves.slice();b.moves[idx]=name;b.pp[name]=(o&&o.pp!==undefined)?o.pp:5;return old},
  reorderAction:(b,where)=>reorderAction(b,where),
  replaceTarget:(b,t)=>{const e=envNow();if(e._px.flow)e._px.flow.redirect=t},
  switchOut:(b,o)=>switchOutRequest(b,o||{}),forceSwitch:(b,o)=>forceSwitchReq(b,o||{}),
  useMove:(b,n,o)=>nestedMove(b,n,o||{}),
  transformInto:(b,t)=>false,
};
/* 이후 파일(10_flow.js 등)에서 정의되는 함수는 호이스팅되는 function 선언을 쓴다 */

/* ───────── 상태 관리: 휘발성 / 진영 / 필드 / 설치기 ───────── */
function envPx(env){return env._px||(env._px={side:[{cond:{},hz:{}},{cond:{},hz:{}}],pseudo:{},lastMoveAny:null,prevMoveAny:null,flow:null,curMove:null})}
function setVolatile(b,key,o){
  if(b.hpNow<=0)return false;
  if(!o.force){
    if(!guard("onTryAddVolatile",b,{source:o.source,event:{volatile:key}}))return false;
    for(const p of allActive()){if(p!==b&&!guardHolder("onAnyTryAddVolatile",p,{target:b,source:o.source,event:{volatile:key}}))return false}
  }
  if(globalThis.__PPX_TEST){const T=globalThis.__PPX_TEST;(T.evs=T.evs||[]).push({t:'volatile',key,target:b.name})}
  /* 게임 고유 상태와 연결되는 키 */
  if(key==="confusion"){if(b.conf>0)return false;return applyAil(b,"cnf",LOG,envNow().terrain)}
  if(key==="flinch"){b.flinch=true;return true}
  if(key==="substitute"){const hp=o.data&&o.data.hp!==undefined?o.data.hp:Math.floor(b.stats.hp/4);if(b.subHP>0)return false;b.subHP=hp;return true}
  if(key==="taunt"){if(b.taunt>0)return false;b.taunt=(o.turns!==undefined?o.turns:3);return true}
  const x=X(b);const def=condDef(key);
  const dur=o.turns!==undefined?o.turns:(def&&def.duration!==undefined?def.duration:0);
  if(x.vol[key]){
    if(def&&def.onRestart){const r=def.onRestart(mkCtx(b,{source:o.source,event:{data:o.data}},x.vol[key].data,"volatile:"+key));if(r!==false){if(o.turns!==undefined)x.vol[key].turns=o.turns;return true}}
    return false;
  }
  x.vol[key]={turns:dur,data:Object.assign({},o.data||{})};
  if(def&&def.protect){b.prot=true;b.protMove=key}
  if(def&&def.onStart){const r=def.onStart(mkCtx(b,{source:o.source,event:{data:o.data}},x.vol[key].data,"volatile:"+key));if(r===false){delete x.vol[key];return false}}
  return true;
}
function clearVolatile(b,key){
  if(key==="substitute"){if(!(b.subHP>0))return false;b.subHP=0;return true}
  if(key==="confusion"){if(!(b.conf>0))return false;b.conf=0;return true}
  if(key==="taunt"){if(!(b.taunt>0))return false;b.taunt=0;return true}
  if(key==="flinch"){b.flinch=false;return true}
  const x=X(b);const inst=x.vol[key];if(!inst)return false;
  const def=condDef(key);if(def&&def.onEnd)def.onEnd(mkCtx(b,{},inst.data,"volatile:"+key));
  delete x.vol[key];return true;
}
function guardHolder(name,holder,f){return guard(name,holder,f)}
const holderOfSide=(s)=>act2(s)[0]||null;
function setSideCond(s,key,o){
  const P=envPx(envNow()).side[s];const def=condDef(key);
  const dur=o.turns!==undefined?o.turns:(def&&def.duration!==undefined?def.duration:5);
  if(P.cond[key])return false;
  P.cond[key]={turns:dur,data:Object.assign({},o.data||{})};
  if(def&&def.onStart)def.onStart(mkCtx(holderOfSide(s),{source:o.source,event:{side:s}},P.cond[key].data,"side:"+key));
  return true;
}
function clearSideCond(s,key){
  const P=envPx(envNow()).side[s];if(!P.cond[key])return false;
  const def=condDef(key);if(def&&def.onEnd)def.onEnd(mkCtx(holderOfSide(s),{event:{side:s}},P.cond[key].data,"side:"+key));
  delete P.cond[key];return true;
}
function setPseudo(key,o){
  const E=envPx(envNow());const def=condDef(key);
  const dur=o.turns!==undefined?o.turns:(def&&def.duration!==undefined?def.duration:5);
  if(E.pseudo[key])return false;
  E.pseudo[key]={turns:dur,data:Object.assign({},o.data||{})};
  if(def&&def.onStart)def.onStart(mkCtx(allActive()[0]||null,{source:o.source},E.pseudo[key].data,"field:"+key));
  return true;
}
function clearPseudo(key){
  const E=envPx(envNow());if(!E.pseudo[key])return false;
  const def=condDef(key);if(def&&def.onEnd)def.onEnd(mkCtx(allActive()[0]||null,{},E.pseudo[key].data,"field:"+key));
  delete E.pseudo[key];return true;
}
function addHazard(s,key){
  const h=envNow().hazards[s];const g=HZ_MAP[key];
  if(g){const max={spikes:3,toxic:2}[g]||1;const cur=h[g]===true?1:(h[g]||0);if(cur>=max)return false;
    if(typeof h[g]==="boolean"||h[g]===undefined&&(g==="rock"||g==="web"))h[g]=true;else h[g]=cur+1;
    msg(({rock:"스텔스록이",spikes:"압정이",toxic:"독압정이",web:"끈적끈적네트가"})[g]+" 설치되었다!");return true}
  const P=envPx(envNow()).side[s];const max=1;const cur=P.hz[key]||0;if(cur>=max)return false;P.hz[key]=cur+1;return true;
}
function removeHazard(s,key){
  const h=envNow().hazards[s];const g=HZ_MAP[key];
  if(g){if(!h[g])return false;h[g]=(g==="rock"||g==="web")?false:0;return true}
  const P=envPx(envNow()).side[s];if(!P.hz[key])return false;delete P.hz[key];return true;
}

/* ───────── 실행 흐름 ───────── */
function begin(env,log){ENV=env;LOG=log||LOG;envPx(env)}
const has=(name)=>!!(CFG.enabled&&DB&&DB.move(name)&&!(DISABLED.has(name)));
const DISABLED=new Set();
function noteMove(env,u,m){
  begin(env);const E=env._px;E.prevMoveAny=E.lastMoveAny;E.lastMoveAny={name:m.n,user:u,turn:env.turn};
  X(u).extra["used:"+m.n]=true;X(u).hits=0;
}
function resolveTargets(u,mv,m,foes,ally){
  const t=mv.target||"normal";
  const first=()=>{if(m&&m._target&&ally&&m._target===ally&&ally.hpNow>0&&(t==='normal'||t==='any'))return [ally];const z=m&&m._target&&foes.includes(m._target)?m._target:foes[0];return z?[z]:[]};
  switch(t){
    case "self":case "allySide":return {list:[u],kind:t==="self"?"self":"allySide"};
    case "foeSide":return {list:foes.slice(0,1),kind:"foeSide"};
    case "all":return {list:allActive(),kind:"all"};
    case "allAdjacentFoes":return {list:foes.slice(),kind:"multi"};
    case "allAdjacent":return {list:foes.concat(ally?[ally]:[]),kind:"multi"};
    case "allies":return {list:[u].concat(ally?[ally]:[]),kind:"multi"};
    case "adjacentAlly":return {list:ally?[ally]:[],kind:"single"};
    case "adjacentAllyOrSelf":return {list:[ally||u],kind:"single"};
    case "randomNormal":return {list:foes.length?[foes[Math.floor(rngf()*foes.length)]]:[],kind:"single"};
    default:return {list:first(),kind:"single"};
  }
}
const moveFail=(u,moveRec,why)=>{msg("하지만 실패했다!");u._curFail=true;if(moveRec)moveRec.misses++;envNow()._px.flow=null};

/* onTryMove: 상태/공격 공통. false = 불발(호출 측이 continue) */
function tryMove(env,u,s,m,foes,x,moveRec,log){
  begin(env,log);const E=env._px;const mv=viewMove(m.n),md=mv._module;E.curMove=mv;E.flow={failed:false,redirect:null,mv};
  const ally=act2(s).find(a=>a!==u);
  /* 조건(휘발성)의 기술 변경 */
  fire("onModifyMove",u,{move:mv});
  if(md&&md.hooks&&typeof md.hooks.onTryMove==="function"){
    const tr=resolveTargets(u,mv,m,foes,ally);
    const r=call(md.hooks.onTryMove,u,{move:mv,target:tr.list[0]},{},"move:"+m.n);
    if(r===false||E.flow.failed){moveFail(u,moveRec);return false}
  }
  if(md&&md.data&&md.data.ignoreAbility)env._mb=u;
  return true;
}

/* 0.67.182: 효과는 걸렸는데 아무 문구도 남지 않는 변화기(페어리록·아쿠아링·블록·트릭 등)에 결과 문구를 붙인다.
   기술 모듈이나 공용 처리(랭크 변화·상태이상·회복 등)가 이미 문구를 남겼다면 덧붙이지 않는다.
   u=사용자, t=첫 대상, ts=효과가 들어간 대상 목록. */
const josa=(w,a,b)=>{const c=String(w||"").charCodeAt(String(w||"").length-1);if(!(c>=0xAC00&&c<=0xD7A3))return a+"("+b+")";return (c-0xAC00)%28?a:b};
const EUN=(w)=>w+josa(w,"은","는"),EUL=(w)=>w+josa(w,"을","를"),GWA=(w)=>w+josa(w,"과","와"),IGA=(w)=>w+josa(w,"이","가");
const names=(ts)=>ts.map(x=>x.name).join("·");
const GUARD_MSG=(u)=>EUN(u.name)+" 방어 태세에 들어갔다!";
const STATUS_MSG={
  "페어리록":()=>"페어리록! 다음 턴이 끝날 때까지 모든 포켓몬이 교체하거나 도망칠 수 없다!",
  "트릭가드":(u)=>EUN(u.name)+" 트릭가드로 우리 편을 변화 기술로부터 지켰다!",
  "해피타임":()=>"모두가 행복한 기분에 휩싸였다!",
  "마룻바닥세워막기":(u)=>EUN(u.name)+" 마룻바닥을 세워 공격 기술을 막으려 한다!",
  "아쿠아링":(u)=>EUN(u.name)+" 물의 베일을 몸에 둘렀다!",
  "뿌리박기":(u)=>EUN(u.name)+" 뿌리를 내렸다!",
  "기충전":(u)=>EUN(u.name)+" 기합을 넣었다! 급소에 맞히기 쉬워졌다!",
  "예민해지기":(u)=>EUN(u.name)+" 신경을 곤두세웠다! 다음 공격이 반드시 급소에 맞는다!",
  "원념":(u)=>EUN(u.name)+" 상대에게 원념을 품었다!",
  "매직코트":(u)=>EUN(u.name)+" 매직코트로 몸을 감쌌다!",
  "전자부유":(u)=>EUN(u.name)+" 전자력으로 떠올랐다!",
  "버티기":(u)=>EUN(u.name)+" 버티기 태세에 들어갔다!",
  "충전":(u)=>EUN(u.name)+" 전기를 모았다!",
  "작아지기":(u)=>EUN(u.name)+" 몸을 작게 만들었다!",
  "토치카":GUARD_MSG,"화염의수호":GUARD_MSG,"블로킹":GUARD_MSG,"스레드트랩":GUARD_MSG,"니들가드":GUARD_MSG,
  "당신먼저":(u,t)=>EUN(t.name)+" "+u.name+"의 호의를 받아들였다! 바로 다음에 행동한다!",
  "순서미루기":(u,t)=>t.name+"의 행동이 맨 뒤로 미뤄졌다!",
  "송전":(u,t)=>t.name+"의 이번 턴 기술이 전기 타입이 되었다!",
  "블록":(u,t)=>EUN(t.name)+" 더 이상 도망칠 수 없다!",
  "검은눈빛":(u,t)=>EUN(t.name)+" 더 이상 도망칠 수 없다!",
  "문어굳히기":(u,t)=>EUN(t.name)+" 문어굳히기에 걸려 도망칠 수 없다!",
  "록온":(u,t)=>EUN(u.name)+" "+EUL(t.name)+" 조준했다!",
  "마음의눈":(u,t)=>EUN(u.name)+" "+EUL(t.name)+" 꿰뚫어 보았다!",
  "분진":(u,t)=>t.name+"에게 분진이 뿌려졌다! 불꽃 기술을 쓰면 폭발한다!",
  "트집":(u,t)=>EUN(t.name)+" 트집을 잡혔다! 같은 기술을 연속으로 쓸 수 없다!",
  "타르샷":(u,t)=>EUN(t.name)+" 타르를 뒤집어써 불에 타기 쉬워졌다! (받는 불꽃 기술 피해 2배)",
  "드래곤옐":(u,t)=>EUN(t.name)+" 드래곤옐로 기운이 났다! 급소에 맞히기 쉬워졌다!",
  "부식가스":(u,t,ts)=>names(ts)+"의 도구가 부식되어 쓸 수 없게 되었다!",
  "숲의저주":(u,t)=>t.name+"에게 풀 타입이 추가되었다!",
  "핼러윈":(u,t)=>t.name+"에게 고스트 타입이 추가되었다!",
  "마법가루":(u,t)=>EUN(t.name)+" 에스퍼 타입이 되었다!",
  "미러타입":(u,t)=>EUN(u.name)+" "+GWA(t.name)+" 같은 타입("+(u.type||[]).join("/")+")이 되었다!",
  "텍스처":(u)=>u.name+"의 타입이 "+(u.type||[]).join("/")+"(으)로 바뀌었다!",
  "텍스처2":(u)=>u.name+"의 타입이 "+(u.type||[]).join("/")+"(으)로 바뀌었다!",
  "가드스왑":(u,t)=>EUN(u.name)+" "+GWA(t.name)+" 방어·특수방어 랭크 변화를 바꿨다!",
  "파워스왑":(u,t)=>EUN(u.name)+" "+GWA(t.name)+" 공격·특수공격 랭크 변화를 바꿨다!",
  "하트스왑":(u,t)=>EUN(u.name)+" "+GWA(t.name)+" 모든 랭크 변화를 바꿨다!",
  "스피드스왑":(u,t)=>EUN(u.name)+" "+GWA(t.name)+" 스피드를 바꿨다!",
  "가드셰어":(u,t)=>EUN(u.name)+" "+GWA(t.name)+" 방어·특수방어를 나눠 가졌다!",
  "파워셰어":(u,t)=>EUN(u.name)+" "+GWA(t.name)+" 공격·특수공격을 나눠 가졌다!",
  "자기암시":(u,t)=>EUN(u.name)+" "+t.name+"의 랭크 변화를 그대로 따라 했다!",
  "뒤집어엎기":(u,t)=>t.name+"의 랭크 변화가 뒤집혔다!",
  "흑안개":()=>"모든 포켓몬의 랭크 변화가 원래대로 돌아왔다!",
  "다과회":()=>"모두 함께 다과회를 즐겼다!",
  "멸망의노래":()=>"멸망의노래를 들은 포켓몬은 3턴 뒤에 쓰러진다!",
  "트릭":(u,t)=>EUN(u.name)+" "+GWA(t.name)+" 도구를 바꿨다!"+(u.item?" "+EUN(u.name)+" "+EUL(u.item)+" 받았다!":"")+(t.item?" "+EUN(t.name)+" "+EUL(t.item)+" 받았다!":""),
  "손에손잡기":(u,t)=>GWA(u.name)+" "+EUN(t.name)+" 손을 잡았다!",
  "고민씨":(u,t)=>t.name+"의 특성이 불면이 되었다!",
  "심플빔":(u,t)=>t.name+"의 특성이 단순이 되었다!",
  "동료만들기":(u,t)=>t.name+"의 특성이 "+IGA(t.ability||"?")+" 되었다!",
  "역할":(u,t)=>EUN(u.name)+" "+t.name+"의 특성 "+EUL(u.ability||"?")+" 따라 했다!",
  "사슬묶기":(u,t)=>t.name+"의 "+IGA(t.disabledMove||"기술")+" 봉쇄되었다!",
  "지휘":(u,t)=>EUN(t.name)+" "+u.name+"의 지휘를 따랐다!",
  "코트체인지":()=>"양쪽 진영의 효과가 서로 바뀌었다!",
  "원한":(u,t)=>t.name+"의 "+(t.lastMove?t.lastMove+" ":"")+"PP가 줄었다!",
  "아로마테라피":()=>"향기로운 냄새가 퍼져 우리 편의 상태이상이 나았다!",
  "치료방울":()=>"방울 소리가 울려 퍼져 우리 편의 상태이상이 나았다!",
  "흉내내기":(u,t)=>EUN(u.name)+" "+t.name+"의 기술을 흉내 내어 배웠다!",
};
const VOL_ALWAYS_MSG=new Set(["tar_shot","charge","minimize"]);
function statusMsg(u,mv,ts){
  const f=STATUS_MSG[mv.name];const t=ts[0]||u;
  try{if(f)return f(u,t,ts)}catch(e){}
  return mv.name+"의 효과가 나타났다!";
}
/* 변화기 실행(fx:"pplx") */
function status(env,u,s,m,foes,ally,log,moveRec){
  begin(env,log);const E=env._px;const mv=E.flow&&E.flow.mv&&E.flow.mv.name===m.n?E.flow.mv:viewMove(m.n);const md=mv._module;E.curMove=mv;
  if(!E.flow)E.flow={failed:false,redirect:null,mv};
  const flow=E.flow;
  if(md&&md.data&&md.data.twoTurn&&!md.data.twoTurn.semiInvulnerable){const x1=X(u);if(x1.extra.chargeTurn!==(env.turn||0)-1){x1.extra.chargeTurn=env.turn||0;u.chargeMove=m.n;msg(u.name+"은(는) 에너지를 모으고 있다!");E.flow=null;return}x1.extra.chargeTurn=-9}
  const tr=resolveTargets(u,mv,m,foes,ally);let targets=tr.list;
  if(flow.redirect)targets=[flow.redirect];
  if(!targets.length){moveFail(u,moveRec);return}
  let anyHit=false,anyApplied=false;const logStart=LOG.length,appliedTo=[],volTo=[];
  for(const d of targets){if(d.hpNow<=0&&tr.kind!=="self")continue;const r=hitTargetStatus(env,u,d,mv,md,tr,m,log);if(r.hit)anyHit=true;if(r.applied){anyApplied=true;appliedTo.push(d)}if(r.vol)volTo.push(tr.kind==="self"?u:d)}
  /* 0.67.182: 손에손잡기처럼 효과 자체가 없는 아군 대상 기술만 성공으로 본다. 드래곤옐처럼 걸 상태가 있는 기술이 막히면 실패 문구를 낸다. */
  const _noEffectAlly=mv.target==="adjacentAlly"&&md&&md.hooks&&md.hooks.onTryMove&&!md.hooks.onHit&&!md.hooks.onTryHit&&!mv.volatileStatus;
  if(_noEffectAlly&&!anyApplied&&!flow.failed&&targets.length&&LOG.length===logStart)msg(statusMsg(u,mv,targets));
  if(!anyHit&&!anyApplied&&!(_noEffectAlly&&!flow.failed&&targets.length)){u._curFail=true;if(moveRec)moveRec.misses++;if(LOG.length===logStart)msg("하지만 실패했다!")}
  else if(!anyApplied&&!(_noEffectAlly&&!flow.failed)&&(flow.failed||!(md&&md.hooks&&md.hooks.onHit))){if(LOG.length===logStart)msg("하지만 실패했다!");u._curFail=true}
  else{u._curFail=undefined;if(anyApplied&&LOG.length===logStart)msg(statusMsg(u,mv,appliedTo.length?appliedTo:targets));
    /* 0.67.183: 랭크 변화와 휘발성을 함께 거는 기술(타르샷·충전·작아지기)은 랭크 문구만 남아 핵심 효과가 안 보였다 — 휘발성이 새로 걸렸으면 그 문구도 남긴다. */
    else if(volTo.length&&VOL_ALWAYS_MSG.has(mv.volatileStatus))msg(statusMsg(u,mv,volTo))}
  if(anyHit&&mv.self&&!mv.self.chance)applySelf(u,mv.self);
  if(md&&md.hooks&&typeof md.hooks.onAfterMove==="function")call(md.hooks.onAfterMove,u,{move:mv,target:targets[0]},{},"move:"+m.n);
  if(u.hpNow>0)fire("onAfterMove",u,{move:mv,target:targets[0]});
  E.flow=null;
}
function applySelf(u,self){
  if(self.boosts)A.boost(u,self.boosts,{source:u,self:true});
  if(self.volatile)setVolatile(u,self.volatile,{});
  if(self.status)A.setStatus(u,self.status,{source:u});
}
function hitTargetStatus(env,u,d,mv,md,tr,m,log){
  const res={hit:false,applied:false};const selfish=tr.kind==="self"||tr.kind==="allySide"||tr.kind==="all";
  if(!selfish&&d.s!==u.s){
    if(d.semiInvuln&&!(mv.hitsSemi&&mv.hitsSemi.includes(d.semiInvuln))){msg(d.name+"은(는) 모습을 감춰 기술을 피했다!");return res}
    if(d.prot&&!mv.ignoreProtect&&!(mv.flags&&mv.flags.protect===false)&&!(mv.breaksProtect)){msg(d.name+"은(는) 공격을 막아냈다!");return res}
    if(d.prot&&mv.breaksProtect){d.prot=false}
    if(d.s!==u.s&&mv.flags&&mv.flags.reflectable&&hasAbility(d,"황금몸",env)){msg(d.name+"의 황금몸! "+mv.name+"은(는) 효과가 없었다.");return res}
    if(mv.flags&&mv.flags.powder&&((d.type||[]).includes("풀")||d.item==="방진고글")){msg(d.name+"에게는 효과가 없는 것 같다...");return res}
    if(d.subHP>0&&!mv.bypassSub&&!SUB_BYPASS_MOVES.has(mv.name)&&!hasAbility(u,"틈새포착",env)&&mv.target!=="foeSide"&&mv.target!=="all"){msg(d.name+"의 대타가 효과를 막았다!");return res}
  }
  if(!selfish){
    let ok=true;
    for(const h of handlers(d,"onTryHit")){if(h.def&&h.def.protect)continue;if(call(h.fn,h.holder,{source:u,move:mv},h.state,h.label)===false)ok=false}
    if(md&&md.hooks&&typeof md.hooks.onTryHit==="function"){if(call(md.hooks.onTryHit,d,{source:u,move:mv},{},"move:"+mv.name)===false)ok=false}
    if(!ok){return res}
    if(d.s!==u.s||true){
      const acc=mv.accuracy;
      let pass=true;
      const A0=accuracyOf(u,d,mv,md,env);
      if(A0===false)pass=false;
      if(!pass){msg("빗나갔다!");if(md&&md.hooks&&typeof md.hooks.onMiss==="function")call(md.hooks.onMiss,u,{target:d,move:mv},{},"move:"+mv.name);return res}
    }
  }
  res.hit=true;
  const src=u;
  if(mv.boosts){const t=(mv.target==="self"||tr.kind==="self")?u:d;const r=A.boost(t,mv.boosts,{source:u,self:t===u});if(Object.keys(r).length)res.applied=true}
  if(mv.status){if(A.setStatus(d,mv.status,{source:u,move:mv}))res.applied=true}
  if(mv.volatileStatus){if(setVolatile(tr.kind==="self"?u:d,mv.volatileStatus,{source:u})){res.applied=true;res.vol=true}}
  if(mv.heal){const t=tr.kind==="self"?u:d;if(A.heal(t,Math.max(1,Math.floor(t.stats.hp*mv.heal[0]/mv.heal[1])),{cause:"move",source:u})>0)res.applied=true}
  if(mv.sideCondition){const side=tr.kind==="foeSide"?1-u.s:u.s;if(setSideCond(side,mv.sideCondition,{source:u}))res.applied=true}
  if(mv.weather){if(A.setWeather(mv.weather,5,{source:u}))res.applied=true}
  if(mv.terrain){if(A.setTerrain(mv.terrain,5,{source:u}))res.applied=true}
  if(mv.pseudoWeather){if(setPseudo(mv.pseudoWeather,{source:u}))res.applied=true}
  if(mv.forceSwitch&&d.hpNow>0&&tr.kind!=="self"){if(forceSwitchReq(d,{}))res.applied=true}
  const flow=envNow()._px.flow;
  if(md&&md.hooks&&typeof md.hooks.onHit==="function"){const r=call(md.hooks.onHit,u,{target:d,move:mv},{},"move:"+mv.name);if(r!==false)res.applied=true;else flow.failed=true}
  if(flow&&flow.failed){res.applied=false;res.hit=false;return res}
  if(mv.selfSwitch&&u.hpNow>0){if(switchOutRequest(u,{copyVolatile:mv.selfSwitch==="copyvolatile"}))res.applied=true}
  if(!res.applied&&!(md&&md.hooks&&md.hooks.onHit))res.hit=false;
  return res;
}
/* 명중 판정(DB 기술 전용). 정확히 true 를 반환하면 명중, false 면 빗나감 */
function accuracyOf(u,d,mv,md,env){
  let acc=mv.accuracy;
  if(md&&md.hooks&&typeof md.hooks.modifyAccuracy==="function"){const r=call(md.hooks.modifyAccuracy,u,{target:d,move:mv,value:acc},{},"move:"+mv.name);if(r===true)return true;if(typeof r==="number")acc=r}
  if(acc===true||acc===undefined||acc===null||acc===0)return true;
  const nm={n:mv.name,q:acc,c:mv.category==="physical"?"p":mv.category==="special"?"s":"x",t:mv.type};
  let ch=hitChance(u,nm,d,env);
  ch*=multOf("modifyIncomingAccuracy",d,{source:u,move:mv});
  return rngf()*100<ch;
}

/* ───── 공격기 훅 ───── */
function variant(u,m,d,env){
  if(CFG.enabled&&DB&&m&&u&&u._px&&!(DB.move(m.n)&&!DISABLED.has(m.n))){
    /* 게임 고유 기술: 사용자의 조건(modifyType 등)만 반영 */
    let t=m.t;for(const h of handlers(u,"modifyType")){const r=call(h.fn,h.holder,{move:viewMove(m.n),value:t},h.state,h.label);if(typeof r==="string")t=r}
    return t===m.t?m:Object.assign({},m,{t});
  }
  if(!CFG.enabled||!DB||!m||!DB.move(m.n)||DISABLED.has(m.n))return m;
  try{
    const md=DB.move(m.n);let p=m.p,t=m.t,c=m.c;const mv=viewMove(m.n);
    if(md.hooks&&typeof md.hooks.basePower==="function"){const r=call(md.hooks.basePower,u,{target:d,move:mv,value:p,event:{hit:(u._px&&u._px.hitIdx)||0}},{},"move:"+m.n);if(typeof r==="number"&&r>0)p=r}
    if(md.hooks&&typeof md.hooks.modifyType==="function"){const r=call(md.hooks.modifyType,u,{move:mv,value:t},{},"move:"+m.n);if(typeof r==="string")t=r}
    if(md.hooks&&typeof md.hooks.x_modifyCategory==="function"){const r=call(md.hooks.x_modifyCategory,u,{target:d,move:mv},{},"move:"+m.n);if(r==="physical")c="p";else if(r==="special")c="s"}
    return (p===m.p&&t===m.t&&c===m.c)?m:Object.assign({},m,{p,t,c});
  }catch(e){if(CFG.debug)console.warn("PPX.variant",m.n,e);return m}
}
function fixed(u,m,d){
  if(!has(m.n))return null;const md=DB.move(m.n);
  try{
    const mv=viewMove(m.n);
    if(md.hooks&&typeof md.hooks.fixedDamage==="function"){const r=call(md.hooks.fixedDamage,u,{target:d,move:mv},{},"move:"+m.n);if(typeof r==="number")return Math.max(1,Math.floor(r))}
    const dd=md.data||{};
    if(dd.fixedDamage)return dd.fixedDamage==="level"?Math.max(1,Number(u.level)||50):dd.fixedDamage;
    if(dd.ohko)return d.hpNow;
  }catch(e){if(CFG.debug)console.warn("PPX.fixed",m.n,e)}
  return null;
}
function hits(u,m,d){
  if(!has(m.n))return null;const md=DB.move(m.n);
  if(md.hooks&&typeof md.hooks.hitCount==="function"){const r=call(md.hooks.hitCount,u,{target:d,move:viewMove(m.n)},{},"move:"+m.n);if(typeof r==="number"&&r>=1)return Math.floor(r)}
  const mh=(md.data||{}).multihit;if(!mh)return null;
  if(typeof mh==="number")return mh;
  const [lo,hi]=mh;if(lo===2&&hi===5){const r=rngf();return r<.35?2:r<.7?3:r<.85?4:5}return lo+Math.floor(rngf()*(hi-lo+1));
}
function accHook(u,m,d,env){ /* hitChance 앞에서 호출: undefined = 기본 계산 */
  if(!has(m.n))return undefined;const md=DB.move(m.n);
  if(md.hooks&&typeof md.hooks.modifyAccuracy==="function"){const r=call(md.hooks.modifyAccuracy,u,{target:d,move:viewMove(m.n),value:m.q},{},"move:"+m.n);if(r===true)return 100;if(typeof r==="number")return clamp(r,1,100)}
  const a=(md.data||{}).accuracy;if(a===true)return 100;
  return undefined;
}
/* 공격기: 대상별 보호/면역 이전의 onTryHit 가드. false = 무효 */
function hitGuard(env,u,d,m,log){
  begin(env,log);const mv=viewMove(m.n);if(!mv)return true;const md=mv._module;let ok=true;
  for(const h of handlers(d,"onTryHit")){if(h.def&&h.def.protect)continue;if(call(h.fn,h.holder,{source:u,move:mv},h.state,h.label)===false)ok=false}
  if(md&&md.hooks&&typeof md.hooks.onTryHit==="function"){if(call(md.hooks.onTryHit,d,{source:u,move:mv},{},"move:"+m.n)===false)ok=false}
  return ok;
}
/* 공격기: 대상 1명 처리 후(총 피해 total) */
function hit(env,u,d,m,total,log){
  if(total>0&&d&&d._px&&d.s!==u.s&&d.hpNow!==undefined){begin(env,log);const vm=viewMove(m.n);if(vm)fire("onDamagingHit",d,{source:u,move:vm,damage:total})}
  if(!has(m.n))return;begin(env,log);const mv=viewMove(m.n),md=mv._module;const dd=md.data||{};
  X(u).hits=(X(u).hits||0)+1;
  if(total>0&&md.hooks&&typeof md.hooks.basePower==="function"){try{const bp=call(md.hooks.basePower,u,{target:d,move:mv,value:mv.power||0,event:{hit:0}},{},"move:"+m.n);if(bp===0){d.hpNow=Math.min(d.stats.hp,d.hpNow+total)}}catch(e){}}
  if(total>0&&dd.drain&&!NATIVE_DRAIN(m.n)){A.heal(u,Math.max(1,Math.floor(total*dd.drain[0]/dd.drain[1])),{cause:"drain",source:d})}
  if(total>0&&dd.recoil&&!RECOIL_MOVES[m.n]&&hasAbility(u,"매직가드",env)===false&&hasAbility(u,"돌머리",env)===false){A.damage(u,Math.max(1,Math.floor(total*dd.recoil[0]/dd.recoil[1])),{cause:"recoil",source:u,msg:u.name+"은(는) 반동 데미지를 입었다!"})}
  if(total>0&&dd.selfDestruct==="ifHit"&&u.hpNow>0){u.hpNow=0;log.push(u.name+"은(는) 목숨을 걸었다!")}
  if(!isSheerForce(u,m)&&dd.secondaries)for(const sec of dd.secondaries)applySecondary(env,u,d,mv,sec,total);
  if(md.hooks&&typeof md.hooks.onHit==="function")call(md.hooks.onHit,u,{target:d,move:mv,damage:total},{},"move:"+m.n);
}
const NATIVE_DRAIN=(n)=>false;
const isSheerForce=(u,m)=>false;
function applySecondary(env,u,d,mv,sec,total){
  if(d.hpNow<=0&&!sec.self)return;
  let ch=sec.chance===undefined?100:sec.chance;ch*=multOf("modifySecondaryChance",u,{target:d,move:mv});
  if(hasAbility(u,"하늘의은총",env))ch*=2;
  if(!(ch>=100||rngf()*100<ch))return;
  const tgt=sec.self?u:d;
  if(!sec.self&&suppressSec(d,u,mv))return;
  if(sec.status)A.setStatus(tgt,sec.status,{source:u,move:mv});
  if(sec.volatile)setVolatile(tgt,sec.volatile,{source:u});
  if(sec.boosts)A.boost(tgt,sec.boosts,{source:u,self:!!sec.self});
  if(sec.self){const s=sec.self;if(s.boosts)A.boost(u,s.boosts,{source:u,self:true});if(s.volatile)setVolatile(u,s.volatile,{})}
  if(typeof sec.onHit==="function")sec.onHit(mkCtx(u,{target:d,move:mv},{},"secondary"));
}
function suppressSec(d,u,mv){if(hasAbility(d,"실드",envNow())&&false)return true;return anyTrue("suppressSecondaries",d,{source:u,move:mv})}
/* 공격기: 기술 전체가 끝난 뒤(afterHit 안에서 호출) */
function afterMove(env,u,m,moveHit,tg,log){
  if(!has(m.n))return;begin(env,log);const mv=viewMove(m.n),md=mv._module;
  if(moveHit&&mv.self&&!mv.self.chance&&u.hpNow>=0)applySelf(u,mv.self);
  if(md.hooks&&typeof md.hooks.onAfterMove==="function")call(md.hooks.onAfterMove,u,{move:mv,target:tg[0]},{},"move:"+m.n);
  if(u.hpNow>0)fire("onAfterMove",u,{move:mv,target:tg[0]});
  if(moveHit&&mv.forceSwitch)tg.forEach(d=>{if(d&&d.hpNow>0&&d._directHitThisMove)forceSwitchReq(d,{})});
  if(moveHit&&mv.selfSwitch&&u.hpNow>0)switchOutRequest(u,{copyVolatile:mv.selfSwitch==="copyvolatile"});
  X(u).hits=0;
}
function ignoresAbility(m){const md=DB&&DB.move(m.n);return !!(md&&md.data&&md.data.ignoreAbility)}

/* 게임 고유 변화기술이 대상의 DB 조건(onTryHit)에 막히는지 */
function statusGuard(env,u,m,foes){
  const f=(m.fx||"").split(",")[0];if(has(m.n)||!GAG_FX.has(f))return false;
  const tg=m.a?foes:[(m._target&&foes.includes(m._target))?m._target:foes[0]];
  const mv=viewMove(m.n);if(!mv)return false;begin(env);
  let blockedAll=tg.length>0;
  for(const d of tg){if(!d)continue;let ok=true;if(d._px)for(const h of handlers(d,"onTryHit")){if(h.def&&h.def.protect)continue;if(call(h.fn,h.holder,{source:u,move:mv},h.state,h.label)===false)ok=false}if(ok)blockedAll=false}
  return blockedAll;
}
function capDmg(env,u,d,m,dmg,log){
  begin(env,log);let v=dmg;
  for(const h of handlers(d,"onDamage")){const r=call(h.fn,h.holder,{source:u,value:v,event:{cause:"move",move:viewMove(m.n)}},h.state,h.label);if(typeof r==="number"&&r<v){v=Math.max(0,r);if(v<dmg)log.push(d.name+"은(는) 공격을 버텨냈다!")}}
  return v;
}
function sleepOk(m){const md=has(m.n)&&DB.move(m.n);return !!(md&&md.data&&md.data.usableAsleep)}
/* 교체 봉인: 게임 고유 trap 또는 DB 조건(trapsHolder) */
function trapped(u){
  if(!u)return false;const ghost=(u.type||[]).includes('고스트');
  if(u.trap&&!ghost)return true;
  if(u._px)for(const k of Object.keys(u._px.vol)){const def=condDef(k);if(def&&def.trapsHolder&&!ghost)return true}
  if(!ghost){const E=envPx(envNow());for(const k of Object.keys(E.pseudo)){const def=condDef(k);if(def&&def.hooks&&typeof def.hooks.trapsFoe==='function')return true}}
  return false;
}
/* 게임의 보호(prot)에 막혔을 때: DB 보호 조건의 반응(접촉 데미지 등) */
function blocked(env,u,d,m,log){
  begin(env,log);if(!d._px)return;const mv=viewMove(m.n)||{name:m.n,flags:{},category:m.c==='p'?'physical':m.c==='s'?'special':'status'};
  if(CONTACT_MOVES.has(m.n)){mv.flags=Object.assign({contact:1},mv.flags||{})}
  for(const h of handlers(d,'onTryHit')){if(h.def&&h.def.protect)call(h.fn,h.holder,{source:u,move:mv},h.state,h.label)}
  /* 0.67.126: 토치카·화염의수호 — 접촉 기술을 막으면 공격자에게 독/화상(본가). 막힌 기술은 접촉 부가효과(울퉁불퉁멧·까칠한피부 등)를 발동시키지 않는다. */
  if((d.protMove==="토치카"||d.protMove==="화염의수호")&&CONTACT_MOVES.has(m.n)&&u.hpNow>0&&!u.ail){
    const _p=d.protMove==="토치카";
    const _imm=_p?((u.type||[]).includes("독")||(u.type||[]).includes("강철")||hasAbility(u,"면역",env)||hasAbility(u,"해감액",env))
                  :((u.type||[]).includes("불꽃")||hasAbility(u,"수의베일",env));
    if(!_imm&&applyAil(u,_p?"psn":"brn",log,env.terrain,false))
      log.push(u.name+"은(는) "+(d.protMove==="토치카"?"토치카의 독":"화염의수호의 불꽃")+"에 "+( _p?"중독되었다!":"화상 입었다!"))
  }
}
/* 행동 전 검사(휘발성 조건의 onBeforeMove). false = 행동 불가 */
function beforeMove(env,u,m,log){
  begin(env,log);if(!u._px)return true;const mv=viewMove(m.n)||{name:m.n};
  let ok=true;for(const h of handlers(u,"onBeforeMove")){if(call(h.fn,h.holder,{move:mv},h.state,h.label)===false)ok=false}
  return ok;
}
/* 우선도 보정 */
function weatherDamageMult(u,m,d,env){if(!CFG.enabled||!DB||!m)return null;const md=DB.move(m.n);if(!md||!md.hooks||typeof md.hooks.x_weatherDamageMult!=="function")return null;try{const r=call(md.hooks.x_weatherDamageMult,u,{target:d,move:viewMove(m.n)||m},{},"move:"+m.n);return typeof r==="number"?r:null}catch(e){return null}}
function prio(u,m){
  if(!DB||!m)return 0;let d=0;const md=DB.move(m.n);
  try{
    if(md&&md.hooks&&typeof md.hooks.modifyPriority==="function"){const r=call(md.hooks.modifyPriority,u,{move:viewMove(m.n),value:m.pr||0},{},"move:"+m.n);if(typeof r==="number")d+=r}
    for(const h of handlers(u,"modifyPriority")){const r=call(h.fn,h.holder,{move:viewMove(m.n)||{name:m.n},value:m.pr||0},h.state,h.label);if(typeof r==="number")d+=r}
  }catch(e){}
  return d;
}
/* 턴 시작 준비(onPrepare) */
const PREPARE_LOG={"부리캐논":"은(는) 부리를 달구고 있다!","힘껏펀치":"은(는) 주먹에 힘을 모으고 있다!"};
function prepare(env,acts,log){
  begin(env,log);env._px.acts=acts;if(TEST()){TEST().log=log;script(env,acts,env.turn)}
  for(const x of acts){if(x.swap||!x.c||!x.c.m)continue;const md=DB&&DB.move(x.c.m.n);if(md&&md.hooks&&typeof md.hooks.onPrepare==="function"&&!has(x.c.m.n)===false){const _before=LOG.length;call(md.hooks.onPrepare,x.u,{move:viewMove(x.c.m.n)},{},"move:"+x.c.m.n);/* 0.67.116: 준비형 기술이 로그를 남기지 않았으면 엔진이 직접 남긴다(로그 누락 방지). */if(LOG.length===_before&&PREPARE_LOG[x.c.m.n])LOG.push(x.u.name+PREPARE_LOG[x.c.m.n]);}}
}
function reorderAction(b,where){
  const E=envNow()._px;const acts=E.acts;if(!acts)return false;
  const i=acts.findIndex(x=>x.u===b&&!x.done&&!x.swap);if(i<0)return false;
  const cur=acts.indexOf(envNow()._lastAct);
  if(i<=cur)return false;
  const [a]=acts.splice(i,1);
  if(where==="last")acts.push(a);else acts.splice(cur+1,0,a);
  return true;
}
/* 교체 */
function switchOutRequest(b,o){
  const env=envNow();if(!canPivotSwitch(b,env))return false;
  const rep=pickReplacement(b,env);if(!rep)return false;
  swapIn(env,b,rep,LOG,b.name+"은(는) 물러났다! "+rep.name+"이(가) 전장에 나왔다.");return true;
}
function forceSwitchReq(d,o){
  const env=envNow();if(d.hpNow<=0||hasAbility(d,"흡반",env))return false;
  const team=env.teams[d.s],active=team.slice(0,2).filter(p=>p.hpNow>0);if(!active.includes(d))return false;
  const bench=team.filter(p=>p.hpNow>0&&!active.includes(p));if(!bench.length)return false;
  const rep=bench[Math.floor(rngf()*bench.length)];
  swapIn(env,d,rep,LOG,d.name+"은(는) 끌려 나갔다! "+rep.name+"이(가) 전장에 나왔다.");return true;
}
/* 다른 기술 호출(손가락흔들기 등): DB 기술이면 DB 경로, 게임 기술이면 근사 실행 */
function nestedMove(user,name,o){
  const env=envNow();const m=MV[name];if(!m)return {hit:false,failed:true};
  const foes=act2(1-user.s),ally=act2(user.s).find(a=>a!==user);
  const target=o.target||foes[0];
  msg(user.name+"의 "+name+"!");
  if(m.c==="x"){
    if(has(name)){const mm=Object.assign({},m,{_target:target});const E=envPx(env);const keep=E.flow;E.flow=null;const mv=viewMove(name);E.flow={failed:false,redirect:null,mv};const fo=target&&target.s!==user.s?[target]:foes;status(env,user,user.s,mm,fo,ally,LOG,null);E.flow=keep;return {hit:true}}
    return nativeStatus(user,m,target,foes);
  }
  if(!target||target.hpNow<=0)return {hit:false,failed:true};
  const r=calcDmg(user,m,target,1,env);if(r.eff===0){msg(target.name+"에게는 효과가 없는 것 같다...");return {hit:false}}
  const mvv=has(name)?variant(user,m,target,env):m;const rr=calcDmg(user,mvv,target,1,env);
  const dmg=Math.max(1,Math.floor(rr.v*(.85+rngf()*.15)));
  const real=Math.min(dmg,target.hpNow);target.hpNow-=real;recordDamage(target,real,{source:user});msg(target.name+"에게 "+real+" 피해"+(r.eff>1?" 효과가 굉장했다!":r.eff<1?" 효과가 별로인 듯하다.":""));faintCheck(target,{source:user});
  return {hit:true,damage:real};
}
function nativeStatus(user,m,target,foes){
  const [f,...a]=(m.fx||"").split(",");
  if(f==="b"){const pairs=[];a.forEach(tok=>{const k=tok.slice(0,3),o=user.st[k]||0;user.st[k]=clamp(o+ +tok.slice(3),-6,6);pairs.push([k,user.st[k]-o])});const g={};pairs.forEach(([k,v])=>{if(!v)return;const key=(v>0?"올랐다":"떨어졌다")+"|"+(Math.abs(v)>=2?"크게 ":"");(g[key]||(g[key]=[])).push(KO_STAT[BOOST_MAP[k]||k]||k)});const ms=Object.entries(g).map(([key,ks])=>{const [verb,big]=key.split("|");return user.name+"의 "+ks.join("·")+"이(가) "+big+verb+"!"});if(ms.length)ms.forEach(z=>msg(z));else msg(user.name+"의 능력은 더 이상 오르지 않는다!");return {hit:true}}
  if(f==="t"&&target){a.forEach(tok=>{lowerStage(target,tok.slice(0,3),+tok.slice(3),user,LOG,envNow())});return {hit:true}}
  if(["par","brn","slp","psn","cnf","frz"].includes(f)&&target){return {hit:applyAil(target,f,LOG,envNow().terrain)}}
  if(f==="heal"){const b=user.hpNow;user.hpNow=Math.min(user.stats.hp,user.hpNow+Math.floor(user.stats.hp/2));msg(user.name+"의 HP가 "+(user.hpNow-b)+" 회복되었다.");return {hit:true}}
  msg("하지만 아무 일도 일어나지 않았다.");return {hit:false,failed:true};
}
/* ───── 턴 종료 ───── */
function endTurn(env,T,log){
  begin(env,log);const E=env._px;
  const acts=[...allActive()].sort((x,y)=>bstat(y,"spe")-bstat(x,"spe"));
  for(const p of acts){if(p.hpNow<=0)continue;fire("onResidual",p,{});}
  for(const p of acts){
    if(!p._px)continue;
    for(const [k,inst] of Object.entries(p._px.vol)){const def=condDef(k);if(def&&def.protect){clearVolatile(p,k);continue}if(def&&def.duration>0&&inst.turns>0){inst.turns--;if(inst.turns<=0)clearVolatile(p,k)}}
  }
  for(const s of [0,1])for(const [k,inst] of Object.entries(E.side[s].cond)){if(inst.turns>0){inst.turns--;if(inst.turns<=0){const def=condDef(k);clearSideCond(s,k);if(def&&def.endMessage)msg(def.endMessage)}}}
  for(const [k,inst] of Object.entries(E.pseudo)){if(inst.turns>0){inst.turns--;if(inst.turns<=0)clearPseudo(k)}}
  /* 기절한 포켓몬의 상태 정리 */
  T.forEach(tm=>tm.forEach(p=>{if(p.hpNow<=0&&p._px)p._px.vol={}}));
}
/* 교체/휘발성 초기화 시 */
function clearUnit(u){
  if(!u._px)return;
  for(const k of Object.keys(u._px.vol)){const inst=u._px.vol[k];const def=condDef(k);if(def&&def.onEnd){try{def.onEnd(mkCtx(u,{},inst.data,"volatile:"+k))}catch(e){}}}
  u._px={vol:{},extra:{},abilityState:{},enterTurn:(CUR_ENV&&CUR_ENV.turn)||0};
}
function onEnter(u,env,fresh){if(!u._px)X(u);u._px.enterTurn=(env.turn||0)-(fresh?1:0)}
/* 전투 시작 시 env 초기화 */
function battleStart(env){envPx(env);for(const t of env.teams)for(const p of t){p._px=null;p._stFail=null;X(p)}if(TEST()){const T=TEST();T.snap=null;T.log=null;testSetup(env)}}

/* ───────── 설치: 기술 표 등록 / 게임 집합 연동 ───────── */
const PPX_NEW=[];
function install(){
  if(!DB){console.warn("PPX: PPL_EFFECT_DB 없음 — 비활성");CFG.enabled=false;return}
  registerConditions();
  const TYPES=["노말","불꽃","물","풀","전기","얼음","격투","독","땅","비행","에스퍼","벌레","바위","고스트","드래곤","악","강철","페어리",""];
  let added=0,present=0;
  for(const md of DB.list("move")){
    const d=md.data||{};const n=md.name;
    if(MV[n]){present++;PPX_PRESENT.add(n);
    // DB에 훅이 있는 기술은 DISABLED에 넣지 않고 연결 (부분 구현 → 완전 구현)
    const hasHooks=!!(md&&md.hooks&&(md.hooks.onTryMove||md.hooks.onHit||md.hooks.onAfterMove||md.hooks.beforeMove||md.hooks.onAfterBoost||md.hooks.basePower||md.hooks.modifyType||md.hooks.hitCount||md.hooks.fixedDamage||md.hooks.onTryHit||md.hooks.x_weatherDamageMult));
    if(!hasHooks){DISABLED.add(n);}else{
      if(d.flags&&d.flags.bypasssub)SUB_BYPASS_MOVES.add(n);
      if(d.alwaysCrit)ALWAYS_CRIT_MOVES.add(n);else if((d.critRatio||0)>=1)HIGH_CRIT_MOVES.add(n);
      if(d.flags&&d.flags.contact)CONTACT_MOVES.add(n);
    }
    /* 0.67.121: 기존 MV에 존재하는 기술은 위 분기에서 continue 되므로 alwaysCrit·contact 같은
       정적 플래그가 반영되지 않았다. 예) 트릭플라워는 본가에서 항상 급소인데 일반 기술(8%)로 굴렀다.
       훅 유무와 무관하게 플래그만 따로 반영한다. */
    if(d.flags&&d.flags.bypasssub)SUB_BYPASS_MOVES.add(n);
    if(d.alwaysCrit)ALWAYS_CRIT_MOVES.add(n);else if((d.critRatio||0)>=1)HIGH_CRIT_MOVES.add(n);
    if(d.flags&&d.flags.contact)CONTACT_MOVES.add(n);
    continue;}
    const cat=d.category==="physical"?"p":d.category==="special"?"s":"x";
    const spread=d.target==="allAdjacentFoes"||d.target==="allAdjacent";
    const ent={n,t:TYPES.includes(d.type)?d.type:"노말",c:cat,p:d.power||0,q:d.accuracy===true?0:(d.accuracy||0),a:spread,pr:d.priority||0,fx:cat==="x"?"pplx":"",pplx:true};
    MOVES.push(ent);MV[n]=ent;added++;PPX_NEW.push(n);
    if(d.selfDestruct==="always")SELFDESTRUCT.add(n);
    if(d.flags&&d.flags.bypasssub)SUB_BYPASS_MOVES.add(n);
    if(d.alwaysCrit)ALWAYS_CRIT_MOVES.add(n);else if((d.critRatio||0)>=1)HIGH_CRIT_MOVES.add(n);
    if(d.flags&&d.flags.contact)CONTACT_MOVES.add(n);
    if(d.pp)PP_BASE[n]=Math.max(1,Math.round(d.pp/1.6*1.0001));
  }
  /* 9세대 출전 포켓몬은 9세대 기준, 미출전 포켓몬은 8세대 기준의 본가 습득 데이터를 LEARN/LEARN_ORIG에 반영 */
  const PPX_LEARN={"경혈찌르기":[[[84,30],[85,30],[211,52],[307,33],[308,33],[451,45],[452,49],[556,52],[871,55],[904,52]],[72,118,213,686,761,846,948]],"당신먼저":[[[35,12],[36,1],[175,28],[176,28],[427,12],[428,12],[468,1],[531,28],[548,27],[549,1],[556,1],[572,28],[573,1],[765,5],[826,40],[866,1],[876,25],[11031,40],[11103,1]],[43,179,194,287,506,682,684,764,856,924,11074]],"아쿠아링":[[[86,23],[87,23],[118,25],[119,25],[134,35],[170,32],[171,36],[183,24],[184,30],[222,10],[226,36],[350,12],[370,40],[382,54],[456,33],[457,35],[458,36],[484,32],[489,54],[490,54],[535,32],[536,37],[537,39],[580,24],[581,24],[594,5],[746,36],[751,16],[752,16],[788,15]],[7,72,90,278,320,363,393,418,728,816,845,875]],"아로마테라피":[[[315,50],[407,1],[682,12],[683,12],[684,9],[685,9],[716,25],[786,10],[829,32],[830,40]],[420]],"아로마미스트":[[[416,8],[683,1],[761,32],[762,40],[763,40],[786,30],[854,6],[855,1],[856,15],[857,15],[858,15],[868,1],[869,1],[11027,1]],[742]],"초롱초롱눈동자":[[[133,15],[134,15],[135,15],[136,15],[196,15],[197,15],[216,1],[263,15],[264,1],[370,37],[427,8],[428,1],[470,15],[471,15],[506,17],[507,19],[508,19],[531,9],[572,1],[573,1],[700,15],[728,12],[729,12],[730,12],[759,4],[760,1],[778,18],[862,1],[924,1],[925,1],[926,15],[927,15],[955,8],[956,8],[957,5],[958,5],[959,5],[11034,15],[11035,1],[11105,1]],[37,161,403,417,868,11006]],"토치카":[[[748,1]],[]],"부리캐논":[[[733,1]],[]],"집단구타":[[[215,42],[228,25],[229,26],[275,1],[461,1],[559,24],[560,24],[632,12],[746,8],[766,15],[827,4],[828,1],[924,37],[925,41],[1016,48]],[29,30,31,32,33,34,56,115,190,203,546,584,675,688,689,946]],"트림":[[[23,38],[24,48],[88,46],[89,52],[109,40],[110,44],[143,52],[316,41],[317,49],[326,1],[336,41],[340,1],[434,39],[435,43],[453,48],[454,54],[568,33],[569,33],[799,60],[819,45],[820,55],[845,1],[848,1],[849,1],[916,54],[11015,46],[11016,52],[11027,44]],[79,86,108,240,241,331,446,626,631,633,757,843,878,909,11024]],"배북":[[[60,48],[61,56],[62,1],[108,60],[143,48],[186,1],[263,33],[264,43],[296,25],[297,26],[335,1],[446,48],[463,60],[554,36],[555,38],[784,1],[992,84],[11036,36],[11037,38]],[4,6,79,104,183,184,216,240,298,363,650,819,875,974,11024]],"블록":[[[143,1],[185,12],[299,7],[411,1],[437,1],[438,12],[465,1],[476,1],[645,10],[805,20],[866,1],[874,1],[917,18],[918,19],[934,1],[11103,1]],[74,79,95,102,158,331,361,557,564,679,837,946,950,11012,11024]],"화염의수호":[[[1020,49]],[]],"축하":[[],[25,669,762,921,924,935,948]],"충전":[[[100,1],[101,1],[125,1],[145,30],[170,24],[171,24],[179,15],[180,16],[181,16],[239,8],[243,1],[309,36],[310,42],[311,26],[312,26],[403,8],[404,1],[405,1],[466,1],[479,15],[522,8],[523,1],[587,20],[599,8],[600,1],[601,1],[618,20],[642,30],[694,16],[695,1],[702,10],[737,1],[738,1],[777,10],[785,30],[796,5],[807,40],[835,35],[836,41],[849,4],[871,10],[880,7],[881,7],[921,8],[922,8],[923,8],[938,17],[939,17],[992,49],[995,35],[1008,14],[1021,7],[11012,4],[11013,1],[11014,1]],[25,26,81,82,135,137,151,172,233,417,462,474,596,602,603,604,644,736,877,894,940,941,989,11003]],"썰렁개그":[[[199,1],[11032,1]],[]],"소울비트":[[[784,68]],[]],"코칭":[[],[62,66,67,68,106,107,151,214,237,256,257,296,297,392,447,448,453,454,475,499,500,532,533,534,538,539,559,560,619,620,638,639,640,647,648,652,674,675,701,739,740,759,760,766,783,784,794,795,802,807,815,852,853,865,870,889,892,903,914,922,923,979,1006,1010,11030,11102]],"비밀이야기":[[[859,1],[860,1],[861,1]],[]],"이상한빛":[[[37,20],[38,1],[41,45],[42,55],[92,1],[93,1],[94,1],[120,8],[121,1],[126,20],[131,25],[169,55],[170,16],[171,16],[177,15],[178,15],[179,25],[180,29],[181,29],[197,20],[200,14],[234,23],[240,20],[292,15],[313,8],[325,22],[326,22],[345,8],[346,1],[355,12],[356,12],[416,1],[436,4],[437,1],[442,1],[467,20],[477,12],[478,35],[479,10],[486,1],[607,12],[608,12],[609,1],[615,4],[708,12],[709,12],[710,8],[711,1],[755,4],[756,1],[774,10],[792,14],[806,20],[826,4],[890,1],[897,24],[899,23],[987,1],[1000,14],[1004,30],[11006,20],[11007,1]],[48,49,54,55,72,73,81,82,88,89,97,122,140,141,150,151,163,164,196,198,203,222,226,275,280,281,282,302,314,349,350,353,354,385,403,404,405,429,430,439,451,456,457,458,462,475,480,481,487,488,491,493,570,571,577,578,579,592,604,622,623,655,666,722,723,724,769,770,778,801,854,855,885,886,887,902,935,936,937,938,939,946,947,948,949,954,955,956,969,970,971,972,981,986,994,999,1006,1008,1015,11010,11011,11028,11033,11112]],"텍스처2":[[[137,25],[233,25],[474,25]],[]],"텍스처":[[[137,1],[233,1],[474,1]],[]],"흉내쟁이":[[[35,1],[36,1],[39,1],[40,1],[113,1],[122,1],[124,1],[133,30],[134,1],[135,1],[136,1],[173,1],[174,1],[185,1],[196,1],[197,1],[238,8],[242,1],[311,22],[312,22],[438,1],[439,1],[440,1],[447,48],[448,1],[470,1],[471,1],[481,70],[700,1],[778,1],[802,1],[831,8],[832,1],[866,1],[924,41],[925,46],[931,27],[973,1],[11028,1],[11103,1]],[298,427,501,509,570,653,669,684,906,926,944]],"부식가스":[[],[568,569,793,799]],"코튼가드":[[[179,36],[180,43],[181,46],[333,32],[334,32],[546,45],[547,1],[556,60],[684,36],[685,36],[830,52],[831,36],[832,44]],[187,626]],"목화포자":[[[179,11],[180,11],[181,11],[187,27],[188,31],[189,35],[331,46],[332,49],[546,33],[547,1],[556,40],[684,24],[685,24],[830,1]],[315,406]],"코트체인지":[[[815,62]],[]],"트릭가드":[[[562,20],[563,20],[867,20],[11038,20],[11106,20]],[]],"묵사발":[[[486,78]],[]],"다크홀":[[[491,66]],[]],"데코레이션":[[[869,1]],[]],"방어지령":[[[416,40]],[]],"사슬묶기":[[[37,4],[38,1],[39,1],[40,1],[48,1],[49,1],[54,15],[55,15],[64,1],[65,1],[79,15],[80,15],[88,12],[89,12],[96,5],[97,1],[108,24],[150,1],[174,16],[199,15],[302,15],[335,1],[355,4],[356,1],[463,24],[477,1],[491,1],[562,12],[563,12],[717,15],[758,1],[779,20],[787,10],[864,1],[867,12],[897,60],[946,29],[947,29],[985,1],[1006,1],[11006,4],[11007,1],[11015,12],[11016,12],[11024,15],[11025,15],[11032,15],[11033,10],[11038,12],[11104,1],[11106,12]],[29,32,86,92,115,116,167,234,280,331,353,361,425,433,442,605,682,686,708,710,885,935,971]],"베껴그리기":[[[945,1]],[]],"그림자분신":[[[25,8],[26,1],[123,16],[193,11],[212,16],[252,27],[253,35],[254,35],[280,3],[281,1],[282,1],[291,1],[313,5],[359,5],[361,10],[362,1],[386,13],[396,13],[397,13],[398,13],[469,1],[475,1],[478,1],[479,1],[488,1],[491,47],[587,5],[617,1],[656,43],[657,50],[658,56],[690,20],[691,20],[714,12],[715,12],[717,1],[744,8],[745,1],[778,12],[900,16],[908,1],[1006,1],[11003,1],[11029,60]],[509,566,595,722,816,885,973]],"드래곤옐":[[],[6,130,131,147,148,149,151,181,254,330,333,334,350,371,372,373,380,381,384,408,409,443,444,445,610,611,612,633,634,635,643,644,646,706,715,758,782,783,784,884,886,887,895,967,978,993,998,1005,1007,1008,1009,1011,1018,1019,1020,1021,11017]],"괴전파":[[[100,6],[101,1],[171,1],[695,1],[796,35]],[25,26,81,82,125,135,137,145,151,170,179,180,181,195,233,239,243,309,310,311,343,344,403,404,405,417,462,466,474,479,522,523,587,603,604,618,642,702,737,738,777,785,801,836,849,877,894,921,922,923,938,939,940,941,989,995,1008,1021,11003]],"송전":[[[694,40],[695,1],[836,1]],[]],"일렉트릭볼":[[[25,12],[26,1],[81,12],[82,12],[100,22],[101,22],[170,4],[171,1],[179,22],[180,25],[181,25],[311,19],[312,19],[417,25],[462,12],[479,20],[595,20],[596,20],[941,1],[11003,1]],[125,135,145,150,151,172,239,243,309,310,403,404,405,466,522,523,587,603,604,642,644,694,695,702,737,738,777,785,796,801,807,813,814,815,831,832,835,836,849,871,877,880,881,894,921,922,923,938,939,940,954,989,990,995,1000,1008,1021]],"죽기살기":[[[84,39],[85,43],[104,36],[105,42],[191,25],[206,52],[237,44],[252,36],[253,50],[254,49],[258,36],[259,50],[260,56],[341,48],[342,58],[396,17],[397,18],[398,18],[409,1],[527,10],[528,1],[546,42],[547,1],[566,45],[567,51],[577,8],[578,1],[579,1],[646,16],[667,28],[668,28],[684,39],[685,39],[701,52],[746,40],[757,55],[758,1],[802,90],[810,36],[811,48],[812,54],[982,52],[984,70],[990,70],[11018,42]],[25,26,27,28,35,36,39,40,48,49,50,51,52,53,54,55,56,57,60,61,62,87,96,97,106,107,111,112,113,114,115,128,130,136,151,154,156,157,158,159,160,161,162,173,174,179,180,181,182,185,186,188,189,190,192,203,209,210,214,220,221,225,229,231,232,242,261,262,273,274,275,288,289,293,304,311,312,313,314,322,323,325,326,331,332,333,334,335,336,370,390,391,392,401,402,408,415,416,417,424,430,435,464,473,482,492,498,499,500,522,523,550,552,553,559,560,572,573,580,581,585,586,610,611,612,613,614,626,650,651,652,669,670,671,672,673,702,703,719,725,726,727,731,732,733,734,735,739,740,744,745,749,750,751,752,761,762,763,765,774,775,784,791,819,820,841,844,845,848,849,863,869,870,874,877,878,879,902,914,915,916,926,927,931,940,941,942,943,944,945,950,951,952,957,958,959,962,964,966,967,971,972,973,976,979,981,11003,11004,11005,11009,11010,11011,11021,11030,11071,11072,11073,11101,11067,11112]],"버티기":[[[106,12],[115,40],[146,60],[214,10],[220,25],[221,25],[222,15],[231,19],[288,17],[296,37],[297,42],[307,12],[308,12],[410,33],[411,36],[417,17],[447,1],[473,25],[480,14],[494,35],[498,9],[499,1],[500,1],[538,45],[539,45],[540,29],[541,29],[588,8],[589,1],[613,3],[614,1],[618,5],[759,16],[760,16],[776,12],[794,25],[870,25],[891,4],[892,1],[919,18],[920,18],[11031,60],[11039,5]],[1,2,3,4,5,6,7,8,9,12,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70,71,72,73,74,75,76,77,78,79,80,81,82,83,84,85,86,87,88,89,90,91,92,93,94,95,96,97,98,99,100,101,102,103,104,105,107,108,109,110,111,112,113,114,116,117,118,119,120,121,122,123,124,125,126,127,128,130,131,133,134,135,136,137,138,139,140,141,142,143,144,145,147,148,149,150,151,152,153,154,155,156,157,158,159,160,161,162,163,164,167,168,169,170,171,172,173,174,175,176,177,178,179,180,181,182,183,184,185,186,187,188,189,190,191,192,193,194,195,196,197,198,199,200,203,204,205,206,207,208,209,210,211,212,213,215,216,217,218,219,223,224,225,226,227,228,229,230,232,233,234,236,237,238,239,240,241,242,243,244,245,246,247,248,249,250,251,252,253,254,255,256,257,258,259,260,261,262,263,264,270,271,272,273,274,275,278,279,280,281,282,283,284,285,286,287,289,290,291,292,293,294,295,298,299,302,303,304,305,306,309,310,311,312,313,314,315,316,317,318,319,320,321,322,323,324,325,326,328,329,330,331,332,333,334,335,336,337,338,339,340,341,342,343,344,345,346,347,348,349,350,353,354,355,356,357,358,359,361,362,363,364,365,369,370,371,372,373,375,376,377,378,379,380,381,382,383,384,385,386,387,388,389,390,391,392,393,394,395,396,397,398,402,403,404,405,406,407,408,409,416,418,419,420,421,422,423,424,425,426,427,428,429,430,433,434,435,436,437,438,439,440,442,443,444,445,446,448,449,450,451,452,453,454,456,457,458,459,460,461,462,463,464,465,466,467,468,469,470,471,472,474,475,476,477,478,479,481,482,483,484,485,486,487,488,489,490,491,492,493,495,496,497,501,502,503,506,507,508,509,510,517,518,519,520,521,522,523,524,525,526,527,528,529,530,531,532,533,534,535,536,537,542,543,544,545,546,547,548,549,550,551,552,553,554,555,556,557,558,559,560,561,562,563,564,565,566,567,568,569,570,571,572,573,574,575,576,577,578,579,580,581,582,583,584,585,586,587,590,591,592,593,594,595,596,597,598,599,600,601,603,604,605,606,607,608,609,610,611,612,615,616,617,619,620,621,622,623,624,625,626,627,628,629,630,631,632,633,634,635,636,637,638,639,640,641,642,643,644,645,646,647,648,649,650,651,652,653,654,655,656,657,658,659,660,661,662,663,666,667,668,669,670,671,672,673,674,675,677,678,679,680,681,682,683,684,685,686,687,688,689,690,691,692,693,694,695,696,697,698,699,700,701,702,703,704,705,706,707,708,709,710,711,712,713,714,715,716,717,718,719,720,721,722,723,724,725,726,727,728,729,730,731,732,733,734,735,736,737,738,739,740,741,742,743,744,745,746,747,748,749,750,751,752,753,754,755,756,757,758,761,762,763,764,765,766,767,768,769,770,771,772,773,774,775,777,778,779,780,781,782,783,784,785,786,787,788,791,792,793,795,796,797,798,799,800,801,802,803,804,805,806,807,809,810,811,812,813,814,815,816,817,818,819,820,821,822,823,825,826,827,828,829,830,831,832,833,834,835,836,837,838,839,841,842,843,844,845,846,847,848,849,850,851,852,853,854,855,856,857,858,859,860,861,862,863,864,865,866,867,868,869,871,873,874,875,876,877,878,879,880,881,882,883,884,885,886,887,888,889,890,893,894,895,896,897,898,899,900,901,902,903,904,905,906,907,908,909,910,911,912,913,914,915,916,917,918,921,922,923,924,925,926,927,928,929,930,931,932,933,934,935,936,937,938,939,940,941,942,943,944,945,946,947,948,949,950,951,952,953,954,955,956,957,958,959,960,961,962,963,964,965,966,967,968,969,970,971,972,973,974,975,976,977,978,979,980,981,982,983,984,985,986,987,988,989,991,992,993,994,995,996,997,998,999,1000,1001,1002,1003,1004,1005,1006,1007,1008,1009,1010,1011,1012,1013,1014,1015,1016,1017,1018,1019,1020,1021,1022,1023,1024,1025,11003,11004,11005,11006,11007,11008,11009,11010,11011,11012,11013,11014,11015,11016,11017,11018,11021,11022,11023,11024,11025,11026,11027,11028,11029,11030,11032,11033,11034,11035,11036,11037,11038,11071,11072,11073,11074,11101,11102,11103,11104,11105,11106,11109,11067,11112]],"동료만들기":[[[311,49],[312,49],[427,40],[428,40],[433,19],[531,52],[542,43],[548,39],[549,1],[632,48],[674,44],[675,52],[702,55],[751,32],[752,38],[868,50],[869,50],[921,31],[922,38],[923,39]],[86,370,667,692,701,974]],"페어리록":[[[707,16]],[]],"거짓울음":[[[124,24],[185,1],[217,1],[238,24],[303,44],[438,1],[570,28],[571,28],[574,28],[575,28],[576,28],[684,15],[685,15],[859,12],[860,12],[861,12],[866,1],[901,1],[1025,24],[11103,1]],[25,26,35,36,38,39,40,52,53,133,134,135,136,151,152,153,154,158,159,160,173,174,183,184,196,197,200,209,210,215,216,285,286,293,294,295,298,311,312,314,358,361,362,385,390,391,392,403,404,405,417,427,428,429,461,470,471,478,490,509,510,527,528,546,547,559,560,562,563,572,573,585,586,629,630,648,677,678,682,683,686,687,700,719,742,743,758,821,822,823,827,828,862,863,867,869,877,906,907,908,924,925,931,942,943,957,958,959,985,987,11003,11006,11007,11010,11011,11021,11034,11035,11038,11101,11105,11106]],"깃털댄스":[[[255,33],[256,1],[257,1],[519,24],[520,26],[521,26],[580,21],[581,21],[701,20],[722,33],[723,45],[724,51],[731,33],[732,40],[733,44],[741,20],[873,21],[913,48],[914,52],[956,1]],[83,84,85,144,151,163,164,177,198,225,278,279,333,334,393,394,395,396,397,398,430,627,628,629,630,661,662,663,845,875,931,940,941,962,973]],"제살깎기":[[[976,30]],[]],"목숨걸기":[[[56,48],[57,57],[335,1],[396,41],[397,48],[398,57],[447,52],[448,1],[494,91],[550,40],[616,48],[617,48],[865,60],[976,55],[979,57],[11026,60],[11102,60]],[50,83,213,290,336,931,960,11008]],"만나자마자":[[[768,1],[865,1],[870,35],[919,41],[920,44],[988,70],[11102,1]],[83,328,610,632,917]],"땅가르기":[[[50,44],[51,54],[323,1],[328,48],[329,1],[330,1],[339,48],[340,56],[383,45],[449,48],[450,56],[529,48],[530,58],[618,55],[645,75],[1003,75],[11008,44],[11009,54],[11039,55]],[131,220,231,320,324,363,410,446,749,878,932,977]],"바둥바둥":[[[98,29],[99,31],[118,30],[119,30],[129,25],[130,1],[143,1],[158,22],[159,24],[160,24],[170,36],[171,42],[185,1],[206,1],[220,10],[221,1],[222,30],[231,6],[263,30],[264,38],[270,16],[271,1],[272,1],[287,33],[289,39],[335,1],[349,25],[350,1],[369,40],[370,26],[438,4],[446,44],[473,1],[480,70],[535,24],[536,24],[537,24],[540,43],[541,43],[550,8],[557,16],[558,16],[588,24],[589,1],[613,24],[614,24],[618,50],[659,15],[660,15],[661,15],[662,15],[663,15],[682,21],[683,21],[692,10],[693,1],[703,15],[704,20],[705,20],[706,20],[719,21],[759,28],[760,30],[761,24],[762,1],[763,1],[775,26],[776,16],[848,1],[849,1],[902,8],[928,16],[929,16],[930,16],[938,25],[939,25],[950,37],[974,25],[975,25],[977,10],[982,1],[11039,50],[11067,8],[11112,8]],[7,27,37,43,52,74,83,84,95,114,116,127,133,140,152,172,204,211,214,223,290,324,328,339,417,427,456,572,632,777,11004,11006,11010,11012,11021,11026]],"부추기기":[[[29,45],[30,57],[31,1],[32,45],[33,57],[34,1],[314,29],[427,44],[428,44],[453,12],[454,12],[481,56],[574,40],[575,46],[576,48],[629,6],[630,1],[741,33],[786,25],[859,8],[860,1],[861,1],[877,20],[905,10],[944,18],[945,18],[957,43],[958,43],[959,43],[1015,1],[1016,56]],[96,158,179,198,302,417,527,931,11010]],"내던지기":[[[57,1],[104,20],[105,20],[113,20],[143,1],[190,36],[216,1],[242,20],[263,27],[264,33],[279,34],[289,45],[424,36],[446,32],[461,42],[656,25],[657,28],[766,30],[903,1],[979,1],[11018,20]],[4,5,6,7,8,9,25,26,27,28,31,34,35,36,39,40,45,54,55,56,61,62,63,64,65,66,67,68,74,75,76,80,86,87,88,89,93,94,96,97,98,99,106,107,108,112,115,122,124,125,126,127,149,150,151,157,158,159,160,161,162,172,173,174,175,176,180,181,182,183,184,185,186,187,188,189,195,199,207,209,210,212,214,215,217,225,238,239,240,241,248,251,252,253,254,256,257,259,260,271,272,274,275,280,281,282,286,287,288,293,294,295,296,297,302,303,306,307,308,311,312,313,314,316,317,326,331,332,335,341,342,354,355,356,377,378,379,383,384,385,386,390,391,392,393,394,395,408,409,416,417,418,419,426,427,428,439,440,445,447,448,451,452,453,454,460,463,464,465,466,467,468,472,475,477,478,480,481,482,484,486,489,490,491,494,499,500,501,502,503,529,530,531,532,533,534,537,538,539,547,551,552,553,554,555,559,560,569,570,571,572,573,574,575,576,579,587,610,611,612,613,614,619,620,621,622,623,624,625,631,641,642,643,644,645,646,648,650,651,652,658,659,660,674,675,686,687,688,689,701,702,720,721,727,735,739,740,753,754,757,758,759,760,762,763,764,765,768,769,770,775,776,777,778,780,783,784,786,787,788,794,795,796,799,800,802,806,807,810,811,812,815,817,818,819,820,849,859,860,861,862,863,866,869,877,878,879,891,892,893,901,907,908,914,918,920,921,922,923,930,934,936,937,944,945,950,953,954,957,958,959,963,964,973,983,985,991,992,995,1000,1006,1014,1015,1017,11003,11004,11005,11012,11013,11014,11015,11016,11021,11025,11028,11032,11034,11035,11036,11037,11101,11103,11105]],"플라워힐":[[[764,30]],[]],"플라워가드":[[[421,1]],[420]],"기충전":[[[32,10],[33,1],[34,1],[56,1],[57,1],[66,4],[67,1],[68,1],[104,32],[105,36],[106,1],[107,1],[115,20],[116,15],[117,15],[123,28],[127,4],[168,1],[212,28],[223,8],[224,1],[230,15],[236,1],[237,1],[255,27],[256,35],[257,35],[288,1],[296,1],[297,1],[318,8],[319,1],[322,8],[323,1],[359,35],[371,40],[372,46],[373,46],[402,22],[408,6],[409,1],[425,8],[426,1],[434,15],[435,15],[494,1],[501,13],[502,13],[503,13],[532,12],[533,12],[534,12],[538,5],[539,5],[610,33],[611,33],[612,33],[626,5],[633,1],[634,1],[635,1],[766,10],[794,45],[846,30],[847,32],[870,10],[884,42],[891,8],[892,1],[895,60],[900,28],[912,28],[913,32],[914,32],[963,10],[964,10],[973,15],[976,15],[979,1],[992,1],[993,1],[996,18],[997,18],[998,18],[1005,1],[1017,6],[1018,42],[11018,1],[11030,1]],[15,19,20,21,22,29,30,31,83,161,231,246,390,410,519,520,521,554,555,675,836,862,865,11001,11002,11026,11036,11037,11102,11105]],"힘껏펀치":[[[107,44],[286,55],[288,37],[296,34],[297,38],[532,48],[533,60],[534,60],[559,48],[560,54],[623,1],[794,70],[891,52],[892,52],[964,55],[992,91]],[4,5,6,7,8,9,25,26,27,28,35,36,39,40,54,55,56,57,60,61,62,74,75,76,80,89,94,96,97,112,125,126,143,149,150,151,157,158,159,160,161,162,180,181,183,184,185,186,190,195,199,209,210,214,215,216,217,225,239,240,241,242,248,253,254,256,257,259,260,272,287,289,302,307,308,313,314,326,331,332,335,356,375,376,377,378,379,383,390,391,392,409,418,419,424,427,446,447,448,453,454,460,461,464,466,467,475,477,486,491,499,500,552,553,554,579,604,613,614,619,620,622,644,648,650,651,652,701,706,720,727,735,739,740,766,782,783,784,812,861,893,901,903,922,923,934,979,1000,1007,1014,11003,11004,11005,11012,11013,11014,11016,11036]],"숲의저주":[[[708,52],[709,52]],[]],"어시스트기어":[[[601,1]],[]],"지오컨트롤":[[[716,55]],[]],"풀묶기":[[[671,1],[764,24],[893,36]],[1,2,3,25,26,35,36,39,40,43,44,45,55,63,64,65,69,70,71,79,80,96,97,102,103,113,114,121,122,124,150,151,152,153,154,161,162,172,173,174,175,176,177,178,182,183,184,185,187,188,189,190,191,192,196,199,200,203,238,242,251,252,253,254,263,264,270,271,272,273,274,275,280,281,282,285,286,303,307,308,311,312,315,325,326,331,332,335,337,338,343,344,345,346,357,358,375,376,380,381,385,386,387,388,389,390,391,392,393,394,395,406,407,417,420,421,424,427,428,429,433,436,437,438,439,440,459,460,465,468,470,475,480,481,482,488,489,490,492,493,494,495,496,497,498,499,500,501,502,503,509,510,531,532,533,534,537,538,539,540,541,542,546,547,548,549,551,552,553,554,555,556,559,560,563,570,571,572,573,574,575,576,579,585,586,590,591,598,604,612,613,614,619,620,622,623,624,625,640,641,642,645,648,650,651,652,653,654,655,656,657,658,659,660,669,670,672,673,674,675,688,689,694,695,701,702,708,709,710,711,716,718,720,722,723,724,742,743,753,754,755,756,761,762,763,766,777,780,781,785,786,787,788,793,796,797,801,802,807,810,811,812,828,829,830,841,842,862,866,867,898,903,905,906,907,908,917,918,923,924,925,928,929,930,946,947,948,949,951,952,964,981,983,985,986,1001,1006,1010,1011,1015,1017,1019,11003,11017,11024,11025,11028,11032,11034,11035,11036,11037,11103,11105,11106]],"원념":[[[292,1],[562,32],[563,32],[864,50],[11033,50],[11104,50]],[]],"가드셰어":[[[213,35],[343,36],[344,38],[380,65],[562,48],[563,56],[605,24],[606,24],[703,5],[719,7],[720,29],[793,25],[831,12],[832,12],[867,56],[11038,48],[11106,56]],[63,111,410,616]],"가드스왑":[[[122,1],[150,56],[177,35],[178,34],[197,35],[203,1],[616,32],[617,1],[831,28],[832,32],[954,40],[981,1]],[63,64,65,96,218,303,307,343,344,494,517,518,555,563,564,565,605,606,786,787,788,825,826,866,867,11028,11103,11106]],"가위자르기":[[[98,48],[99,60],[127,48],[341,52],[342,64],[610,45],[611,51],[612,53],[624,65],[625,71],[632,56],[738,43],[798,70],[950,56],[983,71]],[]],"싸라기눈":[[[363,48],[364,58],[365,64],[582,20],[583,20],[584,20],[698,48],[699,54]],[98,99,115,118,119,120,121,124,138,139,140,141,222,226,238,318,319,320,321,337,359,369,458,535,536,537,592,593,716,746,767,768,771,772,773,864,866,881,883,11028,11033,11103,11104]],"흑안개":[[[23,41],[24,51],[41,35],[42,41],[109,24],[110,24],[134,20],[144,60],[169,41],[194,12],[195,12],[198,11],[283,25],[336,34],[430,1],[491,57],[562,4],[563,1],[615,16],[658,1],[718,8],[721,60],[788,10],[867,1],[897,30],[1002,15],[11027,1],[11038,4],[11106,1]],[7,8,9,54,55,60,61,62,72,73,86,87,88,89,92,93,94,96,97,118,131,138,147,148,149,151,163,164,186,211,220,221,223,225,226,284,333,334,349,350,355,356,393,394,395,425,426,434,435,458,471,473,477,478,489,490,568,607,608,609,644,690,691,698,709,722,723,724,730,747,748,816,817,818,904,963,964,965,966,980,11016,11025,11033,11074,11109]],"치료방울":[[[241,20],[251,1],[358,27]],[440]],"치유파동":[[[79,45],[80,51],[113,28],[199,45],[242,28],[280,33],[281,43],[282,1],[358,47],[380,50],[381,50],[448,44],[475,49],[531,44],[683,1],[693,1],[716,65],[788,35],[856,25],[857,25],[858,25],[898,72],[11022,35],[11023,35],[11024,45],[11025,45],[11032,45]],[152,173,174,420,574]],"치유소원":[[[35,48],[36,1],[113,52],[242,52],[251,80],[282,1],[358,1],[380,70],[385,56],[427,52],[428,52],[481,77],[492,91],[493,50],[594,29],[856,45],[857,51],[858,55],[876,30],[905,60],[11022,55],[11023,63]],[37,420,517,531,548]],"하트스왑":[[[490,1]],[]],"히트스탬프":[[[498,27],[499,31],[500,31],[837,35],[838,41],[839,45]],[6,59,112,126,143,151,218,219,257,322,323,324,383,464,467,485,486,623,643,721,727,776,791,799,805,850,851,874,879,911,988,1007,1020,1024]],"헤비봄버":[[[76,1],[143,32],[205,1],[296,46],[297,54],[304,52],[305,64],[306,72],[320,21],[321,21],[379,48],[410,46],[411,58],[436,32],[437,32],[486,60],[622,40],[623,40],[749,32],[750,34],[781,36],[797,60],[799,50],[874,54],[879,1],[932,35],[933,41],[934,44],[977,55],[989,42],[990,56],[992,77],[1024,50],[11014,1]],[66,67,68,75,81,82,95,111,112,151,208,231,232,241,248,289,299,322,323,324,365,375,376,377,378,382,383,387,388,389,409,450,462,464,473,476,483,484,485,493,498,499,500,524,525,526,558,598,604,613,614,638,703,713,721,776,791,801,805,809,823,838,839,841,842,863,878,884,889,896,901,959,966,968,974,975,980,982,984,988,995,1000,1003,1007,1008,1018,1019,1021,1023,11101,11109]],"뿔드릴":[[[111,60],[112,68],[118,50],[119,58],[464,68],[530,1],[696,48],[697,54]],[32,33,77,78,86,131,11022]],"멀리짖기":[[[58,4],[59,1],[228,4],[229,1],[243,36],[261,4],[262,13],[293,10],[294,1],[295,1],[309,8],[310,1],[653,11],[654,11],[655,1],[744,16],[745,16],[888,1],[889,1],[985,7],[1014,8],[1020,14]],[37,155,322,403,447,506,827,835,926,971,11006]],"봉인":[[[37,36],[38,1],[151,70],[234,49],[343,21],[344,21],[436,12],[437,12],[475,1],[480,28],[481,28],[482,28],[517,12],[518,1],[527,20],[528,20],[570,36],[571,40],[605,6],[606,1],[607,44],[608,46],[609,1],[643,72],[644,72],[645,30],[646,64],[678,44],[707,32],[772,1],[773,1],[899,49],[905,30],[1010,70],[11006,36],[11007,1]],[35,36,65,79,80,88,89,92,93,94,96,97,102,103,150,163,164,176,177,178,196,199,200,203,249,250,251,275,280,281,282,302,307,308,325,326,350,353,354,355,356,358,385,386,425,426,429,442,468,477,478,493,561,562,563,574,575,576,577,578,579,582,583,584,592,593,622,623,653,654,655,708,709,710,711,724,742,743,765,769,770,800,801,825,826,854,855,856,857,858,860,861,867,869,873,874,876,888,889,898,911,954,981,985,987,1006,1012,1013,1015,1025,11015,11016,11017,11018,11022,11023,11024,11025,11029,11031,11032,11038,11106]],"뿌리박기":[[[114,52],[192,4],[315,55],[331,22],[332,22],[345,12],[346,12],[407,1],[459,35],[460,35],[465,52],[556,1],[590,32],[591,32],[597,15],[598,15],[708,40],[709,40],[716,45],[753,10],[754,1],[755,8],[756,1],[796,15],[797,25],[986,70],[1001,35]],[1,43,69,102,152,191,548,951]],"지휘":[[[765,50]],[]],"정글힐":[[[893,90]],[]],"숟가락휘기":[[[64,1],[65,1]],[]],"예민해지기":[[[659,6],[660,1],[798,45],[802,81]],[]],"비장의무기":[[[113,48],[115,52],[133,55],[134,55],[135,55],[136,55],[143,1],[175,48],[176,48],[190,43],[196,55],[197,55],[209,31],[210,35],[231,37],[242,48],[311,40],[312,40],[385,91],[417,45],[424,43],[433,16],[446,52],[468,1],[470,55],[471,55],[482,70],[506,44],[507,60],[508,70],[531,60],[572,48],[573,1],[700,55],[707,52],[832,56],[876,55],[886,72],[887,78],[926,45],[927,53],[956,54]],[52,161,174,206,255,734,744,765,819,843,868,912]],"생명의물방울":[[[35,16],[36,1],[113,12],[131,15],[150,1],[151,40],[175,8],[176,1],[222,35],[242,12],[250,9],[251,40],[280,21],[281,23],[282,23],[350,20],[385,21],[448,1],[468,1],[475,1],[531,24],[856,5],[857,1],[858,1],[898,8],[1012,12],[1013,12]],[7,90,315,406,704,728]],"록온":[[[81,48],[82,58],[137,55],[223,24],[224,24],[233,50],[299,43],[377,60],[378,60],[379,60],[462,58],[474,55],[476,43],[599,36],[600,36],[601,36],[649,77],[801,42],[886,6],[887,6],[894,60]],[]],"안다리걸기":[[[56,8],[57,8],[66,1],[67,1],[68,1],[106,8],[125,40],[126,40],[185,36],[239,36],[240,36],[438,36],[453,16],[454,16],[466,40],[467,40],[532,4],[533,1],[534,1],[559,1],[560,1],[795,20],[920,1],[973,18],[979,8],[1014,1]],[27,28,54,55,60,61,62,77,78,84,85,96,97,103,104,105,107,115,141,149,150,151,157,158,159,160,180,181,186,190,203,209,210,214,215,216,217,236,237,248,252,253,254,255,256,257,258,259,260,274,275,286,288,289,294,295,296,297,302,306,307,308,326,331,332,335,348,386,390,391,392,418,419,424,427,428,447,448,460,461,475,499,500,522,523,531,537,538,539,542,552,553,565,571,611,612,613,614,619,620,622,623,624,625,631,647,648,650,651,652,654,655,657,658,660,674,675,689,695,701,724,727,749,750,760,763,766,775,782,783,784,802,807,810,811,812,813,814,815,859,860,861,862,874,880,881,882,891,892,893,901,903,907,908,912,913,914,918,922,923,924,925,945,956,980,981,983,988,992,995,1000,1006,1007,1009,1017,11004,11005,11017,11018,11022,11023,11030,11074,11105,11109]],"초승달의기도":[[[488,72]],[]],"초승달춤":[[[488,72]],[]],"매직코트":[[[428,1],[517,20],[518,1],[806,25],[826,8]],[63,359]],"마법가루":[[[858,64]],[]],"전자부유":[[[81,28],[82,28],[100,34],[101,36],[137,10],[205,1],[208,60],[233,1],[375,12],[376,12],[462,28],[474,1],[476,1],[649,49],[777,35],[796,50],[805,45],[894,48],[966,1]],[582,702,707]],"자기장조작":[[[101,1],[145,65],[181,1],[462,1],[476,1],[601,1],[801,24],[989,91]],[]],"검은눈빛":[[[41,10],[42,1],[92,8],[93,1],[94,1],[124,46],[169,1],[197,50],[198,35],[200,19],[238,40],[302,36],[355,28],[356,28],[477,28],[562,28],[563,28],[678,1],[785,50],[786,50],[787,50],[788,50],[867,28],[987,14],[1001,1],[1002,1],[1003,1],[1004,1],[1025,1],[11038,28],[11106,28]],[88,203,280,359,495,574,624,629,701,11015]],"손가락흔들기":[[[35,20],[36,1],[143,1],[151,60],[175,24],[176,24],[446,40],[468,1]],[39,40,54,55,56,57,61,62,63,64,65,66,67,68,74,75,76,80,88,89,93,94,96,97,106,107,113,122,124,125,126,149,150,173,183,184,186,190,199,209,210,216,217,238,241,242,251,271,272,280,281,282,287,288,289,296,297,302,307,308,313,314,317,326,353,354,356,385,390,391,392,419,424,440,448,461,466,467,475,477,480,481,482,560,575,576,641,648,655,670,671,683,685,719,818,849,854,855,856,857,858,859,860,861,863,866,869,876,898,901,923,930,944,945,957,958,959,979,985,992,1006,1015,11013,11014,11015,11016,11021,11025,11028,11032,11101,11103]],"흉내내기":[[[39,28],[40,1],[122,32],[185,16],[438,16],[439,32],[778,24],[866,1],[931,1],[11028,1],[11103,1]],[209]],"마음의눈":[[[290,35],[291,43],[292,43]],[616]],"작아지기":[[[88,21],[89,21],[120,16],[121,1],[211,16],[425,1],[426,1],[607,8],[608,1],[609,1],[843,5],[844,1],[904,16],[11015,21],[11016,21]],[]],"미스트버스트":[[],[35,36,39,40,151,183,184,282,518,671,682,683,684,685,700,703,716,719,730,801,858,869,905,985,11027]],"자연의힘":[[[698,32],[699,32],[716,15]],[114,222,420,11033]],"자연의분노":[[[785,55],[786,55],[787,55],[788,55]],[]],"배수의진":[[[870,40]],[]],"부르짖기":[[[321,1],[643,1],[644,1],[646,1],[667,15],[668,15],[782,36],[783,38],[784,38],[791,1],[812,1],[849,1],[888,44],[977,25],[985,14],[1009,21],[1020,1]],[]],"블로킹":[[[862,1],[11105,1]],[]],"문어굳히기":[[[853,1]],[]],"멸망의노래":[[[94,1],[124,52],[131,60],[186,1],[200,46],[238,44],[251,100],[333,44],[334,50],[359,55],[402,50],[493,90],[648,85],[864,1],[985,84],[987,91],[11104,1]],[86,92,104,174,198,298,728]],"친해지기":[[[25,1],[26,1],[172,4],[216,25],[217,25],[311,1],[312,1],[314,1],[531,1],[574,4],[575,1],[576,1],[594,1],[613,12],[614,12],[684,3],[685,1],[761,4],[762,1],[763,1],[780,1],[856,1],[857,1],[858,1],[876,1],[901,25],[11003,1]],[]],"독가스":[[[88,1],[89,1],[96,17],[97,17],[109,1],[110,1],[316,8],[317,1],[434,1],[435,1],[568,1],[569,1],[757,1],[758,1],[965,1],[966,1],[1016,1],[1025,1],[11015,1],[11016,1],[11027,1]],[]],"폴터가이스트":[[],[92,93,94,151,200,292,302,353,354,355,356,429,442,477,478,479,487,562,563,592,593,607,608,609,622,623,708,709,710,711,724,769,770,781,792,802,854,855,864,867,897,911,937,946,947,954,971,972,987,1000,1012,1013,1015,1025,11018,11038,11104,11106]],"파워셰어":[[[213,35],[343,36],[344,38],[381,65],[562,48],[563,56],[605,24],[606,24],[720,29],[793,25],[867,56],[876,45],[11038,48],[11106,56]],[96,122,283,439,607,751,11028]],"파워스왑":[[[122,1],[150,56],[177,30],[178,34],[196,35],[203,1],[617,32],[785,70],[954,40],[981,1]],[63,64,65,114,307,337,338,343,344,465,494,517,518,555,561,563,605,606,786,787,825,826,866,867,11028,11103,11106]],"파워트릭":[[[213,55],[307,36],[308,36],[343,12],[344,12],[679,40],[680,44],[681,1]],[204]],"프레젠트":[[[225,1],[991,1]],[25,172,173,174,175,209,241,298,440,777]],"자기암시":[[[54,30],[55,30],[79,39],[80,41],[96,25],[97,25],[196,45],[199,39],[307,31],[308,31],[325,18],[326,18],[574,33],[575,35],[576,35],[683,42],[700,45],[716,30],[765,20],[775,36],[802,63],[954,1],[11024,39],[11025,39],[11032,39]],[35,36,37,38,39,40,52,53,61,62,92,93,94,102,103,150,151,163,164,174,185,186,193,197,200,203,206,234,242,249,250,274,275,280,281,282,283,284,302,314,350,353,354,355,356,358,370,375,376,380,381,385,386,390,391,392,393,394,395,429,430,433,436,437,438,447,448,456,457,469,475,477,478,480,481,482,483,484,488,489,490,491,492,493,549,570,571,577,578,579,605,607,608,609,619,620,622,623,629,630,633,634,635,638,639,640,647,648,655,677,678,686,687,703,707,708,709,719,720,730,733,741,742,743,764,778,791,792,818,856,857,858,869,870,874,876,898,899,905,908,912,913,914,926,927,930,936,937,944,945,956,962,963,964,973,981,982,985,1006,1012,1013,1015,1016,11006,11007,11010,11011,11017]],"사이코시프트":[[[177,26],[178,28]],[175,527,561]],"순서미루기":[[[198,60],[302,30],[430,1],[765,25],[1010,1],[11011,1]],[674,856,877,957]],"리사이클":[[[122,24],[137,5],[143,1],[233,1],[439,24],[446,8],[474,1],[568,3],[569,1],[707,28],[841,1],[842,1],[866,1],[1011,1],[1019,1],[11028,1],[11103,1]],[100,433,436,840,11015]],"미러타입":[[[73,1],[94,1],[151,1],[380,55],[949,1]],[92,138,618,11039]],"기사회생":[[[58,52],[59,1],[106,40],[115,44],[255,36],[256,50],[257,49],[288,43],[296,43],[297,50],[307,39],[447,56],[448,1],[494,56],[506,36],[507,48],[508,54],[538,50],[539,50],[589,24],[619,10],[620,1],[626,30],[687,1],[739,33],[740,33],[766,55],[794,30],[831,32],[832,38],[852,40],[853,40],[870,30],[931,52],[942,39],[943,43],[11030,70]],[25,26,50,51,56,57,62,66,67,68,107,111,112,123,127,128,150,151,155,156,157,161,162,172,193,204,205,209,210,211,212,213,214,215,220,221,225,227,228,229,237,241,244,275,286,289,304,305,306,308,335,336,391,392,411,416,428,453,454,461,464,469,473,475,499,500,532,533,534,550,555,560,610,611,612,614,617,625,628,638,639,640,641,647,648,652,675,679,680,681,701,718,727,734,735,741,760,773,775,777,782,783,784,802,807,813,814,815,821,822,823,845,862,871,875,877,888,889,891,892,895,900,903,904,914,918,920,950,964,973,979,983,984,988,992,1006,1007,1010,1014,1017,1020,11003,11008,11009,11037,11071,11072,11073,11105]],"회생의기도":[[[923,1],[954,1]],[]],"역할":[[[64,40],[65,40],[122,16],[234,32],[353,34],[354,34],[439,16],[648,71],[655,1],[658,1],[678,29],[802,9],[866,1],[899,32],[11028,1],[11103,1]],[96,238]],"꼬리자르기":[[[254,1],[967,31],[968,52]],[]],"절대영도":[[[87,1],[131,65],[144,70],[245,1],[362,1],[363,52],[364,64],[365,72],[382,45],[459,50],[460,56],[582,48],[583,56],[584,60],[613,42],[614,46],[615,60],[646,88],[1002,75]],[]],"트랩셸":[[[776,40]],[]],"스레드트랩":[[[918,1]],[]],"심플빔":[[[381,55],[527,55],[528,55],[531,36],[649,63]],[54,83,177,263,325,11026]],"코골기":[[[143,20],[216,37],[217,41],[325,33],[326,35],[339,6],[340,1],[363,20],[364,20],[365,20],[480,1],[481,1],[482,1],[702,35],[901,41]],[12,29,30,31,32,33,34,41,42,63,64,65,66,67,68,77,78,83,95,98,99,104,105,108,114,115,118,119,120,121,122,124,127,138,139,140,141,142,169,175,176,177,178,208,209,213,222,223,224,226,231,238,241,251,263,264,287,290,291,292,293,294,295,303,304,305,306,309,310,315,318,319,320,321,337,338,343,344,345,346,347,348,359,369,393,406,407,420,421,427,428,439,451,452,458,463,465,468,494,506,507,508,509,510,517,518,519,520,521,524,525,526,527,528,531,535,536,537,538,539,540,543,544,545,554,555,556,557,558,561,562,563,564,565,566,567,568,569,582,583,584,587,588,589,592,593,597,598,599,600,601,605,606,616,617,618,621,626,631,632,649,659,660,674,675,679,680,681,682,683,684,685,688,689,694,695,696,697,698,699,710,711,716,717,718,746,755,756,759,760,767,768,772,773,776,777,780,781,785,786,787,788,793,794,795,796,797,798,799,802,803,804,805,806,807,809,825,826,827,828,829,830,831,832,835,836,850,851,852,853,862,864,865,866,867,880,881,882,883,11018,11022,11023,11026,11028,11033,11034,11035,11036,11037,11038,11039,11102,11103,11104,11105,11106]],"스피드스왑":[[[795,55],[954,40]],[63,64,65,494,527,528,561,587,786]],"하바네로엑기스":[[[952,1]],[]],"니들가드":[[[332,1],[556,1],[652,1],[777,60],[970,1],[1017,48]],[]],"토해내기":[[[23,25],[24,27],[39,12],[40,1],[71,1],[171,1],[211,40],[279,28],[303,16],[316,28],[317,30],[345,41],[346,43],[425,24],[426,24],[631,20],[775,6],[819,15],[820,15],[845,1],[904,40]],[86,88,109,194,322,336,363,387,422,449,747,751,769,915,940,11015,11074]],"원한":[[[37,12],[38,1],[92,16],[93,16],[94,16],[292,57],[353,10],[354,1],[429,1],[442,10],[724,1],[768,1],[864,15],[987,1],[1001,1],[1002,1],[1003,1],[1004,1],[11006,12],[11007,1],[11033,15],[11104,15]],[23,24,52,53,56,57,89,109,110,130,150,151,158,159,160,163,164,167,168,190,197,198,200,206,209,210,211,215,228,229,234,246,247,248,261,262,273,274,275,302,331,332,342,355,356,357,361,362,416,424,425,426,430,453,454,461,477,478,479,487,491,551,552,553,560,570,571,607,608,609,618,624,625,629,630,633,634,635,686,687,690,691,708,709,769,770,771,778,792,821,822,823,854,855,863,877,899,902,903,904,920,935,936,937,943,946,947,979,982,983,1012,1013,1014,1015,1016,1025,11010,11011,11015,11016,11021,11027,11031,11039,11101,11112]],"아이언롤러":[[[990,91]],[108,208,213,241,304,305,306,320,321,363,364,365,463,543,544,545,597,598,599,600,601,777,781,797,799,805,809]],"비축하기":[[[23,25],[24,27],[39,12],[40,1],[71,1],[143,1],[171,1],[211,40],[279,28],[303,16],[316,28],[317,30],[345,41],[346,43],[425,24],[426,24],[446,20],[568,21],[569,21],[631,20],[775,6],[799,5],[819,15],[820,15],[845,1],[904,40]],[86,88,109,194,218,322,336,363,387,422,449,747,751,769,915,940,11015,11074]],"실뿜기":[[[10,1],[12,1],[167,1],[168,1],[540,1],[541,1],[542,1],[595,12],[596,12],[636,1],[637,1],[664,1],[684,21],[685,21],[736,5],[737,1],[738,1],[917,1],[918,1]],[13]],"볼가득넣기":[[[819,10],[820,1]],[316,915]],"뽐내기":[[[56,17],[57,17],[96,33],[97,37],[128,45],[186,1],[199,1],[244,60],[261,19],[262,20],[274,1],[275,1],[289,1],[318,28],[319,28],[336,1],[364,1],[365,1],[393,22],[394,24],[395,24],[403,44],[404,60],[405,72],[410,24],[411,24],[416,20],[430,25],[453,28],[454,28],[459,30],[460,30],[519,20],[520,20],[521,20],[551,24],[552,24],[553,24],[559,36],[560,36],[614,27],[641,10],[642,10],[686,18],[687,18],[725,27],[726,35],[727,32],[758,1],[763,1],[821,32],[822,40],[823,42],[849,28],[859,20],[860,20],[861,20],[863,24],[893,54],[931,38],[942,35],[943,39],[965,32],[966,32],[979,17],[1004,60],[1016,56],[11021,24],[11032,1],[11071,45],[11072,45],[11073,45],[11101,24]],[313,771,831,877,878,944]],"꿀꺽":[[[23,25],[24,27],[39,12],[40,1],[71,1],[143,1],[171,1],[279,28],[303,16],[316,28],[317,30],[345,41],[346,43],[425,24],[426,24],[446,20],[568,21],[569,21],[631,20],[775,6],[799,5],[819,15],[820,15],[845,1]],[86,88,109,194,322,336,363,387,422,449,747,769,915,940,11015,11074]],"천사의키스":[[[25,1],[26,1],[35,1],[36,1],[39,1],[40,1],[113,1],[124,1],[172,8],[173,8],[174,8],[175,4],[176,1],[238,36],[242,1],[370,31],[417,29],[440,8],[468,1],[492,82],[682,3],[683,1],[764,27],[868,5],[869,1],[957,21],[958,21],[959,21],[11003,1]],[311,312,427,456,531,921]],"달콤한향기":[[[1,24],[2,30],[3,30],[43,8],[44,1],[45,1],[69,29],[70,32],[71,1],[152,28],[153,32],[154,34],[182,1],[216,17],[217,17],[283,9],[284,1],[303,32],[314,5],[315,25],[357,6],[407,1],[415,1],[416,1],[492,37],[556,28],[590,24],[591,24],[682,1],[683,1],[684,1],[685,1],[742,12],[743,1],[753,20],[754,20],[757,20],[758,20],[761,16],[762,16],[763,16],[764,42],[786,35],[829,8],[830,1],[842,1],[854,30],[855,30],[868,10],[869,1],[901,17],[928,1],[929,1],[930,1],[1011,1],[1019,1]],[213,270,420,495,548,926]],"반딧불":[[[313,22],[490,1]],[]],"브레이브차지":[[[489,75],[490,76]],[]],"타르샷":[[[839,1]],[]],"다과회":[[[855,1]],[]],"흔들흔들댄스":[[[122,52],[271,1],[272,1],[326,1],[439,52],[549,1],[648,21],[741,26],[761,28],[762,34],[763,34],[866,52],[11028,52],[11103,52]],[43,270,331,427]],"순간이동":[[[63,1],[64,1],[65,1],[177,10],[178,1],[280,15],[281,15],[282,15],[344,1],[386,13],[475,15],[605,12],[606,1],[789,1],[790,1],[791,1],[792,1]],[12,120,121,122,124]],"정리정돈":[[[925,1]],[161,572]],"뒤집어엎기":[[[686,36],[687,42],[853,50]],[]],"트집":[[[198,55],[228,32],[229,35],[274,1],[275,1],[390,25],[391,29],[392,29],[509,16],[510,16],[551,18],[552,18],[553,18],[559,20],[560,20],[570,4],[571,1],[624,15],[625,15],[707,12],[758,1],[859,28],[860,28],[861,28],[877,35],[896,24],[905,5],[931,10],[962,24],[983,15]],[302,574,827,965]],"독실":[[[167,51],[168,59]],[]],"핼러윈":[[[710,1],[711,1]],[]],"트릭":[[[353,42],[354,46],[479,45],[710,40],[711,40],[720,10],[801,54],[806,60],[908,1]],[35,36,63,64,65,79,80,92,93,94,96,97,102,103,121,122,124,137,150,151,161,162,173,175,176,177,178,196,199,200,203,233,234,238,242,249,251,263,264,280,281,282,292,302,307,308,313,314,325,326,343,344,355,356,358,375,376,380,381,385,386,425,426,429,433,436,437,439,442,468,474,475,477,478,480,481,482,483,484,488,491,493,494,509,510,517,518,527,528,555,561,562,563,570,571,574,575,576,577,578,579,592,593,605,606,607,608,609,623,648,653,654,655,670,671,677,678,686,687,708,709,742,743,764,765,769,770,778,788,792,825,826,854,855,856,857,858,859,860,861,862,866,867,876,898,899,936,954,955,956,971,972,981,985,1000,1006,1015,11017,11024,11025,11028,11029,11032,11034,11035,11038,11103,11105,11106]],"기선제압":[[],[25,26,62,106,107,151,190,214,215,236,237,252,253,254,257,275,296,297,307,308,335,391,392,424,447,448,453,454,461,475,503,534,559,560,619,620,638,639,640,647,658,663,701,739,740,766,783,784,870,903,914,918,922,923,973,1014,11003]],"베놈트랩":[[[407,1],[543,40],[544,50],[545,58],[793,45],[803,35],[804,35]],[29,30,31,32,33,34,41,42,169,452,527,528,535,536,537,568,569,617,771]],"날려버리기":[[[12,20],[249,1],[250,1],[275,1],[284,1],[296,16],[297,16],[357,21],[396,21],[397,23],[398,23],[561,25],[627,42],[628,42],[629,36],[630,36],[637,1],[714,28],[715,28],[787,25],[962,16],[988,77],[992,14],[994,1],[1003,25]],[16,17,18,41,42,84,142,163,193,198,227,293,325,408,449,451,878]],"껍질에숨기":[[[7,6],[8,1],[9,1],[80,1],[90,4],[91,1],[138,1],[139,1],[213,1],[324,4],[387,5],[388,1],[389,1],[557,4],[558,1],[564,1],[565,1],[688,4],[689,1],[785,5],[786,5],[787,5],[788,5],[840,1],[841,1],[842,1],[854,1],[855,1],[1011,1],[1012,1],[1013,1],[1019,1],[1024,1],[1025,8],[11025,1]],[]],"고민씨":[[[1,30],[2,40],[3,44],[102,50],[103,1],[191,19],[192,19],[286,33],[315,1],[406,1],[407,1],[420,40],[421,48],[492,55],[672,16],[673,16],[710,28],[711,28],[906,25],[907,28],[908,29],[952,33],[11017,1]],[69,187,252,273,285,387,540,546,548,556,585,590,753,764,810,829,951]]};
  let learnAdded=0;
  const ensureLearn=(id)=>{
    if(LEARN.has(id))return LEARN.get(id);
    const base=LEARN_ALIAS[id]||DEX.get(id)?.from||0;
    const src=base?LEARN.get(base):null;
    const L=src?{lv:src.lv.map(x=>[x[0],x[1]]),tm:[...src.tm]}:{lv:[],tm:[]};
    LEARN.set(id,L);
    if(!LEARN_ORIG.has(id))LEARN_ORIG.set(id,{lv:new Set(L.lv.map(x=>x[0])),tm:new Set(L.tm)});
    return L;
  };
  /* 0.67.185: 같은 도감번호를 공유하는 별도 폼 개체(암멍이 11114·11115 ← 744, 루가루암 한밤중 11113·황혼 11116 ← 745)도 본가 습득 데이터를 함께 받는다. */
  const PPX_FORM_MIRROR={744:[11114,11115],745:[11113,11116],133:[11117,11118,11119,11120,11121,11122,11123],236:[11124,11125],265:[11126],366:[11127],935:[11128],840:[11129,11130],11024:[11131]};
  for(const [mv,[lvs0,tms0]] of Object.entries(PPX_LEARN)){
    if(!MV[mv]||REMOVED_MOVES.has(mv))continue;
    const lvs=lvs0.flatMap(([id,lv])=>[[id,lv],...(PPX_FORM_MIRROR[id]||[]).map(f=>[f,lv])]),tms=tms0.flatMap(id=>[id,...(PPX_FORM_MIRROR[id]||[])]);
    for(const [id,lv] of lvs){
      const L=ensureLearn(id);
      if(!L.lv.some(x=>x[0]===mv)){L.lv.push([mv,lv]);learnAdded++;}
      const O=LEARN_ORIG.get(id);if(O)O.lv.add(mv);
    }
    for(const id of tms){
      const L=ensureLearn(id);
      if(!L.tm.includes(mv)){L.tm.push(mv);learnAdded++;}
      const O=LEARN_ORIG.get(id);if(O)O.tm.add(mv);
    }
  }
  PPX.stats={added,present,learnAdded};
}
const PPX_PRESENT=new Set();
function statMul(u,k){if(!u||!u._px)return 1;return multOf("mod"+({atk:"Atk",def:"Def",spa:"SpA",spd:"SpD",spe:"Spe"}[k]||"x"),u,{})}
function incAcc(u,m,d,chance){if(!d||!d._px)return chance;const v=multOf("modifyIncomingAccuracy",d,{source:u,move:viewMove(m.n)||m});return v===Infinity?100:chance*v}
function dmgMul(u,m,d,eff){let v=1;try{const mv=viewMove(m.n)||m;if(d&&d._px)v*=multOf("modifyIncomingDamage",d,{source:u,move:mv,event:{effectiveness:eff,crit:false}});if(u&&u._px)v*=multOf("modifyBasePower",u,{target:d,move:mv})}catch(e){}return v}
function critMod(u,m,d){let v=0;if(!u||!u._px)return 0;for(const h of handlers(u,"modifyCritRatio")){const r=call(h.fn,h.holder,{target:d,move:viewMove(m.n)||m,value:v},h.state,h.label);if(typeof r==="number")v+=r}return v}
function faintHook(p,env){if(p._px){begin(env);const ld=p.lastDmgBy;const ex=(ld&&ld.turn===env.turn&&ld.src&&ld.mv)?{source:ld.src,move:ld.mv}:{};try{fire("onFaint",p,ex)}catch(e){}}}
function onEnterFull(u,env,fresh){begin(env);X(u);u._px.enterTurn=(env.turn||0)-(fresh?1:0);try{fire("onSwitchIn",u,{})}catch(e){}}

/* ───────── 검증 전용 훅(globalThis.__PPX_TEST 가 있을 때만 동작; 평상시에는 no-op) ───────── */
const TEST=()=>globalThis.__PPX_TEST||null;
function halt(t,T0,env){
  const T=TEST();if(!T)return false;
  if(typeof T.maxTurn==="number"&&t>T.maxTurn){if(!T.snap){if(env)begin(env);T.snap=takeSnap(env||CUR_ENV,t-1)}return true}
  return false;
}
const LOGT=(x)=>{const T=TEST();if(T&&T.logx)T.logx.push(x)};
function tie(x,y){if(!TEST())return Math.random()-.5;return (x.s-y.s)||(act2(x.s).indexOf(x.u)-act2(y.s).indexOf(y.u))||0}
function critRoll(u,m,d,nat){const T=TEST();if(!T)return nat;return T.crits===true?nat:false}
const HELPER_RE=/^__(.+?)_(phys|spec)_(\d+)((?:_[a-z]+)*)$/;
function ensureHelper(name){
  if(MV[name])return MV[name];
  let m=/^__status(?:_(.+))?$/.exec(name);
  if(m){const e={n:name,t:m[1]||"노말",c:"x",p:0,q:0,a:false,pr:0,fx:"splash"};MV[name]=e;MOVES.push(e);return e}
  m=HELPER_RE.exec(name);if(!m)return null;
  const flags=m[4].split("_").filter(Boolean);
  const e={n:name,t:m[1],c:m[2]==="phys"?"p":"s",p:+m[3],q:0,a:false,pr:flags.includes("prio")?1:0,fx:""};
  MV[name]=e;MOVES.push(e);PP_BASE[name]=10;if(flags.includes("contact"))CONTACT_MOVES.add(name);
  return e;
}
/* 네이티브 진영 효과 필드 조회: 앱은 env.side[s].rf 등에 남은 턴 수를 저장한다. */
function sideNative(s,k){const m=SIDE_COND_NATIVE[k];if(!m)return undefined;const e=envNow();if(!e||!e.side||!e.side[s])return undefined;const v=e.side[s][m[0]];return v>0?v:undefined}
const SIDE_COND_NATIVE={reflect:["rf",5],lightscreen:["ls",5],tailwind:["tw",4],safeguard:["sg",5],mist:["mist",5],auroraveil:["av",5]};
function testSetup(env){
  const T=TEST();if(!T||!T.specs)return;
  env.teams.forEach((tm,s)=>tm.forEach(u=>{
    const sp=T.specs[u.id];if(!sp)return;
    u.name=sp.name;u._species=sp.species||null;u.level=sp.level||50;
    const st=Object.assign({hp:200,atk:100,def:100,spa:100,spd:100,spe:100},sp.stats||{});u.stats=st;u.baseStats=Object.assign({},st);
    u.hpNow=st.hp;if(typeof sp.hp==="number")u.hpNow=clamp(sp.hp,0,st.hp);if(typeof sp.hpRatio==="number")u.hpNow=Math.max(1,Math.floor(st.hp*sp.hpRatio));
    u.type=(sp.types||["노말"]).slice();u._origType=null;
    u.ability=sp.ability||"";u._ad=u.dex;u.item=sp.item||null;u.consumed=false;u.gender="N";
    u.ail=null;u.tox=0;u.ailT=0;if(sp.status){if(sp.status==="tox"){u.ail="psn";u.tox=1}else u.ail=sp.status;if(u.ail==="slp")u.ailT=3}
    u.st={};for(const [k,v] of Object.entries(sp.stages||{}))u.st[BOOST_MAP[k]||k]=v;
    u.weightKg=sp.weight||50;
    u.moves=(sp.moves||[]).map(x=>typeof x==="string"?x:x.name);
    u.pp={};(sp.moves||[]).forEach(x=>{ensureHelper(typeof x==="string"?x:x.name);if(typeof x==="object"&&x.pp!==undefined)u.pp[x.name]=x.pp});
    if(sp.placeholder){u.hpNow=0;u.fseq=-9;u._ph=true}
    u.conf=0;u.subHP=0;u.taunt=0;u._px=null;X(u);u._px.enterTurn=0;(sp.moves||[]).forEach(x=>{if(typeof x==="object"&&x.used)X(u).extra["used:"+x.name]=true;if(typeof x==="object"&&x.disabled){u.disabledMove=x.name;u.disabledUntil=x.disabled}});
    for(const [k,v] of Object.entries(sp.volatiles||{})){const data=(v&&v.data)||{};if(k==="protect"){X(u).testProtect=true}else if(k==="substitute")u.subHP=data.hp||50;else if(k==="confusion")u.conf=3;else if(k==="taunt")u.taunt=3;else{const def=condDef(k);const tn=(v&&typeof v==="object"&&v.turns!==undefined)?v.turns:(def&&def.duration!==undefined?def.duration:0);X(u).vol[k]={turns:tn,data:Object.assign({},data)};if(def&&def.protect)X(u).testProtect=true}}
    for(const [k,v] of Object.entries(sp.extra||{}))X(u).extra[k]=v;
  }));
  /* 필드 */
  const g=T.global||{};
  for(const [k,v] of Object.entries(g.pseudo||{})){if(k==="gravity")env.grav=v===true?5:v;else if(k==="trickRoom"||k==="trickroom")env.tr=v===true?5:v;else if(k==="magicRoom"||k==="magicroom")env.mroom=v===true?5:v;else envPx(env).pseudo[k]={turns:v===true?5:v,data:{}}}
  if(g.weather){const id=EN_WEATHER[g.weather]||g.weather;WEATHER=WEATHERS.find(w=>w.id===id)||WEATHER;env.weatherTurns=5}
  if(g.terrain){env.terrain=g.terrain;env.terrainTurns=5}
  [0,1].forEach(s=>{
    const hz=(g["hazards"+s])||{};for(const [k,v] of Object.entries(hz)){const gk=HZ_MAP[k];if(gk){const h=env.hazards[s];h[gk]=(gk==="rock"||gk==="web")?true:v}else envPx(env).side[s].hz[k]=v}
    const sc=g["sideCond"+s]||{};for(const [k,v] of Object.entries(sc)){const nat=SIDE_COND_NATIVE[k];if(nat)env.side[s][nat[0]]=nat[1];else envPx(env).side[s].cond[k]={turns:typeof v==="object"?(v.turns||0):v,data:(v&&v.data)||{}}}
  });
}
function script(env,acts,t){
  const T=TEST();if(!T||!T.script)return;const S=T.script[t-1];if(!S)return;
  const by={};env.teams.forEach(tm=>tm.slice(0,2).forEach(u=>{if(u.hpNow>0)by[u.name]=u}));
  if(t===1)for(const u of Object.values(by))if(u._px&&u._px.testProtect){u.prot=true;u.protMove='방어'}
  acts.length=0;
  for(const [nm,u] of Object.entries(by)){
    let a=S[nm];if(a===undefined||a==="pass")continue;
    let tname=null;if(typeof a==="object"){tname=a.target;a=a.move?("move:"+a.move):a.action}
    const s=u.s;
    if(typeof a==="string"&&a.startsWith("switch:")){if(trapped(u))continue;const i=+a.slice(7);const bench=env.teams[s].slice(2).filter(p=>p.hpNow>0)[i];if(bench)acts.push({u,s,swap:bench,swapReason:"test",pr:7});continue}
    if(typeof a==="string"&&a.startsWith("move:")){
      const mn=a.slice(5);const m=ensureHelper(mn)||MV[mn];if(!m)throw new Error("PPX test: 모르는 기술 "+mn);
      if(u.disabledMove===mn&&(env.turn||0)<=(u.disabledUntil||0)){LOGT(u.name+"의 "+mn+"은(는) 봉인되어 쓸 수 없다!");continue}
      const foes=env.teams[1-s].slice(0,2).filter(p=>p.hpNow>0);
      let tu=tname?by[tname]:foes[0];if(!tu)tu=foes[0];
      const mm=Object.assign({},m,{_target:tu});
      acts.push({u,s,c:{m:mm,t:tu},qd:false,pr:(m.pr||0)+prio(u,m)});
    }
  }
}
function takeSnap(env,turn){
  const W=WEATHER&&WEATHER.id||null;
  const units={};
  env.teams.forEach((tm,s)=>tm.forEach((u,i)=>{
    const vol={};if(u._px)for(const [k,v] of Object.entries(u._px.vol))vol[k]=Object.assign({turns:v.turns},v.data);
    if(u.subHP>0)vol.substitute={hp:u.subHP};if(u.conf>0)vol.confusion={turns:u.conf};if(u.taunt>0)vol.taunt={turns:u.taunt};if(u.flinch)vol.flinch={};
    units[u.name]={id:u.name,name:u.name,side:s,pos:i,hp:Math.max(0,u.hpNow),maxHp:u.stats.hp,hpRatio:u.hpNow/u.stats.hp,status:gstatus(u),stages:Object.assign({atk:0,def:0,spa:0,spd:0,spe:0,acc:0,eva:0},u.st),
      types:(u.type||[]).slice(),ability:u.ability,item:u.item,usedItem:u._usedItem||null,volatiles:vol,fainted:u.hpNow<=0,active:i<2&&u.hpNow>0,
      moves:u.moves.map(n=>({name:n,pp:ppLeft(u,n),disabled:u.disabledMove===n?1:0})),lastMove:u.lastMove||null,stats:Object.assign({},u.stats),extra:Object.assign({},u._px&&u._px.extra),lock:null};
  }));
  const E=env._px||envPx(env);
  return {turn,units,log:(TEST()&&TEST().log)||[],evs:((TEST()&&TEST().evs)||[]).slice(),field:{weather:W,terrain:env.terrain||null,trickRoom:env.tr>0,gravity:env.grav>0,pseudo:Object.keys(E.pseudo)},
    sides:[0,1].map(s=>({cond:Object.assign(Object.fromEntries(Object.entries(SIDE_COND_NATIVE).filter(([k,[f]])=>env.side[s][f]>0).map(([k,[f]])=>[k,{turns:env.side[s][f]}])),Object.fromEntries(Object.entries(E.side[s].cond).map(([k,v])=>[k,Object.assign({turns:v.turns},v.data)]))),hazards:Object.fromEntries(hazKeys(s).map(k=>[k,hazGet(s,k)]))}))};
}

/* 0.67.29: AI 사전 점검 — 변화기(fx:"pplx")를 고르기 전에 모듈 onTryMove 조건(HP·랭크 등)을 부작용 없이 미리 돌려 본다. 실패할 기술은 후보에서 뺀다. */
function canTry(env,u,m,foes){
  try{
    if(!has(m.n))return true;
    const mv=viewMove(m.n),md=mv&&mv._module;
    if(!md||!md.hooks||typeof md.hooks.onTryMove!=="function")return true;
    begin(env);const E=env._px;
    const sFlow=E.flow,sCur=E.curMove,sLen=LOG.length;
    /* 0.67.218: 사전 점검이 onTryMove의 부작용(보호기 연속 사용 카운트 stall_streak/stall_turn 등)을 남기지 않도록 사용자의 extra를 되돌린다.
       종전에는 AI 점검이 같은 턴에 카운트를 먼저 써 버려, 실제 사용 때는 늘 '연속 아님'으로 판정되어 스레드트랩·블로킹·화염의수호가 연속으로 100% 성공했다. */
    const sEx=u._px?Object.assign({},u._px.extra):null;
    let failed=false;
    try{
      E.curMove=mv;E.flow={failed:false,redirect:null,mv};
      const ally=act2(u.s).find(a=>a!==u);
      const tr=resolveTargets(u,mv,m,foes,ally);
      const r=call(md.hooks.onTryMove,u,{move:mv,target:tr.list[0]},{},"move:"+m.n);
      failed=(r===false||E.flow.failed);
    }finally{E.flow=sFlow;E.curMove=sCur;if(LOG.length>sLen)LOG.length=sLen;if(sEx&&u._px)u._px.extra=sEx}
    return !failed;
  }catch(e){return true}
}
/* 0.67.182: AI 사전 점검 2 — 이 변화기를 써도 '확실히 아무 일도 없는' 대상을 걸러 낸다.
   이미 걸린 휘발성·진영·필드 효과, 같은 날씨/필드, 이미 걸린 상태이상, 가득 찬 HP, ±6 랭크, 모듈 onTryHit 실패.
   반환: null(판단 불가/DB 기술 아님) 또는 효과가 남아 있는 대상 배열(빈 배열 = 써도 소용없음). */
function viable(env,u,m,foes){
  try{
    if(!has(m.n))return null;
    const mv=viewMove(m.n),md=mv&&mv._module;if(!mv)return null;
    begin(env);const E=env._px;
    const ally=act2(u.s).find(a=>a!==u&&a.hpNow>0)||null;
    const t=mv.target||"normal";
    const live=(foes||[]).filter(d=>d&&d.hpNow>0);
    let cands;
    if(t==="self"||t==="allySide")cands=[u];
    else if(t==="adjacentAlly")cands=ally?[ally]:[];
    else if(t==="adjacentAllyOrSelf")cands=ally?[ally,u]:[u];
    else if(t==="allies")cands=[u].concat(ally?[ally]:[]);
    else if(t==="foeSide")cands=live.slice(0,1);
    else if(t==="all")cands=[u].concat(ally?[ally]:[],live);
    else if(t==="allAdjacent")cands=live.concat(ally?[ally]:[]);
    else cands=live;
    const volOn=(b,key)=>{const def=condDef(key);if(def&&def.onRestart)return false;return Q.hasVolatile(b,key)};
    const fieldDead=()=>{let n=0,d=0;
      if(mv.pseudoWeather){n++;if(E.pseudo[mv.pseudoWeather])d++}
      if(mv.sideCondition){n++;const side=t==="foeSide"?1-u.s:u.s;const nat=SIDE_COND_NATIVE[mv.sideCondition];if(E.side[side].cond[mv.sideCondition]||(nat&&env.side[side]&&env.side[side][nat[0]]>0))d++}
      if(mv.weather){n++;const id=EN_WEATHER[mv.weather]||mv.weather;if(WEATHER&&WEATHER.id===id)d++}
      if(mv.terrain){n++;if(env.terrain===mv.terrain)d++}
      return {n,d}};
    const fd=fieldDead();
    const noop=(d)=>{
      let n=fd.n,dead=fd.d;const self=t==="self"||t==="allySide";const tg=self?u:d;
      if(!self&&md&&md.hooks&&typeof md.hooks.onTryHit==="function"){
        const sFlow=E.flow,sCur=E.curMove,sLen=LOG.length;let r;
        try{E.curMove=mv;E.flow={failed:false,redirect:null,mv};r=call(md.hooks.onTryHit,d,{source:u,move:mv},{},"move:"+m.n)}
        finally{E.flow=sFlow;E.curMove=sCur;if(LOG.length>sLen)LOG.length=sLen}
        if(r===false)return true;
      }
      if(mv.volatileStatus){n++;if(volOn(tg,mv.volatileStatus))dead++}
      if(mv.status){n++;if(tg.ail)dead++}
      if(mv.heal){n++;if(tg.hpNow>=tg.stats.hp)dead++}
      if(mv.boosts){n++;const bt=mv.target==="self"?u:tg;if(Object.entries(mv.boosts).every(([k,v])=>{const c=(bt.st||{})[BOOST_MAP[k]||k]||0;return !v||(v>0?c>=6:c<=-6)}))dead++}
      if(md&&md.hooks&&typeof md.hooks.onHit==="function")n++;
      if(mv.forceSwitch||mv.selfSwitch)n++;
      return n>0&&dead===n;
    };
    const out=cands.filter(d=>!noop(d));
    if(mv.boosts&&t!=="self"&&out.length>1){const sum=b=>Object.entries(mv.boosts).reduce((z,[k,v])=>z+Math.sign(v)*((b.st||{})[BOOST_MAP[k]||k]||0),0);out.sort((a,b)=>sum(a)-sum(b))}
    return out;
  }catch(e){return null}
}
return {install,begin,has,tryMove,status,canTry,viable,variant,fixed,hits,acc:accHook,hitGuard,blocked,capDmg,sleepOk,trapped,statusGuard,hit,afterMove,ignoresAbility,beforeMove,prio,weatherDamageMult,prepare,endTurn,clearUnit,onEnter:onEnterFull,battleStart,noteMove,statMul,incAcc,dmgMul,critMod,tie,faint:faintHook,
  halt,critRoll,script,testSetup,takeSnap,ensureHelper,
  cfg:CFG,DB:()=>DB,Q,A,viewMove,mkCtx,call,handlers,condDef,COND,DISABLED,PRESENT:PPX_PRESENT,envPx,setVolatile,clearVolatile,
  _setLog:(l)=>{LOG=l},_setEnv:(e)=>{ENV=e}};
})();
