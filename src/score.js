// 2026-12-15 (user: 엔딩·보스 처치·업적 각각 점수제로 랭킹): one run's score, read from the run
// itself so the game and the server (copied before each deploy) count the same way.
// Ordinary foes, guardians (later lands worth more), the ending, and achievements earned by it;
// the total is multiplied by the difficulty.
export const SCORE={kill:10,guardian:100,ending:1000,partTwo:1000,demon:1000,achievement:200};
export const DIFFICULTY_MULT=[0,.6,1,1.6,2.2,3,4];
export function scoreParts(state,{achievements=0}={}){
  const s=state||{},completed=Array.isArray(s.completed)?s.completed.filter(Number.isInteger):[];
  const kills=Math.max(0,Math.min(200,Number.isInteger(s.flags?.kills)?s.flags.kills:0));
  const guardians=completed.reduce((n,i)=>n+SCORE.guardian*(i+1),0);
  const ended=s.scene==='finale',two=s.part===2;
  const ending=ended?SCORE.ending+(two?SCORE.partTwo+SCORE.demon:0):0;
  const ach=Math.max(0,Math.min(20,achievements|0))*SCORE.achievement;
  const mult=DIFFICULTY_MULT[s.difficulty]??1;
  return {kills:kills*SCORE.kill,guardians,ending,achievements:ach,mult,total:Math.round((kills*SCORE.kill+guardians+ending+ach)*mult)};
}
export const runScore=(state,opts)=>scoreParts(state,opts).total;

// 2026-12-15 (user approved: 랭킹 점수 조작 방지). The server keeps a trail of every cloud save of
// the current run and only ranks a score whose run could really have been played: the lands
// cleared in order, no more foes than the steps allow, every land seen on the way, and enough
// time spent. A forged save that jumps to the end is still saved, just never ranked.
export const RANK_RULES={killsPerLand:6,msPerLand:90_000};
export function trackRun(track,state,now){
  const s=state||{},id=String(s.id||''),stage=Number.isInteger(s.stage)?s.stage:-1;
  const fresh=!track||track.runId!==id;
  const seen=fresh?{}:{...(track.seen||{})};if(stage>=0&&!(stage in seen))seen[stage]=now;
  return {runId:id,start:fresh?now:track.start,seen};
}
export function rankCheck(state,track,now,owned=null){
  const s=state||{},two=s.part===2,first=two?4:0,last=two?7:3,stage=s.stage,ended=s.scene==='finale';
  if(!Number.isInteger(s.difficulty)||s.difficulty<1||s.difficulty>(two?6:5))return {ok:false,reason:'difficulty'};
  if(!Number.isInteger(stage)||stage<first||stage>last)return {ok:false,reason:'stage'};
  if(ended&&stage!==last)return {ok:false,reason:'ending'};
  if(owned&&!owned.includes(s.talent))return {ok:false,reason:'talent'};
  const lands=(ended?last+1:stage)-first,want=Array.from({length:lands},(_,i)=>first+i),done=Array.isArray(s.completed)?[...s.completed].sort((a,b)=>a-b):[];
  // Right after a guardian falls the land counts as done while the run still stands in it.
  const same=list=>done.length===list.length&&done.every((v,i)=>v===list[i]);
  if(!same(want)&&!(!ended&&same([...want,stage])))return {ok:false,reason:'order'};
  const kills=s.flags?.kills||0,steps=Number.isInteger(s.node)?s.node+1:0;
  if(!Number.isInteger(kills)||kills<0||kills>lands*RANK_RULES.killsPerLand+(ended?0:steps))return {ok:false,reason:'kills'};
  if(!track||track.runId!==String(s.id||''))return {ok:false,reason:'track'};
  for(let st=first;st<=stage;st++)if(!(st in (track.seen||{})))return {ok:false,reason:'skipped'};
  if(now-track.start<lands*RANK_RULES.msPerLand)return {ok:false,reason:'fast'};
  return {ok:true};
}
