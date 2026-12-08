import { PRODUCTS,DAILY_GEMS,GEM_COSTS,TALENT_KRW } from '../src/catalog.js';
import { TALENTS } from '../src/skills.js';

// Only a verified service response can update account rights. A missing SDK never
// becomes a successful purchase or a rewarded ad in this browser build.
export function createCommerceView({h,button,icon,dialog,commerce,getProfile,acceptProfile}){
  async function show(){
    const panel=dialog('상점'),wallet=h('div','shop-wallet');
    wallet.append(icon('spark'),h('strong','','보석 '+getProfile().gems.toLocaleString()));panel.append(wallet);
    const message=h('p','shop-message');message.setAttribute('role','status');
    const apply=async pending=>{const result=await pending;if(result.profile){acceptProfile(result.profile);await show();}else message.textContent=result.message;};
    const offers=h('div','shop-offers');
    for(const product of PRODUCTS){
      const card=h('section','shop-offer');card.append(h('h3','',product.name),h('p','',product.kind==='pass'||product.kind==='talents'?product.description:(product.gems+product.bonus).toLocaleString()+' 보석'+(product.bonus?' (보너스 '+product.bonus.toLocaleString()+' 포함)':'')));
      const buy=button('판매 준비 중','secondary',()=>apply(commerce.purchase(product.id)));buy.dataset.product=product.id;buy.disabled=true;card.append(buy);offers.append(card);
    }panel.append(offers);
    const gifts=h('div','shop-actions');gifts.append(button('광고 · 보석 '+DAILY_GEMS.amount,'secondary',()=>apply(commerce.dailyGems())),button('구매 복원','secondary',()=>apply(commerce.restore())));panel.append(gifts,message);
    const talents=h('div','shop-talents');
    for(const id of ['guardian','necromancer','alchemist']){const row=h('div','shop-talent');row.append(icon(TALENTS[id].icon),h('span','',TALENTS[id].name),icon(getProfile().unlockedTalents.includes(id)?'check':'lock'));talents.append(row);}
    panel.append(talents,h('p','shop-note','마법사·마법기사 무료. 다른 재능은 하나에 보석 '+GEM_COSTS.talent.toLocaleString()+'개 또는 '+TALENT_KRW.guardian.toLocaleString()+'원(권장가). 실제 결제·광고는 아직 연결되지 않았습니다.'));
    const live=await commerce.products();
    if(!panel.isConnected)return;
    for(const item of live){const buy=[...panel.querySelectorAll('[data-product]')].find(node=>node.dataset.product===item.id);if(buy){buy.textContent=item.localizedPrice;buy.disabled=false;}}
  }
  return {show};
}
