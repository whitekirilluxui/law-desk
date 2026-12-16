/**
 * Юрисдикции. Фильтр на главной отбирает по ним нормы и приложения.
 * party/legal — подписи полей в шапке приложения: в РФ разбираем кредиты.
 */
export type JurId = 'ru' | 'uz';

export const JURS: Record<JurId, { name: string; short: string; party: string; legal: string; checked: string }> = {
  ru: { name: 'Россия', short: 'РФ', party: 'Кредитор', legal: 'По закону', checked: 'Нормы сверены 14.12.2026' },
  uz: { name: 'Узбекистан', short: 'UZ', party: 'Продавец', legal: 'По закону', checked: '' },
};

export const JUR_IDS = Object.keys(JURS) as JurId[];
