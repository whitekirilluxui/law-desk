/**
 * Поведение интерфейса. Анимации — CSS-переходы и пружина из токенов (--spring); здесь только состояния.
 */
import './carousel';
import './drag-scroll';
import './shots';

const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s);
const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => [...r.querySelectorAll<T>(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
let spyRefresh = () => {};

/* ——— Табы: плашка активного таба переезжает пружиной ——— */
const placePill = (root: HTMLElement, instant = false) => {
  const pill = $('.tabs__pill', root);
  const active = $('.tab.is-active', root);
  if (!pill || !active) return;
  if (instant) pill.style.transition = 'none';
  pill.style.width = `${active.offsetWidth}px`;
  pill.style.transform = `translateX(${active.offsetLeft - 4}px)`;
  pill.style.opacity = '1';
  if (instant) requestAnimationFrame(() => (pill.style.transition = ''));
};
const setTab = (root: HTMLElement, id: string) => {
  $$('.tab', root).forEach((t) => {
    const on = t.dataset.tab === id;
    t.classList.toggle('is-active', on);
    t.setAttribute('aria-selected', String(on));
  });
  if (root.hasAttribute('data-collapse-tabs')) {
    // ширины табов меняются пружиной: плашка идёт за активным табом кадр за кадром
    const end = performance.now() + 700;
    const tick = () => {
      placePill(root, true);
      if (performance.now() < end) requestAnimationFrame(tick);
    };
    tick();
    return;
  }
  placePill(root);
};
$$('[data-tabs]').forEach((root) => {
  placePill(root, true);
  new ResizeObserver(() => placePill(root, true)).observe(root);
});
document.fonts?.ready.then(() => $$('[data-tabs]').forEach((r) => placePill(r, true)));

/* ——— Разбор приложения: вкладки «Разбор» / «Экраны» ——— */
const appTabs = $('[data-tabs="app"]');
const showPanel = (id: string, push = true) => {
  if (!appTabs) return;
  setTab(appTabs, id);
  $$('[data-panel]').forEach((p) => {
    const on = p.dataset.panel === id;
    p.hidden = !on;
    if (on) p.classList.add('is-entering'), requestAnimationFrame(() => requestAnimationFrame(() => p.classList.remove('is-entering')));
  });
  if (push) history.replaceState(null, '', id === 'screens' ? '#screens' : location.pathname);
  spyRefresh();
};
appTabs?.addEventListener('click', (e) => {
  const t = (e.target as HTMLElement).closest<HTMLElement>('.tab');
  if (t?.dataset.tab) showPanel(t.dataset.tab);
});
if (appTabs && location.hash === '#screens') showPanel('screens', false);

/* ——— Главная: фильтр по стране и поиск ——— */
const jurTabs = $('[data-tabs="jur"]');
const lawList = $('[data-law-list]');
let jur = 'all';
let query = '';
const applyFilter = () => {
  let shown = 0;
  $$('.law-card', lawList ?? document).forEach((c) => {
    const ok = (jur === 'all' || c.dataset.jur === jur) && (!query || (c.dataset.text ?? '').includes(query));
    c.hidden = !ok;
    if (ok) shown++;
  });
  $$('.app-card').forEach((c) => (c.hidden = jur !== 'all' && c.dataset.jur !== jur));
  const empty = $('[data-law-empty]');
  if (empty) empty.hidden = shown > 0;
  lawList?.scrollTo({ left: 0, behavior: reduce ? 'auto' : 'smooth' });
};
jurTabs?.addEventListener('click', (e) => {
  const t = (e.target as HTMLElement).closest<HTMLElement>('.tab');
  if (!t?.dataset.tab) return;
  jur = t.dataset.tab;
  setTab(jurTabs, jur);
  applyFilter();
});
const search = $('[data-search]');
const searchInput = $<HTMLInputElement>('[data-search-input]');
$('[data-search-toggle]')?.addEventListener('click', () => {
  const open = !search!.classList.contains('is-open');
  search!.classList.toggle('is-open', open);
  $('[data-search-toggle]')!.setAttribute('aria-expanded', String(open));
  if (open) searchInput?.focus();
  else {
    searchInput!.value = '';
    query = '';
    applyFilter();
  }
});
searchInput?.addEventListener('input', () => {
  query = searchInput.value.trim().toLowerCase();
  applyFilter();
});
searchInput?.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') $('[data-search-toggle]')?.click();
});

/* ——— Модалки: методика ——— */
const openModal = (d: HTMLDialogElement) => {
  d.showModal();
  d.focus();
  document.documentElement.classList.add('is-locked');
};
const closeModal = (d: HTMLDialogElement) => {
  if (!d.open || d.classList.contains('is-closing')) return;
  d.classList.add('is-closing');
  const done = () => {
    d.classList.remove('is-closing');
    d.close();
    document.documentElement.classList.remove('is-locked');
  };
  if (reduce) done();
  else setTimeout(done, 200);
};
const method = $<HTMLDialogElement>('[data-method]');
document.addEventListener('click', (e) => {
  const t = e.target as HTMLElement;
  if (t.closest('[data-method-open]') && method) {
    e.preventDefault();
    openModal(method);
  }
});
$$<HTMLDialogElement>('dialog').forEach((d) => {
  d.addEventListener('cancel', (e) => {
    e.preventDefault();
    closeModal(d);
  });
  d.addEventListener('click', (e) => {
    const t = e.target as HTMLElement;
    if (t === d || t.closest('[data-modal-close]')) closeModal(d);
  });
});

/* ——— «Как мы снимали?»: свернуть и развернуть ——— */
$$('[data-collapse]').forEach((root) => {
  const btn = $('[data-collapse-toggle]', root)!;
  btn.addEventListener('click', () => {
    const open = btn.getAttribute('aria-expanded') !== 'true';
    btn.setAttribute('aria-expanded', String(open));
    btn.setAttribute('aria-label', open ? 'Свернуть' : 'Развернуть');
    root.classList.toggle('is-collapsed', !open);
  });
});

/* ——— Оглавление: текущий пункт подсвечен ——— */
{
  const links = $$<HTMLAnchorElement>('[data-spy-link]');
  const targets = () => links.map((l) => document.getElementById(l.dataset.spyLink!)).filter((t): t is HTMLElement => !!t && t.offsetParent !== null);
  const update = () => {
    const list = targets();
    let current = list[0]?.id;
    for (const t of list) if (t.getBoundingClientRect().top < innerHeight * 0.35) current = t.id;
    let cur: HTMLAnchorElement | undefined;
    links.forEach((l) => {
      const on = l.dataset.spyLink === current;
      l.classList.toggle('is-current', on);
      if (on) cur = l;
    });
    // активный пункт остаётся на виду внутри прокручиваемого оглавления
    const area = cur?.closest<HTMLElement>('[data-scroll]');
    if (cur && area && cur.offsetParent !== null) {
      const a = area.getBoundingClientRect();
      const r = cur.getBoundingClientRect();
      const pad = 48;
      if (r.top < a.top + pad) area.scrollBy({ top: r.top - a.top - pad, behavior: reduce ? 'auto' : 'smooth' });
      else if (r.bottom > a.bottom - pad) area.scrollBy({ top: r.bottom - a.bottom + pad, behavior: reduce ? 'auto' : 'smooth' });
    }
  };
  spyRefresh = update;
  let raf = 0;
  addEventListener('scroll', () => {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(update);
  }, { passive: true });
  update();
}

/* ——— Находка: миниатюры переключают экран ——— */
$$('[data-gallery]').forEach((g) => {
  const caption = $('[data-gallery-caption]', g)!;
  const open = $('.gallery__screen', g)!;
  $$('[data-thumb]', g).forEach((t) => {
    const pick = () => {
      const id = t.dataset.thumb!;
      $$('[data-thumb]', g).forEach((x) => {
        x.classList.toggle('is-active', x === t);
        x.setAttribute('aria-selected', String(x === t));
      });
      $$('[data-shot-img]', g).forEach((img) => img.classList.toggle('is-active', img.dataset.shotImg === id));
      caption.textContent = t.dataset.caption ?? '';
      open.dataset.open = id;
    };
    t.addEventListener('click', pick);
    // на устройствах с мышью экран меняется по наведению на миниатюру
    t.addEventListener('pointerenter', (e) => {
      if (e.pointerType === 'mouse') pick();
    });
  });
});

/* ——— Вкладка «Экраны»: прогоны ——— */
const shots = $('[data-screens]');
const pluralScreens = (n: number) => {
  const m10 = n % 10, m100 = n % 100;
  return `${n} ${m10 === 1 && m100 !== 11 ? 'экран' : m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14) ? 'экрана' : 'экранов'}`;
};
const applyRun = (run: string) => {
  if (!shots) return;
  $$('.chip', shots).forEach((c) => {
    const on = c.dataset.run === run;
    c.classList.toggle('is-active', on);
    c.setAttribute('aria-pressed', String(on));
  });
  $$('[data-scenario]', shots).forEach((sc) => {
    let n = 0;
    $$('[data-shot]', sc).forEach((s) => {
      const ok = run === 'latest' ? s.dataset.latest === 'true' : s.dataset.group === run;
      s.hidden = !ok;
      if (ok) n++;
    });
    sc.hidden = n === 0;
    $('[data-count]', sc)!.textContent = pluralScreens(n);
    const link = $(`[data-link-scenario="${sc.dataset.scenario}"]`);
    if (link) {
      link.hidden = n === 0;
      $('[data-count-short]', link)!.textContent = String(n);
    }
  });
  spyRefresh();
};
shots?.addEventListener('click', (e) => {
  const c = (e.target as HTMLElement).closest<HTMLElement>('.chip');
  if (c?.dataset.run) applyRun(c.dataset.run);
});
applyRun('latest');

/* ——— Просмотр экрана на весь экран ——— */
const viewer = $<HTMLDialogElement>('[data-viewer]');
const viewerData: Record<string, { c: string; m: string; f: string | null }> = JSON.parse($('[data-viewer-data]')?.textContent || '{}');
let list: string[] = [];
let index = 0;
let fromScreens = false; // «В разборе» показываем только при просмотре со вкладки «Экраны»
const vImg = $<HTMLImageElement>('[data-viewer-img]');
const render = (dir = 0) => {
  const id = list[index];
  const d = viewerData[id];
  if (!d || !vImg) return;
  const screen = vImg.parentElement!;
  screen.classList.remove('is-next', 'is-prev');
  if (dir && !reduce) {
    void screen.offsetWidth;
    screen.classList.add(dir > 0 ? 'is-next' : 'is-prev');
  }
  vImg.src = `/screens/${id}.webp`;
  vImg.alt = d.c;
  $('[data-viewer-caption]')!.textContent = d.c;
  $('[data-viewer-meta]')!.textContent = d.m;
  $('[data-viewer-counter]')!.textContent = `${index + 1} / ${list.length}`;
  $$('[data-viewer-review]').forEach((el) => (el.hidden = !(d.f && fromScreens)));
  const link = $<HTMLAnchorElement>('a[data-viewer-review]');
  if (link && d.f) link.href = `#${d.f}`;
  $<HTMLButtonElement>('[data-viewer-prev]')!.disabled = index === 0;
  $<HTMLButtonElement>('[data-viewer-next]')!.disabled = index === list.length - 1;
};
const go = (n: number) => {
  if (n < 0 || n >= list.length || n === index) return;
  const dir = n > index ? 1 : -1;
  index = n;
  render(dir);
};
document.addEventListener('click', (e) => {
  const t = (e.target as HTMLElement).closest<HTMLElement>('[data-open]');
  if (!t || !viewer) return;
  const id = t.dataset.open!;
  const scenario = t.closest('[data-scenario]');
  const gallery = t.closest('[data-gallery]');
  fromScreens = !!scenario;
  if (scenario) list = $$('[data-shot]', scenario).filter((s) => !s.hidden).map((s) => s.dataset.shot!);
  else if (gallery) list = $$('[data-shot-img]', gallery).map((s) => s.dataset.shotImg!);
  else list = [id];
  index = Math.max(0, list.indexOf(id));
  render();
  openModal(viewer);
});
$('[data-viewer-prev]')?.addEventListener('click', () => go(index - 1));
$('[data-viewer-next]')?.addEventListener('click', () => go(index + 1));
$('[data-viewer-close]')?.addEventListener('click', () => viewer && closeModal(viewer));
viewer?.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowLeft') go(index - 1);
  if (e.key === 'ArrowRight') go(index + 1);
});
$('a[data-viewer-review]')?.addEventListener('click', (e) => {
  e.preventDefault();
  const id = (e.currentTarget as HTMLAnchorElement).getAttribute('href')!.slice(1);
  if (viewer) closeModal(viewer);
  showPanel('analysis');
  setTimeout(() => {
    const el = document.getElementById(id);
    el?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    el?.classList.add('is-flash');
    setTimeout(() => el?.classList.remove('is-flash'), 1200);
  }, reduce ? 0 : 220);
});

/* ——— Тег сценария в находке ведёт к сценарию на вкладке «Экраны» ——— */
document.addEventListener('click', (e) => {
  const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('[data-scenario-link]');
  if (!a) return;
  e.preventDefault();
  let el = document.getElementById(a.hash.slice(1));
  showPanel('screens');
  if (el?.hidden) el = $('[data-scenario]:not([hidden])');
  setTimeout(() => {
    el?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    el?.classList.add('is-flash');
    setTimeout(() => el?.classList.remove('is-flash'), 1200);
  }, reduce ? 0 : 220);
});

/* ——— Ссылки на находки из сводки: короткая подсветка ——— */
$$<HTMLAnchorElement>('.action').forEach((a) =>
  a.addEventListener('click', () => {
    const el = document.getElementById(a.hash.slice(1));
    setTimeout(() => {
      el?.classList.add('is-flash');
      setTimeout(() => el?.classList.remove('is-flash'), 1200);
    }, 400);
  }),
);

/* ——— Оглавление: внутренний скролл с контролом, который появляется при наведении ——— */
document.querySelectorAll<HTMLElement>('.sidebar__card').forEach((card) => {
  const area = card.querySelector<HTMLElement>('[data-scroll]');
  if (!area) return;
  const bar = document.createElement('div');
  bar.className = 'scrollbar';
  bar.setAttribute('aria-hidden', 'true');
  const thumb = document.createElement('div');
  thumb.className = 'scrollbar__thumb';
  bar.append(thumb);
  card.append(bar);
  let hideTimer = 0;
  const update = () => {
    const { scrollHeight, clientHeight, scrollTop } = area;
    const scrollable = scrollHeight > clientHeight + 1;
    card.classList.toggle('is-scrollable', scrollable);
    if (!scrollable) return;
    const track = bar.clientHeight;
    const h = Math.min(56, Math.max(28, (clientHeight / scrollHeight) * track));
    const y = (scrollTop / (scrollHeight - clientHeight)) * (track - h);
    thumb.style.height = `${h}px`;
    thumb.style.transform = `translateY(${y}px)`;
  };
  area.addEventListener('scroll', () => {
    update();
    card.classList.add('is-scrolling');
    clearTimeout(hideTimer);
    hideTimer = window.setTimeout(() => card.classList.remove('is-scrolling'), 700);
  }, { passive: true });
  card.addEventListener('pointerenter', update);
  new ResizeObserver(update).observe(area);
  update();
});

/* ——— Шапка закреплена; при прокрутке получает фон страницы ——— */
{
  const header = $('.header');
  const tick = () => header?.classList.toggle('is-scrolled', scrollY > 4);
  addEventListener('scroll', tick, { passive: true });
  tick();
}

/* ——— Крошки: если на приложение пришли со страницы закона — LAB / закон / приложение ——— */
document.addEventListener('click', (e) => {
  const a = (e.target as HTMLElement).closest<HTMLElement>('[data-from-law]');
  if (!a) return;
  try { sessionStorage.setItem('lab:law', JSON.stringify({ href: location.pathname, label: a.dataset.fromLaw })); } catch {}
});
{
  const link = $('[data-law-link]') as HTMLAnchorElement | null;
  if (link) {
    try {
      const ref = document.referrer ? new URL(document.referrer) : null;
      const saved = JSON.parse(sessionStorage.getItem('lab:law') ?? 'null');
      if (ref && ref.origin === location.origin && ref.pathname.startsWith('/laws/') && saved?.href === ref.pathname) {
        link.href = saved.href;
        link.textContent = saved.label;
        $$('[data-law-crumb]').forEach((el) => (el.hidden = false));
      }
    } catch {}
  }
}
