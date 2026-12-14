/**
 * Галерея проектов в подвале — как на skoup.ru: лента едет влево вместе со скроллом страницы.
 * Общая пружина догоняет цель, каждая карточка догоняет общую со своей жёсткостью (первые — быстрее),
 * поэтому лента слегка «растягивается». Невысокие карточки ещё чуть смещаются по вертикали — параллакс.
 * При «уменьшить движение» — обычная горизонтальная прокрутка.
 */
const SPEED = 0.7; // пикселей ленты на пиксель скролла
const MAIN = 0.12; // доля пути за кадр 60 Гц: общая пружина
const ITEM: [number, number] = [0.22, 0.08]; // первая и последняя карточка
const DAMPING = 0.9;
const SPREAD = 180; // насколько карточка может отстать от ленты, px
const PARALLAX = 0.1;

type Spring = { x: number; v: number; k: number; c: number };
const spring = (fraction: number, x: number): Spring => {
  const w = 3 / (-16.67 / Math.log(1 - fraction) / 1000);
  return { x, v: 0, k: w * w, c: 2 * DAMPING * w };
};
const step = (s: Spring, target: number, dt: number) => {
  // полунеявный Эйлер с подшагами — стабилен при любой частоте кадров
  const n = Math.ceil(dt / 0.004);
  const h = dt / n;
  for (let i = 0; i < n; i++) {
    s.v += (-s.k * (s.x - target) - s.c * s.v) * h;
    s.x += s.v * h;
  }
};
const settled = (s: Spring, target: number) => Math.abs(s.x - target) < 0.05 && Math.abs(s.v) < 0.05;

function drift(root: HTMLElement) {
  const track = root.querySelector<HTMLElement>('.shots__track');
  const items = [...root.querySelectorAll<HTMLElement>('.shots__item')];
  if (!track || !items.length) return;
  root.classList.add('is-drifting');

  const heights = items.map((el) => parseFloat(el.style.getPropertyValue('--h')) || 0);
  const maxH = Math.max(...heights);
  const lift = heights.map((h) => PARALLAX * (1 - h / maxH));

  const target = () => {
    const r = root.getBoundingClientRect();
    const pad = parseFloat(getComputedStyle(root).paddingLeft) || 0;
    const max = Math.max(0, track.scrollWidth - (root.clientWidth - pad));
    return -Math.min(max, Math.max(0, innerHeight - r.top) * SPEED);
  };

  const start = target();
  const main = spring(MAIN, start);
  const each = items.map((_, i) => spring(ITEM[0] + ((ITEM[1] - ITEM[0]) * i) / Math.max(1, items.length - 1), start));

  let goal = start;
  let raf = 0;
  let last = 0;

  const paint = () => {
    const r = root.getBoundingClientRect();
    const offset = r.top + r.height / 2 - innerHeight / 2;
    items.forEach((el, i) => {
      const x = Math.min(main.x + SPREAD, Math.max(main.x - SPREAD, each[i].x));
      el.style.translate = `${x.toFixed(2)}px ${(offset * lift[i]).toFixed(2)}px`;
    });
  };

  const frame = (t: number) => {
    const dt = Math.min(0.064, last ? (t - last) / 1000 : 1 / 60);
    last = t;
    step(main, goal, dt);
    each.forEach((s) => step(s, main.x, dt));
    paint();
    if (settled(main, goal) && each.every((s) => settled(s, main.x))) {
      raf = 0;
      last = 0;
      return;
    }
    raf = requestAnimationFrame(frame);
  };

  const kick = () => {
    goal = target();
    if (!raf) raf = requestAnimationFrame(frame);
    else paint();
  };

  addEventListener('scroll', kick, { passive: true });
  addEventListener('resize', kick);
  paint();
}

const root = document.querySelector<HTMLElement>('[data-shots]');
if (root && matchMedia('(prefers-reduced-motion: no-preference)').matches) {
  // запускаем, когда подвал близко, чтобы не считать пружины на всей странице
  const io = new IntersectionObserver(
    (entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        io.disconnect();
        drift(root);
      }
    },
    { rootMargin: '100% 0px' },
  );
  io.observe(root);
}
