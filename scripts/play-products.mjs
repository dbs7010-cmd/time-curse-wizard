// Google Play one-time products for 시간마법사, through the Android Publisher API with the release
// service account. Modes: check (read only) and create (creates missing products as drafts; never
// activates, never changes an existing product). Prints no secret.
import { createSign } from 'node:crypto';
import { readFileSync } from 'node:fs';
const mode=process.argv[2]||'check';
const cfg=JSON.parse(readFileSync(new URL('./play-products.json',import.meta.url)));
const sa=JSON.parse(process.env.PLAY_SA_JSON||'{}');
if(!sa.client_email||!sa.private_key){console.log('RESULT no-service-account');process.exit(1);}
const b64=x=>Buffer.from(typeof x==='string'?x:JSON.stringify(x)).toString('base64url');
async function token(){
  const now=Math.floor(Date.now()/1000),head=b64({alg:'RS256',typ:'JWT'}),body=b64({iss:sa.client_email,scope:'https://www.googleapis.com/auth/androidpublisher',aud:sa.token_uri||'https://oauth2.googleapis.com/token',iat:now,exp:now+3000});
  const sig=createSign('RSA-SHA256').update(head+'.'+body).sign(sa.private_key).toString('base64url');
  const r=await fetch(sa.token_uri||'https://oauth2.googleapis.com/token',{method:'POST',headers:{'content-type':'application/x-www-form-urlencoded'},body:new URLSearchParams({grant_type:'urn:ietf:params:oauth:grant-type:jwt-bearer',assertion:head+'.'+body+'.'+sig})});
  const j=await r.json();if(!j.access_token){console.log('RESULT token-failed',r.status,j.error||'');process.exit(1);}return j.access_token;
}
let current=[];
{const [l,d]=String(sa.client_email).split('@');console.log('ACCOUNT '+l.slice(0,10)+(l.length>10?'…':'')+'@'+d);}
const T=await token(),base='https://androidpublisher.googleapis.com/androidpublisher/v3/applications/'+cfg.packageName;
async function api(method,path,body){const r=await fetch(base+path,{method,headers:{authorization:'Bearer '+T,'content-type':'application/json'},body:body?JSON.stringify(body):undefined});const text=await r.text();let j;try{j=JSON.parse(text);}catch{j={raw:text.slice(0,300)};}return {status:r.status,body:j};}
const err=x=>x.body?.error?(x.body.error.status+' '+String(x.body.error.message).slice(0,300)):'';
const states=p=>(p.purchaseOptions||[]).map(o=>o.purchaseOptionId+':'+(o.state||'?')+':'+(o.regionalPricingAndAvailabilityConfigs||[]).map(c=>c.regionCode+'='+c.price?.units+c.price?.currencyCode).join('/')).join(',');
async function list(){
  const one=await api('GET','/oneTimeProducts?pageSize=100');
  console.log('LIST onetimeproducts',one.status,err(one));
  for(const p of one.body.oneTimeProducts||[]){const kr=(p.purchaseOptions||[]).flatMap(o=>o.regionalPricingAndAvailabilityConfigs||[]).find(c=>c.regionCode==='KR');console.log('  HAVE',p.productId,'regionsVersion='+JSON.stringify(p.regionsVersion||null),'options='+(p.purchaseOptions||[]).map(o=>o.purchaseOptionId+':'+o.state+':legacy='+o.buyOption?.legacyCompatible).join(','),'KR='+kr?.price?.units+kr?.price?.currencyCode,'regions='+(p.purchaseOptions?.[0]?.regionalPricingAndAvailabilityConfigs||[]).length,'listings='+(p.listings||[]).map(l=>l.languageCode+':'+l.title).join('|'),'keys='+Object.keys(p).join('/'));}
  const legacy=await api('GET','/inappproducts?maxResults=100');
  console.log('LIST inappproducts',legacy.status,err(legacy),(legacy.body.inappproduct||[]).map(p=>p.sku+':'+p.status).join(','));
  current=one.body.oneTimeProducts||[];
  return new Set(current.map(p=>p.productId));
}
const have=await list();
if(mode==='create'){
  for(const p of cfg.products){
    if(have.has(p.id)){console.log('SKIP exists',p.id);continue;}
    const body={packageName:cfg.packageName,productId:p.id,listings:[{languageCode:'ko-KR',title:p.title,description:p.description}],
      purchaseOptions:[{purchaseOptionId:'buy',buyOption:{legacyCompatible:true,multiQuantityEnabled:false},regionalPricingAndAvailabilityConfigs:[{regionCode:'KR',price:{currencyCode:'KRW',units:String(p.krw),nanos:0},availability:'AVAILABLE'}]}]};
    const q='?allowMissing=true&updateMask=listings,purchaseOptions&regionsVersion.version=2022%2F02&latencyTolerance=PRODUCT_UPDATE_LATENCY_TOLERANCE_LATENCY_TOLERANT';
    const r=await api('PATCH','/onetimeproducts/'+encodeURIComponent(p.id)+q,body);
    console.log('CREATE',p.id,r.status,r.status<300?states(r.body):err(r));
  }
  await list();
}

// price: set each existing product's buy option to the confirmed KRW price, and every other region to
// Google's own conversion of that KRW price (the same conversion Play Console offers). Nothing else
// about a product changes; a product already at its price is left alone.
if(mode==='price'){
  const krOf=p=>(p.purchaseOptions||[]).flatMap(o=>o.regionalPricingAndAvailabilityConfigs||[]).find(c=>c.regionCode==='KR');
  for(const want of cfg.products){
    const p=current.find(x=>x.productId===want.id);if(!p){console.log('PRICE missing',want.id);continue;}
    const kr=krOf(p);if(kr&&Number(kr.price?.units)===want.krw&&kr.price?.currencyCode==='KRW'){console.log('PRICE same',want.id,want.krw);continue;}
    const conv=await api('POST','/pricing:convertRegionPrices',{price:{currencyCode:'KRW',units:String(want.krw),nanos:0}});
    if(conv.status>=300){console.log('PRICE convert-failed',want.id,conv.status,err(conv));continue;}
    const map=conv.body.convertedRegionPrices||{};let changed=0,kept=0;
    const options=(p.purchaseOptions||[]).map(o=>({...o,state:undefined,regionalPricingAndAvailabilityConfigs:(o.regionalPricingAndAvailabilityConfigs||[]).map(c=>{
      if(c.regionCode==='KR'){changed++;return {...c,price:{currencyCode:'KRW',units:String(want.krw),nanos:0}};}
      const n=map[c.regionCode]?.price;if(n&&n.currencyCode===c.price?.currencyCode){changed++;return {...c,price:n};}kept++;return c;})}));
    const us=options[0].regionalPricingAndAvailabilityConfigs.find(c=>c.regionCode==='US');
    const q='?updateMask=purchaseOptions&regionsVersion.version='+encodeURIComponent(p.regionsVersion?.version||'2022/02')+'&latencyTolerance=PRODUCT_UPDATE_LATENCY_TOLERANCE_LATENCY_TOLERANT';
    const r=await api('PATCH','/onetimeproducts/'+encodeURIComponent(want.id)+q,{packageName:p.packageName,productId:p.productId,listings:p.listings,purchaseOptions:options});
    const after=r.status<300?krOf(r.body):null;
    console.log('PRICE',want.id,'KR',kr?.price?.units,'->',want.krw,'US->',us?.price?.units+'.'+String(us?.price?.nanos||0).slice(0,2),us?.price?.currencyCode,'regions changed',changed,'kept',kept,'status',r.status,r.status<300?'KR now '+after?.price?.units+' state '+(r.body.purchaseOptions||[]).map(o=>o.state).join(','):err(r));
  }
  await list();
}

// probe: write the cheapest product back unchanged, to learn whether this account may edit products.
if(mode==='probe'){
  const p=current.find(x=>x.productId==='tcw.gems210');
  const q='?updateMask=purchaseOptions&regionsVersion.version='+encodeURIComponent(p.regionsVersion?.version||'2022/02')+'&latencyTolerance=PRODUCT_UPDATE_LATENCY_TOLERANCE_LATENCY_TOLERANT';
  const r=await api('PATCH','/onetimeproducts/tcw.gems210'+q,{packageName:p.packageName,productId:p.productId,listings:p.listings,purchaseOptions:(p.purchaseOptions||[]).map(o=>({...o,state:undefined}))});
  console.log('PROBE write',r.status,r.status<300?'ok '+states(r.body).slice(0,80):err(r));
}
console.log('RESULT done',mode);
