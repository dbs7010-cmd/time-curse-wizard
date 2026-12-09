// Typewriter text: one character at a time with a dry key click, a longer beat after punctuation.
// Tap/skip shows the rest at once. Reduced motion prints the whole line immediately.
export function typewriter(el,text,{speed=34,tick=()=>{},instant=false,onDone=()=>{}}={}){
  el.textContent='';
  let index=0,timer=0,finished=false;
  const finish=()=>{if(finished)return;finished=true;clearTimeout(timer);el.textContent=text;el.classList.remove('typing');onDone();};
  if(instant||!text){finish();return {skip:finish,get done(){return finished;}};}
  el.classList.add('typing');
  const step=()=>{
    index+=1;el.textContent=text.slice(0,index);const ch=text[index-1];
    if(ch&&ch.trim())tick(index);
    if(index>=text.length){finish();return;}
    timer=setTimeout(step,/[.…!?”’]/.test(ch)?speed*5:/[,，]/.test(ch)?speed*2.5:speed);
  };
  timer=setTimeout(step,speed*3);
  return {skip:finish,get done(){return finished;}};
}
