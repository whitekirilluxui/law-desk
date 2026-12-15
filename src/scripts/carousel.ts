// Превью приложения: экраны сменяют друг друга сами, под ними — пагинация. Наведение на точку открывает её экран.
// Автолистание стоит на паузе при наведении и вне экрана; при reduced motion автолистания нет.
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
document.querySelectorAll<HTMLElement>('[data-carousel]').forEach((root) => {
  const imgs = [...root.querySelectorAll<HTMLImageElement>('.carousel__track img')];
  const dots = [...root.querySelectorAll<HTMLElement>('.dot')];
  if (imgs.length < 2) return;
  let i = 0;
  let paused = false;
  let visible = false;
  imgs[0].classList.add('is-active');
  const go = (n: number) => {
    n = (n + imgs.length) % imgs.length;
    if (n === i) return;
    const prev = imgs[i];
    imgs.forEach((im) => im.classList.remove('is-prev'));
    prev.classList.remove('is-active');
    prev.classList.add('is-prev');
    // перезапуск анимации появления у нового экрана
    const next = imgs[n];
    next.classList.remove('is-active');
    void next.offsetWidth;
    next.classList.add('is-active', 'was-moved');
    i = n;
    dots.forEach((d, k) => d.classList.toggle('is-active', k === i));
    window.setTimeout(() => prev.classList.remove('is-prev'), 400);
  };
  root.addEventListener('pointerenter', () => (paused = true));
  root.addEventListener('pointerleave', () => (paused = false));
  dots.forEach((d, k) => d.addEventListener('pointerenter', () => go(k)));
  new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(root);
  if (!reduce) {
    const delay = 2800 + Number(root.dataset.offset ?? 0);
    setInterval(() => {
      if (!paused && visible && !document.hidden) go(i + 1);
    }, delay);
  }
});
