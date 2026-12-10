/**
 * Общий фильтр по стране на главной: отбирает нормы и приложения.
 * Выбор хранится в адресе (?jur=eu) и в localStorage, чтобы вернуться к нему.
 */
const KEY = 'law-desk:jur';
const root = document.querySelector<HTMLElement>('[data-jur-filter]');

if (root) {
  const buttons = [...root.querySelectorAll<HTMLButtonElement>('button[data-jur]')];
  const items = [...document.querySelectorAll<HTMLElement>('li[data-jur]')];
  const count = document.querySelector<HTMLElement>('[data-norm-count]');
  const valid = new Set(buttons.map((b) => b.dataset.jur));

  const plural = (n: number, one: string, few: string, many: string) => {
    const m10 = n % 10, m100 = n % 100;
    return m10 === 1 && m100 !== 11 ? one : m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14) ? few : many;
  };

  const apply = (jur: string, save = true) => {
    if (!valid.has(jur)) jur = 'all';
    buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.jur === jur)));
    items.forEach((li) => li.classList.toggle('is-filtered-out', jur !== 'all' && li.dataset.jur !== jur));
    const norms = items.filter((li) => li.dataset.law && !li.classList.contains('is-filtered-out'));
    const laws = new Set(norms.map((li) => li.dataset.law)).size;
    if (count) count.textContent = `${norms.length} ${plural(norms.length, 'норма', 'нормы', 'норм')} · ${laws} ${plural(laws, 'закон', 'закона', 'законов')}`;
    document.querySelector('.norms')?.scrollTo({ left: 0 });
    if (!save) return;
    try { localStorage.setItem(KEY, jur); } catch {}
    const url = new URL(location.href);
    if (jur === 'all') url.searchParams.delete('jur');
    else url.searchParams.set('jur', jur);
    history.replaceState(null, '', url);
  };

  buttons.forEach((b) => b.addEventListener('click', () => apply(b.dataset.jur ?? 'all')));

  let initial = new URL(location.href).searchParams.get('jur');
  if (!initial) {
    try { initial = localStorage.getItem(KEY); } catch {}
  }
  apply(initial ?? 'all', Boolean(initial));
}
