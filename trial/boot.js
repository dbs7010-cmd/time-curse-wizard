// Resolve an existing PWA update before importing its cached module graph.
// First visits start immediately; the service worker prepares offline files in back.
const note=document.querySelector('.loading-note');
const controlled=Boolean(navigator.serviceWorker?.controller);
let changed=false;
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
          const timer=setTimeout(()=>reject(new Error('업데이트하려면 연결을 확인해 주세요.')),20000);
          navigator.serviceWorker.addEventListener('controllerchange',()=>{clearTimeout(timer);resolve();},{once:true});
        });
      }
      if(changed)await new Promise(()=>{});
      if(!await compatibleController())throw new Error('현재 캐시의 버전을 확인하지 못했어요.');
    }else{
      void navigator.serviceWorker.register(new URL('../sw.js',import.meta.url),{scope:new URL('../',import.meta.url).href,updateViaCache:'none'}).catch(()=>{});
    }
  }
  await import('./app.js');
  navigator.serviceWorker?.removeEventListener('controllerchange',onChange);
}catch{
  if(note)note.textContent='새 여정을 불러오지 못했어요. 연결을 확인하고 다시 시도해주세요.';
  const retry=document.createElement('button');retry.className='primary';retry.textContent='다시 불러오기';retry.onclick=()=>location.reload();note?.after(retry);
  document.body.dataset.phase='error';
}
