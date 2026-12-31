// The real server/functions/index.js on an in-memory store. Nothing here reaches Firebase or any network:
// every outside package is replaced before the module loads.
import { register } from 'node:module';
const metrics=new URL('../../src/metrics.js',import.meta.url).href;
const FAKE={
  'firebase-functions/v2/https':'export const onRequest=(o,f)=>f;',
  'firebase-functions/v2/scheduler':'export const onSchedule=(o,f)=>f;',
  'firebase-functions/params':"export const defineSecret=()=>({value:()=>''});export const defineString=(n,o)=>({value:()=>o?.default||''});",
  'firebase-admin/app':'export const initializeApp=()=>{};',
  'firebase-admin/auth':"export const getAuth=()=>({verifyIdToken:async t=>{if(!t.startsWith('test:'))throw Object.assign(new Error('bad-token'),{status:401});return {uid:t.slice(5)};},deleteUser:async()=>{}});",
  'firebase-admin/firestore':'export const getFirestore=()=>globalThis.__mockDb;export const FieldValue={increment:n=>n,serverTimestamp:()=>0};',
  'googleapis':'export const google={};',
  '@apple/app-store-server-library':'export class AppStoreServerAPIClient{}export class SignedDataVerifier{}export const Environment={};',
};
register('data:text/javascript,'+encodeURIComponent(`const F=${JSON.stringify(FAKE)};export async function resolve(s,c,n){
  if(Object.hasOwn(F,s))return {url:'data:text/javascript,'+encodeURIComponent(F[s]),shortCircuit:true};
  if(s==='./metrics.js'&&c.parentURL?.includes('/server/functions/'))return {url:${JSON.stringify(metrics)},shortCircuit:true};return n(s,c);}`));
export const data=new Map();
const path=(c,id)=>c+'/'+id,copy=v=>structuredClone(v);
const doc=(c,id)=>{const key=path(c,id),snap=()=>({id,ref,exists:data.has(key),data:()=>data.has(key)?copy(data.get(key)):undefined}),ref={id,get:async()=>snap(),
  set:async(v,o)=>{data.set(key,copy(o?.merge?{...data.get(key),...v}:v));},update:async v=>{data.set(key,{...data.get(key),...copy(v)});},delete:async()=>{data.delete(key);}};return ref;};
globalThis.__mockDb={collection:c=>({doc:id=>doc(c,id)}),runTransaction:async f=>{const later=[],out=await f({get:r=>r.get(),set:(r,v,o)=>{later.push(()=>r.set(v,o));},update:(r,v)=>{later.push(()=>r.update(v));}});for(const w of later)await w();return out;}};
const { api }=await import('../../server/functions/index.js');
export async function call(name,uid,body={}){
  let status=200,out;await api({method:'POST',path:'/'+name,get:()=>uid==null?'':'Bearer test:'+uid,body},{status(n){status=n;return this;},json(v){out=copy(v);}});
  return {status,body:out};
}
