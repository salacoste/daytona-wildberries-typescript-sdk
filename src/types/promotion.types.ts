/**
 * Hand-maintained TypeScript types for promotion module
 * OpenAPI reference: wildberries_api_doc/08-promotion.yaml
 *
 * Protected from SDK generator writes.
 *
 * Original generation: 2025-12-25T16:51:03.204Z
 */

/**
 * Ошибка `400` в схеме WB `400Response` — объект с текстом ошибки.
 *
 * В спецификации WB есть вторая схема с похожим именем — `response400` (пять обязательных
 * полей `detail` / `origin` / `request_id` / `status` / `title`). Её форма совпадает с
 * {@link StandardizedBatchError} — используйте этот тип. До task-295 обе схемы были объявлены
 * под именем `Response400`, и TypeScript сливал их в один интерфейс со всеми шестью полями.
 */
export interface Response400 {
  error?: string;
}

/**
 * Места размещения (перечисление WB `PlacementType`):
 *  - `search` — поиск
 *  - `recommendation` — рекомендации
 *  - `combined` — поиск и рекомендации
 *
 * Примечание: единственное число `recommendation` соответствует компоненту `PlacementType`
 * в WB OpenAPI etalon (08-promotion.yaml:4536-4541). Не путать с полем `placement` ответа
 * `updateBids`, которое использует множественное число `recommendations`.
 */
export type PlacementType = 'combined' | 'search' | 'recommendation';

export interface StandardizedBatchError {
  /** Детали ошибки */
  detail: string;
  /** ID внутреннего сервиса WB */
  origin: string;
  /** Уникальный ID запроса */
  request_id: string;
  /** HTTP статус-код */
  status: number;
  /** Заголовок ошибки */
  title: string;
}

/**
 * @example
```json
{
  "id": 760,
  "name": "Автомобильные товары",
  "cpm_min": 112
}
```
 */
export interface V0GetConfigCategoriesResponse {
  /** ID категории товара */
  id: number;
  /** Название категории товара */
  name: string;
  /** Минимально допустимая ставка */
  cpm_min: number;
}

export interface V0AdvertMultiBidItem {
  /** Артикул WB */
  nm: number;
  /** Ставка. Минимально допустимые ставки вы можете получить в ответе метода [получения минимальных ставок для карточек товаров](./promotion#tag/Sozdanie-kampanij/paths/~1adv~1v0~1bids~1min/post) */
  bid: number;
}

export interface V0AdvertMultibid {
  /** ID кампании */
  advert_id: number;
  /** Артикулы WB и ставки для них */
  nm_bids: V0AdvertMultiBidItem[];
}

export interface ResponseWithReturn {
  /** Размер обновлённого бюджета */
  total?: number;
  /**
   * Валюта [кабинета продавца](https://cmp.wildberries.ru/campaigns/finances) (ISO 4217, напр. 'RUB').
   */
  currency?: string;
}

export interface ResponseInfoAdvert {
  /** Дата завершения кампании */
  endTime?: string;
  /** Время создания кампании */
  createTime?: string;
  /** Время последнего изменения кампании */
  changeTime?: string;
  /** Дата последнего запуска кампании */
  startTime?: string;
  /** Название кампании */
  name?: string;
  /** Параметры кампании */
  params?: {
    /** Название предметной группы. Для кампаний в поиске и рекомендациях (**устаревшие типы кампаний**) */
    subjectName?: string;
    /** Флаг активности предметной группы: - `true` — активна - `false` — неактивна */
    active?: boolean;
    /** Временные интервалы показа кампании */
    intervals?: {
      /** Время начала показов */
      begin?: number;
      /** Время окончания показов */
      end?: number;
    }[];
    /** Текущая ставка */
    price?: number;
    /** ID меню, где размещается кампания. Для кампаний в каталоге (**устаревший тип кампании**) */
    menuId?: number;
    /** ID предметной группы, для которой создана кампания. Для кампаний в поиске и рекомендациях (**устаревшие типы кампаний** */
    subjectId?: number;
    /** ID сочетания предмета и пола. Для кампаний в карточке товара (**устаревший тип кампании**) */
    setId?: number;
    /** Сочетание предмета и пола. Для кампаний в карточке товара (**устаревший тип кампании**) */
    setName?: string;
    /** Название меню, где размещается кампания. Для кампаний в каталоге (**устаревший тип кампании**) */
    menuName?: string;
    /** Массив карточек товаров кампании */
    nms?: {
      /** Артикул WB */
      nm?: number;
      /** Состояние карточки товара: - `true` — активна - `false` — неактивна */
      active?: boolean;
    }[];
  }[];
  /** Дневной бюджет. Если не установлен, то `0` */
  dailyBudget?: number;
  /** ID кампании */
  advertId?: number;
  /** Статус кампании: - `-1` — удалена, процесс удаления будет завершён в течение 10 минут - `4` — готова к запуску - `7` — завершена - `8` — отменена - `9` — активна - `11` — на паузе */
  status?: number;
  /** Тип кампании: - `4` — кампания в каталоге (**устаревший тип**) - `5` — кампания в карточке товара (**устаревший тип**) - `6` — кампания в поиске (**устаревший тип**) - `7` — кампания в рекомендациях на главной странице (**устаревший тип**) */
  type?: number;
  /** Модель оплаты: - `cpm` — за показы */
  paymentType?: string;
  /** Активность фиксированных фраз: - `false` — не активны - `true` — активны */
  searchPluseState?: boolean;
}

export interface ResponseInfoAdvertType8 {
  /** Дата завершения кампании */
  endTime?: string;
  /** Дата создания кампании */
  createTime?: string;
  /** Дата последнего изменения кампании */
  changeTime?: string;
  /** Дата последнего запуска кампании */
  startTime?: string;
  autoParams?: {
    /** Продвигаемый предмет */
    subject?: {
      /** ID предмета */
      id?: number;
      /** Название предмета */
      name?: string;
    };
    /** Внутренняя (системная) сущность (пол + предмет) */
    sets?: {
      /** ID set */
      id?: number;
      /** Название set */
      name?: string;
    }[];
    menus?: {
      /** ID меню */
      id?: number;
      /** Название меню */
      name?: string;
    }[];
    /** Места размещения */
    active?: {
      /** Карточка товара - `false` — отключено - `true` — включено */
      carousel?: boolean;
      /** Рекомендации на главной - `false` — отключено - `true` — включено */
      recom?: boolean;
      /** Ручная ставка - `false` — отключено - `true` — включено */
      booster?: boolean;
    };
    /** Ставки карточек товаров */
    nmCPM?: {
      /** Артикул WB */
      nm?: number;
      /** Ставка */
      cpm?: number;
    }[];
    /** Артикулы WB */
    nms?: number[];
    /** Ставка, указанная при создании кампании.<br> Поле актуально только для кампаний, созданных через API. */
    cpm?: number;
  };
  /** Название кампании */
  name?: string;
  /** Не используется */
  dailyBudget?: number;
  /** ID кампании */
  advertId?: number;
  /** Статус кампании: - `-1` — удалена, процесс удаления будет завершён в течение 10 минут - `4` — готова к запуску - `7` — завершена - `8` — отменена - `9` — активна - `11` — на паузе */
  status?: number;
  /** Тип кампании: - `8` — единая ставка */
  type?: number;
  /** Модель оплаты: - `cpm` — за показы */
  paymentType?: string;
}

export interface ResponseInfoAdvertType9 {
  /** Дата завершения кампании */
  endTime?: string;
  /** Дата создания кампании */
  createTime?: string;
  /** Дата последнего изменения кампании */
  changeTime?: string;
  /** Дата последнего запуска кампании */
  startTime?: string;
  /** Активность фиксированных фраз: - `false` — не активны - `true` — активны */
  searchPluseState?: boolean;
  /** Название кампании */
  name?: string;
  unitedParams?: {
    /** Продвигаемый предмет */
    subject?: {
      /** ID предмета */
      id?: number;
      /** Название предмета */
      name?: string;
    };
    menus?: {
      /** ID меню */
      id?: number;
      /** Название меню */
      name?: string;
    }[];
    /** Артикулы WB */
    nms?: number[];
    /** Ставка в поиске */
    searchCPM?: number;
    /** Ставка в Каталоге */
    catalogCPM?: number;
  }[];
  /** Не используется */
  dailyBudget?: number;
  /** ID кампании */
  advertId?: number;
  /** Статус кампании: - `-1` — удалена, процесс удаления будет завершён в течение 10 минут - `4` — готова к запуску - `7` — завершена - `8` — отменена - `9` — активна - `11` — на паузе */
  status?: number;
  /** Тип кампании: - `9` — Ручная ставка */
  type?: number;
  /** Модель оплаты: - `cpm` — за показы */
  paymentType?: string;
  /** Ставки артикулов WB */
  auction_multibids?: {
    /** Артикул WB */
    nm?: number;
    /** Ставка */
    bid?: number;
  }[];
}

export interface ResponseAdvError1 {
  error?: string;
}

export interface PromotionsGoodsList {
  /** Артикул WB */
  id?: number;
  /** Участвует в акции: - `true` — да - `false` — нет */
  inAction?: boolean;
  /** Текущая розничная цена */
  price?: number;
  /** Валюта в формате ISO 4217 */
  currencyCode?: string;
  /** Плановая цена (цена во время акции) */
  planPrice?: number;
  /** Текущая скидка */
  discount?: number;
  /** Рекомендуемая скидка для участия в акции */
  planDiscount?: number;
}

export interface GetAuctionAdverts {
  /** Кампании */
  adverts: {
    /** ID кампании */
    id: number;
    /** Настройки товаров */
    nm_settings: AuctionAdvertNMsSettings[];
    settings: AuctionAdvertSettings;
    /** Статус кампании: - `-1` — удалена, процесс удаления будет завершён в течение 10 минут - `4` — готова к запуску - `7` — завершена - `8` — отменена - `9` — активна - `11` — на паузе */
    status: -1 | 4 | 7 | 8 | 9 | 11;
    timestamps: Timestamps;
    /** Тип ставки: `unified` — единая ставка (Type 8, управляет WB), `manual` — ручная ставка (Type 9) */
    bid_type: BidType;
  };
}

export interface AuctionAdvertNMsSettings {
  bids: AuctionAdvertBids;
  subject: AuctionAdvertSubject;
  /** Артикул WB */
  nm_id: number;
}

/**
 * Предмет
 */
export interface AuctionAdvertSubject {
  /** ID предмета */
  id: number;
  /** Название предмета */
  name: string;
}

/**
 * Ставки
 */
export interface AuctionAdvertBids {
  /** Ставка в поиске */
  search: number;
  /** Ставка в рекомендациях */
  recommendations: number;
}

/**
 * Настройки кампании
 */
export interface AuctionAdvertSettings {
  /** Тип оплаты: - `cpm` — за показы - `cpc` — за клик */
  payment_type: 'cpm' | 'cpc';
  /** Имя кампании */
  name: string;
  /** Места размещения */
  placements: {
    /** Размещение в поиске: - `false` — да - `true` — нет */
    search: boolean;
    /** Размещение в рекомендациях: - `false` — отключено - `true` — включено */
    recommendations: boolean;
  };
}

/**
 * Временные отметки
 */
export interface Timestamps {
  /** Время создания кампании */
  created: string;
  /** Время последнего изменения кампании */
  updated: string;
  /** Время последнего запуска кампании (`null`, если кампания ещё не запускалась) */
  started: string | null;
  /** Время удаления кампании. Если кампания не удалена, время указывается в будущем */
  deleted: string;
}

export interface StatInterval {
  /** Период */
  interval: {
    /** Начало периода */
    begin?: string;
    /** Конец периода */
    end?: string;
  };
  /** Блок статистики */
  stats?: StatsBlok1[];
}

export interface StatDate {
  /** Даты, за которые нужно получить информацию */
  dates: string[];
  /** Блок статистики */
  stats?: StatsBlok2[];
}

export interface Stat {
  /** Блок статистики */
  stats?: StatsBlok1[];
}

export interface StatsBlok1 {
  /** ID баннера */
  item_id?: number;
  /** Бренд */
  item_name?: string;
  /** Название категории */
  category_name?: string;
  /** Тип медиакампании: - `1` — размещение по дням - `2` — размещение по просмотрам */
  advert_type?: number;
  /** Место на странице */
  place?: number;
  /** Количество просмотров */
  views?: number;
  /** Количество кликов */
  clicks?: number;
  /** CR(conversion rate) — это отношение количества заказов к общему количеству посещений медиакампании */
  cr?: number;
  /** CTR (click-through rate) — показатель кликабельности, отношение числа кликов к количеству показов в рамках медиакампании */
  ctr?: number;
  /** Время начала размещения */
  date_from?: string;
  /** Время завершения размещения */
  date_to?: string;
  /** Родительская категория предмета */
  subject_name?: string;
  /** Количество добавлений товаров в корзину */
  atbs?: number;
  /** Количество заказов */
  orders?: number;
  /** Стоимость размещения */
  price?: number;
  /** (cost per click) — цена клика по продвигаемому товару */
  cpc?: number;
  /** Статус медиакампании */
  status?: number;
  daily_stats?: DailyStats1;
  /** Стоимость размещения баннера */
  expenses?: number;
  /** Отношение количества добавлений в корзину к количеству кликов */
  cr1?: number;
  /** Отношение количества заказов к количеству добавлений в корзину */
  cr2?: number;
}

export type DailyStats1 = {
  /** Дата */
  date?: string;
  /** Статистика по платформам */
  app_type_stats?: {
    /** Тип платформы: - `1` — сайт - `32` — Android - `64` — IOS */
    app_type?: number;
    stats?: Stats1;
  }[];
}[];

export type Stats1 = {
  /** Количество просмотров */
  views?: number;
  /** Количество кликов */
  clicks?: number;
  /** Количество добавлений товаров в корзину */
  atbs?: number;
  /** CTR (click-through rate) — показатель кликабельности, отношение числа кликов к количеству показов в рамках медиакампании */
  ctr?: number;
}[];

export interface StatsBlok2 {
  /** ID баннера */
  item_id?: number;
  /** Бренд */
  item_name?: string;
  /** Название категории */
  category_name?: string;
  /** Тип медиакампании: - `1` — размещение по дням - `2` — размещение по просмотрам */
  advert_type?: number;
  /** Место на странице */
  place?: number;
  /** Количество просмотров */
  views?: number;
  /** Количество кликов */
  clicks?: number;
  /** CR(conversion rate) — это отношение количества заказов к общему количеству посещений медиакампании */
  cr?: number;
  /** CTR (click-through rate) — показатель кликабельности, отношение числа кликов к количеству показов в рамках медиакампании */
  ctr?: number;
  /** Время начала размещения */
  date_from?: string;
  /** Время завершения размещения */
  date_to?: string;
  /** Родительская категория предмета */
  subject_name?: string;
  /** Количество добавлений товаров в корзину */
  atbs?: number;
  /** Количество заказов */
  orders?: number;
  /** Стоимость размещения */
  price?: number;
  /** (cost per click) — цена клика по продвигаемому товару */
  cpc?: number;
  /** Статус медиакампании */
  status?: number;
  daily_stats?: DailyStats2;
  /** Стоимость размещения баннера */
  expenses?: number;
  /** Отношение количества добавлений в корзину к количеству кликов */
  cr1?: number;
  /** Отношение количества заказов к количеству добавлений в корзину */
  cr2?: number;
}

export type DailyStats2 = {
  /** Дата */
  date?: string;
  /** Статистика по платформам */
  app_type_stats?: {
    /** Тип платформы: - `1` — сайт - `32` — Android - `64` — IOS */
    app_type?: number;
    stats?: Stats2;
  }[];
}[];

export type Stats2 = {
  /** Количество просмотров */
  views?: number;
  /** Количество кликов */
  clicks?: number;
  /** Количество добавлений товаров в корзину */
  atbs?: number;
  /** Количество заказов */
  orders?: number;
  /** CR(conversion rate) — отношение количества заказов к общему количеству посещений медиакампании */
  cr?: number;
  /** CTR (click-through rate) — показатель кликабельности, отношение числа кликов к количеству показов в рамках медиакампании */
  ctr?: number;
}[];

export interface RequestWithDate {
  /** ID кампании */
  id: number;
  /** Даты, за которые нужно получить информацию */
  dates: string[];
}

export interface RequestWithCampaignID {
  /** ID кампании */
  id: number;
}

export interface RequestWithInterval {
  /** ID кампании */
  id: number;
  /** Временной диапазон, за который необходимо выдать данные */
  interval: {
    /** Начало запрашиваемого периода */
    begin?: string;
    /** Конец запрашиваемого периода */
    end?: string;
  };
}

/**
 * Статистка по дням
 */
export type Days = {
  /** Дата, за которую представлены данные */
  date?: string;
  /** Количество просмотров */
  views?: number;
  /** Количество кликов */
  clicks?: number;
  /** Показатель кликабельности, отношение числа кликов к количеству показов, % */
  ctr?: number;
  /** Средняя стоимость клика, ₽ */
  cpc?: number;
  /** Затраты, ₽ */
  sum?: number;
  /** Количество добавлений товаров в корзину */
  atbs?: number;
  /** Количество заказов */
  orders?: number;
  /** CR(conversion rate) — отношение количества заказов к общему количеству посещений кампании */
  cr?: number;
  /** Количество заказанных товаров, шт. */
  shks?: number;
  /** Заказов на сумму, ₽ */
  sum_price?: number;
  /** Блок информации о платформе */
  apps?: {
    /** Количество просмотров */
    views?: number;
    /** Количество кликов */
    clicks?: number;
    /** Показатель кликабельности, отношение числа кликов к количеству показов, % */
    ctr?: number;
    /** Средняя стоимость клика, ₽ */
    cpc?: number;
    /** Затраты, ₽ */
    sum?: number;
    /** Количество добавлений товаров в корзину */
    atbs?: number;
    /** Количество заказов */
    orders?: number;
    /** CR(conversion rate) — это отношение количества заказов к общему количеству посещений кампании */
    cr?: number;
    /** Количество заказанных товаров, шт. */
    shks?: number;
    /** Заказов на сумму, ₽ */
    sum_price?: number;
    /** Блок статистики по артикулам WB */
    nm?: {
      /** Количество просмотров */
      views?: number;
      /** Количество кликов */
      clicks?: number;
      /** Показатель кликабельности, отношение числа кликов к количеству показов, % */
      ctr?: number;
      /** Средняя стоимость клика, ₽ */
      cpc?: number;
      /** Затраты, ₽ */
      sum?: number;
      /** Количество добавлений товаров в корзину */
      atbs?: number;
      /** Количество заказов */
      orders?: number;
      /** CR(conversion rate) — отношение количества заказов к общему количеству посещений кампании */
      cr?: number;
      /** Количество заказанных товаров, шт. */
      shks?: number;
      /** Заказов на сумму, ₽ */
      sum_price?: number;
      /** Название товара */
      name?: string;
      /** ID артикула WB */
      nmId?: number;
    }[];
    /** Тип платформы (`1` — сайт, `32` — Android, `64` — IOS) */
    appType?: number;
  }[];
}[];

/**
 * Статистика по средней позиции товара на страницах поисковой выдачи и каталога (для кампаний с единой ставкой)
 */
export type BoosterStats = {
  /** Дата, за которую предоставлены данные */
  date?: string;
  /** Артикул WB */
  nm?: number;
  /** Средняя позиция товара на страницах поисковой выдачи и каталога */
  avg_position?: number;
}[];

/**
 * Ответ при запросе с interval
 */
export type ResponseWithInterval = {
  /** Период */
  interval?: {
    /** Начало периода */
    begin?: string;
    /** Конец периода */
    end?: string;
  };
  /** Количество просмотров. <br> За все дни запрошенного диапазона, по всем артикулам WB и платформам */
  views?: number;
  /** Количество кликов.<br> За все дни запрошенного диапазона, по всем артикулам WB и платформам */
  clicks?: number;
  /** Показатель кликабельности.<br> Отношение числа кликов к количеству показов. Выражается в процентах.<br> За все дни запрошенного диапазона, по всем артикулам WB и платформам */
  ctr?: number;
  /** Средняя стоимость клика, ₽.<br> За все дни запрошенного диапазона, по всем артикулам WB и платформам */
  cpc?: number;
  /** Затраты, ₽.<br> За все дни запрошенного диапазона, по всем артикулам WB и платформам */
  sum?: number;
  /** Количество добавлений товаров в корзину.<br> За все дни запрошенного диапазона, по всем артикулам WB и платформам */
  atbs?: number;
  /** Количество заказов.<br> За все дни запрошенного диапазона, по всем артикулам WB и платформам */
  orders?: number;
  /** CR(conversion rate) — это отношение количества заказов к общему количеству посещений кампании.<br> За все дни запрошенного диапазона, по всем артикулам WB и платформам */
  cr?: number;
  /** Количество заказанных товаров, шт.<br> За все дни запрошенного диапазона, по всем артикулам WB и платформам */
  shks?: number;
  /** Заказов на сумму, ₽<br> За все дни запрошенного диапазона, по всем артикулам WB и платформам */
  sum_price?: number;
  days?: Days;
  boosterStats?: BoosterStats;
  /** ID кампании */
  advertId?: number;
}[];

/**
 * Ответ при запросе с dates
 */
export type ResponseWithDate = {
  /** Даты, за которые нужно получить информацию */
  dates?: string[];
  /** Количество просмотров. <br> За все дни, по всем артикулам WB и платформам */
  views?: number;
  /** Количество кликов.<br> За все дни, по всем артикулам WB и платформам */
  clicks?: number;
  /** Показатель кликабельности.<br> Отношение числа кликов к количеству показов. Выражается в процентах<br> За все дни, по всем артикулам WB и платформам<br> */
  ctr?: number;
  /** Средняя стоимость клика, ₽.<br> За все дни, по всем артикулам WB и платформам */
  cpc?: number;
  /** Затраты, ₽.<br> За все дни, по всем артикулам WB и платформам */
  sum?: number;
  /** Количество добавлений товаров в корзину.<br> За все дни, по всем артикулам WB и платформам */
  atbs?: number;
  /** Количество заказов.<br> За все дни, по всем артикулам WB и платформам */
  orders?: number;
  /** CR(conversion rate) — это отношение количества заказов к общему количеству посещений кампании.<br> За все дни, по всем артикулам WB и платформам */
  cr?: number;
  /** Количество заказанных товаров, шт.<br> За все дни, по всем артикулам WB и платформам */
  shks?: number;
  /** Заказов на сумму, ₽.<br> За все дни, по всем артикулам WB и платформам */
  sum_price?: number;
  days?: Days;
  boosterStats?: BoosterStats;
  /** ID кампании */
  advertId?: number;
}[];

export interface ErrorResponse {
  type: string;
  message: string;
}

/**
 * Статистика по кампаниям за период, указанный в запросе. По всем артикулам WB и платформам
 */
export type ResponseFullStats = FullStatsItem[];

// ============================================================================
// V4 Fullstats Types - NEW in task-255
// ============================================================================

/**
 * Размещение, на котором был показ, — строка статистики V4 fullstats.
 * - `search` — поиск
 * - `recommendation` — рекомендации
 */
export type V4FullStatsPlacement = 'search' | 'recommendation';

/**
 * Тип конверсии — строка статистики V4 fullstats.
 * - `direct` — переход в карточку товара
 * - `multicard` — мультикарточка
 * - `associated` — связанная карточка
 */
export type V4FullStatsConversionType = 'direct' | 'multicard' | 'associated';

/**
 * Query-параметры метода getAdvV4Fullstats (GET /api/advert/v4/fullstats).
 */
export interface GetV4FullStatsParams {
  /**
   * ID кампаний, от 1 до 50 значений.
   * SDK сериализует массив через запятую (`style: form, explode: false`).
   */
  advertIds: number[];
  /** Начало периода, `YYYY-MM-DD` (включительно) */
  beginDate: string;
  /**
   * Конец периода, `YYYY-MM-DD` (включительно).
   * Максимальный период в запросе — 31 день; SDK не проверяет это на клиенте.
   */
  endDate: string;
}

/**
 * Строка статистики V4 fullstats: кампания × артикул × дата × размещение × тип конверсии.
 *
 * В отличие от {@link FullStatsItem} ответ плоский (без вложенных `days`), а денежные
 * поля (`sum`, `cpc`, `sumPrice`) приходят числами в валюте `currency` — не строками,
 * как в статистике WB Медиа ({@link MediaCampaignStats}).
 */
export interface V4FullStatsRow {
  /** ID кампании */
  advertId: number;
  /** ID артикула */
  nmId: number;
  /** Дата, `YYYY-MM-DD` */
  date: string;
  /** Размещение: `search` или `recommendation` */
  placement: V4FullStatsPlacement;
  /** Тип конверсии: `direct`, `multicard` или `associated` */
  conversionType: V4FullStatsConversionType;
  /** Валюта кабинета продавца (ISO 4217, напр. `'RUB'`) */
  currency: string;
  /**
   * Количество просмотров.
   * `0` для `multicard` / `associated`, если показ был засчитан на другом товаре.
   */
  views: number;
  /** Количество кликов. Заполняется только для `conversionType = 'direct'` */
  clicks: number;
  /** CTR (click-through rate) */
  ctr: number;
  /** Средняя стоимость клика в валюте `currency` */
  cpc: number;
  /** Затраты в валюте `currency`. Заполняется только для `conversionType = 'direct'` */
  sum: number;
  /** Количество добавлений товаров в корзину */
  atbs: number;
  /** Количество заказов */
  orders: number;
  /** CR (conversion rate) */
  cr: number;
  /** Количество заказанных товаров, шт. */
  shks: number;
  /** Сумма заказов в валюте `currency` */
  sumPrice: number;
  /** Отмены, шт. */
  canceled: number;
  /**
   * Средняя позиция.
   * Присутствует только при `placement = 'search'` и `conversionType = 'direct'`.
   */
  avgPos?: number;
}

/**
 * Ответ метода getAdvV4Fullstats (GET /api/advert/v4/fullstats).
 */
export interface V4FullStatsResponse {
  /** Плоские строки статистики по кампаниям, артикулам и датам */
  rows: V4FullStatsRow[];
}

/**
 * Статистика по одной кампании за период, указанный в запросе. По всем артикулам WB и платформам
 */
export interface FullStatsItem {
  /** ID кампании */
  advertId: number;
  /** Количество добавлений товаров в корзину */
  atbs: number;
  /** Статистика по бустеру */
  boosterStats?: BoosterStatsV3;
  /** Отмены, шт. */
  canceled: number;
  /** Количество кликов */
  clicks: number;
  /** Средняя стоимость клика, ₽ */
  cpc: number;
  /** CR (conversion rate) — отношение количества заказов к общему количеству кликов */
  cr: number;
  /** CTR (click-through rate) — отношение числа кликов к количеству показов в процентах */
  ctr: number;
  /** Статистика с разбивкой по дням */
  days: DaysV3;
  /** Количество заказов */
  orders: number;
  /** Количество заказанных товаров, шт. */
  shks: number;
  /** Затраты, ₽ */
  sum: number;
  /** Сумма заказов, ₽ */
  sum_price: number;
  /** Количество просмотров */
  views: number;
  /**
   * Валюта [кабинета продавца](https://cmp.wildberries.ru/campaigns/finances) (ISO 4217, напр. 'RUB').
   * @since task-170
   */
  currency?: string;
}

/**
 * Статистка по дням (V3)
 */
export type DaysV3 = DaysV3Item[];

/**
 * Элемент статистики по дням (V3)
 */
export interface DaysV3Item {
  /** Дата, за которую представлены данные */
  date: string;
  /** Количество просмотров */
  views: number;
  /** Количество кликов */
  clicks: number;
  /** CTR (click-through rate) — отношение числа кликов к количеству показов в процентах */
  ctr: number;
  /** Средняя стоимость клика, ₽ */
  cpc: number;
  /** Затраты, ₽ */
  sum: number;
  /** Количество добавлений товаров в корзину */
  atbs: number;
  /** Количество заказов */
  orders: number;
  /** CR (conversion rate) — отношение количества заказов к общему количеству посещений кампании */
  cr: number;
  /** Количество заказанных товаров, шт. */
  shks: number;
  /** Заказов на сумму, ₽ */
  sum_price: number;
  /** Отмены, шт. */
  canceled: number;
  /** Блок информации о платформе */
  apps: DaysV3AppItem[];
}

/**
 * Элемент статистики по платформе (V3)
 */
export interface DaysV3AppItem {
  /** Тип платформы: 1 — сайт, 32 — Android, 64 — IOS */
  appType: 1 | 32 | 64;
  /** Количество просмотров */
  views: number;
  /** Количество кликов */
  clicks: number;
  /** CTR (click-through rate) — отношение числа кликов к количеству показов в процентах */
  ctr: number;
  /** Средняя стоимость клика, ₽ */
  cpc: number;
  /** Затраты, ₽ */
  sum: number;
  /** Количество добавлений товаров в корзину */
  atbs: number;
  /** Количество заказов */
  orders: number;
  /** CR (conversion rate) — отношение количества заказов к общему количеству кликов */
  cr: number;
  /** Количество заказанных товаров, шт. */
  shks: number;
  /** Заказов на сумму, ₽ */
  sum_price: number;
  /** Отмены, шт. */
  canceled: number;
  /** Блок статистики по артикулам WB */
  nms: DaysV3NmItem[];
}

/**
 * Элемент статистики по артикулу WB (V3)
 */
export interface DaysV3NmItem {
  /** Артикул WB */
  nmId: number;
  /** Название товара */
  name: string;
  /** Количество просмотров */
  views: number;
  /** Количество кликов */
  clicks: number;
  /** CTR (click-through rate) — отношение числа кликов к количеству показов в процентах */
  ctr: number;
  /** Средняя стоимость клика, ₽ */
  cpc: number;
  /** Затраты, ₽ */
  sum: number;
  /** Количество добавлений товаров в корзину */
  atbs: number;
  /** Количество заказов */
  orders: number;
  /** CR (conversion rate) — отношение количества заказов к общему количеству кликов */
  cr: number;
  /** Количество заказанных товаров, шт. */
  shks: number;
  /** Заказов на сумму, ₽ */
  sum_price: number;
  /** Отмены, шт. */
  canceled: number;
}

/**
 * Статистика по средней позиции товара (для кампаний с единой ставкой) (V3)
 */
export type BoosterStatsV3 = BoosterStatsV3Item[];

/**
 * Элемент статистики по средней позиции товара (V3)
 */
export interface BoosterStatsV3Item {
  /** Дата, за которую предоставлены данные */
  date: string;
  /** Артикул WB */
  nm: number;
  /** Средняя позиция товара */
  avg_position: number;
}

// ============================================================================
// NormQuery (Search Cluster) Types
// ============================================================================

/**
 * Запрос статистики по поисковым кластерам
 */
export interface V0GetNormQueryStatsRequest {
  /** Дата начала периода */
  from: string;
  /** Дата окончания периода */
  to: string;
  /** Массив элементов запроса (макс. 100) */
  items: V0GetNormQueryStatsRequestItem[];
}

/**
 * Элемент запроса статистики по поисковым кластерам
 */
export interface V0GetNormQueryStatsRequestItem {
  /** ID кампании */
  advert_id: number;
  /** Артикул WB */
  nm_id: number;
}

/**
 * Статистика по поисковым кластерам
 */
export interface V0GetNormQueryStatsResponse {
  /** Статистика */
  stats: V0GetNormQueryStatsItem[];
}

/**
 * Элемент статистики по поисковым кластерам
 */
export interface V0GetNormQueryStatsItem {
  /** ID кампании */
  advert_id: number;
  /** Артикул WB */
  nm_id: number;
  /** Статистика по поисковым кластерам */
  stats?: V0GetNormQueryStatsItemStat[];
}

/**
 * Статистика по конкретному поисковому кластеру
 */
export interface V0GetNormQueryStatsItemStat {
  /** Поисковый кластер */
  norm_query?: string;
  /** Количество просмотров (отсутствует для cpc-кампаний) */
  views?: number;
  /** Количество кликов */
  clicks?: number;
  /** Количество добавлений товаров в корзину */
  atbs?: number;
  /** Количество заказов */
  orders?: number;
  /** Кликабельность — отношение числа кликов к количеству показов, % (отсутствует для cpc-кампаний) */
  ctr?: number;
  /** Стоимость одного клика, ₽ */
  cpc?: number;
  /** Средняя стоимость за тысячу показов, ₽ (отсутствует для cpc-кампаний) */
  cpm?: number;
  /** Средняя позиция товара на страницах поисковой выдачи */
  avg_pos?: number;
  /** Количество заказанных товаров, шт. */
  shks?: number;
  /** Затраты на продвижение товара в конкретном поисковом кластере кампании */
  spend?: number;
  /**
   * Валюта [кабинета продавца](https://cmp.wildberries.ru/campaigns/finances) (ISO 4217, напр. 'RUB').
   * @since task-170
   */
  currency?: string;
}

/**
 * Запрос списка активных и неактивных поисковых кластеров (v0)
 *
 * POST /adv/v0/normquery/list — возвращает списки активных и неактивных
 * поисковых кластеров с количеством просмотров от 100.
 */
export interface V0GetNormQueryListRequest {
  /** Массив элементов запроса (макс. 100) */
  items: V0GetNormQueryListRequestItem[];
}

/**
 * Элемент запроса списка поисковых кластеров
 */
export interface V0GetNormQueryListRequestItem {
  /** ID кампании */
  advertId: number;
  /** Артикул WB */
  nmId: number;
}

/**
 * Ответ со списком поисковых кластеров (v0). Сохраняет опциональные поля SDK 7.x.
 */
export interface V0GetNormQueryListResponse {
  /** Список поисковых кластеров по кампаниям и артикулам (может быть null) */
  items?: (V0GetNormQueryListResponseItem | null)[] | null;
}

/**
 * Элемент ответа со списком поисковых кластеров
 */
export interface V0GetNormQueryListResponseItem {
  /** ID кампании */
  advertId?: number;
  /** Артикул WB */
  nmId?: number;
  /** Активные, исключённые и архивные поисковые кластеры */
  normQueries?: V0GetNormQueryListResponseItemNormQueries;
}

/**
 * Поисковые кластеры по статусу
 */
export interface V0GetNormQueryListResponseItemNormQueries {
  /** Активные поисковые кластеры (может быть null) */
  active?: string[] | null;
  /** Исключённые кластеры. SDK 7.x допускает null для обратной совместимости. */
  excluded?: string[] | null;
  /** Архивные кластеры. WB возвращает массив, в старых данных поле может отсутствовать. */
  archived?: string[];
}

/**
 * Тело ответа HTTP 200 POST /adv/v0/normquery/list по схеме WB.
 * Для фикстур и проверенных данных. В SDK 7.x метод возвращает V0GetNormQueryListResponse.
 */
export interface V0GetNormQueryListWireResponse {
  items:
    | {
        advertId: number;
        nmId: number;
        normQueries: {
          active: string[] | null;
          excluded: string[];
          archived: string[];
        };
      }[]
    | null;
}

/**
 * Запрос ежедневной статистики по поисковым кластерам (v1)
 *
 * POST /adv/v1/normquery/stats — возвращает статистику (просмотры, клики,
 * добавления в корзину, заказы, CTR, CPC, CPM и т.д.) по поисковым кластерам
 * за указанный период с детализацией по дням. Применимо для кампаний с моделью
 * оплаты `cpm` (за показы) и `cpc` (за клики).
 *
 * V1-преемник метода {@link V0GetNormQueryStatsRequest} (`/adv/v0/normquery/stats`).
 */
export interface V1GetNormQueryStatsRequest {
  /** Дата начала периода (YYYY-MM-DD) */
  from: string;
  /** Дата окончания периода (YYYY-MM-DD) */
  to: string;
  /** Массив элементов запроса (макс. 100) */
  items: V1GetNormQueryStatsRequestItem[];
}

/**
 * Элемент запроса ежедневной статистики по поисковым кластерам
 */
export interface V1GetNormQueryStatsRequestItem {
  /** ID кампании */
  advertId: number;
  /** Артикул WB */
  nmId: number;
}

/**
 * Ответ с ежедневной статистикой по поисковым кластерам (v1) в SDK 7.x.
 * Фактическая схема WB допускает пропуски и null, см. {@link V1GetNormQueryStatsWireResponse}.
 */
export interface V1GetNormQueryStatsResponse {
  /** Статистика по кампаниям и артикулам */
  items: V1GetNormQueryStatsResponseItem[];
}

/**
 * Элемент ответа с ежедневной статистикой
 */
export interface V1GetNormQueryStatsResponseItem {
  /** ID кампании */
  advertId: number;
  /** Артикул WB */
  nmId: number;
  /** Детализация статистики по дням */
  dailyStats: V1GetNormQueryStatsResponseItemDailyStat[];
}

/**
 * Статистика за конкретный день
 */
export interface V1GetNormQueryStatsResponseItemDailyStat {
  /** Дата */
  date: string;
  /** Статистика по поисковому кластеру */
  stat: V1GetNormQueryStatsResponseItemStat;
}

/**
 * Статистика по конкретному поисковому кластеру (v1)
 */
export interface V1GetNormQueryStatsResponseItemStat {
  /** Поисковый кластер */
  normQuery?: string;
  /** Количество добавлений товаров в корзину */
  atbs?: number;
  /** Средняя позиция товара на страницах поисковой выдачи */
  avgPos?: number;
  /** Количество кликов */
  clicks?: number;
  /** Стоимость одного клика, в базовых единицах валюты кабинета продавца */
  cpc?: number;
  /** Средняя стоимость за тысячу показов, в базовых единицах валюты кабинета продавца (null для cpc-кампаний) */
  cpm?: number;
  /** Кликабельность — отношение числа кликов к количеству показов, % (null для cpc-кампаний) */
  ctr?: number;
  /** Количество заказов */
  orders?: number;
  /** Количество заказанных товаров, шт. */
  shks?: number;
  /** Затраты на продвижение товара в конкретном поисковом кластере кампании */
  spend?: number;
  /** Количество просмотров (null для cpc-кампаний) */
  views?: number;
}

/**
 * Схема ответа WB для POST /adv/v1/normquery/stats.
 * Для CPC значения views, ctr и cpm могут быть null.
 * @since task-331
 */
export interface V1GetNormQueryStatsWireResponse {
  items: {
    advertId: number;
    nmId: number;
    dailyStats?: {
      date: string;
      stat?: {
        normQuery: string;
        views?: number | null;
        clicks: number;
        atbs: number;
        orders: number;
        ctr?: number | null;
        cpc: number;
        cpm?: number | null;
        avgPos: number;
        shks: number;
        spend: number;
      };
    }[];
  }[];
}

/**
 * Запрос на установку ставок для поисковых кластеров
 */
export interface V0SetNormQueryBidsRequest {
  /** Массив ставок (макс. 100) */
  bids: V0SetNormQueryBidsRequestItem[];
}

/**
 * Элемент запроса на установку ставки
 */
export interface V0SetNormQueryBidsRequestItem {
  /** ID кампании */
  advert_id: number;
  /** Артикул WB */
  nm_id: number;
  /** Поисковый кластер */
  norm_query: string;
  /** Ставка за тысячу показов, ₽ */
  bid: number;
}

/**
 * Запрос на получение ставок поисковых кластеров
 */
export interface V0GetNormQueryBidsRequest {
  /** Массив элементов запроса (макс. 100) */
  items: V0GetNormQueryBidsRequestItem[];
}

/**
 * Элемент запроса на получение ставок
 */
export interface V0GetNormQueryBidsRequestItem {
  /** ID кампании */
  advert_id: number;
  /** Артикул WB */
  nm_id: number;
}

/**
 * Ответ со списком ставок поисковых кластеров
 */
export interface V0GetNormQueryBidsResponse {
  /** Массив ставок */
  bids: V0GetNormQueryBidsItem[];
  /**
   * Те же строки, что и в `bids` (SDK заполняет оба поля, если WB вернул любое из них).
   */
  items?: V0GetNormQueryBidsItem[];
}

/** Ключ поискового кластера для удаления ставки v0 */
export interface V0DeleteNormQueryBidsRequestItem {
  /** ID кампании */
  advert_id: number;
  /** Артикул WB */
  nm_id: number;
  /** Поисковый кластер */
  norm_query: string;
}

/** Запрос на удаление ставок поисковых кластеров v0 (до 100 элементов) */
export interface V0DeleteNormQueryBidsRequest {
  /** Кластеры, ставки которых удаляются */
  bids: V0DeleteNormQueryBidsRequestItem[];
}

/**
 * Элемент ставки поискового кластера
 */
export interface V0GetNormQueryBidsItem {
  /** ID кампании */
  advert_id: number;
  /** Артикул WB */
  nm_id: number;
  /** Поисковый кластер */
  norm_query: string;
  /** Текущая ставка за тысячу показов, ₽ */
  bid: number;
  /**
   * Текущая ставка в минорных единцах валюты — 0.01 базовой единицы
   * [валюты кабинета продавца](https://cmp.wildberries.ru/campaigns/finances) за тысячу показов.
   * @since task-170
   */
  bid_kopecks?: number;
  /**
   * Идентификатор ставки в минорных единицах валюты (0.01 базовой единицы за тысячу показов).
   * Отличается от `bid_kopecks` — это отдельное поле идентификатора ставки.
   * @since task-170
   */
  id_kopecks?: number;
  /**
   * Валюта [кабинета продавца](https://cmp.wildberries.ru/campaigns/finances) (ISO 4217, напр. 'RUB').
   * @since task-170
   */
  currency?: string;
}

/**
 * Запрос на установку/удаление минус-фраз
 */
export interface V0SetMinusNormQueryRequest {
  /** ID кампании */
  advert_id: number;
  /** Артикул WB */
  nm_id: number;
  /** Поисковые кластеры (минус-фразы, макс. 1000). Пустой массив удаляет все минус-фразы */
  norm_queries: string[];
}

/**
 * Запрос на получение минус-фраз
 */
export interface V0GetNormQueryMinusRequest {
  /** Массив элементов запроса (макс. 100) */
  items: V0GetNormQueryMinusRequestItem[];
}

/**
 * Элемент запроса на получение минус-фраз
 */
export interface V0GetNormQueryMinusRequestItem {
  /** ID кампании */
  advert_id: number;
  /** Артикул WB */
  nm_id: number;
}

/**
 * Ответ со списком минус-фраз
 */
export interface V0GetNormQueryMinusResponse {
  /** Массив элементов */
  items: V0GetNormQueryMinusResponseItem[];
}

/**
 * Элемент ответа со списком минус-фраз
 */
export interface V0GetNormQueryMinusResponseItem {
  /** ID кампании */
  advert_id: number;
  /** Артикул WB */
  nm_id: number;
  /** Список минус-фраз */
  norm_queries?: string[];
}

// ============================================================================
// V2 API Types (with bid_kopecks)
// ============================================================================

/**
 * Ставки в копейках для поиска и рекомендаций.
 * Ставка в копейках (например, 250 = 2.50 RUB)
 */
export interface BidsKopecks {
  /**
   * Ставка для поиска в копейках.
   * Например, 1100 = 11.00 RUB
   */
  search: number;
  /**
   * Ставка для рекомендаций в копейках.
   * Например, 2500 = 25.00 RUB
   */
  recommendations: number;
}

/**
 * Предмет/категория товара
 */
export interface Subject {
  /** ID предмета */
  id: number;
  /** Название предмета */
  name: string;
}

/**
 * Настройки артикула для V2 API.
 * Использует ставки в копейках (bids_kopecks) вместо устаревшего bid.
 */
export interface NmSettingV2 {
  /**
   * Ставки в копейках.
   * Ставка в копейках (например, 250 = 2.50 RUB)
   */
  bids_kopecks: BidsKopecks;
  /** Артикул WB */
  nm_id: number;
  /** Предмет/категория */
  subject: Subject;
}

/**
 * Временные метки кампании
 */
export interface AdvertTimestamps {
  /** Время создания кампании */
  created: string;
  /** Время последнего изменения кампании */
  updated: string;
  /** Время последнего запуска кампании (null если не запускалась) */
  started: string | null;
  /** Время удаления кампании. Если кампания не удалена, время указывается в будущем */
  deleted: string;
}

/**
 * Настройки кампании
 */
export interface AdvertSettings {
  /** Тип оплаты: cpm — за показы, cpc — за клик */
  payment_type: 'cpm' | 'cpc';
  /** Название кампании */
  name: string;
  /** Места размещения */
  placements: AdvertPlacements;
}

/**
 * Места размещения кампании
 */
export interface AdvertPlacements {
  /** Размещение в поиске */
  search: boolean;
  /** Размещение в рекомендациях */
  recommendations: boolean;
}

/**
 * Информация о кампании из V2 API.
 * Использует bid_type: 'unified' | 'manual' и ставки в копейках.
 */
export interface AdvertV2 {
  /**
   * Тип ставки:
   * - `unified` — единая ставка (Type 8; ставкой управляет WB)
   * - `manual` — ручная ставка (Type 9)
   */
  bid_type: BidType;
  /** ID кампании */
  id: number;
  /** Настройки артикулов (с ставками в копейках) */
  nm_settings: NmSettingV2[];
  /** Настройки кампании */
  settings: AdvertSettings;
  /**
   * Статус кампании:
   * - `-1` — удалена
   * - `4` — готова к запуску
   * - `7` — завершена
   * - `8` — отменена
   * - `9` — активна
   * - `11` — на паузе
   */
  status: -1 | 4 | 7 | 8 | 9 | 11;
  /** Временные метки */
  timestamps: AdvertTimestamps;
  /**
   * Валюта [кабинета продавца](https://cmp.wildberries.ru/campaigns/finances) (ISO 4217, напр. 'RUB').
   * @since task-170
   */
  currency?: string;
}

/**
 * Ответ метода getAdvertsV2 (GET /adv/v2/adverts).
 * Содержит список кампаний с типизированным bid_type и ставками в копейках.
 */
/**
 * Тип ответа устаревшего метода getAdvertsV2: Wildberries отключает
 * `GET /api/advert/v2/adverts` 2027-01-10. Для новых интеграций используйте
 * `getAdvertsV3()` и типы `V3GetAdverts*`.
 */
export interface GetAdvertsV2Response {
  /** Список кампаний */
  adverts: AdvertV2[];
}

// ============================================================================
// V3 Adverts Types - NEW in task-251
// ============================================================================

/**
 * Статус кампании в V3.
 * Статусы `-1` (удалена) и `8` (отменена), которые были в V2, больше не возвращаются.
 * - `4` — готова к запуску
 * - `7` — завершена
 * - `9` — активна
 * - `11` — на паузе
 */
export type V3AdvertStatus = 4 | 7 | 9 | 11;

/**
 * Параметры метода getAdvertsV3 (GET /api/advert/v3/adverts).
 */
export interface GetV3AdvertsParams {
  /**
   * ID кампаний через запятую.
   * Не совмещать с другими параметрами — API вернёт 400 (`ConflictingModes`).
   */
  advertIds?: string;
  /**
   * Статусы кампаний через запятую: `4`, `7`, `9`, `11`.
   * Значения `-1` и `8` (были в V2) не поддерживаются.
   */
  statuses?: string;
  /** Тип оплаты: `cpm` — за показы, `cpc` — за клик. В V2 параметр назывался `payment_type` */
  paymentType?: 'cpm' | 'cpc';
  /**
   * Курсор пагинации из поля `next` предыдущего ответа.
   * Пустая строка (по умолчанию) — запрос с начала.
   */
  next?: string;
  /** Количество кампаний в ответе, 1–50. По умолчанию 50 */
  limit?: number;
}

/**
 * Место размещения в V3.
 * - `search` — поиск
 * - `recommendations` — рекомендации (во множественном числе)
 * - `combined` — поиск и рекомендации со стандартной ставкой
 *
 * Не путать с {@link CampaignPlacementType}, где единственное значение — `recommendation`.
 */
export type V3Placements = 'search' | 'recommendations' | 'combined';

/**
 * Настройки кампании в V3. Поля в camelCase, `placements` — массив.
 */
export interface V3AdvertSettings {
  /** Тип оплаты: `cpm` — за показы, `cpc` — за клик */
  paymentType: 'cpm' | 'cpc';
  /** Название кампании */
  name: string;
  /** Места размещения */
  placements: V3Placements[];
}

/**
 * Ставка товара в V3 — по одному элементу на место размещения.
 * В V2 ставки задавались объектом `bids_kopecks { search, recommendations }`.
 */
export interface V3AdvertBidsKopecks {
  /** Место размещения, к которому относится ставка */
  type: V3Placements;
  /**
   * Ставка в минорных единицах валюты кабинета продавца — 0,01 базовой единицы
   * (например, 250 = 2.50 RUB).
   */
  value: number;
}

/**
 * Товар (артикул) кампании в V3.
 * Заменяет `NmSettingV2` из V2: `nm_id` → `nmId`, `bids_kopecks` → `bids`.
 */
export interface V3AdvertNm {
  /** Артикул WB */
  nmId: number;
  /** Предмет/категория */
  subject: Subject;
  /** Ставки в копейках */
  bids: V3AdvertBidsKopecks[];
}

/**
 * Ограничения кампании в V3.
 */
export interface V3AdvertRestrictions {
  /** Можно ли изменять список товаров кампании */
  canChangeNms?: boolean;
}

/**
 * Информация о кампании из V3 API (GET /api/advert/v3/adverts).
 * Поля в camelCase; `advertId` вместо `id` из V2.
 */
export interface V3GetAdverts {
  /** ID кампании (в V2 — `id`) */
  advertId: number;
  /** Статус кампании */
  status: V3AdvertStatus;
  /** Временные метки */
  timestamps: Timestamps;
  /** Настройки кампании */
  settings: V3AdvertSettings;
  /** Товары кампании со ставками (в V2 — `nm_settings`) */
  nms: V3AdvertNm[];
  /** Валюта кабинета продавца (ISO 4217, напр. 'RUB') */
  currency: string;
  /** Ограничения кампании */
  restrictions: V3AdvertRestrictions;
}

/**
 * Ответ метода getAdvertsV3 (GET /api/advert/v3/adverts).
 * В отличие от V2 ответ постраничный: `next` — пустая строка, когда все кампании получены.
 */
export interface V3GetAdvertsResponse {
  /** Список кампаний (не более `limit`) */
  adverts: V3GetAdverts[];
  /**
   * Курсор следующей страницы.
   * Пустая строка `''` — все кампании получены.
   */
  next: string;
}

// ============================================================================
// WB Media Stats Types - NEW in task-262
// ============================================================================

/**
 * Тип оплаты медиакампании.
 * - `cpm` — за показы
 * - `cpc` — за клик
 */
export type MediaStatsPaymentType = 'cpm' | 'cpc';

/**
 * Тип медиакампании.
 */
export type MediaCampaignType =
  | 'video'
  | 'banner'
  | 'context_banner'
  | 'push'
  | 'brand_shelf'
  | 'pvz_banner'
  | 'product_banner';

/**
 * Query-параметры методов статистики WB Медиа
 * (`getMediaCampaignsStats()`, `getMediaGroupsStats()`, `getMediaCreativesStats()`).
 * Серверные значения по умолчанию: `next = ''`, `limit = 20`.
 */
export interface MediaStatsParams {
  /**
   * Курсор следующей страницы из поля `next` предыдущего ответа
   * (до 512 символов). Пустая строка — с начала.
   * При постраничном обходе передавайте его без изменений.
   */
  next?: string;
  /** Количество строк в ответе, от 1 до 50 (по умолчанию 20) */
  limit?: number;
}

/**
 * Базовое тело запроса статистики WB Медиа.
 * `dateFrom` и `dateTo` включаются в период; при постраничном обходе
 * передавайте в каждом запросе те же значения, что и в первом.
 */
export interface MediaStatsBaseRequest {
  /** Начало периода, `YYYY-MM-DD` (включительно) */
  dateFrom: string;
  /** Конец периода, `YYYY-MM-DD` (включительно) */
  dateTo: string;
  /** ID кампаний, от 1 до 100 */
  campaignIds?: number[];
}

/**
 * Тело запроса метода getMediaCampaignsStats
 * (POST /advert/v1/media/campaigns/stats).
 */
export type MediaCampaignsStatsRequest = MediaStatsBaseRequest;

/**
 * Тело запроса метода getMediaGroupsStats
 * (POST /advert/v1/media/groups/stats).
 */
export interface MediaGroupsStatsRequest extends MediaStatsBaseRequest {
  /** ID групп, от 1 до 100 */
  groupIds?: number[];
}

/**
 * Тело запроса метода getMediaCreativesStats
 * (POST /advert/v1/media/creatives/stats).
 */
export interface MediaCreativesStatsRequest extends MediaStatsBaseRequest {
  /** ID креативов, от 1 до 100 */
  creativeIds?: number[];
}

/**
 * Метрики атрибуции для групп и креативов.
 */
export interface AttributionMetrics {
  /** Количество заказов */
  orders: number;
  /** Корзины (добавления в корзину) */
  atbs: number;
}

/**
 * Атрибуция по группам и креативам (без ДРР).
 */
export interface Attribution {
  /** Атрибуция по кликам */
  postClick: AttributionMetrics;
  /** Атрибуция по просмотрам */
  postView: AttributionMetrics;
}

/**
 * Метрики атрибуции для кампаний — как {@link AttributionMetrics} плюс ДРР.
 */
export interface CampaignAttributionMetrics extends AttributionMetrics {
  /** ДРР (доля рекламных расходов), % */
  drr: number;
}

/**
 * Атрибуция по кампаниям.
 */
export interface CampaignAttribution {
  /** Атрибуция по кликам */
  postClick: CampaignAttributionMetrics;
  /** Атрибуция по просмотрам */
  postView: CampaignAttributionMetrics;
}

/**
 * Видеометрика. Заполняется для кампаний типа `video`;
 * у остальных типов поле `video` отсутствует.
 */
export interface VideoStats {
  /** Количество запусков видео */
  videoStarted: number;
  /** Досмотры до 25% */
  vp25: number;
  /** Досмотры до 50% */
  vp50: number;
  /** Досмотры до 75% */
  vp75: number;
  /** Досмотры до 100% */
  vp100: number;
  /** Доля досмотров до конца: `vp100 / videoStarted`, `0` — если не было запусков */
  completionRate: number;
}

/**
 * Строка статистики по кампании — ответ метода getMediaCampaignsStats.
 *
 * Денежные поля (`sum`, `cpc`, `cpm`) приходят строками в валюте `currency`,
 * например `'5000.00'`, — не числами.
 */
export interface MediaCampaignStats {
  /** ID кампании */
  campaignId: number;
  /** Количество показов. Заполняется только для кампаний с оплатой `cpm` */
  views: number;
  /** Количество кликов */
  clicks: number;
  /** CTR, % */
  ctr: number;
  /** Охват */
  reach: number;
  /** Атрибуция по кампании */
  attribution: CampaignAttribution;
  /** Списания за период, строка в валюте кабинета (напр. `'5000.00'`) */
  sum: string;
  /** Валюта кабинета продавца (ISO 4217, напр. `'RUB'`) */
  currency: string;
  /** Цена клика, строка в валюте кабинета */
  cpc: string;
  /** Тип оплаты */
  paymentType: MediaStatsPaymentType;
  /** Тип медиакампании */
  campaignType: MediaCampaignType;
  /** Цена 1000 показов, строка в валюте кабинета. Только для кампаний с оплатой `cpm` */
  cpm?: string;
  /** Видеометрика. Только для кампаний типа `video` */
  video?: VideoStats;
}

/**
 * Строка статистики по группе — ответ метода getMediaGroupsStats.
 */
export interface MediaGroupStats {
  /** ID группы */
  groupId: number;
  /** Количество показов. Заполняется только для кампаний с оплатой `cpm` */
  views: number;
  /** Количество кликов */
  clicks: number;
  /** CTR, % */
  ctr: number;
  /** Охват */
  reach: number;
  /** ID кампании, в которую входит группа */
  campaignId: number;
  /** Атрибуция по группе */
  attribution: Attribution;
  /** Видеометрика */
  video?: VideoStats;
}

/**
 * Строка статистики по креативу — ответ метода getMediaCreativesStats.
 */
export interface MediaCreativeStats extends MediaGroupStats {
  /** ID креатива. `groupId` — группа, в которую входит креатив */
  creativeId: number;
}

/**
 * Ответ метода getMediaCampaignsStats.
 * `next` — пустая строка, когда все данные получены.
 */
export interface MediaCampaignsStatsResponse {
  /** Статистика по кампаниям (не более `limit`) */
  data: MediaCampaignStats[];
  /**
   * Курсор следующей страницы (до 512 символов).
   * Пустая строка `''` — все данные получены.
   */
  next: string;
}

/**
 * Ответ метода getMediaGroupsStats.
 * `next` — пустая строка, когда все данные получены.
 */
export interface MediaGroupsStatsResponse {
  /** Статистика по группам (не более `limit`) */
  data: MediaGroupStats[];
  /**
   * Курсор следующей страницы (до 512 символов).
   * Пустая строка `''` — все данные получены.
   */
  next: string;
}

/**
 * Ответ метода getMediaCreativesStats.
 * `next` — пустая строка, когда все данные получены.
 */
export interface MediaCreativesStatsResponse {
  /** Статистика по креативам (не более `limit`) */
  data: MediaCreativeStats[];
  /**
   * Курсор следующей страницы (до 512 символов).
   * Пустая строка `''` — все данные получены.
   */
  next: string;
}

// Campaign management, media advertising and legacy queries

// Preserve the implicit index signatures of the former inline types for Record<string, unknown>.
/* eslint-disable @typescript-eslint/consistent-type-definitions -- preserve caller and query assignability */
export type AdvIdParams = { id: number };

export type AdvRenameRequest = { advertId: number; name: string };

export type UpdateAuctionPlacementRequest = {
  placements: { advert_id: number; placements: { search: boolean; recommendations: boolean } }[];
};

export type UpdateAuctionNmRequest = {
  nms: { advert_id: number; nms: { add?: unknown; delete?: number[] } }[];
};

export type UpdateAuctionNmResponse = {
  nms: { advert_id: number; nms: { added: number[]; deleted: number[] } }[];
};

export type AdvCountResponse = {
  all?: number;
  adverts?: { type?: number; status?: number; count?: number };
};

export type GetAdvAdvertsParams = {
  status?: number;
  type?: number;
  limit?: number;
  offset?: number;
  order?: string;
  direction?: string;
};

export type AdvAdvertItem = {
  advertId?: number;
  name?: string;
  brand?: string;
  type?: number;
  status?: number;
  createTime?: string;
  endTime?: string;
};

export type AdvAdvertResponse = {
  advertId?: number;
  name?: string;
  brand?: string;
  type?: number;
  status?: number;
  createTime?: string;
  extended?: {
    reason?: string;
    expenses?: number;
    from?: string;
    to?: string;
    updated_at?: string;
    price?: number;
    budget?: number;
    operation?: number;
    contract_id?: number;
  };
  items?: {
    id?: number;
    name?: string;
    status?: number;
    place?: number;
    budget?: number;
    daily_limit?: number;
    category_name?: string;
    cpm?: number;
    url?: string;
    advert_type?: number;
    created_at?: string;
    updated_at?: string;
    date_from?: string;
    date_to?: string;
    nms?: number[];
    bottomText1?: string;
    bottomText2?: string;
    message?: string;
    additionalSettings?: number;
    receiversCount?: number;
    subject_id?: number;
    subject_name?: string;
    action_name?: string;
    show_hours?: { From?: number; To?: number }[];
    Erid?: string;
  }[];
};

export type GetAdvFullstatsParams = {
  ids: string;
  beginDate: string;
  endDate: string;
};

export type GetAdvertsV2Params = {
  ids?: string;
  statuses?: string;
  payment_type?: 'cpm' | 'cpc';
};
/* eslint-enable @typescript-eslint/consistent-type-definitions */

// ============================================================================
// Promotion Calendar Types
// ============================================================================

/**
 * Query-параметры `GET /api/v1/calendar/promotions` — список акций
 * ({@link PromotionModule.getCalendarPromotions}).
 *
 * Объявлен как type-алиас, а не interface: это точная замена прежнего анонимного типа
 * в сигнатуре метода (см. пояснение в разделе «Finance Types (task-295)»).
 *
 * @since task-295
 */
// eslint-disable-next-line @typescript-eslint/consistent-type-definitions -- drop-in for the former inline type
export type GetCalendarPromotionsParams = {
  /** Начало периода, формат `YYYY-MM-DDTHH:MM:SSZ` */
  startDateTime: string;
  /** Конец периода, формат `YYYY-MM-DDTHH:MM:SSZ` */
  endDateTime: string;
  /** Показать акции: `false` — доступные для участия, `true` — все акции */
  allPromo: boolean;
  /** Количество запрашиваемых акций, от 1 до 1000 */
  limit?: number;
  /** После какого элемента выдавать данные, от 0 */
  offset?: number;
};

/**
 * Ответ `GET /api/v1/calendar/promotions` (ответ WB `PromotionsSuccessResponse`) — список акций
 * ({@link PromotionModule.getCalendarPromotions}).
 *
 * Список лежит в `data.promotions`. В схеме WB нет списка `required`, поэтому `data`
 * необязательно — как в {@link PromotionUploadResponse}.
 *
 * @since task-295
 */
export interface PromotionsListResponse {
  /** Данные ответа */
  data?: PromotionsListResponseData;
}

/**
 * Данные ответа списка акций — содержимое поля `data` в {@link PromotionsListResponse}
 */
export interface PromotionsListResponseData {
  /** Список акций */
  promotions: PromotionItem[];
}

/**
 * Элемент акции
 */
export interface PromotionItem {
  /** ID акции */
  id: number;
  /** Название акции */
  name: string;
  /** Начало акции */
  startDateTime: string;
  /** Конец акции */
  endDateTime: string;
  /** Тип акции: regular — акция, auto — автоакция */
  type: 'regular' | 'auto';
}

/** Legacy string query. A comma-separated string remains one parameter. */
// eslint-disable-next-line @typescript-eslint/consistent-type-definitions -- preserve RequestOptions.params assignability
export type GetPromotionsDetailsParams = { promotionIDs: string };

/**
 * WB requires 1–100 distinct integer IDs. Arrays use one promotionIDs key per ID.
 * @since task-329
 */
// eslint-disable-next-line @typescript-eslint/consistent-type-definitions -- preserve RequestOptions.params assignability
export type GetPromotionsDetailsQuery = { promotionIDs: string | readonly number[] };

/** WB PromotionsGetByIDSuccessResponse. No fields are marked required. */
export interface PromotionsDetailsResponse {
  data?: PromotionsDetailsResponseData;
}

export interface PromotionsDetailsResponseData {
  promotions?: PromotionDetailItem[];
}

/** Query for getPromotionsNomenclatures (regular promotions only). */
// eslint-disable-next-line @typescript-eslint/consistent-type-definitions -- preserve RequestOptions.params assignability
export type GetPromotionsNomenclaturesParams = {
  promotionID: number;
  inAction: boolean;
  limit?: number;
  offset?: number;
};

/** WB ResponsePromotionsGoodsLists. Each entry describes one product. */
export interface PromotionsNomenclaturesResponse {
  data?: PromotionsNomenclaturesResponseData;
}

export interface PromotionsNomenclaturesResponseData {
  nomenclatures?: PromotionsGoodsList[];
}

/**
 * Детальная информация об акции
 */
export interface PromotionDetailItem {
  /** ID акции */
  id?: number;
  /** Название акции */
  name?: string;
  /** Описание акции */
  description?: string;
  /** Преимущества акции */
  advantages?: string[];
  /** Начало акции */
  startDateTime?: string;
  /** Конец акции */
  endDateTime?: string;
  /** Количество товаров с остатками, участвующих в акции */
  inPromoActionLeftovers?: number;
  /** Общее количество товаров, участвующих в акции */
  inPromoActionTotal?: number;
  /** Количество товаров с остатками, не участвующих в акции */
  notInPromoActionLeftovers?: number;
  /** Общее количество товаров, не участвующих в акции */
  notInPromoActionTotal?: number;
  /** Уже участвующие в акции товары, % */
  participationPercentage?: number;
  /** Тип акции: regular — акция, auto — автоакция */
  type?: 'regular' | 'auto';
  /** Количество товаров, исключенных из автоакции до её старта */
  exceptionProductsCount?: number;
  /** Ранжирование (если подключено) */
  ranging?: PromotionRangingItem[];
}

/**
 * Элемент ранжирования
 */
export interface PromotionRangingItem {
  /** Тип ранжирования, например productsInPromotion, calculateProducts или allProducts */
  condition?: string;
  /** Количество товаров продавца для перехода на следующий уровень ранжирования, % */
  participationRate?: number;
  /** Текущий уровень поднятия в поиске, % */
  boost?: number;
}

/**
 * Данные запроса на добавление товаров в акцию — содержимое поля `data`
 * в {@link PromotionSupplierTaskRequest}.
 *
 * В схеме WB (`PromotionsSupplierTaskRequest`) нет списка `required`: формально все три
 * поля необязательны. SDK требует `promotionID` и `nomenclatures` — без них загрузка
 * не имеет смысла. `uploadNow` оставлен необязательным; какое значение WB применяет,
 * если поле не передано, в документации не указано — передавайте его явно.
 *
 * Изменено в task-293: `uploadNow` стал необязательным (до этого тип не использовался
 * ни одним методом SDK).
 */
export interface PromotionSupplierTaskRequestData {
  /** ID акции (целое число, не меньше 1) */
  promotionID: number;
  /**
   * Когда установить скидку: `true` — сейчас, `false` — в момент старта акции.
   * Значение по умолчанию в документации WB не указано.
   */
  uploadNow?: boolean;
  /**
   * Артикулы WB, которые можно добавить в акцию: от 1 до 1000 уникальных значений,
   * каждое не меньше 1
   */
  nomenclatures: number[];
}

/**
 * Тело запроса `POST /api/v1/calendar/promotions/upload` — добавление товаров в акцию
 * ({@link PromotionModule.createPromotionsUpload}). Передаётся в WB без изменений.
 *
 * @since task-293
 */
export interface PromotionSupplierTaskRequest {
  /** Данные запроса */
  data: PromotionSupplierTaskRequestData;
}

/**
 * Данные ответа на добавление товаров в акцию — содержимое поля `data`
 * в {@link PromotionUploadResponse}.
 *
 * Изменено в task-293: поля стали необязательными, как в схеме WB `UploadSuccessResponse`
 * (до этого тип не использовался ни одним методом SDK).
 */
export interface PromotionUploadResponseData {
  /** Загрузка с такими данными уже существует */
  alreadyExists?: boolean;
  /**
   * ID загрузки. Состояние загрузки проверяется методами раздела «Цены и скидки»:
   * `sdk.products.getHistoryTasks({ uploadID })`
   */
  uploadID?: number;
}

/**
 * Ответ `POST /api/v1/calendar/promotions/upload` (схема WB `UploadSuccessResponse`).
 * В схеме нет списка `required`, поэтому все поля необязательны.
 *
 * @since task-293
 */
export interface PromotionUploadResponse {
  /** Данные ответа */
  data?: PromotionUploadResponseData;
}

// ============================================================================
// Auto Campaign Stat Words Types (deprecated)
// ============================================================================

/**
 * Ответ статистики по кластерам фраз для кампании с единой ставкой
 */
export interface AutoStatWordsResponse {
  /** Исключения (минус-фразы) для товаров из кампании */
  excluded?: string[];
  /** Кластеры ключевых фраз */
  clusters?: AutoStatWordsCluster[];
}

/**
 * Кластер ключевых фраз
 */
export interface AutoStatWordsCluster {
  /** Кластер — набор похожих ключевых фраз */
  cluster: string;
  /** Сколько раз товары показывались по всем фразам из кластера */
  count: number;
  /** Ключевые фразы из кластера, по которым товары показывались хотя бы один раз */
  keywords: string[];
}

// ============================================================================
// Manual Campaign Stat Words Types (deprecated)
// ============================================================================

/**
 * Ответ статистики по ключевым фразам для кампании с ручной ставкой
 */
export interface ManualStatWordsResponse {
  /** Блок информации по ключевым фразам */
  words?: ManualStatWordsInfo;
  /** Массив информации по статистике */
  stat?: ManualStatWordsStatItem[];
}

/**
 * Информация по ключевым фразам
 */
export interface ManualStatWordsInfo {
  /** Фразовое соответствие (минус фразы) */
  phrase?: string[];
  /** Точное соответствие (минус фразы) */
  strong?: string[];
  /** Минус фразы из поиска */
  excluded?: string[];
  /** Фиксированные фразы */
  pluse?: string[];
  /** Блок со статистикой по ключевым фразам */
  keywords?: ManualStatWordsKeyword[];
  /** Фиксированные ключевые фразы включены */
  fixed?: boolean;
}

/**
 * Статистика по ключевой фразе
 */
export interface ManualStatWordsKeyword {
  /** Ключевая фраза */
  keyword: string;
  /** Количество просмотров по ключевой фразе */
  count: number;
}

/**
 * Элемент статистики
 */
export interface ManualStatWordsStatItem {
  /** ID кампании в системе WB */
  advertId?: number;
  /** Ключевая фраза */
  keyword?: string;
  /** Поле перманентно отключено */
  advertName?: string;
  /** Название кампании */
  campaignName?: string;
  /** Дата запуска кампании */
  begin?: string;
  /** Дата завершения кампании */
  end?: string;
  /** Количество просмотров */
  views?: number;
  /** Количество кликов */
  clicks?: number;
  /** Частота — отношение количества просмотров к количеству уникальных пользователей */
  frq?: number;
  /** Кликабельность — отношение числа кликов к количеству показов, % */
  ctr?: number;
  /** Стоимость клика, ₽ */
  cpc?: number;
  /** Длительность кампании, в секундах */
  duration?: number;
  /** Затраты, ₽ */
  sum?: number;
}

/**
 * Ошибка
 */
export interface FullStatsError {
  /** Детали ошибки */
  detail: string;
  /** ID внутреннего сервиса WB */
  origin: string;
  /** ID запроса */
  request_id: string;
  /** HTTP статус-код */
  status: number;
  /** Заголовок ошибки */
  title: string;
}

// ============================================================================
// Campaign Count/List Types
// ============================================================================

/**
 * Campaign list item in count response
 */
export interface CampaignListItem {
  /** Campaign ID */
  advertId: number;
  /** Last change date/time */
  changeTime: string;
}

/**
 * Campaign group by type/status in count response
 */
export interface CampaignGroup {
  /** Campaign type: 8 - unified bid (deprecated), 9 - manual/unified bid */
  type: 8 | 9;
  /** Campaign status: -1, 4, 7, 8, 9, 11 */
  status: -1 | 4 | 7 | 8 | 9 | 11;
  /** Number of campaigns in this group */
  count: number;
  /** List of campaigns */
  advert_list: CampaignListItem[];
}

/**
 * Response from campaign count endpoint
 */
export interface GetCampaignCountResponse {
  /** Campaign groups by type/status */
  adverts: CampaignGroup[] | null;
  /** Total number of campaigns */
  all: number;
}

// ============================================================================
// Campaign Creation Types
// ============================================================================

/**
 * Bid type for campaign (per WB OpenAPI etalon `08-promotion.yaml` enum).
 * - `unified` — единая ставка (Type 8; ставкой управляет WB).
 * - `manual` — ручная ставка (Type 9; ставку задаёт продавец).
 *
 * NOTE: an earlier SDK version used `'auto'` for the unified/Type-8 value — that
 * was incorrect. WB's spec and the live API use `'unified'` (and never `'auto'`):
 * a prod probe returned 118 `unified` + 154 `manual` campaigns, 0 `auto`.
 *
 * {@link PromotionModule.updateBids} применяется к кампаниям `unified` (единая) и
 * `manual` (ручная).
 */
export type BidType = 'manual' | 'unified';

/**
 * Campaign placement types (per WB OpenAPI etalon `PlacementType` enum).
 * - `combined` — search and recommendation
 * - `search` — search only
 * - `recommendation` — recommendation only (singular)
 *
 * Note: this is distinct from the bid `placement` field
 * (`UpdateBidsArticle.placement` = `'search' | 'recommendations' | 'combined'`,
 * plural `'recommendations'`), which is used by `updateBids`.
 */
export type CampaignPlacementType = 'combined' | 'search' | 'recommendation';

/**
 * Request to create a campaign
 */
export interface CreateCampaignRequest {
  /** Campaign name */
  name: string;
  /** WB article IDs (nmId), max 50 */
  nms: number[];
  /** Bid type: manual or unified */
  bid_type?: BidType;
  /** Payment type: cpm or cpc */
  payment_type?: 'cpm' | 'cpc';
  /** Placement types (only for manual bid campaigns) */
  placement_types?: CampaignPlacementType[];
}

// ============================================================================
// Supplier Subjects Types
// ============================================================================

/**
 * Subject item for campaigns
 */
export interface SupplierSubject {
  /** Subject ID */
  id: number;
  /** Subject name */
  name: string;
  /** Number of WB articles (nmId) with this subject */
  count: number;
}

/**
 * Parameters for getting supplier subjects
 */
export interface GetSupplierSubjectsParams {
  /** Payment type: cpm or cpc */
  payment_type?: 'cpm' | 'cpc';
}

// ============================================================================
// Supplier Product Cards Types
// ============================================================================

/**
 * Product card item for campaigns
 */
export interface SupplierNmItem {
  /** Product title */
  title: string;
  /** WB article (nmId) */
  nm: number;
  /** Subject ID */
  subjectId: number;
}

// ============================================================================
// Campaign Control Response Types
// ============================================================================

/**
 * Error response for campaign control operations
 */
export interface CampaignControlError {
  /** Error message */
  error?: string;
}

/**
 * Campaign 400 error response
 */
export interface Campaign400Response {
  /** Error details */
  detail?: string;
  /** Internal service name */
  origin?: string;
  /** Request ID */
  request_id?: string;
  /** HTTP status code */
  status?: number;
  /** Error title */
  title?: string;
}

// ============================================================================
// UpdateBids Types (V1 API with bid_kopecks)
// ============================================================================

/**
 * Request for updating bids in campaigns (V1 API)
 *
Description: Uses bid_kopecks instead of bid for ставки в копейках.
 * Max 50 campaigns, max 50 articles per campaign.
 */
export interface UpdateBidsRequest {
  /**
   * Bids in campaigns
   * Max items: 50
   */
  bids: UpdateBidsCampaign[];
}

/**
 * Campaign bid configuration
 */
export interface UpdateBidsCampaign {
  /** Campaign ID */
  advert_id: number;
  /**
   * Article bids in kopecks
   * Max items: 50
   */
  nm_bids: UpdateBidsArticle[];
}

/**
 * Article bid configuration in kopecks
 */
export interface UpdateBidsArticle {
  /** WB Article ID (nm_id) */
  nm_id: number;
  /**
   * Bid amount in KOPECKS (not rubles!)
   *
   * Ставка в копейках. Пример: 250 = 2.50 RUB
   *
   * Conversion examples:
   * - 1.00 RUB = 100 kopecks
   * - 2.50 RUB = 250 kopecks
   * - 15.00 RUB = 1500 kopecks
   */
  bid_kopecks: number;
  /**
   * Placement type:
   * - "search" - for search placement (manual bidding campaigns)
   * - "recommendations" - for recommendations placement (manual bidding campaigns)
   * - "combined" - for both search and recommendations (unified bidding campaigns)
   */
  placement: 'search' | 'recommendations' | 'combined';
}

/**
 * Response from updateBids (V1 API)
 */
export interface UpdateBidsResponse {
  /** Results of bid updates */
  bids: UpdateBidsResultCampaign[];
  /**
   * Валюта [кабинета продавца](https://cmp.wildberries.ru/campaigns/finances) (ISO 4217, напр. 'RUB').
   * @since task-170
   */
  currency?: string;
}

/**
 * Result of bid update for a campaign
 */
export interface UpdateBidsResultCampaign {
  /** Campaign ID */
  advert_id: number;
  /** Updated bids */
  nm_bids: UpdateBidsResultArticle[];
}

/**
 * Result of bid update for an article
 */
export interface UpdateBidsResultArticle {
  /** WB Article ID */
  nm_id: number;
  /** Updated bid in kopecks */
  bid_kopecks: number;
  /** Placement where bid was applied */
  placement: 'search' | 'recommendations' | 'combined';
}

// ============================================================================
// V1 Config + V1 NormQuery Bids Types (task-170)
// ============================================================================

/**
 * Ответ метода GET /api/advert/v1/config — конфигурация кабинета продвижения.
 *
 * Возвращает валюту, код валюты [кабинета продавца](https://cmp.wildberries.ru/campaigns/finances)
 * и допустимые шаги ставок для метода POST /api/advert/v1/normquery/bids.
 *
 * @since task-170
 */
export interface V2GetConfigResponse {
  /**
   * Валюта [кабинета продавца](https://cmp.wildberries.ru/campaigns/finances) (ISO 4217, напр. 'RUB').
   */
  currency: string;
  /**
   * Код валюты [кабинета продавца](https://cmp.wildberries.ru/campaigns/finances)
   * (напр. 860 для UZS).
   */
  currencyCode: number;
  /**
   * Шаг ставки в минорных единицах валюты — 0.01 базовой единицы валюты кабинета
   * — для CPM-кампаний (за показы).
   */
  cpmStep: number;
  /**
   * Шаг ставки в минорных единицах валюты — 0.01 базовой единицы валюты кабинета
   * — для CPC-кампаний (за клики).
   */
  cpcStep: number;
  /**
   * Минимальная сумма пополнения бюджета кампании в минорных единицах валюты —
   * 0.01 базовой единицы валюты [кабинета продавца](https://cmp.wildberries.ru/campaigns/finances).
   * Например, при `minTopUp: 10000` и `currency: 'UZS'` минимальное пополнение — 100 сум.
   *
   * @since task-186
   */
  minTopUp: number;
  /**
   * Минимально допустимая сумма дневного лимита независимо от ставок кампании,
   * в минорных единицах валюты — 0.01 базовой единицы валюты
   * [кабинета продавца](https://cmp.wildberries.ru/campaigns/finances).
   * Используется методом PUT /api/advert/v0/daily-limits ({@link V0PutDailyLimitsRequest}).
   *
   * @since task-186
   */
  minDailyLimit: number;
  /**
   * Максимально допустимая ставка за клик (CPC) в минорных единицах валюты —
   * 0.01 базовой единицы валюты [кабинета продавца](https://cmp.wildberries.ru/campaigns/finances).
   * Верхняя граница для `maxBid` автобиддера ({@link V0PutAutobidSetting}) —
   * поле необязательное в ответе WB.
   *
   * @since task-264
   */
  cpcMaxBid?: number;
  /**
   * Максимально допустимая ставка за показ (CPM) в минорных единицах валюты —
   * 0.01 базовой единицы валюты [кабинета продавца](https://cmp.wildberries.ru/campaigns/finances).
   * Поле необязательное в ответе WB.
   *
   * @since task-264
   */
  cpmMaxBid?: number;
}

/**
 * Элемент запроса на установку ставки для поискового кластера (V1, валюта кабинета).
 *
 * @since task-170
 */
export interface V1SetNormQueryBidsRequestItem {
  /** ID кампании */
  advertId: number;
  /** Артикул WB */
  nmId: number;
  /** Поисковый кластер — группа похожих поисковых запросов */
  normQuery: string;
  /**
   * Ставка в минорных единицах валюты — 0.01 базовой единицы
   * [валюты кабинета продавца](https://cmp.wildberries.ru/campaigns/finances).
   * Допустимый шаг ставки возвращается методом GET /api/advert/v1/config.
   */
  bidMinorUnits: number;
}

/**
 * Запрос на установку ставок для поисковых кластеров (V1, валюта кабинета).
 *
 * @since task-170
 */
export interface V1SetNormQueryBidsRequest {
  /** Массив ставок (макс. 100) */
  bids: V1SetNormQueryBidsRequestItem[];
}

/**
 * Успешно обработанный элемент ставки (V1).
 *
 * @since task-170
 */
export interface V1SetNormQueryBidsSuccessItem {
  /** ID кампании */
  advertId: number;
  /** Артикул WB */
  nmId: number;
  /** Поисковый кластер — группа похожих поисковых запросов */
  normQuery: string;
  /**
   * Валюта [кабинета продавца](https://cmp.wildberries.ru/campaigns/finances) (ISO 4217, напр. 'RUB').
   */
  currency: string;
}

/**
 * Элемент с причиной отклонения ставки (V1).
 *
 * @since task-170
 */
export interface V1SetNormQueryBidsFailItem {
  /** ID кампании */
  advertId: number;
  /** Артикул WB */
  nmId: number;
  /** Поисковый кластер — группа похожих поисковых запросов */
  normQuery: string;
  /** Описание причины ошибки */
  reason: string;
}

/**
 * Ответ метода POST /api/advert/v1/normquery/bids (V1, валюта кабинета).
 *
 * @since task-170
 */
export interface V1SetNormQueryBidsResponse {
  /** Успешно обработанные ставки */
  success: V1SetNormQueryBidsSuccessItem[];
  /** Отклонённые ставки с указанием причины */
  failed: V1SetNormQueryBidsFailItem[];
}

// ============================================================================
// UpdateCampaignProducts Types (PATCH /adv/v0/auction/nms)
// ============================================================================

/**
 * Request for adding/removing products from campaigns
 *
Description: Only for Type 9 campaigns.
 * Max 20 campaigns, max 50 products per campaign.
 */
export interface UpdateCampaignProductsRequest {
  /**
   * Campaigns to update
   * Max items: 20
   */
  campaigns: CampaignProductsUpdate[];
}

/**
 * Single campaign update item
 */
export interface CampaignProductsUpdate {
  /** Campaign ID */
  advert_id: number;
  /**
   * WB article IDs to add
   * For added products, the current minimum bid is set.
   * Max items: 50
   */
  add_nms?: number[];
  /**
   * WB article IDs to delete
   * Max items: 50
   */
  delete_nms?: number[];
}

/**
 * Response from updateCampaignProducts
 */
export interface UpdateCampaignProductsResponse {
  /** Results of product updates */
  nms: CampaignProductsResult[];
}

/**
 * Result for a single campaign update
 */
export interface CampaignProductsResult {
  /** Campaign ID */
  advert_id: number;
  /** Product cards result */
  nms: {
    /** Successfully added product cards */
    added: number[];
    /** Successfully deleted product cards */
    deleted: number[];
  };
}

// ============================================================================
// Minus Phrases Types (task-54)
// ============================================================================

/**
 * Request to get minus phrases for campaigns
 */
export interface GetMinusPhrasesRequest {
  /** Array of campaign/product items (max 100) */
  items: GetMinusPhrasesRequestItem[];
}

/**
 * Item in get minus phrases request
 */
export interface GetMinusPhrasesRequestItem {
  /** Campaign ID */
  advert_id: number;
  /**
   * WB Article ID
   * - Type 8 campaigns: use nm_id=0 for campaign-wide settings
   * - Type 9 campaigns: use actual WB article ID
   */
  nm_id: number;
}

/**
 * Response with minus phrases
 */
export interface GetMinusPhrasesResponse {
  /** Array of items with minus phrases */
  items: GetMinusPhrasesResponseItem[];
}

/**
 * Item in get minus phrases response
 */
export interface GetMinusPhrasesResponseItem {
  /** Campaign ID */
  advert_id: number;
  /** WB Article ID */
  nm_id: number;
  /** List of minus phrases (may be empty or undefined) */
  norm_queries?: string[];
}

/**
 * Request to set minus phrases for a campaign
 * WARNING: Sending an empty norm_queries array REMOVES ALL minus phrases!
 */
export interface SetMinusPhrasesRequest {
  /** Campaign ID */
  advert_id: number;
  /**
   * WB Article ID
   * - Type 8 campaigns: use nm_id=0 for campaign-wide settings
   * - Type 9 campaigns: use actual WB article ID
   */
  nm_id: number;
  /**
   * Minus phrases (max 1000)
   * WARNING: Empty array removes ALL minus phrases!
   */
  norm_queries: string[];
}

// ============================================================================
// Search Cluster Statistics Types (task-55)
// ============================================================================

/**
 * Request to get search cluster statistics
 */
export interface GetSearchClusterStatsRequest {
  /** Start date in YYYY-MM-DD format */
  from: string;
  /** End date in YYYY-MM-DD format */
  to: string;
  /** Array of campaign/product items (max 100) */
  items: GetSearchClusterStatsRequestItem[];
}

/**
 * Item in search cluster stats request
 */
export interface GetSearchClusterStatsRequestItem {
  /** Campaign ID */
  advert_id: number;
  /**
   * WB Article ID
   * - Type 8 campaigns: use nm_id=0 for aggregate statistics
   * - Type 9 campaigns: use actual WB article ID
   */
  nm_id: number;
}

/**
 * Response with search cluster statistics
 */
export interface GetSearchClusterStatsResponse {
  /** Array of statistics per campaign/product */
  stats: GetSearchClusterStatsItem[];
}

/**
 * Statistics item for a campaign/product
 */
export interface GetSearchClusterStatsItem {
  /** Campaign ID */
  advert_id: number;
  /** WB Article ID */
  nm_id: number;
  /** Array of statistics per search cluster */
  stats: SearchClusterStatEntry[];
}

/**
 * Statistics entry for a single search cluster
 */
export interface SearchClusterStatEntry {
  /** Search cluster (normalized query) */
  norm_query: string;
  /** Number of views */
  views: number;
  /** Number of clicks */
  clicks: number;
  /** Number of add-to-basket actions */
  atbs: number;
  /** Number of orders */
  orders: number;
  /** Click-through rate (%) */
  ctr: number;
  /** Cost per click (RUB) */
  cpc: number;
  /** Cost per mille - cost per 1000 impressions (RUB) */
  cpm: number;
  /** Average position on search results page */
  avg_pos: number;
  /** Количество заказанных товаров, шт. */
  shks?: number;
  /** Затраты на продвижение товара в поисковом кластере, ₽ */
  spend?: number;
  /**
   * Валюта [кабинета продавца](https://cmp.wildberries.ru/campaigns/finances) (ISO 4217, напр. 'RUB').
   */
  currency?: string;
}

// ============================================================================
// Bid Recommendations Types
// ============================================================================

/** Parameters for the bid recommendations endpoint
 * @since 3.4.0 */
export interface GetBidsRecommendationsParams {
  /** Campaign ID */
  advertId: number;
  /** WB article ID */
  nmId: number;
}

/** Bid value in kopecks */
export interface ReachBid {
  /** Bid amount in kopecks */
  bidKopecks: number;
  /** Minimum allowed bid in kopecks — the floor. Bidding below this triggers WB 400 "wrong bid value". */
  bidKopecksMin?: number;
}

/** Recommended bids for a search cluster (norm query) */
export interface NormQueryBidRecommendation {
  /** Normalized search query text */
  normQuery: string;
  /** Bid for maximum reach */
  reachMax: ReachBid;
  /** Bid for medium reach */
  reachMedium: ReachBid;
  /** Bid for minimum reach */
  reachMin: ReachBid;
}

/** Recommended base bids for the product card */
export interface BaseBidRecommendation {
  /** Competitive bid level */
  competitiveBid?: ReachBid;
  /** Leaders bid level */
  leadersBid?: ReachBid;
  /** Top-2 position bid level */
  top2?: ReachBid;
}

/**
 * Recommended CPC bids per listing position range.
 *
 * @since task-200 (WB news 2026-09 — CPC recommendations)
 */
export interface CpcBidRecommendationLevel {
  /** Recommended bid for positions 1-2 */
  range1To2: ReachBid;
  /** Recommended bid for positions 3-10 */
  range3To10: ReachBid;
  /** Recommended bid for positions 11-34 */
  range11To34: ReachBid;
}

/** Legacy 7.x response accepted by the bid range helpers.
 *
 * The response shape depends on the campaign payment type (discriminated by
 * `paymentType`, WB news 2026-09):
 * - `cpm` (pay per impression): `normQueries` and optional `base`;
 * - `cpc` (pay per click): `levels` is populated (recommended bids per
 *   listing position range) — `base`/`normQueries` are absent.
 *
 * The 7.x declaration assumes complete bids. For optional amounts and reach
 * objects in the WB schema see {@link V0BidsRecommendationsWireResponse}.
 *
 * @since 3.4.0; CPC variant since task-200 (WB news 2026-09)
 */
export interface BidsRecommendationsResponse {
  /** Campaign ID */
  advertId: number;
  /** WB article ID */
  nmId: number;
  /**
   * Payment type: `cpm` — for impressions; `cpc` — for clicks.
   *
   * @since task-200 (WB news 2026-09)
   */
  paymentType?: 'cpm' | 'cpc';
  /** Recommended base bids for the product card (CPM campaigns) */
  base?: BaseBidRecommendation;
  /** Recommended bids per search cluster (CPM campaigns) */
  normQueries?: NormQueryBidRecommendation[];
  /**
   * Recommended bids per listing position range (CPC campaigns).
   *
   * @since task-200 (WB news 2026-09)
   */
  levels?: CpcBidRecommendationLevel[];
}

interface WireBid {
  bidKopecks?: number;
}

interface WireReachBid extends WireBid {
  bidKopecksMin?: number;
}

/**
 * WB HTTP 200 body for GET /api/advert/v0/bids/recommendations.
 * Result of getBidsRecommendations in 8.x. Narrow by paymentType.
 * Check each amount independently, including inside required CPC ranges.
 *
 * @since task-332
 */
export type V0BidsRecommendationsWireResponse =
  | {
      advertId: number;
      nmId: number;
      paymentType: 'cpm';
      base?: {
        competitiveBid?: WireBid;
        leadersBid?: WireBid;
        top2?: WireBid;
      };
      normQueries: {
        normQuery: string;
        reachMin?: WireReachBid;
        reachMedium?: WireReachBid;
        reachMax?: WireReachBid;
      }[];
    }
  | {
      advertId: number;
      nmId: number;
      paymentType: 'cpc';
      levels: {
        range1To2: WireBid;
        range3To10: WireBid;
        range11To34: WireBid;
      }[];
    };

// ============================================================================
// Seller Recommendations (Item Recommendations) Types
// ============================================================================
// Source: WB Content API — POST /api/content/v1/recommendations/{list,set}
// (content-api domain; documented under the promotion tag).
// Schema captured 2026-07-10 from official WB docs snippets + release-notes
// id=190/196/471 + community SDKs. The live promotion spec (295K) exceeded the
// in-session fetch threshold (dev.wildberries.ru antibot-protected), so the
// `list` request filter + entry shape are INFERRED from the confirmed `set`
// shape — verify field-level precision against the live OpenAPI (task-156 AC#9).

/** Per-item error returned in the `errors` array on partial success (HTTP 200). */
export interface RecommendationError {
  /** WB item number that failed. */
  nmID: number;
  /** Human-readable error reason (e.g. "Товар не найден"). */
  error: string;
}

/** A recommended-items assignment for one product card (`/set` request item). */
export interface RecommendationsSetItem {
  /** WB item number of the product whose recommendations are being set. */
  nmID: number;
  /** WB item numbers to display as recommendations for this product.
   *  Send an empty array to clear the product's recommendations. */
  tagsIDs: number[];
}

/** One product's current recommendation assignments (`/list` response entry). */
export interface RecommendationEntry {
  /** WB item number (product). */
  nmID: number;
  /** WB item numbers currently set as recommendations for this product. */
  tagsIDs: number[];
}

/** Request body for POST /api/content/v1/recommendations/set — array of per-product assignments. */
export type SetRecommendationsRequest = RecommendationsSetItem[];

/** Response for POST /api/content/v1/recommendations/set.
 *  `data` is `null`. On PARTIAL success WB still returns HTTP 200 — inspect `errors`. */
export interface SetRecommendationsResponse {
  /** Always `null` for the set method. */
  data: null;
  /** Per-item errors. Populated on partial success (HTTP 200); empty on full success. */
  errors: RecommendationError[];
  /** Additional error details (structure not documented in samples; `null` when absent). */
  additionalErrors: unknown;
}

/** Request filter for POST /api/content/v1/recommendations/list.
 *  INFERRED shape — verify the exact filter fields against the live spec (AC#9). */
export interface ListRecommendationsRequest {
  /** Optional WB item numbers to fetch recommendations for. Omit to list all. */
  nmIDs?: number[];
}

/** Response for POST /api/content/v1/recommendations/list — entries in `data`. */
export interface ListRecommendationsResponse {
  /** Recommendation entries per product; `null` if empty/unavailable. */
  data: RecommendationEntry[] | null;
  /** Per-item errors. Populated on partial success (HTTP 200); empty on full success. */
  errors: RecommendationError[];
  /** Additional error details (structure not documented in samples; `null` when absent). */
  additionalErrors: unknown;
}

// ============================================================================
// V2 Budget Types (task-191)
// ============================================================================
// Source: WB Promotion API — POST /api/advert/v2/budget
// Schema captured 2026-09-23 from .omc/artifacts/wb-specs/promotion.json
// (official OpenAPI, operationId postV2Budget).

/**
 * Запрос метода POST /api/advert/v2/budget — бюджеты нескольких кампаний.
 *
 * @since task-191
 */
export interface V2BudgetRequest {
  /**
   * ID кампаний. От 1 до 50 элементов.
   */
  advertIds: number[];
}

/**
 * Элемент ответа метода POST /api/advert/v2/budget — бюджет одной кампании.
 *
 * @since task-191
 */
export interface V2BudgetAdvert {
  /** ID кампании */
  advertId: number;
  /**
   * Валюта [кабинета продавца](https://cmp.wildberries.ru/campaigns/finances) (ISO 4217, напр. 'RUB').
   */
  currency: string;
  /**
   * Бюджет кампании в БАЗОВЫХ единицах валюты
   * [кабинета продавца](https://cmp.wildberries.ru/campaigns/finances) —
   * НЕ в минорных (не в копейках).
   */
  total: number;
}

/**
 * Ответ метода POST /api/advert/v2/budget — бюджеты кампаний.
 *
 * Бюджет возвращается только для кампаний в статусах `4` (готова к запуску),
 * `9` (активна) и `11` (на паузе). Если по запрошенной кампании нет данных
 * (не тот статус или кампания не принадлежит продавцу), соответствующий
 * элемент массива — `null`.
 *
 * @since task-191
 */
export interface V2BudgetResponse {
  /** Данные кампаний; элементы могут быть `null` */
  adverts: (V2BudgetAdvert | null)[];
}

// ============================================================================
// Finance Types (task-295)
// ============================================================================
// Source: wildberries_api_doc/08-promotion/finansy.yaml — GET /adv/v1/balance,
// POST /adv/v1/budget/deposit, GET /adv/v1/upd, GET /adv/v1/payments.
//
// Именованные версии типов, которые до task-295 были объявлены анонимно прямо в сигнатурах
// методов. Это type-алиасы, а не interface, намеренно: алиас объектного типа полностью
// взаимозаменяем с прежним анонимным типом. У interface нет неявной индексной сигнатуры,
// поэтому с ним результат метода перестал бы присваиваться в `Record<string, unknown>`,
// а query-параметры нельзя было бы передать в `RequestOptions.params` без копирования объекта.

/* eslint-disable @typescript-eslint/consistent-type-definitions -- drop-in aliases for the former inline types, see the note above */

/**
 * Промо-бонусы в ответе {@link AdvBalanceResponse}.
 *
 * @since task-295
 */
export type AdvBalanceCashback = {
  /** Сумма промо-бонусов */
  sum?: number;
  /** Процент от суммы пополнения бюджета кампании, который можно оплатить промо-бонусами за один раз */
  percent?: number;
  /** Дата окончания действия промо-бонусов (ISO 8601) */
  expiration_date?: string;
};

/**
 * Ответ `GET /adv/v1/balance` — счёт, баланс и бонусы кабинета WB Продвижение
 * ({@link PromotionModule.getAdvBalance}).
 *
 * @since task-295
 */
export type AdvBalanceResponse = {
  /** Счёт */
  balance?: number;
  /** Баланс */
  net?: number;
  /** Бонусы */
  bonus?: number;
  /**
   * Валюта кабинета продавца (ISO 4217, напр. 'RUB'). Поле добавлено в SDK в task-170;
   * в схеме WB этого метода его нет.
   */
  currency?: string;
  /** Промо-бонусы */
  cashbacks?: AdvBalanceCashback[];
};

/**
 * Тело запроса `POST /adv/v1/budget/deposit` — пополнение бюджета кампании
 * ({@link PromotionModule.createBudgetDeposit}).
 *
 * @since task-295
 */
export type BudgetDepositRequest = {
  /** Общая сумма пополнения бюджета */
  sum?: number;
  /**
   * Сумма пополнения бюджета промо-бонусами. Пополнить можно только процент от общей суммы,
   * указанный в поле `percent` ответа {@link PromotionModule.getAdvBalance}; остаток спишется
   * с источника пополнения `type`. Промо-бонусы доступны только для источников `0` и `1`.
   */
  cashback_sum?: number;
  /**
   * Процент от суммы пополнения, который можно пополнить промо-бонусами — значение поля
   * `percent` из ответа {@link PromotionModule.getAdvBalance}. Обязателен, если указан
   * `cashback_sum`.
   */
  cashback_percent?: number;
  /** Тип источника пополнения: `0` — счёт, `1` — баланс, `3` — бонусы */
  type?: number;
  /**
   * Флаг возврата ответа: `true` — в ответе вернётся обновлённый размер бюджета кампании,
   * `false` или не указан — не вернётся
   */
  return?: boolean;
};

/**
 * Query-параметры `POST /adv/v1/budget/deposit` ({@link PromotionModule.createBudgetDeposit}).
 *
 * @since task-295
 */
export type BudgetDepositParams = {
  /** ID кампании */
  id: number;
};

/**
 * Query-параметры `GET /adv/v1/upd` — история затрат ({@link PromotionModule.getAdvUpd}).
 *
 * @since task-295
 */
export type GetAdvUpdParams = {
  /** Начало интервала, `YYYY-MM-DD` */
  from: string;
  /** Конец интервала, `YYYY-MM-DD`. Минимальный интервал — 1 день, максимальный — 31 */
  to: string;
};

/**
 * Элемент ответа `GET /adv/v1/upd` — одно списание ({@link PromotionModule.getAdvUpd}).
 *
 * @since task-295
 */
export type AdvUpdItem = {
  /** Номер выставленного документа */
  updNum?: number;
  /** Время списания */
  updTime?: string;
  /** Выставленная сумма */
  updSum?: number;
  /** ID кампании */
  advertId?: number;
  /** Название кампании */
  campName?: string;
  /** Тип кампании */
  advertType?: number;
  /** Источник списания: `Баланс`, `Бонусы`, `Счёт`, `Кэшбэк` */
  paymentType?: string;
  /**
   * Статус кампании: `-1` — удалена, `4` — готова к запуску, `7` — завершена, `8` — отменена,
   * `9` — активна, `11` — на паузе
   */
  advertStatus?: number;
};

/**
 * Query-параметры `GET /adv/v1/payments` — история пополнений счёта
 * ({@link PromotionModule.getAdvPayments}).
 *
 * @since task-295
 */
export type GetAdvPaymentsParams = {
  /** Начало интервала, `YYYY-MM-DD` */
  from?: string;
  /** Конец интервала, `YYYY-MM-DD`. Минимальный интервал — 1 день, максимальный — 31 */
  to?: string;
};

/**
 * Элемент ответа `GET /adv/v1/payments` — одно пополнение счёта
 * ({@link PromotionModule.getAdvPayments}).
 *
 * @since task-295
 */
export type AdvPaymentItem = {
  /** ID платежа */
  id?: number;
  /** Дата платежа */
  date?: string;
  /** Сумма платежа */
  sum?: number;
  /** Тип источника списания: `0` — счёт, `1` — баланс, `3` — картой */
  type?: number;
  /** Статус: `0` — ошибка, `1` — обработано */
  statusId?: number;
  /** Статус операции при оплате картой: `success`, `fail`, `pending`, `unknown` */
  cardStatus?: string;
  /**
   * Код валюты по ISO 4217, например `RUB`. В схеме WB для ответа HTTP 200
   * это поле необязательно для каждого платежа.
   */
  currency?: string;
};

/**
 * Node.js body of `GET /adv/v1/payments`: payment history (200) or an empty
 * string (bodyless 204). An empty array is a valid 200 response.
 *
 * @since task-327
 */
export type AdvPaymentsResponse = AdvPaymentItem[] | '';

// ============================================================================
// Minimum Bids Types (task-295)
// ============================================================================
// Source: wildberries_api_doc/08-promotion/sozdanie-kampaniy.yaml — POST /api/advert/v1/bids/min.
// Type-алиасы по той же причине, что и в разделе «Finance Types (task-295)».

/**
 * Тело запроса `POST /api/advert/v1/bids/min` — минимальные ставки для карточек товаров
 * ({@link PromotionModule.getBidsMinV2}).
 *
 * @since task-295
 */
export type BidsMinRequest = {
  /** ID кампании */
  advert_id: number;
  /** Список артикулов WB, от 1 до 100 */
  nm_ids: number[];
  /** Тип оплаты: `cpm` — за показы, `cpc` — за клик */
  payment_type: 'cpm' | 'cpc';
  /** Места размещения */
  placement_types: PlacementType[];
};

/**
 * Минимальная ставка для одного места размещения в {@link BidsMinItem}.
 *
 * @since task-295
 */
export type BidsMinPlacementBid = {
  /** Место размещения */
  type: PlacementType;
  /** Минимальная ставка, копейки */
  value: number;
  /**
   * Код валюты по ISO 4217, например `RUB`. В схеме WB для ответа HTTP 200
   * каждая ставка в `bids[].bids[]` должна содержать `type`, `value` и `currency`.
   * В SDK 7.x поле `currency` остаётся необязательным для совместимости.
   * Сделать его обязательным можно только в следующей мажорной версии.
   */
  currency?: string;
};

/**
 * Карточка товара со ставками в {@link BidsMinResponse}.
 *
 * @since task-295
 */
export type BidsMinItem = {
  /** Артикул WB */
  nm_id: number;
  /** Список ставок по местам размещения */
  bids: BidsMinPlacementBid[];
};

/**
 * Ответ `POST /api/advert/v1/bids/min` — минимальные ставки для карточек товаров
 * ({@link PromotionModule.getBidsMinV2}).
 *
 * @since task-295
 */
export type BidsMinResponse = {
  /** Список карточек товаров со ставками */
  bids: BidsMinItem[];
};

/* eslint-enable @typescript-eslint/consistent-type-definitions */

// ============================================================================
// V0 Daily Limits Types (task-186)
// ============================================================================
// Source: WB Promotion API — GET/PUT /api/advert/v0/daily-limits
// Schema captured 2026-09-23 from .omc/artifacts/wb-specs/promotion.json
// (official OpenAPI, operationIds getV0DailyLimits / putV0DailyLimits).

/**
 * Элемент ответа метода GET /api/advert/v0/daily-limits — настройки
 * дневного лимита одной CPC-кампании.
 *
 * @since task-186
 */
export interface V0DailyLimitAdvert {
  /** ID кампании */
  advertId: number;
  /**
   * Включён ли дневной лимит:
   * - `true` — включён
   * - `false` — выключен
   */
  enabled: boolean;
  /**
   * Сумма дневного лимита в минорных единицах валюты — 0.01 базовой единицы валюты
   * [кабинета продавца](https://cmp.wildberries.ru/campaigns/finances).
   */
  dailyLimit: number;
  /**
   * Потрачено сегодня в минорных единицах валюты — 0.01 базовой единицы валюты
   * [кабинета продавца](https://cmp.wildberries.ru/campaigns/finances).
   */
  spentToday: number;
  /** Код валюты (ISO 4217, напр. 'RUB') */
  currency: string;
  /**
   * Перенос остатка дневного лимита на следующий день. Если лимит не израсходован
   * за сутки, остаток добавляется к лимиту следующего дня; расходы на продвижение
   * при этом не увеличиваются:
   * - `true` — перенос включён
   * - `false` — перенос выключен
   */
  carryOverEnabled: boolean;
  /**
   * Достаточен ли текущий дневной лимит для ставок кампании:
   * - `true` — да
   * - `false` — нет, рекомендуется повысить лимит, иначе бюджет кампании
   *   может расходоваться неравномерно
   */
  valid: boolean;
  /**
   * Рекомендуемый минимальный дневной лимит по текущим ставкам кампании,
   * в минорных единицах валюты — 0.01 базовой единицы валюты
   * [кабинета продавца](https://cmp.wildberries.ru/campaigns/finances).
   */
  requiredLimit: number;
}

/**
 * Ответ метода GET /api/advert/v0/daily-limits — текущие настройки дневных
 * лимитов CPC-кампаний.
 *
 * @since task-186
 */
export interface V0GetDailyLimitsResponse {
  /** Настройки дневных лимитов по запрошенным кампаниям */
  adverts: V0DailyLimitAdvert[];
}

/**
 * Запрос метода PUT /api/advert/v0/daily-limits — включение, обновление
 * или отключение дневного лимита бюджета CPC-кампаний.
 *
 * Поля `dailyLimit` и `carryOverEnabled` обязательны при `enabled: true`.
 *
 * @since task-186
 */
export interface V0PutDailyLimitsRequest {
  /** ID кампаний. От 1 до 100 элементов, каждый >= 1 */
  advertIds: number[];
  /**
   * Включить лимит:
   * - `true` — да
   * - `false` — нет (выключить)
   */
  enabled: boolean;
  /**
   * Сумма дневного лимита в минорных единицах валюты — 0.01 базовой единицы валюты
   * [кабинета продавца](https://cmp.wildberries.ru/campaigns/finances).
   * Обязателен при `enabled: true`. Минимально допустимая сумма возвращается
   * полем `minDailyLimit` метода {@link V2GetConfigResponse}
   * (GET /api/advert/v1/config).
   */
  dailyLimit?: number;
  /**
   * Переносить неиспользованный остаток лимита на следующий день:
   * - `true` — да
   * - `false` — нет
   *
   * Обязателен при `enabled: true`.
   */
  carryOverEnabled?: boolean;
}

/**
 * Диапазон поисковых позиций, который поддерживает автобиддер.
 *
 * `from` и `to` — позиции в поисковой выдаче (начало и конец диапазона).
 * Допустимые диапазоны: `1–2`, `3–10`, `11–34`.
 *
 * @since task-264
 */
export interface V0AutobidPositionRange {
  /** Начальная позиция диапазона */
  from: number;
  /** Конечная позиция диапазона */
  to: number;
}

/**
 * Настройка автобиддера одной кампании и одного артикула — элемент ответа
 * метода GET /api/advert/v0/autobid.
 *
 * @since task-264
 */
export interface V0AutobidSetting {
  /** ID кампании */
  advertId: number;
  /** Артикул WB */
  nmId: number;
  /**
   * Автобиддер включён для связки кампания + артикул:
   * - `true` — да
   * - `false` — нет
   */
  enabled: boolean;
  /**
   * Максимальная ставка за клик в минорных единицах валюты — 0.01 базовой единицы
   * валюты [кабинета продавца](https://cmp.wildberries.ru/campaigns/finances).
   * Должна быть кратна шагу ставки (`cpcStep`) и не превышать `cpcMaxBid` —
   * оба значения возвращаются методом GET /api/advert/v1/config.
   */
  maxBid: number;
  /** Валюта [кабинета продавца](https://cmp.wildberries.ru/campaigns/finances) (ISO 4217, напр. 'RUB') */
  currency: string;
  /** Диапазон поисковых позиций, который поддерживает автобиддер */
  positionRange?: V0AutobidPositionRange;
}

/**
 * Ответ метода GET /api/advert/v0/autobid — текущие настройки автобиддера.
 *
 * @since task-264
 */
export interface V0GetAutobidResponse {
  /** Настройки автобиддера по каждой запрошенной связке кампания + артикул */
  settings: V0AutobidSetting[];
}

/**
 * Настройка автобиддера — элемент запроса метода PUT /api/advert/v0/autobid.
 *
 * При `enabled: true` поля `positionRange` и `maxBid` обязательны.
 * При `enabled: false` текущие настройки сохраняются — автобиддер можно
 * будет включить повторно.
 *
 * @since task-264
 */
export interface V0PutAutobidSetting {
  /** Артикул WB */
  nmId: number;
  /**
   * Включить автобиддер для артикула:
   * - `true` — включить (обязательны `positionRange` и `maxBid`)
   * - `false` — выключить, сохранив текущие настройки для повторного включения
   */
  enabled: boolean;
  /**
   * Диапазон поисковых позиций, который поддерживает автобиддер.
   * Допустимые диапазоны: `1–2`, `3–10`, `11–34`.
   *
   * Обязателен при `enabled: true`.
   */
  positionRange?: V0AutobidPositionRange;
  /**
   * Максимальная ставка за клик в минорных единицах валюты — 0.01 базовой единицы
   * валюты [кабинета продавца](https://cmp.wildberries.ru/campaigns/finances).
   * Обязателен при `enabled: true`; должен быть кратным шагу ставки `cpcStep`
   * и не превышать `cpcMaxBid` метода GET /api/advert/v1/config
   * ({@link V2GetConfigResponse}). Минимальная ставка — ответ метода
   * POST /api/advert/v1/bids/min (`{@link PromotionModule.getBidsMinV2}`)
   * с `type: 'search'`.
   *
   * См. метод `PromotionModule.getBidsMinV2`.
   */
  maxBid?: number;
}

/**
 * Запрос метода PUT /api/advert/v0/autobid — настройка автобиддера кампании.
 *
 * Метод доступен только для кампаний в статусах `4` (готова к запуску),
 * `9` (активна) и `11` (на паузе).
 *
 * @since task-264
 */
export interface V0PutAutobidRequest {
  /** ID кампании */
  advertId: number;
  /** Настройки автобиддера по артикулам (минимум 1 элемент) */
  settings: V0PutAutobidSetting[];
}

/**
 * Элемент ответа метода PUT /api/advert/v0/daily-limits — результат
 * установки дневного лимита одной кампании.
 *
 * @since task-186
 */
export interface V0PutDailyLimitsAdvertResult {
  /** ID кампании */
  advertId: number;
  /**
   * Установленный дневной лимит ниже рекомендованного минимума по текущим
   * ставкам (`requiredLimit`):
   * - `true` — да
   * - `false` — нет
   */
  belowMinLimit: boolean;
  /**
   * Рекомендуемый минимальный дневной лимит по текущим ставкам кампании,
   * в минорных единицах валюты — 0.01 базовой единицы валюты
   * [кабинета продавца](https://cmp.wildberries.ru/campaigns/finances).
   * При меньшем лимите бюджет может расходоваться неравномерно и возможны
   * ошибки в кампании.
   */
  requiredLimit: number;
}

/**
 * Ответ метода PUT /api/advert/v0/daily-limits — результаты установки
 * дневных лимитов кампаний.
 *
 * @since task-186
 */
export interface V0PutDailyLimitsResponse {
  /** Результаты по каждой запрошенной кампании */
  adverts: V0PutDailyLimitsAdvertResult[];
}

// ============================================================================
// V0 Positions Types - NEW in task-256
// ============================================================================

/**
 * Query-параметры метода getV0Positions (GET /api/advert/v0/positions).
 */
export interface GetV0PositionsParams {
  /**
   * ID кампаний, от 1 до 50 значений.
   * SDK сериализует массив через запятую (`style: form, explode: false`).
   */
  advertIds: number[];
  /**
   * Артикулы WB (необязательный параметр).
   * SDK сериализует массив через запятую (`style: form, explode: false`).
   */
  nmIds?: number[];
  /** Начало периода, `YYYY-MM-DD` */
  beginDate: string;
  /** Конец периода, `YYYY-MM-DD` */
  endDate: string;
}

/**
 * Диапазон поисковых позиций — фиксированный интервал выдачи, для которого
 * считается распределение показов (перечисление WB).
 * - `1-2` — позиции 1–2
 * - `3-10` — позиции 3–10
 * - `11-34` — позиции 11–34
 * - `35-50` — позиции 35–50
 * - `51-100` — позиции 51–100
 * - `101-300` — позиции 101–300
 * - `301+` — позиции 301 и далее
 */
export type V0PositionsRangeBucket =
  | '1-2'
  | '3-10'
  | '11-34'
  | '35-50'
  | '51-100'
  | '101-300'
  | '301+';

/**
 * Распределение показов и кликов по одному диапазону поисковых позиций —
 * элемент массива `ranges` ответа метода GET /api/advert/v0/positions.
 *
 * Процентные поля (`clicksShare`, `ctr`, `viewsShare`) приходят числами (double).
 * Поля показов (`views`, `viewsShare`, `viewsNoBoost`) публикуются только
 * для CPM-кампаний (оплата за показы), поэтому в типе они необязательные.
 *
 * @since task-256
 */
export interface V0PositionsRange {
  /** Диапазон поисковых позиций */
  range: V0PositionsRangeBucket;
  /** Количество показов в диапазоне с бустом (только для CPM-кампаний) */
  views?: number;
  /**
   * Доля показов диапазона от всех показов листинга за день, %
   * (только для CPM-кампаний)
   */
  viewsShare?: number;
  /** Количество показов в диапазоне без буста (только для CPM-кампаний) */
  viewsNoBoost?: number;
  /** Количество кликов в диапазоне */
  clicks: number;
  /** Доля кликов диапазона от всех кликов листинга за день, % */
  clicksShare: number;
  /** CTR — отношение кликов к показам, % */
  ctr: number;
}

/**
 * Позиции в поисковой выдаче по одной кампании × артикул × дата —
 * строка ответа метода GET /api/advert/v0/positions.
 *
 * Медианные позиции — целые числа. `posMedianDiff` — насколько медианная позиция
 * без буста (`posNoboostMedian`) ниже позиции с бустом (`posMedian`):
 * `posNoboostMedian - posMedian`.
 *
 * @since task-256
 */
export interface V0PositionsRow {
  /** ID кампании */
  advertId: number;
  /** Артикул WB */
  nmId: number;
  /** Дата, за которую приведена информация, `YYYY-MM-DD` */
  date: string;
  /** Медианная позиция листинга в поиске с бустом */
  posMedian: number;
  /** Медианная позиция листинга в поиске без буста */
  posNoboostMedian: number;
  /** Насколько буст поднял листинг в выдаче: `posNoboostMedian - posMedian` */
  posMedianDiff: number;
  /** Диапазоны позиций */
  ranges: V0PositionsRange[];
}

/**
 * Ответ метода getV0Positions (GET /api/advert/v0/positions).
 *
 * @since task-256
 */
export interface V0PositionsResponse {
  /** Позиции в поисковой выдаче по каждой комбинации кампания × артикул × дата */
  rows: V0PositionsRow[];
}
