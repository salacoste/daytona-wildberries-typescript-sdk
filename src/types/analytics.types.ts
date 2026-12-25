/**
 * Hand-maintained TypeScript types for analytics module
 * OpenAPI reference: wildberries_api_doc/11-analytics.yaml
 *
 * Protected from SDK generator writes.
 *
 * Original generation: 2025-12-14T23:02:33.804Z
 */

/**
 * Параметры запроса для формирования главной страницы:
 *  - `currentPeriod` — текущий период
 *  - `pastPeriod` — предыдущий период для сравнения
 */
export interface MainRequest {
  currentPeriod: Period;
  pastPeriod?: PastPeriod;
  /** Список артикулов WB для фильтрации */
  nmIds?: number[];
  /** Список ID предметов для фильтрации */
  subjectIds?: number[];
  /** Список брендов для фильтрации */
  brandNames?: string[];
  /** Список ID ярлыков для фильтрации */
  tagIds?: number[];
  positionCluster: PositionCluster;
  orderBy: OrderBy;
  /** Показать данные по прямым запросам с [подменным артикулом](https://seller.wildberries.ru/help-center/article/A-524) */
  includeSubstitutedSKUs?: boolean;
  /** Показать данные по поисковым запросам без учёта подменного артикула */
  includeSearchTexts?: boolean;
  /** Количество групп товаров в ответе */
  limit: number;
  /** После какого элемента выдавать данные */
  offset: number;
}

export interface MainResponse {
  commonInfo: CommonInfo;
  positionInfo: PositionInfo;
  visibilityInfo: VisibilityInfo;
  /**
   * Валюта отчёта (ISO 4217, например "RUB").
   * Spec marks `currency` as required; kept optional `?` per codebase convention
   * (WB omits empty fields).
   */
  currency?: string;
  /** Список элементов таблицы */
  groups?: TableGroupItem[];
}

export interface CommonInfo {
  /** Рейтинг продавца */
  supplierRating: {
    /** Текущий рейтинг продавца */
    current: number;
    /** Динамика по сравнению с предыдущим периодом, % */
    dynamics?: number;
  };
  /** Количество товаров в рекламе */
  advertisedProducts: {
    /** Текущее количество товаров в рекламе */
    current: number;
    /** Динамика по сравнению с предыдущим периодом, % */
    dynamics?: number;
  };
  /** Общее количество товаров */
  totalProducts: number;
}

/**
 * Информация о позиции товара
 */
export interface PositionInfo {
  /** Средняя позиция товара в результатах поиска */
  average: {
    /** Текущая средняя позиция товара */
    current: number;
    /** Динамика по сравнению с предыдущим периодом, % */
    dynamics?: number;
  };
  /** Медианная позиция товара в результатах поиска */
  median: {
    /** Текущая медианная позиция товара */
    current: number;
    /** Динамика по сравнению с предыдущим периодом, % */
    dynamics?: number;
  };
  /** Данные для чарта по средней и медианной позиции товара в результатах поиска */
  chartItems: SearchReportPositionChartItem[];
  clusters: SearchReportPositionClusters;
}

export interface SearchReportPositionChartItem {
  /** Дата */
  dt: string;
  /** Средняя позиция товара в результатах поиска */
  average: number;
  /** Медианная позиция товара в результатах поиска */
  median: number;
}

/**
 * Количество товаров со средней позицией в поиске:
 *  - `firstHundred` — от 1 до 100
 *  - `secondHundred` — от 101 до 200
 *  - `below` — от 201 и ниже
 */
export interface SearchReportPositionClusters {
  /** от 1 до 100 */
  firstHundred: {
    /** Текущее количество товаров */
    current: number;
    /** Динамика по сравнению с предыдущим периодом, % */
    dynamics?: number;
  };
  /** от 101 до 200 */
  secondHundred: {
    /** Текущее количество товаров */
    current: number;
    /** Динамика по сравнению с предыдущим периодом, % */
    dynamics?: number;
  };
  /** от 201 и ниже */
  below: {
    /** Текущее количество товаров */
    current: number;
    /** Динамика по сравнению с предыдущим периодом, % */
    dynamics?: number;
  };
}

/**
 * Видимость карточек и переходы в карточки. По дням, неделям, месяцам
 */
export interface VisibilityInfo {
  /** Видимость — процент вероятности, что пользователь увидит карточку товара. Зависит от средней позиции */
  visibility: {
    /** Видимость в текущий период */
    current: number;
    /** Динамика по сравнению с предыдущим периодом, % */
    dynamics?: number;
  };
  /** Количество переходов в карточку товара из поиска */
  openCard: {
    /** Текущее количество переходов */
    current: number;
    /** Динамика по сравнению с предыдущим периодом, % */
    dynamics?: number;
  };
  /** Данные для отрисовки графика в личном кабинете по видимости и переходам в карточки по дням */
  byDay?: {
    dt: Date;
    /** Видимость карточки в результатах поиска, % */
    visibility: number;
    /** Количество переходов в карточку */
    open: number;
  }[];
  /** Данные для отрисовки графика в личном кабинете по видимости и переходам в карточки по неделям */
  byWeek?: {
    dt: Date;
    /** Видимость карточки в результатах поиска, % */
    visibility: number;
    /** Количество переходов в карточку */
    open: number;
  }[];
  /** Данные для отрисовки графика в личном кабинете по видимости и переходам в карточки по месяцам */
  byMonth?: {
    dt: Date;
    /** Видимость карточки в результатах поиска, % */
    visibility: number;
    /** Количество переходов в карточку */
    open: number;
  }[];
}

/**
 * К группе товаров относятся все карточки, подходящие хотя бы по одному из параметров:
 *  - `subjectName` — название предмета
 *  - `brandName` — бренд
 *  - `tagName` — название ярлыка
 */
export interface TableGroupItem {
  /** Название предмета */
  subjectName?: string;
  /** ID предмета */
  subjectId?: number;
  /** Бренд */
  brandName?: string;
  /** Название ярлыка */
  tagName?: string;
  /** ID ярлыка */
  tagId?: number;
  /** Метрики товара в таблице */
  metrics: {
    /** Средняя позиция товара в результатах поиска */
    avgPosition: {
      /** Текущая средняя позиция */
      current: number;
      /** Динамика по сравнению с предыдущим периодом, % */
      dynamics?: number;
    };
    /** Количество переходов в карточку товара из поиска */
    openCard: {
      /** Текущее количество переходов */
      current: number;
      /** Динамика по сравнению с предыдущим периодом, % */
      dynamics?: number;
    };
    /** Сколько раз товар из поиска добавили в корзину */
    addToCart: {
      /** Текущее количество */
      current: number;
      /** Динамика по сравнению с предыдущим периодом, % */
      dynamics?: number;
    };
    /** Конверсия в корзину из поиска — доля добавлений товара в корзину по отношению ко всем переходам в карточку товара из поиска */
    openToCart: {
      /** Текущая конверсия */
      current: number;
      /** Динамика по сравнению с предыдущим периодом, % */
      dynamics?: number;
    };
    /** Сколько раз товары из поиска заказали */
    orders: {
      /** Текущее количество */
      current: number;
      /** Динамика по сравнению с предыдущим периодом, % */
      dynamics?: number;
    };
    /** Конверсия в заказ из поиска — доля заказов товара по отношению ко всем добавлениям товара из поиска в корзину */
    cartToOrder: {
      /** Текущая конверсия */
      current: number;
      /** Динамика по сравнению с предыдущим периодом, % */
      dynamics?: number;
    };
    /** Процент видимости товара в результатах поиска */
    visibility: {
      /** Текущий процент видимости */
      current: number;
      /** Динамика по сравнению с предыдущим периодом, % */
      dynamics?: number;
    };
  };
  /** Массив товаров группы */
  items: TableProductItem[];
}

/**
 * Товар в группе для отчёта по поисковым запросам
 */
export interface TableProductItem {
  /** Артикул WB */
  nmId?: number;
  /** Название товара */
  name?: string;
  /** Артикул продавца */
  vendorCode?: string;
  /** Название предмета */
  subjectName?: string;
  /** Бренд */
  brandName?: string;
  /** URL главного фото карточки товара */
  mainPhoto?: string;
  /** Находится ли товар в продвижении в Поисковой выдаче */
  isAdvertised?: boolean;
  /** Искали ли товар по подменному артикулу */
  isSubstitutedSKU?: boolean;
  /** Есть ли рейтинг у карточки товара */
  isCardRated?: boolean;
  /** Рейтинг карточки товара */
  rating?: number;
  /** Рейтинг по отзывам */
  feedbackRating?: number;
  /** Цена товара */
  price?: {
    /** Минимальная цена продавца со скидкой (без учёта скидки WB Клуба) */
    minPrice: number;
    /** Максимальная цена продавца со скидкой (без учёта скидки WB Клуба) */
    maxPrice: number;
  };
  /** Средняя позиция товара в результатах поиска */
  avgPosition?: {
    /** Текущая средняя позиция */
    current: number;
    /** Динамика по сравнению с предыдущим периодом, % */
    dynamics?: number;
  };
  /** Количество переходов в карточку товара из поиска */
  openCard?: {
    /** Текущее количество переходов */
    current: number;
    /** Динамика по сравнению с предыдущим периодом, % */
    dynamics?: number;
  };
  /** Сколько раз товар из поиска добавили в корзину */
  addToCart?: {
    /** Текущее количество */
    current: number;
    /** Динамика по сравнению с предыдущим периодом, % */
    dynamics?: number;
  };
  /** Конверсия в корзину из поиска */
  openToCart?: {
    /** Текущая конверсия */
    current: number;
    /** Динамика по сравнению с предыдущим периодом, % */
    dynamics?: number;
  };
  /** Сколько раз товары из поиска заказали */
  orders?: {
    /** Текущее количество */
    current: number;
    /** Динамика по сравнению с предыдущим периодом, % */
    dynamics?: number;
  };
  /** Конверсия в заказ из поиска */
  cartToOrder?: {
    /** Текущая конверсия */
    current: number;
    /** Динамика по сравнению с предыдущим периодом, % */
    dynamics?: number;
  };
  /** Процент видимости товара в результатах поиска */
  visibility?: {
    /** Текущий процент видимости */
    current: number;
    /** Динамика по сравнению с предыдущим периодом, % */
    dynamics?: number;
  };
}

/**
 * Параметры запроса для пагинации по группам:
 *  - `currentPeriod` — текущий период
 *  - `pastPeriod` — предыдущий период для сравнения
 */
export interface TableGroupRequest {
  currentPeriod: Period;
  pastPeriod?: PastPeriod;
  /** Список артикулов WB для фильтрации */
  nmIds?: number[];
  /** Список ID предметов для фильтрации */
  subjectIds?: number[];
  /** Список брендов для фильтрации */
  brandNames?: string[];
  /** Список ID ярлыков для фильтрации */
  tagIds?: number[];
  orderBy: OrderByGrTe;
  positionCluster: PositionCluster;
  /** Показать данные по прямым запросам с [подменным артикулом](https://seller.wildberries.ru/help-center/article/A-524) */
  includeSubstitutedSKUs?: boolean;
  /** Показать данные по поисковым запросам без учёта подменного артикула */
  includeSearchTexts?: boolean;
  /** Количество групп товаров в ответе */
  limit: number;
  /** После какого элемента выдавать данные */
  offset: number;
}

export interface TableGroupResponse {
  /** Список групп товаров для таблицы */
  groups: TableGroupItem[];
  /**
   * Валюта отчёта (ISO 4217, например "RUB").
   * Spec marks `currency` as required; kept optional `?` per codebase convention
   * (WB omits empty fields).
   */
  currency?: string;
}

/**
 * Параметры запроса для пагинации по товарам в группе:
 *  - `currentPeriod` — текущий период
 *  - `pastPeriod` — предыдущий период для сравнения
 */
export interface TableDetailsRequest {
  currentPeriod: Period;
  pastPeriod?: PastPeriod;
  /** ID предмета */
  subjectId?: number;
  /** Название товара */
  brandName?: string;
  /** ID ярлыка */
  tagId?: number;
  /** Список артикулов WB */
  nmIds?: number[];
  orderBy: OrderBy;
  /** Товары с какой средней позицией в поиске показывать в отчёте: - `all` — все - `firstHundred` — от 1 до 100 - `secondHundred` — от 101 до 200 - `below` — от 201 и ниже */
  positionCluster: 'all' | 'firstHundred' | 'secondHundred' | 'below';
  /** Показать данные по прямым запросам с [подменным артикулом](https://seller.wildberries.ru/help-center/article/A-524) */
  includeSubstitutedSKUs?: boolean;
  /** Показать данные по поисковым запросам без учёта подменного артикула */
  includeSearchTexts?: boolean;
  /** Количество товаров в ответе */
  limit: number;
  /** После какого элемента выдавать данные */
  offset: number;
}

export interface TableDetailsResponse {
  /** Список товаров в группе по фильтру */
  products: TableProductItem[];
  /**
   * Валюта отчёта (ISO 4217, например "RUB").
   * Spec marks `currency` as required; kept optional `?` per codebase convention
   * (WB omits empty fields).
   */
  currency?: string;
}

/**
 * Параметры для запроса по рейтингу поисковых запросов:
 *  - `currentPeriod` — текущий период
 *  - `pastPeriod` — предыдущий период для сравнения
 */
export interface ProductSearchTextsRequest {
  currentPeriod: Period;
  pastPeriod?: PastPeriod;
  /** Список артикулов WB */
  nmIds: number[];
  /** Фильтрация по поисковым запросам, по которым больше всего: - `openCard` — перешли в карточку - `addToCart` — добавили в корзину - `openToCart` — конверсия в корзину - `orders` — заказали товаров - `cartToOrder` — конверсия в заказ */
  topOrderBy: 'openCard' | 'addToCart' | 'openToCart' | 'orders' | 'cartToOrder';
  /** Показать данные по прямым запросам с [подменным артикулом](https://seller.wildberries.ru/help-center/article/A-524) */
  includeSubstitutedSKUs?: boolean;
  /** Показать данные по поисковым запросам без учёта подменного артикула */
  includeSearchTexts?: boolean;
  orderBy: OrderByGrTe;
  limit: TextLimit;
}

export interface ProductSearchTextsResponse {
  items: TableSearchTextItem[];
  /**
   * Валюта отчёта (ISO 4217, например "RUB").
   * Spec marks `currency` as required; kept optional `?` per codebase convention
   * (WB omits empty fields).
   */
  currency?: string;
}

/**
 * Строка отчёта по поисковым запросам товара
 * (`POST /api/v2/search-report/product/search-texts`).
 *
 * Fields follow `components.schemas.TableSearchTextItem` in the WB analytics schema.
 * The schema marks every top-level field as required; they are optional here, as in
 * {@link TableProductItem}, because WB omits empty fields.
 *
 * @since task-410
 */
export interface TableSearchTextItem {
  /** Текст поискового запроса */
  text?: string;
  /** Артикул WB */
  nmId?: number;
  /** Название предмета */
  subjectName?: string;
  /** Бренд */
  brandName?: string;
  /** Артикул продавца */
  vendorCode?: string;
  /** Название товара */
  name?: string;
  /** Есть ли рейтинг у карточки товара */
  isCardRated?: boolean;
  /** Рейтинг карточки товара */
  rating?: number;
  /** Рейтинг по отзывам */
  feedbackRating?: number;
  /** Цена товара */
  price?: {
    /** Минимальная цена продавца со скидкой продавца (без учёта скидки WB Клуба) */
    minPrice: number;
    /** Максимальная цена продавца со скидкой продавца (без учёта скидки WB Клуба) */
    maxPrice: number;
  };
  /** Количество обращений с поисковым запросом */
  frequency?: {
    /** Текущее количество */
    current: number;
    /** Динамика по сравнению с предыдущим периодом, % */
    dynamics?: number;
  };
  /** Количество обращений с поисковым запросом за неделю */
  weekFrequency?: number;
  /** Медианная позиция товара в поиске. Учитываются только позиции, из которых покупатели добавляли товар в корзину или переходили в карточку */
  medianPosition?: {
    /** Текущая медианная позиция */
    current: number;
    /** Динамика по сравнению с предыдущим периодом, % */
    dynamics?: number;
  };
  /** Средняя позиция товара в результатах поиска */
  avgPosition?: {
    /** Текущая средняя позиция */
    current: number;
    /** Динамика по сравнению с предыдущим периодом, % */
    dynamics?: number;
  };
  /** Количество переходов в карточку товара из поиска */
  openCard?: {
    /** Текущее количество */
    current: number;
    /** Динамика по сравнению с предыдущим периодом, % */
    dynamics?: number;
    /** На сколько процентов показатель выше, чем у карточек других продавцов по этому запросу */
    percentile: number;
  };
  /** Сколько раз товар из поиска добавили в корзину */
  addToCart?: {
    /** Текущее количество */
    current: number;
    /** Динамика по сравнению с предыдущим периодом, % */
    dynamics?: number;
    /** На сколько процентов показатель выше, чем у карточек других продавцов по этому запросу */
    percentile: number;
  };
  /** Конверсия в корзину из поиска, % */
  openToCart?: {
    /** Текущая конверсия */
    current: number;
    /** Динамика по сравнению с предыдущим периодом, % */
    dynamics?: number;
    /** На сколько процентов показатель выше, чем у карточек других продавцов по этому запросу */
    percentile: number;
  };
  /** Сколько раз товар из поиска заказали */
  orders?: {
    /** Текущее количество */
    current: number;
    /** Динамика по сравнению с предыдущим периодом, % */
    dynamics?: number;
    /** На сколько процентов показатель выше, чем у карточек других продавцов по этому запросу */
    percentile: number;
  };
  /** Конверсия в заказ из поиска, % */
  cartToOrder?: {
    /** Текущая конверсия */
    current: number;
    /** Динамика по сравнению с предыдущим периодом, % */
    dynamics?: number;
    /** На сколько процентов показатель выше, чем у карточек других продавцов по этому запросу */
    percentile: number;
  };
  /** Процент видимости товара в результатах поиска */
  visibility?: {
    /** Текущий процент видимости */
    current: number;
    /** Динамика по сравнению с предыдущим периодом, % */
    dynamics?: number;
  };
}

export interface ProductOrdersRequest {
  period: PeriodOrdersRequest;
  /** Артикул WB */
  nmId: number;
  /** Поисковые запросы. Для тарифа [Продвинутый](https://seller.wildberries.ru/monetization/tariffs) максимум — 100 */
  searchTexts: string[];
}

export interface ProductOrdersResponse {
  /** Итог по товарам */
  total: ProductOrdersMetrics[];
  /** Элементы таблицы */
  items: ProductOrdersTextItem[];
}

export interface ProductOrdersTextItem {
  /** Текст поискового запроса */
  text: string;
  /** Количество обращений с поисковым запросом */
  frequency: number;
  /** Статистика по датам */
  dateItems: ProductOrdersMetrics[];
}

export interface ProductOrdersMetrics {
  /** Дата сбора статистики */
  dt: string;
  /** Средняя позиция товара в результатах поиска */
  avgPosition: number;
  /** Сколько раз товары из поиска заказали */
  orders: number;
}

/**
 * Товары с какой средней позицией в поиске показывать в отчёте:
 *  - `all` — все
 *  - `firstHundred` — от 1 до 100
 *  - `secondHundred` — от 101 до 200
 *  - `below` — от 201 и ниже
 *
 * @example
```json
"all"
```
 */
export type PositionCluster = 'all' | 'firstHundred' | 'secondHundred' | 'below';

/**
 * Параметры сортировки
 */
export interface OrderBy {
  /** Поле для сортировки: - `avgPosition` — по средней позиции - `addToCart` — по добавлениям в корзину - `openCard` — по открытию карточки (переход на страницу товара) - `orders` — по количеству заказов - `cartToOrder` — по конверсии в заказ из поиска - `openToCart` — по конверсии в корзину из поиска - `visibility` — по видимости товара - `minPrice` — по минимальной цене - `maxPrice` — по максимальной цене */
  field:
    | 'avgPosition'
    | 'openCard'
    | 'addToCart'
    | 'openToCart'
    | 'orders'
    | 'cartToOrder'
    | 'visibility'
    | 'minPrice'
    | 'maxPrice';
  /** Порядок сортировки: - `asc` — по возрастанию - `desc` — по убыванию */
  mode: 'asc' | 'desc';
}

/** Type alias for OrderByMainAndDetails schema */
export type OrderByMainAndDetails = OrderBy;

/**
 * Параметры сортировки
 */
export interface OrderByGrTe {
  /** Поле для сортировки: - `avgPosition` — по средней позиции - `addToCart` — по добавлениям в корзину - `openCard` — по открытию карточки (переход на страницу товара) - `orders` — по количеству заказов - `cartToOrder` — по конверсии в заказ из поиска - `openToCart` — по конверсии в корзину из поиска - `visibility` — по видимости товара */
  field:
    | 'avgPosition'
    | 'openCard'
    | 'addToCart'
    | 'openToCart'
    | 'orders'
    | 'cartToOrder'
    | 'visibility';
  /** Порядок сортировки: - `asc` — по возрастанию - `desc` — по убыванию */
  mode: 'asc' | 'desc';
}

// eslint-disable-next-line @typescript-eslint/no-duplicate-type-constituents
export type TextLimit = StandardTariff | AdvancedTariff;

/**
 * Количество поисковых запросов по товару для [стандартного](https://seller.wildberries.ru/monetization/tariffs) тарифа
 *
 * @example
```json
20
```
 */
export type StandardTariff = number;

/**
 * Количество поисковых запросов по товару для [продвинутого](https://seller.wildberries.ru/monetization/tariffs) тарифа
 *
 * @example
```json
50
```
 */
export type AdvancedTariff = number;

/**
 * Дата
 *
 * @example
```json
"2024-02-10"
```
 */
export type Date = string;

/**
 * Текущий период. Максимум 7 суток
 */
export interface PeriodOrdersRequest {
  /** Дата начала периода. Не позднее `end`. Не ранее 365 суток от сегодня */
  start: string;
  /** Дата окончания периода. Не ранее 365 суток от сегодня */
  end: string;
}

/**
 * Текущий период
 */
export interface Period {
  /** Дата начала периода. Не позднее `end`. Не ранее 365 суток от сегодня */
  start: string;
  /** Дата окончания периода. Не ранее 365 суток от сегодня */
  end: string;
}

/**
 * Прошлый период для сравнения. Количество дней — меньше или равно `currentPeriod`
 */
export interface PastPeriod {
  /** Дата начала периода. Не позднее `end`. Не ранее 365 суток от сегодня */
  start: string;
  /** Дата окончания периода. Не позднее даты перед датой начала `currentPeriod`. Не ранее 365 суток от сегодня */
  end: string;
}

/**
 * Результат запроса
 */
export interface CommonResponseProperties {
  data?: Record<string, never>;
}

export interface ErrorObject400 {
  /** Заголовок ошибки */
  title: string;
  /** Детали ошибки */
  detail: string;
  /** Уникальный ID запроса */
  requestId: string;
  /** ID внутреннего сервиса WB */
  origin: string;
}

export interface ErrorObject403 {
  /** Заголовок ошибки */
  title: string;
  /** Детали ошибки */
  detail: string;
  /** Уникальный ID запроса */
  requestId: string;
  /** ID внутреннего сервиса WB */
  origin: string;
}

/**
 * Generic error object for v3 analytics endpoints
 */
export interface ErrorObject {
  /** Error code */
  code?: number;
  /** Error message */
  message?: string;
}

/**
 * Internal response error format for v2 analytics endpoints.
 * Not directly from swagger schema - used for internal error handling.
 * @internal
 */
export interface ResponseError {
  data?: Record<string, never>[];
  /** Флаг ошибки */
  error?: boolean;
  /** Описание ошибки */
  errorText?: string;
  /** Дополнительные ошибки */
  additionalErrors?: {
    /** Структура, где допущена ошибка */
    field?: string;
    /** Описание */
    description?: string;
  }[];
}

/**
 * DETAIL_HISTORY_REPORT: С 2026-09-24 данные обновляются раз в 2 часа. Это свежесть данных, а не лимит запросов.
 */
export interface SalesFunnelProductReq {
  /** ID отчёта в UUID-формате. Генерируется продавцом самостоятельно */
  id: string;
  /** Тип отчёта — `DETAIL_HISTORY_REPORT` */
  reportType: string;
  /** Название отчёта. Если не указано, сформируется автоматически */
  userReportName?: string;
  /** Параметры отчёта */
  params: {
    /** Артикулы WB, по которым составить отчёт. Оставьте пустым, чтобы получить отчёт обо всех товарах */
    nmIDs?: number[];
    /** Список ID предметов для фильтрации */
    subjectIds?: number[];
    /** Список брендов для фильтрации */
    brandNames?: string[];
    /** Список ID ярлыков для фильтрации */
    tagIds?: number[];
    /** Начало периода */
    startDate: string;
    /** Конец периода */
    endDate: string;
    /** Временная зона, по умолчанию Europe/Moscow */
    timezone?: string;
    /** Как сгруппировать данные (по умолчанию по дням): * `day` — по дням * `week` — по неделям * `month` — по месяцам */
    aggregationLevel?: 'day' | 'week' | 'month';
    /** Скрыть удалённые карточки товаров */
    skipDeletedNm?: boolean;
  };
}

/**
 * GROUPED_HISTORY_REPORT: С 2026-09-24 данные обновляются раз в 2 часа. Это свежесть данных, а не лимит запросов.
 */
export interface SalesFunnelGroupReq {
  /** ID отчёта в UUID-формате. Генерируется продавцом самостоятельно */
  id: string;
  /** Тип отчёта — `GROUPED_HISTORY_REPORT` */
  reportType: string;
  /** Название отчёта. Если не указано, сформируется автоматически */
  userReportName?: string;
  /** Параметры отчёта */
  params: {
    /** Список ID предметов для фильтрации */
    subjectIds?: number[];
    /** Список брендов для фильтрации */
    brandNames?: string[];
    /** Список ID ярлыков для фильтрации */
    tagIds?: number[];
    /** Начало периода */
    startDate: string;
    /** Конец периода */
    endDate: string;
    /** Временная зона, по умолчанию Europe/Moscow */
    timezone?: string;
    /** Как сгруппировать данные (по умолчанию по дням): * `day` — по дням * `week` — по неделям * `month` — по месяцам */
    aggregationLevel?: 'day' | 'week' | 'month';
    /** Скрыть удалённые `nmID` */
    skipDeletedNm?: boolean;
  };
}

/**
 * SEARCH_QUERIES_PREMIUM_REPORT_GROUP: С 2026-10-12 данные обновляются раз в 2 часа. Это свежесть данных, а не лимит запросов.
 */
export interface SearchReportGroupReq {
  /** ID отчёта в UUID-формате. Генерируется продавцом самостоятельно */
  id: string;
  /** Тип отчёта — `SEARCH_QUERIES_PREMIUM_REPORT_GROUP` */
  reportType: string;
  /** Название отчёта. Если не указано, сформируется автоматически */
  userReportName?: string;
  /** Параметры отчёта */
  params: {
    currentPeriod: Period;
    pastPeriod?: PastPeriod;
    /** Артикулы WB, по которым составить отчёт. Оставьте пустым, чтобы получить отчёт обо всех товарах */
    nmIds?: number[];
    /** Список ID предметов для фильтрации. Оставьте пустым, чтобы получить отчёт по всем предметам */
    subjectIds: number[];
    /** Список брендов для фильтрации */
    brandNames?: string[];
    /** Список ID ярлыков для фильтрации */
    tagIds?: number[];
    orderBy: OrderByGrTe;
    positionCluster: PositionCluster;
    /** Показать данные по прямым запросам с [подменным артикулом](https://seller.wildberries.ru/help-center/article/A-524) */
    includeSubstitutedSKUs?: boolean;
    /** Показать данные по поисковым запросам без учёта подменного артикула */
    includeSearchTexts?: boolean;
  };
}

/**
 * SEARCH_QUERIES_PREMIUM_REPORT_PRODUCT: С 2026-10-12 данные обновляются раз в 2 часа. Это свежесть данных, а не лимит запросов.
 */
export interface SearchReportProductReq {
  /** ID отчёта в UUID-формате. Генерируется продавцом самостоятельно */
  id: string;
  /** Тип отчёта — `SEARCH_QUERIES_PREMIUM_REPORT_PRODUCT` */
  reportType: string;
  /** Название отчёта. Если не указано, сформируется автоматически */
  userReportName?: string;
  /** Параметры отчёта */
  params: {
    currentPeriod: Period;
    pastPeriod?: PastPeriod;
    /** ID предмета. Используйте значение `0`, чтобы получить отчёт по всем предметам */
    subjectId?: number;
    /** Бренд */
    brandName?: string;
    /** ID ярлыка. Чтобы получить отчёт по всем ярлыкам, укажите значение 0 */
    tagId?: number;
    /** Артикулы WB, по которым составить отчёт. Оставьте пустым, чтобы получить отчёт обо всех товарах */
    nmIds?: number[];
    positionCluster: PositionCluster;
    orderBy: OrderBy;
    /** Показать данные по прямым запросам с [подменным артикулом](https://seller.wildberries.ru/help-center/article/A-524) */
    includeSubstitutedSKUs?: boolean;
    /** Показать данные по поисковым запросам без учёта подменного артикула */
    includeSearchTexts?: boolean;
  };
}

/**
 * SEARCH_QUERIES_PREMIUM_REPORT_TEXT: С 2026-10-12 данные обновляются раз в 2 часа. Это свежесть данных, а не лимит запросов.
 * С 2026-10-12 только SEARCH_QUERIES_PREMIUM_REPORT_TEXT не содержит колонок OpenCardPercentile, AddToCartPercentile, OpenToCartPercentile, OrdersPercentile, CartToOrderPercentile. Остальные поля и варианты отчёта сохраняются.
 * Это параметры генерации, а не тип строки CSV; скачивание возвращает ArrayBuffer.
 */
export interface SearchReportTextReq {
  /** ID отчёта в UUID-формате. Генерируется продавцом самостоятельно */
  id: string;
  /** Тип отчёта — `SEARCH_QUERIES_PREMIUM_REPORT_TEXT` */
  reportType: string;
  /** Название отчёта. Если не указано, сформируется автоматически */
  userReportName?: string;
  /** Параметры отчёта */
  params: {
    currentPeriod: Period;
    pastPeriod?: PastPeriod;
    /** Артикулы WB, по которым составить отчёт (max 1000). Оставьте пустым, чтобы получить отчёт по всем товарам */
    nmIds?: number[];
    /** Список ID предметов для фильтрации */
    subjectIds?: number[];
    /** Список брендов для фильтрации */
    brandNames?: string[];
    /** Список ID ярлыков для фильтрации */
    tagIds?: number[];
    /** Фильтрация по поисковым запросам, по которым больше всего: - `openCard` — перешли в карточку - `addToCart` — добавили в корзину - `openToCart` — конверсия в корзину - `orders` — заказали товаров - `cartToOrder` — конверсия в заказ */
    topOrderBy: 'openCard' | 'addToCart' | 'openToCart' | 'orders' | 'cartToOrder';
    orderBy: OrderByGrTe;
    /** Показать данные по прямым запросам с [подменным артикулом](https://seller.wildberries.ru/help-center/article/A-524) */
    includeSubstitutedSKUs?: boolean;
    /** Показать данные по поисковым запросам без учёта подменного артикула */
    includeSearchTexts?: boolean;
    limit: TextLimit;
  };
}

export interface StocksReportReq {
  /** ID отчёта в UUID-формате. Генерируется продавцом самостоятельно */
  id: string;
  /** Тип отчёта — `STOCK_HISTORY_REPORT_CSV` */
  reportType: string;
  /** Название отчёта. Если не указано, сформируется автоматически */
  userReportName?: string;
  /** Параметры отчёта */
  params: CommonReportFilters;
}

/**
 * Параметры запроса для отчёта по истории запасов (reportType `STOCK_HISTORY_DAILY_CSV`).
 *
 * В отличие от {@link StocksReportReq}, этот вариант использует инлайн-параметры
 * (без `availabilityFilters`/`orderBy`) и период `PeriodInv` (структурно совпадает с PeriodSt,
 * окно до 3 месяцев).
 *
 * Спецсхема: `InventoryHistoryReportReq`.
 */
export interface InventoryHistoryReportReq {
  /** ID отчёта в UUID-формате. Генерируется продавцом самостоятельно */
  id: string;
  /** Тип отчёта — `STOCK_HISTORY_DAILY_CSV` (история запасов по дням) */
  reportType: string;
  /** Название отчёта. Если не указано, сформируется автоматически */
  userReportName?: string;
  /** Параметры отчёта (инлайн-форма ежедневной истории запасов) */
  params: {
    /** Список артикулов WB для фильтрации */
    nmIds?: number[];
    /** Список ID предметов для фильтрации */
    subjectIds?: number[];
    /** Список брендов для фильтрации */
    brandNames?: string[];
    /** Список ID ярлыков для фильтрации */
    tagIds?: number[];
    /** Текущий период (окно до 3 месяцев). Спецсхема: `PeriodInv` */
    currentPeriod: PeriodSt;
    /** Тип складов хранения товаров */
    stockType: StockType;
    /** Пропустить удалённые товары */
    skipDeletedNm: boolean;
  };
}

export interface NmReportRetryReportRequest {
  /** ID отчёта */
  downloadId?: string;
}

export interface NmReportCreateReportResponse {
  /** Уведомление, что началась генерация отчёта */
  data: string;
}

/**
 * Статус отчёта в списке отчётов (`GET /api/v2/nm-report/downloads`, {@link AnalyticsModule.getNmReportDownloads}):
 * - `WAITING` — в очереди на обработку
 * - `PROCESSING` — генерируется
 * - `SUCCESS` — готов
 * - `RETRY` — ожидает повторной обработки
 * - `FAILED` — не получилось сгенерировать, сгенерируйте повторно
 *
 * @since 7.1.0
 */
export type AnalyticsReportStatus = 'WAITING' | 'PROCESSING' | 'SUCCESS' | 'RETRY' | 'FAILED';

export interface NmReportGetReportsResponse {
  data: {
    /** ID отчёта */
    id: string;
    /** Дата и время завершения генерации */
    createdAt: string;
    /** Статус отчёта — see {@link AnalyticsReportStatus} */
    status: AnalyticsReportStatus;
    /** Название отчёта */
    name: string;
    /** Размер отчёта, Б */
    size: number;
    /** Начало периода */
    startDate: string;
    /** Конец периода */
    endDate: string;
  }[];
}

export interface NmReportRetryReportResponse {
  /** Уведомление, что началась повторная генерация отчёта */
  data: string;
}

/**
 * Слишком много запросов
 *
 * @example
```json
{
  "title": "too many requests",
  "detail": "limited by c122a060-a7fb-4bb4-abb0-32fd4e18d489",
  "code": "07e4668e-ac2242c5c8c5-[UK-4dx7JUdskGZ]",
  "requestId": "9d3c02cc698f8b041c661a7c28bed293",
  "origin": "s2s-api-auth-stat",
  "status": 429,
  "statusText": "Too Many Requests",
  "timestamp": "2024-09-30T06:52:38Z"
}
```
 */
export interface Response429Download {
  /** Заголовок ошибки */
  title?: string;
  /** Детали ошибки */
  detail?: string;
  /** Внутренний код ошибки */
  code?: string;
  /** Уникальный ID запроса */
  requestId?: string;
  /** ID внутреннего сервиса WB */
  origin?: string;
  /** HTTP статус-код */
  status?: number;
  /** Расшифровка HTTP статус-кода */
  statusText?: string;
  /** Дата и время запроса */
  timestamp?: string;
}

/**
 * @example
```json
{
  "title": "Too many requests",
  "detail": "The daily response limit has been exceeded. The maximum number is 20.",
  "requestId": "51b7828b-e298-4dfa-b7cd-45ab179921d393",
  "origin": "analytics-open-api"
}
```
 */
export interface Response429DownloadDaily {
  /** Заголовок ошибки */
  title: string;
  /** Детали ошибки */
  detail: string;
  /** Уникальный ID запроса */
  requestId: string;
  /** ID внутреннего сервиса WB */
  origin: string;
}

export type TableGroupRequestSt = CommonReportFilters & {
  /** Количество групп в ответе */
  limit?: number;
  /** После какого элемента выдавать данные */
  offset: number;
};

/**
 * Общие фильтры по отчёту
 */
export interface CommonReportFilters {
  /** Список артикулов WB для фильтрации */
  nmIDs?: number[];
  /** Список ID предметов для фильтрации */
  subjectIDs?: number[];
  /** Список брендов для фильтрации */
  brandNames?: string[];
  /** Список ID ярлыков для фильтрации */
  tagIDs?: number[];
  currentPeriod: PeriodSt;
  stockType: StockType;
  /** Скрыть удалённые товары */
  skipDeletedNm: boolean;
  availabilityFilters: AvailabilityFilters;
  orderBy: TableOrderBy;
}

/**
 * Период
 */
export interface PeriodSt {
  /** Дата начала периода. Не позднее `end`. Не ранее 3 месяцев от текущей даты */
  start: string;
  /** Дата окончания периода. Не ранее 3 месяцев от текущей даты */
  end: string;
}

/**
 * Тип складов хранения товаров:
 *  - `""` — все
 *  - `wb` — Склады WB
 *  - `mp` — Склады Маркетплейс (FBS)
 *
 * @example
```json
"mp"
```
 */
export type StockType = '' | 'wb' | 'mp';

/**
 * Доступность товара (массив фильтров):
 * - `deficient` — Дефицит
 * - `actual` — Актуальный
 * - `balanced` — Баланс
 * - `nonActual` — Неактуальный
 * - `nonLiquid` — Неликвид
 * - `invalidData` — Не рассчитано
 */
export type AvailabilityFilters = (
  | 'deficient'
  | 'actual'
  | 'balanced'
  | 'nonActual'
  | 'nonLiquid'
  | 'invalidData'
)[];

/**
 * Вид сортировки данных
 */
export interface TableOrderBy {
  field: TableGroupField;
  mode: OrderByMode;
}

/**
 * Cортировка по полю:
 *  - `ordersCount` — Заказы, шт.
 *  - `ordersSum` — Заказы, сумма
 *  - `avgOrders` — Среднее количество заказов в день
 *  - `buyoutCount` — Выкупы, шт.
 *  - `buyoutSum` — Выкупы, сумма
 *  - `buyoutPercent` — Процент выкупа
 *  - `stockCount` — Остатки на текущий день, шт.
 *  - `stockSum` — Стоимость остатков на текущий день
 *  - `saleRate` — Оборачиваемость текущих остатков
 *  - `avgStockTurnover` — Оборачиваемость средних остатков
 *  - `toClientCount` — В пути к клиенту, шт.
 *  - `fromClientCount` — В пути от клиента, шт.
 *  - `minPrice` — Минимальная цена продавца со скидкой продавца (без учёта скидки WB Клуба)
 *  - `maxPrice` — Максимальная цена продавца со скидкой продавца (без учёта скидки WB Клуба)
 *  - `officeMissingTime` — Время отсутствия товара на складе
 *  - `lostOrdersCount` — Упущенные заказы, шт.
 *  - `lostOrdersSum` — Упущенные заказы, сумма
 *  - `lostBuyoutsCount` — Упущенные выкупы, шт.
 *  - `lostBuyoutsSum` — Упущенные выкупы, сумма
 *
 * @example
```json
"avgOrders"
```
 */
export type TableGroupField =
  | 'ordersCount'
  | 'ordersSum'
  | 'avgOrders'
  | 'buyoutCount'
  | 'buyoutSum'
  | 'buyoutPercent'
  | 'stockCount'
  | 'stockSum'
  | 'saleRate'
  | 'avgStockTurnover'
  | 'toClientCount'
  | 'fromClientCount'
  | 'minPrice'
  | 'maxPrice'
  | 'officeMissingTime'
  | 'lostOrdersCount'
  | 'lostOrdersSum'
  | 'lostBuyoutsCount'
  | 'lostBuyoutsSum';

/**
 * Порядок сортировки:
 * - asc — по возрастанию
 * - desc — по убыванию
 *
 * @example
```json
"asc"
```
 */
export type OrderByMode = 'asc' | 'desc';

export interface TableGroupResponseSt {
  groups: TableGroups;
}

/**
 * Множество данных по группам
 */
export type TableGroups = TableGroupItemSt[];

/**
 * Данные по группе
 */
export interface TableGroupItemSt {
  /** ID предмета */
  subjectID: number;
  /** Название предмета */
  subjectName: string;
  /** Бренд */
  brandName: string;
  /** ID ярлыка */
  tagID: number;
  /** Название ярлыка */
  tagName: string;
  /** Метрики группы */
  metrics: TableCommonMetrics;
  /** Товары группы */
  items: TableProductItemSt[];
}

/**
 * Метрики
 */
export interface TableCommonMetrics {
  /** Заказы, шт. */
  ordersCount: number;
  /** Заказы, сумма */
  ordersSum: number;
  /** Среднее количество заказов в день */
  avgOrders: number;
  /** Среднее количество заказов по месяцам */
  avgOrdersByMonth: FloatGraphByPeriodItem[];
  /** Выкупы, шт. */
  buyoutCount: number;
  /** Выкупы, сумма */
  buyoutSum: number;
  /** Процент выкупа */
  buyoutPercent: number;
  /** Остатки на текущий день, шт. */
  stockCount: number;
  /** Стоимость остатков на текущий день */
  stockSum: number;
  /** Оборачиваемость текущих остатков. Особые случаи: 1. `"hours":-1` — бесконечная длительность 2. `"hours":-2` — нулевая длительность 3. `"hours":-3` — нерассчитанная длительность */
  saleRate: {
    /** Количество дней */
    days: number;
    /** Количество часов */
    hours: number;
  };
  /** Оборачиваемость средних остатков. Особые случаи: 1. `"hours":-1` — бесконечная длительность 2. `"hours":-2` — нулевая длительность 3. `"hours":-3` — нерассчитанная длительность */
  avgStockTurnover: {
    /** Количество дней */
    days: number;
    /** Количество часов */
    hours: number;
  };
  /** В пути к клиенту, шт. */
  toClientCount: number;
  /** В пути от клиента, шт. */
  fromClientCount: number;
  /** Время отсутствия товара на складе. Особые случаи: 1. `"hours":-1` — бесконечная длительность 2. `"hours":-2` — нулевая длительность 3. `"hours":-3` — нерассчитанная длительность 4. `"hours":-4` — отсутствие в течение всего периода */
  officeMissingTime: {
    /** Количество дней */
    days: number;
    /** Количество часов */
    hours: number;
  };
  /** Упущенные заказы, шт. Особые случаи: 1. Значение меньше `0` и не равно `-2` — значение не рассчитано 2. Значение `-2` — нулевое значение */
  lostOrdersCount: number;
  /** Упущенные заказы, сумма. Особые случаи: 1. Значение меньше `0` и не равно `-2` — значение не рассчитано 2. Значение `-2` — нулевое значение */
  lostOrdersSum: number;
  /** Упущенные выкупы, шт. Особые случаи: 1. Значение меньше `0` и не равно `-2` — значение не рассчитано 2. Значение `-2` — нулевое значение */
  lostBuyoutsCount: number;
  /** Упущенные выкупы, сумма. Особые случаи: 1. Значение меньше `0` и не равно `-2` — значение не рассчитано 2. Значение `-2` — нулевое значение */
  lostBuyoutsSum: number;
}

/**
 * Среднее количество заказов за месяц
 */
export interface FloatGraphByPeriodItem {
  /** Начало месяца */
  start: string;
  /** Конец месяца */
  end: string;
  /** Среднее количество заказов */
  value: number;
}

/**
 * Данные по товару
 */
export interface TableProductItemSt {
  /** Артикул WB */
  nmID: number;
  /** Является ли товар удалённым */
  isDeleted: boolean;
  /** Название предмета */
  subjectName: string;
  /** Название товара */
  name: string;
  /** Артикул продавца */
  vendorCode: string;
  /** Бренд */
  brandName: string;
  /** Ссылка на главное фото */
  mainPhoto: string;
  /** Является ли товар размерным. Неразмерный товар имеет единственный размер, с `"techSize":"0"` */
  hasSizes: boolean;
  /** Метрики товара */
  metrics: TableCommonMetrics & {
    /** Текущая цена */
    currentPrice: {
      /** Минимальная цена продавца со скидкой продавца (без учёта скидки WB Клуба) */
      minPrice: number;
      /** Максимальная цена продавца со скидкой продавца (без учёта скидки WB Клуба) */
      maxPrice: number;
    };
    /** Доступность товара: - `deficient` — Дефицит - `actual` — Актуальный - `balanced` — Баланс - `nonActual` — Неактуальный - `nonLiquid` — Неликвид - `invalidData` — Не рассчитано */
    availability: 'deficient' | 'actual' | 'balanced' | 'nonActual' | 'nonLiquid' | 'invalidData';
  };
}

/**
 * Параметры запроса об остатках по товарам
 */
export type TableProductRequest = CommonProductFilters & {
  /** Количество товаров в ответе */
  limit?: number;
  /** После какого элемента выдавать данные */
  offset: number;
};

/**
 * Общие фильтры по товару
 */
export interface CommonProductFilters {
  /** Список артикулов WB для фильтрации */
  nmIDs?: number[];
  /** ID предмета */
  subjectID?: number;
  /** Бренд */
  brandName?: string;
  /** ID ярлыка */
  tagID?: number;
  currentPeriod: PeriodSt;
  stockType: StockType;
  /** Скрыть удалённые товары */
  skipDeletedNm: boolean;
  orderBy: TableOrderBy;
  availabilityFilters: AvailabilityFilters;
}

export interface TableProductResponse {
  /** Множество данных по товарам */
  items: TableProductItemSt[];
}

/**
 * Параметры запроса об остатках по размерам товара
 */
export type TableSizeRequest = CommonSizeFilters;

/**
 * Общие фильтры по размеру
 */
export interface CommonSizeFilters {
  /** Артикул WB */
  nmID: number;
  currentPeriod: PeriodSt;
  stockType: StockType;
  orderBy: TableOrderBy;
  /** Включить детализацию по складам */
  includeOffice: boolean;
}

export interface TableSizeResponse {
  /** Множество данных по складам */
  offices?: TableOfficeItem[];
  /** Множество данных по размерам товара */
  sizes?: {
    /** Название размера */
    name: string;
    /** ID размера */
    chrtID: number;
    /** Склады */
    offices?: TableOfficeItem[];
    /** Метрики размера */
    metrics: TableCommonMetrics & {
      /** Текущая цена */
      currentPrice: {
        /** Минимальная цена продавца со скидкой продавца (без учёта скидки WB Клуба) */
        minPrice: number;
        /** Максимальная цена продавца со скидкой продавца (без учёта скидки WB Клуба) */
        maxPrice: number;
      };
    };
  }[];
}

/**
 * Данные по складу
 */
export interface TableOfficeItem {
  /** Регион отгрузки */
  regionName: string;
  /** ID склада */
  officeID: number;
  /** Название склада */
  officeName: string;
  /** Страна отгрузки (добавлено WB 2026-12-21, задача-279) */
  countryName?: string;
  /** Тип груза (добавлено WB 2026-12-21, задача-279): `1` — малогабаритный, `2` — среднегабаритный (СГТ), `3` — крупногабаритный+ */
  cargoType?: number;
  /** Метрики склада */
  metrics: TableCommonMetrics;
}

/**
 * Параметры запроса об остатках по складам
 */
export type TableShippingOfficeRequest = CommonShippingOfficeFilters;

/**
 * Общие фильтры по регионам отгрузки
 */
export interface CommonShippingOfficeFilters {
  /** Список артикулов WB для фильтрации */
  nmIDs?: number[];
  /** Список ID предметов для фильтрации */
  subjectIDs?: number[];
  /** Список брендов для фильтрации */
  brandNames?: string[];
  /** Список ID ярлыков для фильтрации */
  tagIDs?: number[];
  currentPeriod: PeriodSt;
  stockType: StockType;
  /** Скрыть удалённые товары */
  skipDeletedNm: boolean;
}

export interface TableShippingOfficeResponse {
  /** Множество данных по регионам отгрузки */
  regions?: TableShippingOfficeItem[];
}

/**
 * Данные по региону отгрузки
 */
export interface TableShippingOfficeItem {
  /** Регион отгрузки */
  regionName: string;
  /** Метрики по региону */
  metrics: TableShippingOfficeMetrics;
  /** Данные по складам */
  offices: {
    /** ID склада */
    officeID: number;
    /** Название склада */
    officeName: string;
    /** Страна отгрузки (добавлено WB 2026-12-21, задача-279) */
    countryName?: string;
    /** Тип груза (добавлено WB 2026-12-21, задача-279): `1` — малогабаритный, `2` — среднегабаритный (СГТ), `3` — крупногабаритный+ */
    cargoType?: number;
    /** Метрики по складу */
    metrics: TableShippingOfficeMetrics;
  }[];
}

/**
 * Общие метрики по регионам/складам отгрузки
 */
export interface TableShippingOfficeMetrics {
  /** Остатки на текущий день, шт. */
  stockCount: number;
  /** Остатки на текущий день, сумма */
  stockSum: number;
  /** Оборачиваемость текущих остатков. Особые случаи: 1. `"hours":-1` — бесконечная длительность 2. `"hours":-2` — нулевая длительность 3. `"hours":-3` — нерассчитанная длительность */
  saleRate: {
    /** Количество дней */
    days: number;
    /** Количество часов */
    hours: number;
  };
  /** В пути к клиенту, шт. */
  toClientCount: number;
  /** В пути от клиента, шт. */
  fromClientCount: number;
}

// ============ v3 Sales Funnel Types ============
// Source: wildberries_api_doc/11-analytics.yaml (v3 schemas, lines 4271-5134)

// --- Supporting types ---

/** Период дат для v3 Sales Funnel запросов */
export interface DatePeriod {
  /** Начало периода */
  start: string;
  /** Конец периода */
  end: string;
}

/** Тип агрегации: по дням или по неделям */
export type AggregationLevel = 'day' | 'week';

/** Параметры сортировки для v3 Sales Funnel */
export interface SalesFunnelOrderBy {
  /** Поле для сортировки */
  field:
    | 'openCard'
    | 'addToCart'
    | 'orderCount'
    | 'orderSum'
    | 'buyoutCount'
    | 'buyoutSum'
    | 'cancelCount'
    | 'cancelSum'
    | 'avgPrice'
    | 'stockMpQty'
    | 'stockWbQty'
    | 'shareOrderPercent'
    | 'addToWishlist'
    | 'timeToReady'
    | 'localizationPercent'
    | 'wbClub.orderCount'
    | 'wbClub.orderSum'
    | 'wbClub.buyoutSum'
    | 'wbClub.cancelSum'
    | 'wbClub.buyoutCount'
    | 'wbClub.avgPrice'
    | 'wbClub.buyoutPercent'
    | 'wbClub.avgOrderCountPerDay'
    | 'wbClub.cancelCount';
  /** Порядок сортировки */
  mode: 'asc' | 'desc';
}

/** Ярлык товара (v3) */
export interface SalesFunnelTag {
  /** ID ярлыка */
  id: number;
  /** Название ярлыка */
  name: string;
}

/** Среднее время доставки */
export interface SalesFunnelTimeToReady {
  /** Дни */
  days: number;
  /** Часы */
  hours: number;
  /** Минуты */
  mins: number;
}

/** Конверсии */
export interface SalesFunnelConversions {
  /** Конверсия в корзину, % */
  addToCartPercent: number;
  /** Конверсия в заказ, % */
  cartToOrderPercent: number;
  /** Процент выкупа, % */
  buyoutPercent: number;
}

/** Статистика WB Клуба */
export interface SalesFunnelWbClubMetrics {
  /** Заказали товаров с WB Клубом, шт. */
  orderCount: number;
  /** Заказали на сумму с WB Клубом */
  orderSum: number;
  /** Выкупили на сумму с WB Клубом */
  buyoutSum: number;
  /** Выкупили товаров с WB Клубом, шт. */
  buyoutCount: number;
  /** Отменили на сумму с WB Клубом */
  cancelSum: number;
  /** Отменили товаров с WB Клубом, шт. */
  cancelCount: number;
  /** Средняя цена с WB Клубом */
  avgPrice: number;
  /** Процент выкупа с WB Клубом */
  buyoutPercent: number;
  /** Среднее количество заказов в день с WB Клубом, шт. */
  avgOrderCountPerDay: number;
}

/** Динамика статистики WB Клуба */
export interface SalesFunnelWbClubMetricsDynamic {
  /** Динамика количества заказов с WB Клубом */
  orderCount: number;
  /** Динамика суммы заказов с WB Клубом */
  orderSum: number;
  /** Динамика суммы выкупов с WB Клубом */
  buyoutSum: number;
  /** Динамика выкупов с WB Клубом */
  buyoutCount: number;
  /** Динамика сумм отмен товаров с WB Клубом */
  cancelSum: number;
  /** Динамика отмен товаров с WB Клубом */
  cancelCount: number;
  /** Динамика средней цены на товары с WB Клубом */
  avgPrice: number;
  /** Динамика процента выкупа с WB Клубом */
  buyoutPercent: number;
  /** Динамика среднего количества заказов в день с WB Клубом */
  avgOrderCountPerDay: number;
}

// --- Request types ---

/** Запрос списка товаров воронки продаж v3 (Swagger: ProductsRequest) */
export interface SalesFunnelProductsRequest {
  /** Запрашиваемый период */
  selectedPeriod: DatePeriod;
  /** Период для сравнения */
  pastPeriod?: DatePeriod;
  /** Артикулы WB */
  nmIds?: number[];
  /** Список брендов для фильтрации */
  brandNames?: string[];
  /** Список ID предметов для фильтрации */
  subjectIds?: number[];
  /** Список ID ярлыков для фильтрации */
  tagIds?: number[];
  /** Скрыть удалённые карточки товаров */
  skipDeletedNm?: boolean;
  /** Параметры сортировки */
  orderBy?: SalesFunnelOrderBy;
  /** Количество карточек товара в ответе */
  limit?: number;
  /** Сколько элементов пропустить */
  offset?: number;
}

/** Запрос истории по товарам воронки продаж v3 (Swagger: ProductHistoryRequest) */
export interface SalesFunnelProductsHistoryRequest {
  /** Запрашиваемый период */
  selectedPeriod: DatePeriod;
  /** Артикулы WB */
  nmIds: number[];
  /** Скрыть удалённые карточки товаров */
  skipDeletedNm?: boolean;
  /** Тип агрегации */
  aggregationLevel?: AggregationLevel;
}

/** Запрос сгруппированной истории воронки продаж v3 (Swagger: GroupedHistoryRequest) */
export interface SalesFunnelGroupedHistoryRequest {
  /** Запрашиваемый период */
  selectedPeriod: DatePeriod;
  /** Список брендов для фильтрации */
  brandNames?: string[];
  /** Список ID предметов для фильтрации */
  subjectIds?: number[];
  /** Список ID ярлыков для фильтрации */
  tagIds?: number[];
  /** Скрыть удалённые карточки товаров */
  skipDeletedNm?: boolean;
  /** Тип агрегации */
  aggregationLevel?: AggregationLevel;
}

// --- Entity types ---

/** Карточка товара v3 (Swagger: Product) */
export interface SalesFunnelProduct {
  /** Артикул WB */
  nmId: number;
  /** Название карточки товара */
  title: string;
  /** Артикул продавца */
  vendorCode: string;
  /** Бренд */
  brandName: string;
  /** ID предмета */
  subjectId: number;
  /** Название предмета */
  subjectName: string;
  /** Ярлыки */
  tags: SalesFunnelTag[];
  /** Оценка карточки */
  productRating: number;
  /** Оценка пользователей */
  feedbackRating: number;
  /** Остатки */
  stocks: {
    /** Общее количество остатков на складах WB на текущий день, шт. */
    wb: number;
    /** Общее количество остатков на складах продавца на текущий день, шт. */
    mp: number;
    /** Сумма остатков на складах */
    balanceSum: number;
  };
}

/** Облегчённая карточка товара для истории v3 (Swagger: HistoryProduct) */
export interface SalesFunnelHistoryProduct {
  /** Артикул WB */
  nmId: number;
  /** Название карточки товара */
  title: string;
  /** Артикул продавца */
  vendorCode: string;
  /** Бренд */
  brandName: string;
  /** ID предмета */
  subjectId: number;
  /** Название предмета */
  subjectName: string;
}

/** Статистика за период v3 (Swagger: Statistic) */
export interface SalesFunnelStatistic {
  /** Даты периода */
  period: DatePeriod;
  /** Количество переходов в карточку товара */
  openCount: number;
  /** Положили в корзину, шт. */
  cartCount: number;
  /** Заказали товаров, шт. */
  orderCount: number;
  /** Заказали на сумму */
  orderSum: number;
  /** Выкупили товаров, шт. */
  buyoutCount: number;
  /** Выкупили на сумму */
  buyoutSum: number;
  /** Отменили товаров, шт. */
  cancelCount: number;
  /** Отменили на сумму */
  cancelSum: number;
  /** Средняя цена */
  avgPrice: number;
  /** Среднее количество заказов в день, шт. */
  avgOrdersCountPerDay: number;
  /** Доля в выручке */
  shareOrderPercent: number;
  /** Добавили в Отложенные */
  addToWishlist: number;
  /** Среднее время доставки */
  timeToReady: SalesFunnelTimeToReady;
  /** Локальные заказы в рамках одного региона */
  localizationPercent: number;
  /** Статистика WB Клуба */
  wbClub: SalesFunnelWbClubMetrics;
  /** Конверсии */
  conversions: SalesFunnelConversions;
}

/** Сравнение двух периодов v3 (Swagger: Comparison) */
export interface SalesFunnelComparison {
  /** Динамика переходов в карточку товара */
  openCountDynamic: number;
  /** Динамика добавлений в корзину */
  cartCountDynamic: number;
  /** Динамика количества заказов */
  orderCountDynamic: number;
  /** Динамика суммы заказов */
  orderSumDynamic: number;
  /** Динамика выкупов */
  buyoutCountDynamic: number;
  /** Динамика суммы выкупов */
  buyoutSumDynamic: number;
  /** Динамика отмен товаров */
  cancelCountDynamic: number;
  /** Динамика сумм отмен товаров */
  cancelSumDynamic: number;
  /** Динамика среднего количества заказов в день */
  avgOrdersCountPerDayDynamic: number;
  /** Динамика средней цены на товары */
  avgPriceDynamic: number;
  /** Динамика доли в выручке */
  shareOrderPercentDynamic: number;
  /** Динамика добавлений товара в избранное */
  addToWishlistDynamic: number;
  /** Динамика среднего времени доставки */
  timeToReadyDynamic: SalesFunnelTimeToReady;
  /** Динамика локальных заказов в рамках одного региона */
  localizationPercentDynamic: number;
  /** Динамика заказов с WB Клубом */
  wbClubDynamic: SalesFunnelWbClubMetricsDynamic;
  /** Конверсии */
  conversions: SalesFunnelConversions;
}

/** Статистика по периодам v3 (Swagger: Statistics) */
export interface SalesFunnelStatistics {
  /** Запрашиваемый период */
  selected: SalesFunnelStatistic;
  /** Период для сравнения */
  past?: SalesFunnelStatistic;
  /** Сравнение */
  comparison?: SalesFunnelComparison;
}

/** Запись истории v3 (Swagger: History) — использует `date` вместо `dt` */
export interface SalesFunnelHistory {
  /** Дата сбора статистики */
  date: string;
  /** Количество переходов в карточку товара */
  openCount: number;
  /** Положили в корзину, шт. */
  cartCount: number;
  /** Заказали товаров, шт. */
  orderCount: number;
  /** Заказали на сумму */
  orderSum: number;
  /** Выкупили товаров, шт. */
  buyoutCount: number;
  /** Выкупили на сумму */
  buyoutSum: number;
  /** Процент выкупа */
  buyoutPercent: number;
  /** Конверсия в корзину, % */
  addToCartConversion: number;
  /** Конверсия в заказ, % */
  cartToOrderConversion: number;
  /** Количество добавлений товара в Отложенные */
  addToWishlistCount: number;
}

// --- Response types ---

/** Ответ списка товаров воронки продаж v3 (Swagger: ProductsResponse) */
export interface SalesFunnelProductsResponse {
  /** Список карточек товаров */
  products: {
    /** Карточка товара */
    product: SalesFunnelProduct;
    /** Статистика */
    statistic: SalesFunnelStatistics;
  }[];
  /** Валюта (например, "RUB") */
  currency?: string;
}

/** Ответ истории по товарам воронки продаж v3 (Swagger: ProductHistoryResponse) */
export type SalesFunnelProductsHistoryResponse = {
  /** Карточка товара */
  product: SalesFunnelHistoryProduct;
  /** Статистика за период */
  history: SalesFunnelHistory[];
  /** Валюта (например, "RUB") */
  currency?: string;
}[];

/** Строки сгруппированной истории v3 (GroupedHistoryResponse) внутри поля data. */
export type SalesFunnelGroupedHistoryResponse = {
  /** Карточка товара */
  product: SalesFunnelHistoryProduct;
  /** Статистика за период */
  history: SalesFunnelHistory[];
  /** Валюта (например, "RUB") */
  currency?: string;
}[];

/**
 * Тело ответа HTTP 200 для /api/analytics/v3/sales-funnel/grouped/history.
 * В 8.x его возвращает getSalesFunnelGroupedHistory; строки лежат в поле data.
 * @since 7.1.0
 */
export interface SalesFunnelGroupedHistoryWireResponse {
  data: SalesFunnelGroupedHistoryResponse;
}

// ============================================================================
// WB Warehouses Inventory Types (v1)
// ============================================================================

/** Request for WB warehouses current inventory
 * @since 3.4.0 */
export interface WbWarehousesStockRequest {
  /** WB articles (0-1000 items). Empty = all products */
  nmIds?: number[];
  /** Size IDs. Only used for articles specified in nmIds */
  chrtIds?: number[];
  /** Number of rows in response (max 250000, default 250000) */
  limit?: number;
  /** How many results to skip (default 0) */
  offset?: number;
}

/** Single inventory item — 1 size in 1 WB warehouse
 * @since 3.4.0 */
export interface WbWarehouseStockItem {
  /** WB article ID */
  nmId: number;
  /** Size ID */
  chrtId: number;
  /** WB warehouse ID */
  warehouseId: number;
  /** WB warehouse name */
  warehouseName: string;
  /** Region name */
  regionName: string;
  /** Dispatch country (added by WB 2026-12-21) */
  countryName?: string;
  /** Cargo type (added by WB 2026-12-21): `1` — small, `2` — medium (SGT), `3` — large+ */
  cargoType?: number;
  /** Current quantity in warehouse */
  quantity: number;
  /** Quantity in transit to client */
  inWayToClient: number;
  /** Quantity in transit from client (returns) */
  inWayFromClient: number;
}

/** Response from POST /api/analytics/v1/stocks-report/wb-warehouses
 * @since 3.4.0 */
export interface WbWarehousesStockResponse {
  data: {
    items: WbWarehouseStockItem[];
  };
}

// ============================================================================
// Seller Warehouses Inventory Types (v1) — task-199
// ============================================================================

/** Request for seller warehouses current inventory.
 * No warehouse or size IDs are required — the report covers all seller warehouses.
 * @since 4.4.0 */
export interface SellerWarehousesStockRequest {
  /** WB articles (0-1000 items). Empty = all products */
  nmIds?: number[];
  /** Size IDs. Only used for articles specified in nmIds */
  chrtIds?: number[];
  /** Number of rows in response (max 250000, default 250000) */
  limit?: number;
  /** How many results to skip (default 0) */
  offset?: number;
}

/** Single inventory item — 1 size in 1 seller warehouse.
 * Unlike the WB-warehouses report, no in-transit quantities are returned.
 * @since 4.4.0 */
export interface SellerWarehouseStockItem {
  /** WB article ID */
  nmId: number;
  /** Size ID */
  chrtId: number;
  /** Seller warehouse ID */
  warehouseId: number;
  /** Seller warehouse name */
  warehouseName: string;
  /** Region name */
  regionName: string;
  /** Dispatch country (added by WB 2026-12-21) */
  countryName?: string;
  /** Cargo type (added by WB 2026-12-21): `1` — small, `2` — medium (SGT), `3` — large+ */
  cargoType?: number;
  /** Current quantity in warehouse */
  quantity: number;
}

/** Response from POST /api/analytics/v1/stocks-report/seller-warehouses
 * @since 4.4.0 */
export interface SellerWarehousesStockResponse {
  data: {
    items: SellerWarehouseStockItem[];
  };
}

// ============================================================================
// Item Rating (POST /api/analytics/v1/item-rating) — task-151
// @since 3.16.0
// ============================================================================

/** Current period for item rating.
 * Dates use `YYYY-MM-DD` format. `start` must not be later than `end`,
 * and neither may be earlier than 364 days before yesterday. */
export interface PeriodItemRating {
  /** Start date of the period (`YYYY-MM-DD`). No later than `end`. */
  start: string;
  /** End date of the period (`YYYY-MM-DD`). */
  end: string;
}

/** Previous period for comparison. Day count must be less than or equal to `currentPeriod`. */
export interface PastPeriodItemRating {
  /** Start date of the period (`YYYY-MM-DD`). No later than `end`. */
  start: string;
  /** End date of the period (`YYYY-MM-DD`). No later than the day before `currentPeriod.start`. */
  end: string;
}

/** Sorting field for item rating. */
export type ItemRatingOrderByField =
  | 'feedbackRating'
  | 'feedbackCount'
  | 'fiveStar'
  | 'fourStar'
  | 'threeStar'
  | 'twoStar'
  | 'oneStar'
  | 'disqualified';

/** Sorting mode for item rating. */
export type ItemRatingOrderByMode = 'asc' | 'desc';

/** Sorting parameters for item rating. */
export interface OrderByItemRating {
  /** Sorting field. */
  field: ItemRatingOrderByField;
  /** Sorting order: `asc` (ascending) or `desc` (descending). */
  mode: ItemRatingOrderByMode;
}

/** Request parameters for POST /api/analytics/v1/item-rating.
 * Supports a single-period mode (`currentPeriod` only) and a compare mode
 * (`currentPeriod` + `pastPeriod`). */
export interface ItemRatingRequest {
  /** Current period. */
  currentPeriod: PeriodItemRating;
  /** Previous period for comparison (optional — enables compare mode). */
  pastPeriod?: PastPeriodItemRating;
  /** List of WB item numbers for filtering (max 50). */
  nmIds?: number[];
  /** List of subcategory IDs for filtering (max 50). */
  subjectIds?: number[];
  /** List of brands for filtering (max 50). */
  brandNames?: string[];
  /** List of label IDs for filtering (max 50). */
  tagIds?: number[];
  /** Do not count items without sales. Default `false`. */
  isNotIncludeNMsWithoutSales?: boolean;
  /** Sorting parameters. */
  orderBy: OrderByItemRating;
  /** Number of items in the response (default 100, max 1000). */
  limit?: number;
  /** How many results to skip (pagination). */
  offset: number;
}

/** A rating/metric value with optional dynamics vs. previous period. */
export interface ItemRatingFloatMetric {
  /** Current value. */
  current: number;
  /** Dynamics compared to the previous period (%). Optional. */
  dynamics?: number;
}

/** Per-star feedback counts with current period, total, and optional dynamics. */
export interface ItemRatingStarMetric {
  /** Feedback increase for the period. */
  current: number;
  /** Dynamics compared to the previous period (%). Optional. */
  dynamics?: number;
  /** Total ratings. */
  total: number;
}

/** Seller rating summary (current + optional dynamics). */
export interface TableItemFloat {
  /** Current rating. */
  current: number;
  /** Dynamics compared to the previous period (%). Optional. */
  dynamics?: number;
}

/** Feedback increase summary: total plus per-star breakdown (1-5). */
export interface FeedbacksIncreaseItem {
  /** Feedback increase for the period. */
  current: number;
  /** Total ratings. */
  total: number;
  /** Dynamics compared to the previous period (%). */
  dynamics: number;
  /** 5 star reviews. */
  fiveStar: ItemRatingStarMetric;
  /** 4 star reviews. */
  fourStar: ItemRatingStarMetric;
  /** 3 star reviews. */
  threeStar: ItemRatingStarMetric;
  /** 2 star reviews. */
  twoStar: ItemRatingStarMetric;
  /** 1 star reviews. */
  oneStar: ItemRatingStarMetric;
}

/** Feedback rating value: current rating, optional dynamics, optional percentile. */
export interface DistributionFeedbackRating {
  /** Current rating. */
  current: number;
  /** Dynamics compared to the previous period (%). Optional. */
  dynamics?: number;
  /** How many percent of other sellers' items of this subcategory have a lower feedback rating. Nullable. */
  percentile?: number | null;
}

/** Base item fields shared by per-item rows. */
export interface TableItemBaseCommon {
  /** WB item number. */
  nmId?: number;
  /** Item name. */
  title?: string;
  /** Seller item number (vendor code). */
  vendorCode?: string;
  /** Subcategory ID. */
  subjectId?: number;
  /** Subcategory name. */
  subjectName?: string;
  /** Brand. */
  brandName?: string;
  /** Label name. */
  tagName?: string;
  /** Label ID. */
  tagId?: number;
  /** Whether the review is pinned. */
  pinnedFeedback?: boolean;
  /** Listing rating. */
  rating?: number;
  /** Feedback rating (current + optional dynamics + optional percentile). */
  feedbackRating?: DistributionFeedbackRating;
}

/** Per-star/feedback indicator with current value and optional dynamics. */
export interface DistributionTableIndicator {
  /** Feedback increase for the period. */
  current: number;
  /** Dynamics compared to the previous period (%). Optional. */
  dynamics?: number;
}

/** Per-item indicator breakdown (feedback count + per-star counts + disqualified). */
export interface DistributionTableIndicators {
  /** Feedback count. */
  feedbackCount?: DistributionTableIndicator;
  /** 5 star reviews. */
  fiveStar?: DistributionTableIndicator;
  /** 4 star reviews. */
  fourStar?: DistributionTableIndicator;
  /** 3 star reviews. */
  threeStar?: DistributionTableIndicator;
  /** 2 star reviews. */
  twoStar?: DistributionTableIndicator;
  /** 1 star reviews. */
  oneStar?: DistributionTableIndicator;
  /** Excluded reviews. */
  disqualified?: number;
}

/** Single item row in the item-rating response: base fields merged with indicator breakdown. */
export interface DistributionTableItem extends TableItemBaseCommon, DistributionTableIndicators {}

/** Response body for POST /api/analytics/v1/item-rating (the `data` payload). */
export interface ItemRatingResponse {
  /** Seller rating. */
  sellerRating: TableItemFloat;
  /** Feedback increase summary. */
  feedbackIncrease: FeedbacksIncreaseItem;
  /** Per-item data. */
  cards: DistributionTableItem[];
}

/** Top-level response wrapper for POST /api/analytics/v1/item-rating. */
export interface ItemRatingResponseWrapper {
  /** Response data. */
  data: ItemRatingResponse;
}

// ============================================================================
// Item Rating V2 (POST /api/analytics/v2/item-rating) — task-182
// @since 4.1.0
// ============================================================================

/** Request parameters for the v2 item-rating report. */
export interface ItemRatingV2Request {
  /** Current period. */
  currentPeriod: PeriodItemRating;
  /** Previous period for comparison (optional — enables compare mode). */
  pastPeriod?: PastPeriodItemRating;
  /** List of WB item numbers for filtering (max 50). */
  nmIds?: number[];
  /** List of subcategory IDs for filtering (max 50). */
  subjectIds?: number[];
  /** List of brands for filtering (max 50). */
  brandNames?: string[];
  /** List of label IDs for filtering (max 50). */
  tagIds?: number[];
  /** Return only products with sales during `currentPeriod`. Default `false`. */
  isNotIncludeNmsWithoutSales?: boolean;
  /** Return only products hidden from the catalog. Default `false`. */
  onlyShadowedNms?: boolean;
  /** Sorting parameters. */
  orderBy: OrderByItemRating;
  /** Number of products in the response (default 100, max 1000). */
  limit?: number;
  /** How many results to skip (pagination). */
  offset: number;
}

/** Feedback rating returned for a v2 item row. */
export interface DistributionFeedbackRatingV2 {
  /** Current feedback rating. */
  current: number;
  /** Dynamics compared to the previous period (%). */
  dynamics?: number;
  /** Percentage of competing products in the subject with a lower rating. */
  percentile: number | null;
}

/** A product row returned by the v2 item-rating report. */
export interface DistributionTableItemV2 {
  /** WB item number. */
  nmId: number;
  /** Product name. */
  title: string;
  /** Seller vendor code. */
  vendorCode: string;
  /** Subject ID. */
  subjectId: number;
  /** Subject name. */
  subjectName: string;
  /** Brand name. */
  brandName: string;
  /** Label name. */
  tagName: string;
  /** Label ID. */
  tagId: number;
  /** Whether a feedback entry is pinned. */
  pinnedFeedback: boolean;
  /** Product-card rating. */
  rating: number;
  /** Feedback rating details. */
  feedbackRating: DistributionFeedbackRatingV2;
  /** All feedback received during the period. */
  feedbackCount: DistributionTableIndicator;
  /** Five-star feedback received during the period. */
  fiveStar: DistributionTableIndicator;
  /** Four-star feedback received during the period. */
  fourStar: DistributionTableIndicator;
  /** Three-star feedback received during the period. */
  threeStar: DistributionTableIndicator;
  /** Two-star feedback received during the period. */
  twoStar: DistributionTableIndicator;
  /** One-star feedback received during the period. */
  oneStar: DistributionTableIndicator;
  /** Feedback excluded from the rating. */
  disqualified: number;
  /** Whether the product is hidden from the catalog. */
  isShadowed: boolean;
}

/** Response payload for POST /api/analytics/v2/item-rating. */
export interface ItemRatingV2Response {
  /** Seller rating. */
  sellerRating: TableItemFloat;
  /** Feedback increase summary. */
  feedbackIncrease: FeedbacksIncreaseItem;
  /** Per-product data. */
  items: DistributionTableItemV2[];
}

/** Top-level response wrapper for POST /api/analytics/v2/item-rating. */
export interface ItemRatingV2ResponseWrapper {
  /** Response data. */
  data: ItemRatingV2Response;
}

// ============================================================================
// Order Feed (POST /api/analytics/v1/order-feed) — task-204
// Real-time orders + buyouts report replacing supplier/orders + supplier/sales
// ============================================================================

/** Requested period for the Order Feed report — by date of the current order status. */
export interface OrderFeedSelectedPeriod {
  /**
   * Start date and time of the period (date-time).
   * No later than `end`. No earlier than 31 days from today.
   */
  start: string;
  /** End date and time of the period (date-time). */
  end?: string;
}

/** Pagination within a single Order Feed data snapshot. */
export interface OrderFeedPagination {
  /**
   * Data snapshot timestamp within which pagination is performed (cursor).
   * The report data is updated asynchronously — to avoid skipping or
   * duplicating orders, requests for the same data selection must share the
   * same `snapshotTime`. Omit on the first request (`offset: 0`); for every
   * subsequent request (`offset` > 0) pass the `snapshotTime` value from the
   * first response. When changing the period or filters, start again with
   * `offset: 0` and without `snapshotTime`.
   */
  snapshotTime?: string;
  /** How many results to skip (e.g. `10` starts the response at the 11th element). Default 0. */
  offset?: number;
  /** Number of orders in the response (max 10000, default 50). */
  limit?: number;
}

/** Request body for POST /api/analytics/v1/order-feed. */
export interface OrderFeedRequest {
  /** Requested period — by date of the current order status (max 31 days back). */
  selectedPeriod: OrderFeedSelectedPeriod;
  /** List of WB item numbers for filtering (max 1000, empty = all seller orders). */
  nmIds?: number[];
  /** List of subcategory IDs for filtering (max 50). */
  subjectIds?: number[];
  /** List of brands for filtering (max 50). */
  brandNames?: string[];
  /** List of label IDs for filtering (max 50). */
  tagIds?: number[];
  /** Pagination within a single `snapshotTime` data snapshot. */
  pagination?: OrderFeedPagination;
}

/** A single order row in the Order Feed report (1 order = 1 assembly order = 1 item). */
export interface OrderFeedOrder {
  /** WB item number. */
  nmId: number;
  /** Size ID. */
  chrtId: number;
  /** Order ID. */
  srid: string;
  /** Order date and time. */
  createdAt: string;
  /**
   * Current status date and time.
   * When `status` is `"created"`, the value of `createdAt` is returned.
   */
  updatedAt: string;
  /**
   * Order status:
   * - `created` — placed
   * - `buyout` — purchased
   * - `cancel` — canceled
   * - `return` — returned
   * - `returnDefective` — returned due to defect
   */
  status: 'created' | 'buyout' | 'cancel' | 'return' | 'returnDefective';
  /**
   * Cancellation type (only present when `status` is `"cancel"`):
   * - `app` — refused prior to receipt
   * - `receipt` — refused at pickup
   * - `expire` — pickup period ended
   * - `other` — technical cancellation
   */
  cancelType?: 'app' | 'receipt' | 'expire' | 'other';
  /** Warehouse name (`Склад WB` for WB warehouses). */
  warehouseName: string;
  /**
   * The federal district where the warehouse is located; if the warehouse is
   * not in Russia, the country is returned (`""` for WB warehouses).
   */
  warehouseRegion: string;
  /** Warehouse type: `true` — seller warehouse, `false` — WB warehouse. */
  isMp: boolean;
  /** Delivery location (city). */
  destinationCity: string;
  /** The federal district to which the order is delivered (country if not in Russia). */
  destinationDistrict: string;
  /**
   * Seller price with the seller discount applied — excluding the WB Club
   * discount and the B2B wholesale discount.
   */
  sellerPrice: number;
  /** Sale type: `true` — B2B, `false` — B2C. */
  isB2b: boolean;
}

/** Response payload (the `data` object) for POST /api/analytics/v1/order-feed. */
export interface OrderFeedResponse {
  /** Cursor — date and time of the last update of the data. */
  snapshotTime: string;
  /** Report currency (e.g. `"RUB"`). */
  currency: string;
  /** Orders matching the request filters. */
  orders: OrderFeedOrder[];
}

/** Top-level response wrapper for POST /api/analytics/v1/order-feed. */
export interface OrderFeedResponseWrapper {
  /** Response data. */
  data: OrderFeedResponse;
}
