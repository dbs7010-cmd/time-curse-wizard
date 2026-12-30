// 2026-12-30 (봄 두 경로, LOYOON RE-DESIGN v1.2): the obstacles of the first spring's two places, drawn over the
// scene in the storybook line of the paintings. The chosen way acts on the drawing (journey.css, body[data-route-fx]):
// fire runs along the web and eats it, a blade cuts it, a crawl makes it twang; a ward parts the water, a swim
// splashes, the beams creak. Original vector shapes, no copied art.
const web=()=>{
  const cx=200,cy=128,spokes=[...Array(12).keys()].map(i=>{const a=i*Math.PI/6+.2,r=150;return `M${cx} ${cy}L${(cx+Math.cos(a)*r).toFixed(1)} ${(cy+Math.sin(a)*r*.82).toFixed(1)}`;}).join('');
  const rings=[22,40,60,82,106].map(r=>{const pts=[...Array(12).keys()].map(i=>{const a=i*Math.PI/6+.2,w=r*(1+((i*7)%3)*.04);return `${(cx+Math.cos(a)*w).toFixed(1)},${(cy+Math.sin(a)*w*.82).toFixed(1)}`;});return `M${pts.join('L')}Z`;}).join('');
  return `<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice"><defs><radialGradient id="rf" cx="50%" cy="60%" r="60%"><stop offset="0" stop-color="#ffe9a8"/><stop offset=".45" stop-color="#ff9a3c"/><stop offset="1" stop-color="#c2410c" stop-opacity="0"/></radialGradient></defs>
  <g class="web"><path class="web-lines" d="${spokes}${rings}" fill="none" stroke="#f4f1e6" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>
  <g class="mantis"><path d="M286 60c10-14 26-16 30-6-10-2-18 2-24 10z" fill="#7fae5c" stroke="#3f5f2c" stroke-width="1.5"/><path d="M296 74c14-6 26 0 24 10-6-6-14-6-22-2z" fill="#7fae5c" stroke="#3f5f2c" stroke-width="1.5"/><circle cx="292" cy="66" r="2.2" fill="#22311a"/></g></g>
  <g class="slashes" stroke="#fffbea" stroke-width="3" stroke-linecap="round"><path d="M120 70L280 190"/><path d="M290 80L130 200"/><path d="M200 40L210 230"/></g>
  <g class="flames">${[[120,190],[170,210],[230,205],[280,185],[200,150],[150,120],[250,110]].map(([x,y],i)=>`<ellipse cx="${x}" cy="${y}" rx="26" ry="40" fill="url(#rf)" style="--d:${i*70}ms"/>`).join('')}</g>
  <g class="alert"><circle cx="292" cy="40" r="13" fill="#b4232a"/><path d="M292 31v11M292 46v2" stroke="#fff" stroke-width="3" stroke-linecap="round"/></g></svg>`;
};
const sluice=()=>`<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="rw" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#9fd3e6" stop-opacity=".85"/><stop offset="1" stop-color="#3f7f9a" stop-opacity=".9"/></linearGradient><radialGradient id="rd" cx="50%" cy="100%" r="80%"><stop offset="0" stop-color="#e6f6ff" stop-opacity=".1"/><stop offset=".7" stop-color="#9cd7ff" stop-opacity=".55"/><stop offset="1" stop-color="#d7f0ff" stop-opacity=".9"/></radialGradient></defs>
  <g class="gate"><path d="M40 120h26v120H40zM122 120h26v120h-26z" fill="#8a6a45" stroke="#4d3a25" stroke-width="2"/><path d="M60 138l70 -6M58 168l74 8" stroke="#6f5235" stroke-width="7" stroke-linecap="round"/><path d="M70 150l22 30M100 128l10 40" stroke="#4d3a25" stroke-width="2"/></g>
  <g class="water"><path d="M0 222c40-10 80 10 120 0s80-10 120 0 80 10 160 0v90H0z" fill="url(#rw)"/>${[0,1,2,3].map(i=>`<path class="stream" style="--d:${i*180}ms" d="M${10+i*30} ${232+i*12}q40 -8 80 0t80 0" fill="none" stroke="#e9f8ff" stroke-width="2" stroke-linecap="round" opacity=".8"/>`).join('')}</g>
  <path class="beam" d="M60 205L250 186" stroke="#7a5a3a" stroke-width="9" stroke-linecap="round"/>
  <g class="keeper"><circle cx="196" cy="170" r="8" fill="#e7c7a2" stroke="#4d3a25" stroke-width="1.5"/><path d="M188 166c2-8 14-8 16 0z" fill="#5a6b3c"/><path d="M190 178l-6 16M202 178l8 14" stroke="#3f4f6a" stroke-width="5" stroke-linecap="round"/><path d="M188 176l-8-6M204 176l8-8" stroke="#3f4f6a" stroke-width="4" stroke-linecap="round"/></g>
  <path class="ward" d="M40 260A120 120 0 0 1 280 260Z" fill="url(#rd)" stroke="#cfeeff" stroke-width="2"/>
  <g class="splash" fill="none" stroke="#f1fbff" stroke-width="3"><ellipse cx="200" cy="236" rx="20" ry="6"/><ellipse cx="200" cy="236" rx="44" ry="12"/></g>
  <g class="steps" fill="#f6efe1">${[0,1,2,3].map(i=>`<ellipse cx="${80+i*45}" cy="${200-i*4.5}" rx="6" ry="3" style="--d:${i*160}ms"/>`).join('')}</g></svg>`;
const fork=()=>`<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice"><g class="sign" transform="translate(-14 58) scale(.92)"><path d="M78 300V176" stroke="#6b4f33" stroke-width="7" stroke-linecap="round"/>
  <path d="M30 176h70l12 12-12 12H30z" fill="#a98458" stroke="#5c4329" stroke-width="2"/><text x="60" y="193" text-anchor="middle" font-size="13" fill="#2f2114">둑길</text>
  <path d="M126 206H56l-12 12 12 12h70z" fill="#a98458" stroke="#5c4329" stroke-width="2"/><text x="94" y="223" text-anchor="middle" font-size="13" fill="#2f2114">수문</text></g></svg>`;
const ash=()=>`<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice"><g class="reeds" stroke="#2a221b" stroke-width="3" stroke-linecap="round">${[...Array(14).keys()].map(i=>{const x=12+i*28,h=40+((i*37)%30);return `<path d="M${x} 300V${300-h}l${i%2?6:-6} -10"/>`;}).join('')}</g>
  <g class="ash" fill="#d9d3c8">${[...Array(18).keys()].map(i=>`<circle cx="${(i*53)%400}" cy="${(i*97)%240}" r="${1.4+(i%3)*.6}" style="--d:${i*130}ms"/>`).join('')}</g></svg>`;
const ART={web,sluice,fork,ash};
export function routeArt(scene){return ART[scene]?.()||'';}
