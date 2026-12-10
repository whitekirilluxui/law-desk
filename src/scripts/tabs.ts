// Вкладки: [data-tabs] с кнопками [role=tab] и панелями [role=tabpanel]. Активная вкладка — в hash (#screens и т. п.).
function init(root: HTMLElement) {
  const tabs = [...root.querySelectorAll<HTMLButtonElement>('[role="tab"]')];
  const panels = tabs.map((t) => document.getElementById(t.getAttribute('aria-controls')!)!);
  const select = (i: number, push = true) => {
    tabs.forEach((t, k) => {
      const on = k === i;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      panels[k].hidden = !on;
    });
    if (push) history.replaceState(null, '', i === 0 ? location.pathname : `#${tabs[i].dataset.hash}`);
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => select(i));
    t.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      const n = (i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length;
      tabs[n].focus();
      select(n);
    });
  });
  const fromHash = tabs.findIndex((t) => `#${t.dataset.hash}` === location.hash);
  select(fromHash > 0 ? fromHash : 0, false);
}
document.querySelectorAll<HTMLElement>('[data-tabs]').forEach(init);
