// Resolve an existing PWA update before importing its cached module graph.
// First visits start immediately; the service worker prepares offline files in back.
const note=document.querySelector('.loading-note');
const controlled=Boolean(navigator.serviceWorker?.controller);
let changed=false;
const RETRY_KEY='tcw.boot-retry';
const onChange=()=>{if(controlled&&!changed){changed=true;location.reload();}};

function compatibleController(){
  return new Promise(resolve=>{
    const worker=navigator.serviceWorker.controller;if(!worker){resolve(false);return;}
    const channel=new MessageChannel(),timer=setTimeout(()=>{channel.port1.close();resolve(false);},500);
    channel.port1.onmessage=event=>{clearTimeout(timer);channel.port1.close();resolve(event.data?.spring===1);};
    worker.postMessage({type:'tcw-schema'},[channel.port2]);
  });
}

try{
  if('serviceWorker' in navigator){
    navigator.serviceWorker.addEventListener('controllerchange',onChange);
    if(controlled){
      const registration=await navigator.serviceWorker.register(new URL('../sw.js',import.meta.url),{scope:new URL('../',import.meta.url).href,updateViaCache:'none'});
      try{await registration.update();}catch(error){if(!await compatibleController())throw error;}
      if(!changed&&(registration.installing||registration.waiting)){
        if(note)note.textContent='새 버전을 준비하는 중…';
        await new Promise((resolve,reject)=>{
          const timer=setTimeout(()=>reject(new Error('업데이트 · 연결 확인')),20000);
          navigator.serviceWorker.addEventListener('controllerchange',()=>{clearTimeout(timer);resolve();},{once:true});
        });
      }
      if(changed)await new Promise(()=>{});
      if(!await compatibleController())throw new Error('캐시 버전 확인 실패');
    }else{
      void navigator.serviceWorker.register(new URL('../sw.js',import.meta.url),{scope:new URL('../',import.meta.url).href,updateViaCache:'none'}).catch(()=>{});
    }
  }
  await import('./app.js');
  navigator.serviceWorker?.removeEventListener('controllerchange',onChange);
  try{sessionStorage.removeItem(RETRY_KEY);}catch{}
}catch{
  // A cached file can be cut off mid-read while the page opens. A second open works, so do it once before asking.
  let again=false;try{again=!sessionStorage.getItem(RETRY_KEY);if(again)sessionStorage.setItem(RETRY_KEY,'1');}catch{}
  if(again){location.reload();await new Promise(()=>{});}
  try{sessionStorage.removeItem(RETRY_KEY);}catch{}
  if(note)note.textContent='새 여정 불러오기 실패 · 연결 확인 후 다시';
  const retry=document.createElement('button');retry.className='primary';retry.textContent='다시 불러오기';retry.onclick=()=>location.reload();note?.after(retry);
  document.body.dataset.phase='error';
}
