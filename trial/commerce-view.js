import { PRODUCTS,DAILY_GEMS,GEM_COSTS,TALENT_KRW,TALENT_PRODUCTS } from '../src/catalog.js';
import { isNative } from '../src/native.js';
import { TALENTS } from '../src/skills.js';

// Only a verified service response can update account rights. A missing SDK never
// becomes a successful purchase or a rewarded ad in this browser build.
export function createCommerceView({h,button,icon,dialog,commerce,getProfile,acceptProfile}){
  async function show(){
    const panel=dialog('상점'),wallet=h('div','shop-wallet');
    wallet.append(icon('spark'),h('strong','','보석 '+getProfile().gems.toLocaleString()));panel.append(wallet);
    const message=h('p','shop-message');message.setAttribute('role','status');
    const apply=async pending=>{const result=await pending;if(result.profile){acceptProfile(result.profile);await show();}else message.textContent=result.message;};
    // 2026-12-11 user: "난잡하고 불편해" -> one row per item: name, one short line, button on the right.
    const row=(title,sub,buyable)=>{const r=h('div','shop-row'),copy=h('span','shop-row-copy');copy.append(h('strong','',title));if(sub)copy.append(h('small','',sub));r.append(copy);
      if(buyable){const buy=button('준비 중','secondary',()=>apply(commerce.purchase(buyable.id)));buy.dataset.product=buyable.id;buy.disabled=true;r.append(buy);}return r;};
    const list=h('div','shop-list'),unlocked=getProfile().unlockedTalents;
    list.append(h('p','info-section','재능'));
    for(const id of ['guardian','necromancer','alchemist']){
      const open=unlocked.includes(id),r=row(TALENTS[id].name,open?'열림':'',open?null:TALENT_PRODUCTS.find(p=>p.talent===id));r.prepend(icon(TALENTS[id].icon));
      if(open)r.append(icon('check'));else{const gem=button('보석 '+GEM_COSTS.talent.toLocaleString(),'secondary',()=>apply(commerce.unlockTalent(id)));gem.disabled=getProfile().gems<GEM_COSTS.talent;r.append(gem);}
      list.append(r);}
    const bundle=PRODUCTS.find(p=>p.kind==='talents');if(bundle)list.append(row(bundle.name,'세 재능 한 번에',bundle));
    list.append(h('p','info-section','보석'));
    for(const product of PRODUCTS.filter(p=>p.kind==='pass'))list.append(row(product.name,product.days+'일 · 새로고침 무료 · 매일 보석 '+product.dailyGems,product));
    for(const product of PRODUCTS.filter(p=>p.kind==='gems'))list.append(row('보석 '+(product.gems+product.bonus).toLocaleString(),'',product));
    panel.append(list);
    const gifts=h('div','shop-actions');gifts.append(button('광고 보고 보석 '+DAILY_GEMS.amount,'text-button',()=>apply(commerce.dailyGems())),button('구매 복원','text-button',()=>apply(commerce.restore())));
    panel.append(gifts,message);if(!isNative)panel.append(h('p','shop-note','결제·광고는 앱에서만 돼요.'));
    const live=await commerce.products();
    if(!panel.isConnected)return;
    for(const item of live){const buy=[...panel.querySelectorAll('[data-product]')].find(node=>node.dataset.product===item.id);if(buy){buy.textContent=item.localizedPrice;buy.disabled=false;}}
  }
  return {show};
}
