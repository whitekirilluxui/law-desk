// Кнопка «Наверх»: появляется, когда страницу прокрутили дальше полутора экранов.
const btn = document.querySelector<HTMLElement>('.to-top');
if (btn) {
  const update = () => btn.classList.toggle('is-visible', scrollY > innerHeight * 1.5);
  addEventListener('scroll', update, { passive: true });
  update();
  btn.addEventListener('click', () => {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  });
}
