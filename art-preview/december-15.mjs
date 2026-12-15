// This viewer reads the delivery manifest; it does not change game mappings or purchases.
const response = await fetch('../art/b/IMAGE_DELIVERY_2026-12-15.json');
if (!response.ok) throw new Error(`Manifest: ${response.status}`);
const {assets} = await response.json();
const loads = [];
function picture(asset) {
  const img = new Image();
  img.alt = asset.descriptionKo;
  img.src = `../${asset.file}`;
  loads.push(img.decode());
  return img;
}
for (const asset of assets) {
  if (asset.role === 'hourglass') continue;
  const card = document.createElement('figure'); card.className = 'asset'; card.dataset.id = asset.id;
  const matte = document.createElement('div'); matte.className = 'matte'; matte.append(picture(asset));
  const caption = document.createElement('figcaption');
  const name = document.createElement('b'); name.textContent = asset.nameKo;
  const file = document.createElement('code'); file.textContent = `${asset.id}.webp · ${asset.w}×${asset.h}`;
  const desc = document.createElement('p'); desc.className = 'desc'; desc.textContent = asset.descriptionKo;
  caption.append(name, file, desc); card.append(matte, caption);
  document.querySelector(asset.role === 'guard' ? '#guards' : asset.role === 'stance' ? '#stances' : asset.role === 'shop' ? '#shop' : '#camp').append(card);
}
const hourglass = assets.find(a => a.role === 'hourglass');
for (const size of [16, 20]) {
  const chip = document.createElement('span'); chip.className = `chip ${size === 20 ? 'twenty' : ''}`;
  chip.append(picture(hourglass), document.createTextNode(`남은 시간 · ${size}px`));
  document.querySelector('#hourglass').append(chip);
}
await Promise.all(loads);
// Nearest-neighbor enlargement of actual tiny renders, for inspection only.
const panel = document.createElement('div');
for (const size of [16, 20]) {
  const canvas = document.createElement('canvas'); canvas.width = size; canvas.height = size;
  canvas.className = 'zoom'; canvas.setAttribute('aria-label', `${size}px 실제 렌더를 확대한 검수`);
  canvas.getContext('2d').drawImage(document.querySelector('#hourglass img'), 0, 0, size, size);
  panel.append(canvas);
}
document.querySelector('#hourglass').append(panel);
const control = document.querySelector('#matte');
control.addEventListener('click', () => {
  const on = document.body.classList.toggle('light');
  control.setAttribute('aria-pressed', String(on));
  control.textContent = on ? '어두운 바탕 보기' : '밝은 바탕 보기';
});
document.body.dataset.ready = 'true';
