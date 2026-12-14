/**
 * Связки между законами, нормами и приложениями. Страницы берут данные отсюда, чтобы считать одинаково везде.
 */
import { APPS, FLOWS, appFlows, usedScreens, type App, type FlowId, type Finding } from './apps';
import { NORMS, LAWS, LAW_IDS, type LawId } from './norms';

const normLaw = new Map(NORMS.map((n) => [n.id, n.law]));

/** Находки приложения по закону */
export const findingsByLaw = (app: App, law: LawId): Finding[] =>
  app.findings.filter((f) => f.norms.some((id) => normLaw.get(id) === law));

/** Приложения, у которых есть находки по закону */
export const appsByLaw = (law: LawId) => APPS.filter((a) => findingsByLaw(a, law).length > 0);

/** Законы, по которым разобрано приложение, — в порядке LAW_IDS */
export const lawsOfApp = (app: App): LawId[] => {
  const s = new Set(app.findings.flatMap((f) => f.norms.map((n) => normLaw.get(n)!)));
  return LAW_IDS.filter((l) => s.has(l));
};

/** Законы с хотя бы одной нормой */
export const LAWS_IN_USE = LAW_IDS.filter((l) => NORMS.some((n) => n.law === l));
/** Регуляции в плане: разборов пока нет */
export const LAWS_PLANNED = LAW_IDS.filter((l) => LAWS[l].planned);

/** Последняя дата из строки прогона: «15–16.10.2026» → «16.10.2026» */
const lastDate = (d: string) => {
  const m = d.match(/(\d{1,2})\.(\d{2})\.(\d{4})\s*$/);
  if (m) return `${m[1].padStart(2, '0')}.${m[2]}.${m[3]}`;
  return d;
};
const dateKey = (d: string) => {
  const [dd, mm, yy] = lastDate(d).split('.');
  return Number(`${yy}${mm}${dd}`);
};

/** Дата обновления разбора — последний прогон */
export const updatedAt = (app: App) => lastDate([...app.runs].sort((a, b) => dateKey(b.date) - dateKey(a.date))[0]?.date ?? '');

/**
 * Прогоны для переключателя на вкладке «Экраны»: объединяем по версии, новые — первыми.
 * Без версии каждый прогон — свой чип с датой.
 */
export const runGroups = (app: App) => {
  const groups: { key: string; label: string; caption: string; runs: number[]; sort: number }[] = [];
  app.runs.forEach((r, i) => {
    const key = r.version ?? `run-${i}`;
    let g = groups.find((x) => x.key === key);
    if (!g) {
      g = { key, label: r.version ?? lastDate(r.date), caption: '', runs: [], sort: 0 };
      groups.push(g);
    }
    g.runs.push(i);
    g.sort = Math.max(g.sort, dateKey(r.date));
  });
  for (const g of groups) {
    const dates = g.runs.map((i) => app.runs[i].date);
    if (!app.runs[g.runs[0]].version) g.caption = 'версия не записана';
    else if (dates.length === 1) g.caption = dates[0];
    else {
      // «08.12.2026» + «09.12.2026» → «08–09.12.2026»
      const first = dates[0].match(/^(\d{1,2})/)?.[1];
      const last = lastDate(dates[dates.length - 1]);
      g.caption = `${first}–${last}`;
    }
  }
  return groups.sort((a, b) => b.sort - a.sort);
};

/** Число версий приложения среди прогонов */
export const versionsCount = (app: App) => new Set(app.runs.map((r) => r.version).filter(Boolean)).size;

/** Подпись прогона экрана: «15–16.10.2026 · v1.26.60» */
export const runLabel = (app: App, run?: number) => {
  if (run === undefined) return app.shots;
  const r = app.runs[run];
  return r ? [r.date, r.version].filter(Boolean).join(' · ') : app.shots;
};

/** Карточка закона на главной */
export const lawCard = (law: LawId) => {
  const apps = appsByLaw(law);
  const dates = apps.map((a) => updatedAt(a)).sort((a, b) => dateKey(b) - dateKey(a));
  return {
    apps,
    findings: apps.reduce((n, a) => n + findingsByLaw(a, law).length, 0),
    screens: apps.reduce((n, a) => n + a.screens.length, 0),
    date: dates[0],
  };
};

/** Сценарии приложения с экранами — для вкладки «Экраны» */
export const scenariosOf = (app: App) =>
  appFlows(app).map((id: FlowId) => ({ id, title: FLOWS[id], screens: app.screens.filter((s) => s.flow === id) }));

export const plural = (n: number, one: string, few: string, many: string) => {
  const m10 = n % 10, m100 = n % 100;
  const w = m10 === 1 && m100 !== 11 ? one : m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14) ? few : many;
  return `${n} ${w}`;
};

export { LAWS, usedScreens };
