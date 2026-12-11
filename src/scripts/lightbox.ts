/**
 * Экраны на весь экран: клик по экрану с data-zoom открывает просмотр.
 * Листаются экраны, видимые на странице сейчас (вкладка, фильтр), — стрелками, свайпом, клавишами.
 * В подписи — название экрана, дата съёмки и версия приложения.
 */
const box = document.createElement('div');
box.className = 'lightbox';
box.hidden = true;
box.setAttribute('role', 'dialog');
box.setAttribute('aria-modal', 'true');
box.setAttribute('aria-label', 'Экран');
box.innerHTML = `
  <button class="lightbox__close" type="button" aria-label="Закрыть">×</button>
  <button class="lightbox__nav lightbox__nav--prev" type="button" aria-label="Предыдущий экран">‹</button>
  <figure class="lightbox__figure">
    <img class="lightbox__img" alt="" />
    <figcaption class="lightbox__cap">
      <span class="lightbox__title t-body-m"></span>
      <span class="lightbox__meta t-body-xs"></span>
      <span class="lightbox__count t-caption"></span>
    </figcaption>
  </figure>
  <button class="lightbox__nav lightbox__nav--next" type="button" aria-label="Следующий экран">›</button>`;
document.body.append(box);

const img = box.querySelector<HTMLImageElement>('.lightbox__img')!;
const title = box.querySelector<HTMLElement>('.lightbox__title')!;
const meta = box.querySelector<HTMLElement>('.lightbox__meta')!;
const count = box.querySelector<HTMLElement>('.lightbox__count')!;
let list: HTMLImageElement[] = [];
let index = 0;
let opener: HTMLElement | null = null;

const visible = () => {
  const seen = new Set<string>();
  return [...document.querySelectorAll<HTMLImageElement>('img[data-zoom]')].filter((el) => {
    if (!el.offsetParent || seen.has(el.src)) return false;
    seen.add(el.src);
    return true;
  });
};

const show = (i: number) => {
  index = (i + list.length) % list.length;
  const el = list[index];
  img.src = el.currentSrc || el.src;
  img.alt = el.alt;
  title.textContent = el.dataset.caption ?? el.alt;
  meta.textContent = el.dataset.meta ?? '';
  count.textContent = `${index + 1} из ${list.length}`;
};

const open = (el: HTMLImageElement) => {
  list = visible();
  opener = el;
  show(Math.max(0, list.findIndex((x) => x.src === el.src)));
  box.hidden = false;
  document.documentElement.classList.add('is-locked');
  box.querySelector<HTMLButtonElement>('.lightbox__close')!.focus();
};
const close = () => {
  box.hidden = true;
  document.documentElement.classList.remove('is-locked');
  opener?.focus();
};

document.addEventListener('click', (e) => {
  const el = (e.target as HTMLElement).closest<HTMLImageElement>('img[data-zoom]');
  if (!el) return;
  e.preventDefault();
  open(el);
});
document.addEventListener('keydown', (e) => {
  const el = document.activeElement as HTMLElement | null;
  if (box.hidden && (e.key === 'Enter' || e.key === ' ') && el?.matches('img[data-zoom]')) {
    e.preventDefault();
    open(el as HTMLImageElement);
    return;
  }
  if (box.hidden) return;
  if (e.key === 'Escape') close();
  if (e.key === 'ArrowLeft') show(index - 1);
  if (e.key === 'ArrowRight') show(index + 1);
});
box.querySelector('.lightbox__close')!.addEventListener('click', close);
box.querySelector('.lightbox__nav--prev')!.addEventListener('click', () => show(index - 1));
box.querySelector('.lightbox__nav--next')!.addEventListener('click', () => show(index + 1));
box.addEventListener('click', (e) => { if (e.target === box) close(); });

let startX = 0;
box.addEventListener('touchstart', (e) => { startX = e.touches[0].clientX; }, { passive: true });
box.addEventListener('touchend', (e) => {
  const dx = e.changedTouches[0].clientX - startX;
  if (Math.abs(dx) > 48) show(index + (dx < 0 ? 1 : -1));
});
