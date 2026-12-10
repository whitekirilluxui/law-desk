// Лента карточек: мышью можно зажать и протащить вбок. После перетаскивания клик по карточке не срабатывает.
// Тач и тачпад — нативная прокрутка.
document.querySelectorAll<HTMLElement>('[data-drag-scroll]').forEach((el) => {
  let startX = 0;
  let startLeft = 0;
  let down = false;
  let moved = false;
  el.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    down = true;
    moved = false;
    startX = e.clientX;
    startLeft = el.scrollLeft;
  });
  window.addEventListener('pointermove', (e) => {
    if (!down) return;
    const dx = e.clientX - startX;
    if (!moved && Math.abs(dx) > 5) {
      moved = true;
      el.classList.add('is-dragging');
    }
    if (moved) el.scrollLeft = startLeft - dx;
  });
  window.addEventListener('pointerup', () => {
    if (!down) return;
    down = false;
    el.classList.remove('is-dragging');
  });
  el.addEventListener('click', (e) => {
    if (moved) {
      e.preventDefault();
      e.stopPropagation();
      moved = false;
    }
  }, true);
  el.addEventListener('dragstart', (e) => e.preventDefault());
});
