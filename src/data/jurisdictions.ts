/**
 * Юрисдикции. Фильтр на главной отбирает по ним нормы и приложения.
 * party/legal — подписи полей в шапке приложения: в РФ разбираем кредиты, в ЕС — криптоуслуги.
 */
export type JurId = 'ru' | 'eu' | 'uk' | 'uz';

export const JURS: Record<JurId, { name: string; short: string; party: string; legal: string; checked: string }> = {
  ru: { name: 'Россия', short: 'РФ', party: 'Кредитор', legal: 'По закону', checked: 'Нормы сверены 21.10.2026' },
  eu: { name: 'Евросоюз', short: 'ЕС', party: 'Провайдер', legal: 'Лицензия', checked: 'Нормы по обзору на 10.12.2026' },
  uk: { name: 'Великобритания', short: 'UK', party: 'Кредитор', legal: 'Лицензия', checked: '' },
  uz: { name: 'Узбекистан', short: 'UZ', party: 'Продавец', legal: 'По закону', checked: '' },
};

export const JUR_IDS = Object.keys(JURS) as JurId[];
