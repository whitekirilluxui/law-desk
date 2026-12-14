// Превью приложения: экраны листаются сами, под ними — пагинация. Пауза при наведении и вне экрана;
// при reduced motion автолистания нет.
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
document.querySelectorAll<HTMLElement>('[data-carousel]').forEach((root) => {
  const track = root.querySelector<HTMLElement>('.carousel__track')!;
  const slides = [...track.children] as HTMLElement[];
  const dots = [...root.querySelectorAll<HTMLElement>('.dot')];
  if (slides.length < 2) return;
  let i = 0;
  let paused = false;
  let visible = false;
  const go = (n: number) => {
    i = (n + slides.length) % slides.length;
    track.style.transform = `translateX(${-100 * i}%)`;
    dots.forEach((d, k) => d.classList.toggle('is-active', k === i));
  };
  root.addEventListener('pointerenter', () => (paused = true));
  root.addEventListener('pointerleave', () => (paused = false));
  new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(root);
  if (!reduce) {
    const delay = 2800 + Number(root.dataset.offset ?? 0);
    setInterval(() => {
      if (!paused && visible && !document.hidden) go(i + 1);
    }, delay);
  }
});
