import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { step, enemyStats } from '../src/engine.js';
import { newRun, engineNewRun } from './start.mjs';
import { choosePolicy } from './policy.mjs';
import { TELEMETRY, TELEMETRY_EVENTS, validTelemetry, telemetryEvent, exportTelemetry, progressEvents } from '../src/telemetry.js';
import { createTelemetry } from '../trial/telemetry-log.js';
import { createMetrics } from '../trial/metrics-queue.js';

const memory=()=>{const m=new Map();return {getItem:k=>m.has(k)?m.get(k):null,setItem:(k,v)=>m.set(k,String(v)),m};};
const bossOf=s=>{try{return Boolean(s?.battle&&enemyStats(s).boss);}catch{return false;}};

test('telemetry v1: an event has exactly the ten schema fields and nothing personal; sending stays off',()=>{
  assert.equal(TELEMETRY.send,false);
  const e=telemetryEvent({buildId:'1.0.26+abc1234',sessionId:'0123456789abcdef',eventId:'0123456789abcdef-1-abc',now:Date.UTC(2026,11,29,3,0,0),event:'milestone',stage:'boss_s0_reach',elapsedMs:1234.4,source:'qa'});
  assert.deepEqual(Object.keys(e),['schemaVersion','gameId','buildId','sessionId','eventId','ts','event','stage','elapsedMs','source']);
  assert.equal(e.gameId,'time-wizard');assert.equal(e.ts,'2026-12-29T03:00:00.000Z');assert.equal(e.elapsedMs,1234);assert.ok(validTelemetry(e));
  assert.equal(validTelemetry({...e,uid:'x'}),false,'no extra field');
  assert.equal(validTelemetry({...e,stage:'보스'}),false,'English slug only');
  assert.equal(validTelemetry({...e,event:'purchase'}),false);
  assert.equal(validTelemetry({...e,source:'live'}),false);
  assert.deepEqual(exportTelemetry([e,{bad:1}]),{schemaVersion:1,events:[e]});
  for(const f of ['src/telemetry.js','trial/telemetry-log.js'])assert.doesNotMatch(readFileSync(new URL('../'+f,import.meta.url),'utf8'),/fetch\(|XMLHttpRequest|sendBeacon|WebSocket|navigator\.geolocation/,f+' has no network or location code');
});

test('telemetry v1: a real played run records first battle, bosses, seasons and an ending or a death, each milestone once',()=>{
  const store=memory();let t=1e12;const log=createTelemetry({storage:store,now:()=>t+=1000,buildId:'test',bossOf});
  let s=engineNewRun(4242,'mage',1);log.record('core_start','run_start');log.record('milestone','talent_mage',{once:true,runId:s.id});
  for(let i=0;i<6000&&!['death','finale'].includes(s.scene);i++){const a=s.scene==='threshold'?{type:'ascend'}:choosePolicy(s,0,{rerolls:'free',revive:true});const next=step(s,a).state;log.progress(s,next);s=next;}
  const out=log.export();assert.equal(out.schemaVersion,1);assert.ok(out.events.every(validTelemetry));
  const stages=out.events.map(e=>e.stage);
  assert.ok(stages.some(x=>/^(basic|fate)_[a-z]+$/.test(x)),'the start pick (v2 basic attack or growth 시간의 흔적)');
  for(const need of ['run_start','talent_mage','first_battle_start','first_battle_win','boss_s0_reach','boss_s0_clear','season_s1_reach','season_s0_clear'])assert.ok(stages.includes(need),need);
  assert.ok(stages.includes('ending')||stages.some(x=>x.startsWith('death_')),'the run ends in an ending or a death');
  for(const once of ['first_battle_start','first_battle_win','boss_s0_reach','season_s1_reach'])assert.equal(stages.filter(x=>x===once).length,1,once);
  assert.ok(out.events.every(e=>TELEMETRY_EVENTS.includes(e.event)));
  assert.equal(new Set(out.events.map(e=>e.eventId)).size,out.events.length,'event ids are unique');
  assert.equal(new Set(out.events.map(e=>e.sessionId)).size,1);
});

test('telemetry v1: falling, rising and dying are a failure, a retry and a failure; a new session has a new id',()=>{
  const prev={id:'r1',stage:1,scene:'battle',battle:{enemyId:'x'}},fallen={...prev,battle:{enemyId:'x',fallen:true}},risen={...prev,battle:{enemyId:'x'}},dead={...prev,scene:'death',battle:null};
  assert.deepEqual(progressEvents(prev,fallen).map(e=>e.event+':'+e.stage),['failure:fallen_s1']);
  assert.deepEqual(progressEvents(fallen,risen).map(e=>e.event+':'+e.stage),['retry:revive_s1']);
  assert.deepEqual(progressEvents(prev,dead).map(e=>e.event+':'+e.stage),['failure:death_s1']);
  const a=createTelemetry({storage:memory()}),b=createTelemetry({storage:memory()});assert.notEqual(a.sessionId,b.sessionId);
});

test('play counters: only ids the server acknowledged leave the queue; events added during a send stay',async()=>{
  const store=memory();let release;const sent=[];
  const q=createMetrics({storage:store,enabled:()=>true,delay:1e9,send:batch=>{sent.push(batch);return new Promise(r=>{release=()=>r({counted:1,ack:[batch[0].id]});});}});
  const ev={name:'run_start',talent:'mage',difficulty:2,part:1};
  q.track(ev);q.track(ev);const p=q.flush();q.track(ev);release();await p;
  assert.equal(sent[0].length,2);assert.ok(sent[0].every(e=>typeof e.id==='string'));
  assert.equal(q.size,2,'the unacknowledged one and the one added mid-send remain');
  const q2=createMetrics({storage:memory(),enabled:()=>true,delay:1e9,send:async()=>{throw new Error('offline');}});q2.track(ev);await q2.flush();assert.equal(q2.size,1,'a failed send keeps everything');
});
