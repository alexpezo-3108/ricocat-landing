// Mobile: el sticker "Familia desde el primer día" va montado sobre la esquina de la foto; en desktop, junto al texto.
export function initAdoptSticker() {
  const sticker = document.querySelector('.adopt__sticker'), photo = document.querySelector('.adopt__photo'), content = document.querySelector('.adopt__content');
  if (!sticker || !photo || !content) return;
  const mq = matchMedia('(max-width: 47.99em)');
  const place = () => { if (mq.matches) { if (sticker.parentElement !== photo) photo.append(sticker); } else if (sticker.parentElement !== content) content.prepend(sticker); };
  place(); mq.addEventListener('change', place);
}
