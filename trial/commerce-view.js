import { PRODUCTS,DAILY_GEMS,GEM_COSTS,TALENT_KRW,TALENT_PRODUCTS } from '../src/catalog.js';
import { isNative } from '../src/native.js';
import { adGemsLeft } from '../src/services.js';
import { TALENTS } from '../src/skills.js';

// Only a verified service response can update account rights. A missing SDK never
// becomes a successful purchase or a rewarded ad in this browser build.
const GEM_ART=new URL('../art-runtime/ui/gem.webp',import.meta.url).href;
const SHOP_ART=name=>new URL('../art-runtime/ui/'+name+'.webp',import.meta.url).href;
const shopImg=(name,cls)=>{const i=document.createElement('img');i.className=cls;i.src=SHOP_ART(name);i.alt='';i.decoding='async';return i;};
export function createCommerceView({h,button,icon,dialog,commerce,getProfile,acceptProfile,owner=()=>null,heroArt=()=>'',onOpen=()=>{},onPurchased=()=>{}}){
  // 2026-12-15 (user: 재능 애들은 빼도 될듯): the shop sells gems and the pass only. A locked talent
  // is opened from the talent screen, in its own small window (₩ or gems).
  // need: {cost,why} when a spend sent the player here short of gems (a refresh or a rise).
  async function show(talent=null,need=null,again=false){
    if(!again)onOpen(talent?'talent':need?.why==='새로고침'?'refresh':need?.why==='일어서기'?'revive':'menu');
    // 2026-12-15 (user: 보석 판매도 직관적이고 깔끔하게): cards with pictures and the price on the button.
    const panel=dialog(talent?TALENTS[talent].name+' 열기':'상점'),gems=getProfile().gems;
    const wallet=h('div','shop-wallet');const gemImg=h('img','shop-gem');gemImg.src=GEM_ART;gemImg.alt='';wallet.append(gemImg,h('strong','',gems.toLocaleString()),h('span','shop-wallet-label','보석'));panel.append(wallet);
    if(need&&!talent){const short=h('p','shop-need');short.dataset.need=String(need.cost);short.textContent=need.why+'에 보석 '+need.cost+'개 필요 · 보유 '+gems.toLocaleString()+'개';panel.append(short);}
    const message=h('p','shop-message');message.setAttribute('role','status');
    const apply=async pending=>{const asker=owner(),result=await pending;if(owner()!==asker)return; // signed out meanwhile: the answer belongs to the other account
      if(result.status==='purchased'&&result.productId)onPurchased(result.productId);if(result.profile){acceptProfile(result.profile);await show(talent,need,true);}else message.textContent=result.message;};
    const won=n=>'₩'+n.toLocaleString();
    const buyButton=(product,cls='shop-buy')=>{const b=button(won(product.recommendedKRW),cls,()=>apply(commerce.purchase(product.id).then(r=>({...r,productId:product.id}))));b.dataset.product=product.id;b.disabled=true;return b;};
    if(talent){
      const card=h('div','shop-talent solo');const face=h('img','shop-face');face.src=heroArt(talent);face.alt='';face.decoding='async';card.append(face,h('strong','',TALENTS[talent].name));
      if(getProfile().unlockedTalents.includes(talent))card.append(h('span','shop-owned','보유'));
      else{const product=TALENT_PRODUCTS.find(p=>p.talent===talent);card.append(buyButton(product));const g=button('','shop-gem-buy',()=>apply(commerce.unlockTalent(talent)));const gi=h('img');gi.src=GEM_ART;gi.alt='';g.append(gi,h('span','',GEM_COSTS.talent.toLocaleString()));g.disabled=gems<GEM_COSTS.talent;g.setAttribute('aria-label','보석 '+GEM_COSTS.talent+'으로 열기');card.append(g);}
      panel.append(card,message);if(!isNative)panel.append(h('p','shop-note','결제는 앱에서만 · 권장가 표시'));
      const live=await commerce.products();if(!panel.isConnected)return;
      for(const item of live){const buy=panel.querySelector('[data-product="'+item.id+'"]');if(buy){buy.textContent=item.localizedPrice;buy.disabled=false;}}
      return;
    }
    // Pass: one highlighted banner.
    const pass=PRODUCTS.find(p=>p.kind==='pass');
    if(pass){const r=h('div','shop-banner pass');r.append(shopImg('shop-pass','shop-banner-art'));const copy=h('span','shop-banner-copy');copy.append(h('strong','',pass.name),h('small','','바로 보석 '+pass.gems+' · 매일 '+pass.dailyGems+' · 새로고침 무료 ('+pass.days+'일)'));r.append(copy,buyButton(pass));panel.append(r);}
    // Gem packs: a grid, bigger piles for bigger packs, bonus on a ribbon.
    panel.append(h('p','shop-title','보석'));
    const grid=h('div','shop-gems');
    PRODUCTS.filter(p=>p.kind==='gems').forEach((product,i)=>{
      const card=h('div','shop-pack');const pile=h('div','shop-pile');
      pile.classList.add('art');pile.append(shopImg('shop-gems-'+Math.min(5,i+1),'shop-pack-art'));
      card.append(pile,h('strong','shop-amount',(product.gems+product.bonus).toLocaleString()));
      if(product.bonus)card.append(h('span','shop-bonus','+'+product.bonus+' 더'));
      card.append(buyButton(product));grid.append(card);});
    {const card=h('div','shop-pack free');const pile=h('div','shop-pile');const g=h('img');g.src=GEM_ART;g.alt='';pile.append(g);const left=adGemsLeft(getProfile());const ad=button(left?'광고 보기':'내일 다시','shop-buy free',()=>apply(commerce.dailyGems(getProfile())));ad.id='shop-ad-gems';ad.disabled=!left;ad.setAttribute('aria-label',left?'광고 보고 보석 '+DAILY_GEMS.amount+'개 받기, 오늘 '+left+'번 남음':'오늘 광고 보석 완료');card.append(pile,h('strong','shop-amount',String(DAILY_GEMS.amount)),ad,h('small','shop-ad-left',left?'오늘 '+left+' / '+DAILY_GEMS.limit:'내일 다시'));grid.append(card);}
    panel.append(grid);
    const gifts=h('div','shop-actions');gifts.append(button('구매 복원','text-button',()=>apply(commerce.restore())));
    panel.append(gifts,message);if(!isNative)panel.append(h('p','shop-note','결제·광고는 앱에서만 · 권장가 표시'));
    const live=await commerce.products();
    if(!panel.isConnected)return;
    for(const item of live){const buy=[...panel.querySelectorAll('[data-product]')].find(node=>node.dataset.product===item.id);if(buy){buy.textContent=item.localizedPrice;buy.disabled=false;}}
  }
  return {show};
}
