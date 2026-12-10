// Кнопка «Скопировать» у команды для агента: [data-copy="текст"]
document.querySelectorAll<HTMLButtonElement>('[data-copy]').forEach((b) => {
  const label = b.querySelector('.btn__text');
  b.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(b.dataset.copy!);
      if (label) {
        const old = label.textContent;
        label.textContent = 'Скопировано';
        setTimeout(() => (label.textContent = old), 1500);
      }
    } catch {}
  });
});
