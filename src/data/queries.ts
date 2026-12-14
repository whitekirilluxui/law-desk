/**
 * Связки между законами, нормами, приложениями и сценариями.
 * Страницы берут данные отсюда, чтобы считать одинаково везде.
 */
import { APPS, FLOWS, type App, type FlowId, type Finding } from './apps';
import { NORMS, LAWS, LAW_IDS, type LawId } from './norms';
import type { JurId } from './jurisdictions';

const normLaw = new Map(NORMS.map((n) => [n.id, n.law]));

/** Находки приложения по закону */
export const findingsByLaw = (app: App, law: LawId): Finding[] =>
  app.findings.filter((f) => f.norms.some((id) => normLaw.get(id) === law));

/** Приложения, у которых есть находки по закону */
export const appsByLaw = (law: LawId) => APPS.filter((a) => findingsByLaw(a, law).length > 0);

/** Находки приложения по норме */
export const findingsByNorm = (app: App, normId: string) => app.findings.filter((f) => f.norms.includes(normId));

export const lawStats = (law: LawId) => {
  const apps = appsByLaw(law);
  return {
    apps,
    norms: NORMS.filter((n) => n.law === law).length,
    findings: apps.reduce((n, a) => n + findingsByLaw(a, law).length, 0),
  };
};

/** Законы с хотя бы одной нормой, в порядке LAWS */
export const LAWS_IN_USE = LAW_IDS.filter((l) => NORMS.some((n) => n.law === l));
/** Регуляции в плане: разборов пока нет */
export const LAWS_PLANNED = LAW_IDS.filter((l) => LAWS[l].planned);

/** Сценарии: флоу, у которых есть экраны хотя бы у одного приложения */
export const SCENARIOS = (Object.keys(FLOWS) as FlowId[])
  .filter((id) => id !== 'other')
  .map((id) => {
    const apps = APPS.filter((a) => a.screens.some((s) => s.flow === id));
    const screens = apps.reduce((n, a) => n + a.screens.filter((s) => s.flow === id).length, 0);
    return { id, title: FLOWS[id], apps, screens, jur: (apps[0]?.jur ?? 'ru') as JurId };
  })
  .filter((s) => s.apps.length > 0);

export const screensOf = (app: App, flow: FlowId) => app.screens.filter((s) => s.flow === flow);

/** Подпись прогона: «15.10.2026 · v1.26.60» */
export const runLabel = (app: App, run?: number) => {
  if (run === undefined) return app.shots;
  const r = app.runs[run];
  return r ? [r.date, r.version].filter(Boolean).join(' · ') : app.shots;
};

export const TOTALS = {
  laws: LAWS_IN_USE.length,
  scenarios: SCENARIOS.length,
  screens: APPS.reduce((n, a) => n + a.screens.length, 0),
  findings: APPS.reduce((n, a) => n + a.findings.length, 0),
  apps: APPS.length,
};

export { LAWS };
