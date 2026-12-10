/**
 * Ползунок страницы поверх контента, как в macOS: системная полоса скрыта,
 * тонкий серый ползунок видно только при прокрутке и при наведении к правому краю.
 * Ползунок можно тянуть мышью, по дорожке — щёлкнуть.
 */
const MIN = 40; // минимальная высота ползунка, px
const HIDE_AFTER = 900; // мс без прокрутки до исчезновения

const track = document.createElement('div');
track.className = 'page-scroll';
track.setAttribute('aria-hidden', 'true');
const thumb = document.createElement('div');
thumb.className = 'page-scroll__thumb';
track.append(thumb);
document.body.append(track);

const root = document.documentElement;
let hideTimer = 0;
let hovering = false;
let dragging = false;
let dragStartY = 0;
let dragStartScroll = 0;

const metrics = () => {
  const view = window.innerHeight;
  const full = root.scrollHeight;
  const h = Math.max(MIN, (view * view) / full);
  return { view, full, h, max: full - view, room: view - h };
};

const render = () => {
  const m = metrics();
  track.classList.toggle('is-off', m.max <= 1);
  thumb.style.height = `${m.h}px`;
  thumb.style.transform = `translateY(${m.max > 0 ? (window.scrollY / m.max) * m.room : 0}px)`;
};

const show = () => {
  track.classList.add('is-visible');
  clearTimeout(hideTimer);
  hideTimer = window.setTimeout(() => {
    if (!hovering && !dragging) track.classList.remove('is-visible');
  }, HIDE_AFTER);
};

window.addEventListener('scroll', () => { render(); show(); }, { passive: true });
window.addEventListener('resize', render);
new ResizeObserver(render).observe(document.body);

track.addEventListener('pointerenter', () => { hovering = true; render(); show(); });
track.addEventListener('pointerleave', () => { hovering = false; show(); });

thumb.addEventListener('pointerdown', (e) => {
  dragging = true;
  dragStartY = e.clientY;
  dragStartScroll = window.scrollY;
  thumb.setPointerCapture(e.pointerId);
  track.classList.add('is-dragging');
  e.preventDefault();
});
thumb.addEventListener('pointermove', (e) => {
  if (!dragging) return;
  const m = metrics();
  window.scrollTo({ top: dragStartScroll + ((e.clientY - dragStartY) / m.room) * m.max, behavior: 'instant' });
});
const stop = () => { dragging = false; track.classList.remove('is-dragging'); show(); };
thumb.addEventListener('pointerup', stop);
thumb.addEventListener('pointercancel', stop);

// щелчок по дорожке — прыжок на экран вверх или вниз
track.addEventListener('pointerdown', (e) => {
  if (e.target !== track) return;
  const r = thumb.getBoundingClientRect();
  window.scrollBy({ top: (e.clientY < r.top ? -1 : 1) * window.innerHeight * 0.9, behavior: 'smooth' });
});

render();
