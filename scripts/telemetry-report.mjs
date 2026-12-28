// Reads one or more telemetry exports ({schemaVersion:1,events:[...]}) and prints the progress funnel and
// where sessions stopped. A stop is an ESTIMATE: a session with no session_end or ending whose last event is
// older than --idle minutes (default 30) before the newest event in the files. A hidden app (app_background)
// is a pause, not a quit. Revenue is not here: use Play Earnings, AdMob and Apple reports.
// node scripts/telemetry-report.mjs export1.json [export2.json ...] [--idle 30]
import { readFileSync } from 'node:fs';
import { validTelemetry } from '../src/telemetry.js';
const args=process.argv.slice(2),idleAt=args.indexOf('--idle'),idle=(idleAt>=0?Number(args[idleAt+1]):30)*60e3;
const files=args.filter((a,i)=>!a.startsWith('--')&&(idleAt<0||i!==idleAt+1));
const events=files.flatMap(f=>{const d=JSON.parse(readFileSync(f,'utf8'));return d?.schemaVersion===1&&Array.isArray(d.events)?d.events:[];}).filter(validTelemetry);
const unique=[...new Map(events.map(e=>[e.eventId,e])).values()].sort((a,b)=>a.ts<b.ts?-1:1);
const sessions=new Map();for(const e of unique){if(!sessions.has(e.sessionId))sessions.set(e.sessionId,[]);sessions.get(e.sessionId).push(e);}
const newest=unique.length?Date.parse(unique.at(-1).ts):0;
const FUNNEL=['run_start','first_battle_start','first_battle_win','boss_s0_reach','boss_s0_clear','season_s1_reach','boss_s1_clear','season_s2_reach','boss_s2_clear','season_s3_reach','boss_s3_clear','threshold_reach','ending'];
const reached=st=>[...sessions.values()].filter(list=>list.some(e=>e.stage===st)).length;
console.log(`events ${unique.length} (dropped ${events.length-unique.length} duplicates), sessions ${sessions.size}`);
console.log('\n진행 (세션 수)');for(const st of FUNNEL)console.log(st.padEnd(22),reached(st));
const counts=(kind)=>{const m={};for(const e of unique)if(e.event===kind)m[e.stage]=(m[e.stage]||0)+1;return Object.entries(m).sort((a,b)=>b[1]-a[1]);};
console.log('\n실패',counts('failure').map(([k,v])=>k+' '+v).join(', ')||'-');
console.log('재도전',counts('retry').map(([k,v])=>k+' '+v).join(', ')||'-');
const stops={};for(const list of sessions.values()){const last=list.at(-1);if(list.some(e=>e.event==='session_end'||e.event==='completion'))continue;if(newest-Date.parse(last.ts)<idle)continue;
  const lastStep=[...list].reverse().find(e=>e.event!=='heartbeat')||last;stops[lastStep.stage]=(stops[lastStep.stage]||0)+1;}
console.log(`\n추정 이탈 (마지막 기록 뒤 ${idle/60e3}분 이상 없음, 종료 기록 없음)`,Object.entries(stops).sort((a,b)=>b[1]-a[1]).map(([k,v])=>k+' '+v).join(', ')||'-');
