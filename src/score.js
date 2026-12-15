// 2026-12-15 (user: 엔딩·보스 처치·업적 각각 점수제로 랭킹): one run's score, read from the run
// itself so the game and the server (copied before each deploy) count the same way.
// Ordinary foes, guardians (later lands worth more), the ending, and achievements earned by it;
// the total is multiplied by the difficulty.
export const SCORE={kill:10,guardian:100,ending:1000,partTwo:1000,demon:1000,achievement:200};
export const DIFFICULTY_MULT=[0,.6,1,1.6,2.2,3];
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
