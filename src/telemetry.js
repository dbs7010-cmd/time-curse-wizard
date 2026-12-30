// Progress and drop-off telemetry, JSON v1 (2026-12-29, 민건님 지시). Pure: builds and checks events and
// reads progress from two game states. Nothing here sends anything; TELEMETRY.send stays false until
// central collection, the privacy policy and the store data form agree. No account or device id, no
// text the player typed or drew, no location and no receipt goes into an event. Revenue is never read
// from these events: it comes only from Play Earnings, AdMob and Apple Sales & Trends / Finance reports.
// qaExport: a 기록 복사 row in settings for the closed test; turn it off before the store release.
export const TELEMETRY={schemaVersion:1,gameId:'time-wizard',send:false,qaExport:true};
export const TELEMETRY_EVENTS=['session_start','core_start','milestone','failure','completion','retry','session_end','heartbeat'];
export const TELEMETRY_SOURCES=['qa','production'];
const SLUG=/^[a-z][a-z0-9_]{0,47}$/,ID=/^[a-z0-9-]{8,64}$/;
const KEYS=['schemaVersion','gameId','buildId','sessionId','eventId','ts','event','stage','elapsedMs','source'];
export function validTelemetry(e){
  if(!e||typeof e!=='object'||Object.keys(e).length!==KEYS.length||!KEYS.every(k=>k in e))return false;
  return e.schemaVersion===1&&e.gameId===TELEMETRY.gameId&&typeof e.buildId==='string'&&/^[A-Za-z0-9._+-]{1,40}$/.test(e.buildId)&&ID.test(e.sessionId)&&ID.test(e.eventId)
    &&typeof e.ts==='string'&&!Number.isNaN(Date.parse(e.ts))&&e.ts===new Date(Date.parse(e.ts)).toISOString()&&TELEMETRY_EVENTS.includes(e.event)&&SLUG.test(e.stage)
    &&Number.isInteger(e.elapsedMs)&&e.elapsedMs>=0&&TELEMETRY_SOURCES.includes(e.source);
}
export function telemetryEvent({buildId,sessionId,eventId,now,event,stage,elapsedMs,source}){
  const e={schemaVersion:1,gameId:TELEMETRY.gameId,buildId:String(buildId),sessionId,eventId,ts:new Date(now).toISOString(),event,stage,elapsedMs:Math.max(0,Math.round(elapsedMs)),source};
  return validTelemetry(e)?e:null;
}
export const exportTelemetry=events=>({schemaVersion:1,events:(events||[]).filter(validTelemetry)});
const season=state=>'s'+Math.max(0,Math.min(15,Number(state?.stage)||0));
// What one committed game step means for progress. once: record at most once per run (the recorder keeps the set).
export function progressEvents(prev,next,{bossOf=()=>false}={}){
  if(!prev||!next)return [];
  const out=[],add=(event,stage,once=false)=>out.push({event,stage,once});
  const s=season(prev),boss=prev.scene==='battle'&&bossOf(prev);
  // 2026-12-30: which basic attack (path) a run picked; local only, the send stays off.
  if(next.build?.path&&!prev.build?.path&&next.basicPick===1)add('milestone','basic_'+String(next.build.path).replace(/[^a-z]/g,''),true);
  if(next.fate&&!prev.fate)add('milestone','fate_'+String(next.fate).replace(/[^a-zA-Z]/g,'').toLowerCase(),true);
  // 2026-12-30: a free run's start pick (the attack id, a fixed slug).
  if(next.build?.basicSet&&!prev.build?.basicSet)add('milestone','basic_'+String(next.build.basic||'').replace(/[^A-Za-z]/g,'').toLowerCase(),true);
  // 2026-12-30 (봄 두 경로): which place and which way a run took (fixed slugs, no free text).
  if(next.route?.place&&!prev.route?.place&&['dike','sluice'].includes(next.route.place))add('milestone','route_'+next.route.place,true);
  if(next.route?.way&&!prev.route?.way&&['burn','cut','creep','shield','wade','cross'].includes(next.route.way))add('milestone','way_'+next.route.way,true);
  if(next.scene==='battle'&&prev.scene!=='battle'){add('milestone','first_battle_start',true);if(bossOf(next))add('milestone','boss_'+season(next)+'_reach',true);}
  if(prev.scene==='battle'&&!prev.battle?.fallen&&next.scene!=='battle'&&next.scene!=='death'){add('milestone','first_battle_win',true);if(boss)add('milestone','boss_'+s+'_clear',true);}
  if(Number(next.stage)!==Number(prev.stage))add('milestone','season_'+season(next)+'_reach',true);
  if(next.scene==='chapter'&&prev.scene!=='chapter')add('milestone','season_'+s+'_clear',true);
  if(next.scene==='threshold'&&prev.scene!=='threshold')add('milestone','threshold_reach',true);
  if(next.battle?.fallen&&!prev.battle?.fallen)add('failure','fallen_'+s+(boss?'_boss':''));
  if(prev.battle?.fallen&&next.scene==='battle'&&!next.battle?.fallen)add('retry','revive_'+s);
  if(next.scene==='death'&&prev.scene!=='death')add('failure','death_'+s+(boss?'_boss':''));
  if(next.scene==='finale'&&prev.scene!=='finale')add('completion','ending',true);
  return out;
}
export const sceneStage=state=>'scene_'+String(state?.scene||'title').replace(/[^a-z0-9_]/g,'_').slice(0,30);
