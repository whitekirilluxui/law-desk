// Превью приложения на главной: экраны листаются сами, под ними — пагинация.
// Пауза при наведении и когда карточка вне экрана; при reduced motion — только вручную (точки).
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
document.querySelectorAll<HTMLElement>('[data-carousel]').forEach((root) => {
  const track = root.querySelector<HTMLElement>('.carousel__track')!;
  const slides = [...track.children] as HTMLElement[];
  const dots = [...root.querySelectorAll<HTMLButtonElement>('.carousel__dot')];
  let i = 0;
  let paused = false;
  let visible = false;
  const go = (n: number) => {
    i = (n + slides.length) % slides.length;
    track.style.transform = `translateX(${-100 * i}%)`;
    dots.forEach((d, k) => d.setAttribute('aria-current', String(k === i)));
  };
  dots.forEach((d, k) =>
    d.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      go(k);
    }),
  );
  root.addEventListener('pointerenter', () => (paused = true));
  root.addEventListener('pointerleave', () => (paused = false));
  new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(root);
  go(0);
  if (!reduce) {
    const delay = 2600 + Number(root.dataset.offset ?? 0);
    setInterval(() => {
      if (!paused && visible && !document.hidden) go(i + 1);
    }, delay);
  }
});
