[Wildberries API TypeScript SDK](../modules.md) / PromotionModule

# Class: PromotionModule

Defined in: [modules/promotion/index.ts:132](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/modules/promotion/index.ts#L132)

## Constructors

### Constructor

```ts
new PromotionModule(client: BaseClient): PromotionModule;
```

Defined in: [modules/promotion/index.ts:133](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/modules/promotion/index.ts#L133)

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `client` | [`BaseClient`](BaseClient.md) |

#### Returns

`PromotionModule`

## Methods

### getAdvDelete()

```ts
getAdvDelete(options?: AdvIdParams): Promise<void>;
```

Defined in: [modules/promotion/index.ts:151](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/modules/promotion/index.ts#L151)

Удаление кампании

Метод удаляет [кампании](/openapi/promotion#tag/Kampanii/paths/~1adv~1v1~1promotion~1adverts/post) в статусе `4` — готова к запуску.<br><br> После удаления кампания некоторое время будет находиться в статусе `-1` — кампания в процессе удаления. Полное удаление кампании занимает от 3 до 10 минут. <div class="description_limit"> <a href="/openapi/api-information#tag/Vvedenie/Limity-zaprosov">Лимит запросов</a> на один аккаунт продавца: | Период | Лимит | Интервал | Всплеск | | --- | --- | --- | --- | | 1 секунда | 5 запросов | 200 миллисекунд | 5 запросов | </div>

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `options?` | [`AdvIdParams`](../type-aliases/AdvIdParams.md) | Query parameters |

#### Returns

`Promise`\<`void`\>

Успешно

#### Throws

When API key is invalid (401/403)

#### Throws

When rate limit exceeded (429)

#### Throws

When request data is invalid (400/422)

#### Throws

When network request fails or times out

#### Throws

When a 2xx response explicitly reports rejected items (`failed`/`errors`)

#### See

[https://dev.wildberries.ru/openapi/promotion#tag/Upravlenie-kampaniyami/paths/~1adv~1v0~1delete/get](https://dev.wildberries.ru/openapi/promotion#tag/Upravlenie-kampaniyami/paths/~1adv~1v0~1delete/get)

#### Example

```ts
await sdk.promotion.getAdvDelete({ id: 12345 });
```

***

### createAdvRename()

```ts
createAdvRename(data?: AdvRenameRequest): Promise<void>;
```

Defined in: [modules/promotion/index.ts:175](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/modules/promotion/index.ts#L175)

Переименование кампании

Метод меняет название [кампании](/openapi/promotion#tag/Kampanii/paths/~1adv~1v1~1promotion~1adverts/post). Это можно сделать в любой момент существования кампании. <div class="description_limit"> <a href="/openapi/api-information#tag/Vvedenie/Limity-zaprosov">Лимит запросов</a> на один аккаунт продавца: | Период | Лимит | Интервал | Всплеск | | --- | --- | --- | --- | | 1 секунда | 5 запросов | 200 миллисекунд | 5 запросов | </div>

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `data?` | [`AdvRenameRequest`](../type-aliases/AdvRenameRequest.md) | Request body data |

#### Returns

`Promise`\<`void`\>

Успешно

#### Throws

When API key is invalid (401/403)

#### Throws

When rate limit exceeded (429)

#### Throws

When request data is invalid (400/422)

#### Throws

When network request fails or times out

#### Throws

When a 2xx response explicitly reports rejected items (`failed`/`errors`)

#### See

[https://dev.wildberries.ru/openapi/promotion#tag/Upravlenie-kampaniyami/paths/~1adv~1v0~1rename/post](https://dev.wildberries.ru/openapi/promotion#tag/Upravlenie-kampaniyami/paths/~1adv~1v0~1rename/post)

#### Example

```ts
await sdk.promotion.createAdvRename({ advertId: 12345, name: 'Новое название' });
```

***

### getAdvStop()

```ts
getAdvStop(options?: AdvIdParams): Promise<void>;
```

Defined in: [modules/promotion/index.ts:198](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/modules/promotion/index.ts#L198)

Завершение кампании

Метод завершает [кампании](/openapi/promotion#tag/Kampanii/paths/~1adv~1v1~1promotion~1adverts/post) в статусах: - `4` — готово к запуску - `9` — активна - `11` — пауза <div class="description_limit"> <a href="/openapi/api-information#tag/Vvedenie/Limity-zaprosov">Лимит запросов</a> на один аккаунт продавца: | Период | Лимит | Интервал | Всплеск | | --- | --- | --- | --- | | 1 секунда | 5 запросов | 200 миллисекунд | 5 запросов | </div>

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `options?` | [`AdvIdParams`](../type-aliases/AdvIdParams.md) | Query parameters |

#### Returns

`Promise`\<`void`\>

Успешно

#### Throws

When API key is invalid (401/403)

#### Throws

When rate limit exceeded (429)

#### Throws

When request data is invalid (400/422)

#### Throws

When network request fails or times out

#### Throws

When a 2xx response explicitly reports rejected items (`failed`/`errors`)

#### See

[https://dev.wildberries.ru/openapi/promotion#tag/Upravlenie-kampaniyami/paths/~1adv~1v0~1stop/get](https://dev.wildberries.ru/openapi/promotion#tag/Upravlenie-kampaniyami/paths/~1adv~1v0~1stop/get)

#### Example

```ts
await sdk.promotion.getAdvStop({ id: 12345 });
```

***

### updateAuctionPlacement()

```ts
updateAuctionPlacement(data: UpdateAuctionPlacementRequest): Promise<void>;
```

Defined in: [modules/promotion/index.ts:224](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/modules/promotion/index.ts#L224)

Изменение мест размещения в кампаниях с ручной ставкой

Метод меняет места размещения в кампаниях с ручной ставкой. <br><br> Для кампаний в статусах `4`, `9` и `11`. <div class="description_limit"> <a href="/openapi/api-information#tag/Vvedenie/Limity-zaprosov">Лимит запросов</a> на один аккаунт продавца: | Период | Лимит | Интервал | Всплеск | | --- | --- | --- | --- | | 1 секунда | 1 запрос | 1 секунда | 1 запрос | </div>

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `data` | [`UpdateAuctionPlacementRequest`](../type-aliases/UpdateAuctionPlacementRequest.md) | Request body data |

#### Returns

`Promise`\<`void`\>

Response data

#### Throws

When API key is invalid (401/403)

#### Throws

When rate limit exceeded (429)

#### Throws

When request data is invalid (400/422)

#### Throws

When network request fails or times out

#### Throws

When a 2xx response explicitly reports rejected items (`failed`/`errors`)

#### See

[https://dev.wildberries.ru/openapi/promotion#tag/Upravlenie-kampaniyami/paths/~1adv~1v0~1auction~1placements/put](https://dev.wildberries.ru/openapi/promotion#tag/Upravlenie-kampaniyami/paths/~1adv~1v0~1auction~1placements/put)

#### Example

```ts
await sdk.promotion.updateAuctionPlacement({
 placements: [{ advert_id: 12345, placements: { search: true, recommendations: false } }],
});
```

***

### getAdvBalance()

```ts
getAdvBalance(): Promise<AdvBalanceResponse>;
```

Defined in: [modules/promotion/index.ts:248](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/modules/promotion/index.ts#L248)

Баланс

Метод возвращает информацию о: - счёте кабинета Продвижения WB. Его пополняет продавец. - балансе — максимальной сумме для оплаты камапнии по взаиморасчету: удержании средств из будущих продаж. Баланс пополнить нельзя, он рассчитывается автоматически на основе отчётов по продвижению. - бонусных начислениях WB. Информацию о бюджете кампаний можно получить в [отдельном методе](/openapi/promotion#tag/Finansy/paths/~1adv~1v1~1budget/get). <div class="description_limit"> <a href="/openapi/api-information#tag/Vvedenie/Limity-zaprosov">Лимит запросов</a> на один аккаунт продавца: | Период | Лимит | Интервал | Всплеск | | --- | --- | --- | --- | | 1 секунда | 1 запрос | 1 секунда | 5 запросов | </div>

#### Returns

`Promise`\<[`AdvBalanceResponse`](../type-aliases/AdvBalanceResponse.md)\>

Успешно

#### Throws

When API key is invalid (401/403)

#### Throws

When rate limit exceeded (429)

#### Throws

When request data is invalid (400/422)

#### Throws

When network request fails or times out

#### See

[https://dev.wildberries.ru/openapi/promotion#tag/Finansy/paths/~1adv~1v1~1balance/get](https://dev.wildberries.ru/openapi/promotion#tag/Finansy/paths/~1adv~1v1~1balance/get)

#### Example

```ts
const result = await sdk.promotion.getAdvBalance();
console.log(result);
```

***

### postV2Budget()

```ts
postV2Budget(data: V2BudgetRequest): Promise<V2BudgetResponse>;
```

Defined in: [modules/promotion/index.ts:291](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/modules/promotion/index.ts#L291)

Бюджеты кампаний (V2)

Метод возвращает информацию о бюджетах сразу нескольких
[кампаний](https://dev.wildberries.ru/openapi/promotion#tag/Kampanii/operation/getV2Adverts) —
максимальной сумме затрат на кампанию.

Бюджет возвращается только для кампаний в статусах:
- `4` — готова к запуску
- `9` — активна
- `11` — на паузе

Поле `total` указывается в БАЗОВЫХ единицах валюты
[кабинета продавца](https://cmp.wildberries.ru/campaigns/finances) —
НЕ в минорных (не в копейках). Если по кампании нет данных,
соответствующий элемент `adverts` — `null`.

Rate limit: 20 requests per minute, 3s interval, burst 4 (Personal/Service tokens)

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `data` | [`V2BudgetRequest`](../-internal-/interfaces/V2BudgetRequest.md) | ID кампаний (от 1 до 50 элементов) |

#### Returns

`Promise`\<[`V2BudgetResponse`](../-internal-/interfaces/V2BudgetResponse.md)\>

Бюджеты запрошенных кампаний

#### Throws

When API key is invalid (401/403)

#### Throws

When rate limit exceeded (429)

#### Throws

When request data is invalid (400/422)

#### Throws

When network request fails or times out

#### Since

4.4.0

#### See

[https://dev.wildberries.ru/docs/openapi/promotion#tag/finances/operation/postV2Budget](https://dev.wildberries.ru/docs/openapi/promotion#tag/finances/operation/postV2Budget)

#### Example

```typescript
const result = await sdk.promotion.postV2Budget({
  advertIds: [1234567, 63453471]
});
for (const advert of result.adverts) {
  if (advert) console.log(advert.advertId, advert.total, advert.currency);
}
```

***

### createBudgetDeposit()

```ts
createBudgetDeposit(data: BudgetDepositRequest, options?: BudgetDepositParams): Promise<ResponseWithReturn>;
```

Defined in: [modules/promotion/index.ts:318](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/modules/promotion/index.ts#L318)

Пополнение бюджета кампании

Метод пополняет [бюджет](/openapi/promotion#tag/Finansy/paths/~1adv~1v1~1budget/get) кампании в статусе `11` — на паузе. <br> Чтобы запустить кампанию после пополнения бюджета, используйте метод [Запуск кампании](/openapi/promotion#tag/Upravlenie-kampaniyami/paths/~1adv~1v0~1start/get). <div class="description_limit"> <a href="/openapi/api-information#tag/Vvedenie/Limity-zaprosov">Лимит запросов</a> на один аккаунт продавца: | Период | Лимит | Интервал | Всплеск | | --- | --- | --- | --- | | 1 секунда | 1 запрос | 1 секунда | 5 запросов | </div>

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `data` | [`BudgetDepositRequest`](../type-aliases/BudgetDepositRequest.md) | Request body data |
| `options?` | [`BudgetDepositParams`](../type-aliases/BudgetDepositParams.md) | Query parameters |

#### Returns

`Promise`\<[`ResponseWithReturn`](../-internal-/interfaces/ResponseWithReturn.md)\>

Успешно

#### Throws

When API key is invalid (401/403)

#### Throws

When rate limit exceeded (429)

#### Throws

When request data is invalid (400/422)

#### Throws

When network request fails or times out

#### See

[https://dev.wildberries.ru/openapi/promotion#tag/Finansy/paths/~1adv~1v1~1budget~1deposit/post](https://dev.wildberries.ru/openapi/promotion#tag/Finansy/paths/~1adv~1v1~1budget~1deposit/post)

#### Example

```ts
const result = await sdk.promotion.createBudgetDeposit(
  { sum: 1000 },
  { id: 12345 }
);
```

***

### getAdvUpd()

```ts
getAdvUpd(options?: GetAdvUpdParams): Promise<AdvUpdItem[]>;
```

Defined in: [modules/promotion/index.ts:345](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/modules/promotion/index.ts#L345)

Получение истории затрат

Метод формирует список фактических затрат на рекламные кампании за заданный период. <div class="description_limit"> <a href="/openapi/api-information#tag/Vvedenie/Limity-zaprosov">Лимит запросов</a> на один аккаунт продавца: | Период | Лимит | Интервал | Всплеск | | --- | --- | --- | --- | | 1 секунда | 1 запрос | 1 секунда | 5 запросов | </div>

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `options?` | [`GetAdvUpdParams`](../type-aliases/GetAdvUpdParams.md) | Query parameters |

#### Returns

`Promise`\<[`AdvUpdItem`](../type-aliases/AdvUpdItem.md)[]\>

Успешно

#### Throws

When API key is invalid (401/403)

#### Throws

When rate limit exceeded (429)

#### Throws

When request data is invalid (400/422)

#### Throws

When network request fails or times out

#### See

[https://dev.wildberries.ru/openapi/promotion#tag/Finansy/paths/~1adv~1v1~1upd/get](https://dev.wildberries.ru/openapi/promotion#tag/Finansy/paths/~1adv~1v1~1upd/get)

#### Example

```ts
const result = await sdk.promotion.getAdvUpd({ from: '2026-12-01', to: '2026-12-07' });
console.log(result);
```

***

### getAdvPayments()

```ts
getAdvPayments(options?: GetAdvPaymentsParams): Promise<AdvPaymentsResponse>;
```

Defined in: [modules/promotion/index.ts:368](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/modules/promotion/index.ts#L368)

Получение истории пополнений счёта

Метод возвращает историю пополнений счёта **WB Продвижение** за заданный период. <div class="description_limit"> <a href="/openapi/api-information#tag/Vvedenie/Limity-zaprosov">Лимит запросов</a> на один аккаунт продавца: | Период | Лимит | Интервал | Всплеск | | --- | --- | --- | --- | | 1 секунда | 1 запрос | 1 секунда | 5 запросов | </div>

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `options?` | [`GetAdvPaymentsParams`](../type-aliases/GetAdvPaymentsParams.md) | Query parameters |

#### Returns

`Promise`\<[`AdvPaymentsResponse`](../type-aliases/AdvPaymentsResponse.md)\>

В Node.js при HTTP 200 приходит массив (в том числе пустой), при HTTP 204 без тела — пустая строка `''`.

#### Throws

When API key is invalid (401/403)

#### Throws

When rate limit exceeded (429)

#### Throws

When request data is invalid (400/422)

#### Throws

When network request fails or times out

#### See

[https://dev.wildberries.ru/openapi/promotion#tag/Finansy/paths/~1adv~1v1~1payments/get](https://dev.wildberries.ru/openapi/promotion#tag/Finansy/paths/~1adv~1v1~1payments/get)

#### Example

```ts
const result = await sdk.promotion.getAdvPayments({});
const payments = Array.isArray(result) ? result : [];
```

***

### updateAuctionNm()

```ts
updateAuctionNm(data: UpdateAuctionNmRequest): Promise<UpdateAuctionNmResponse>;
```

Defined in: [modules/promotion/index.ts:396](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/modules/promotion/index.ts#L396)

Изменение списка карточек товаров в кампаниях

Метод добавляет и удаляет карточки товаров в кампаниях. <br><br> Для кампаний в статусах `4`, `9` и `11`. <br><br> Для добавляемых товаров устанавливается текущая минимальная ставка. <div class="description_limit"> <a href="/openapi/api-information#tag/Vvedenie/Limity-zaprosov">Лимит запросов</a> на один аккаунт продавца: | Период | Лимит | Интервал | Всплеск | | --- | --- | --- | --- | | 1 секунда | 1 запрос | 1 секунда | 1 запрос | </div>

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `data` | [`UpdateAuctionNmRequest`](../type-aliases/UpdateAuctionNmRequest.md) | Request body data |

#### Returns

`Promise`\<[`UpdateAuctionNmResponse`](../type-aliases/UpdateAuctionNmResponse.md)\>

Успешно

#### Throws

When API key is invalid (401/403)

#### Throws

When rate limit exceeded (429)

#### Throws

When request data is invalid (400/422)

#### Throws

When network request fails or times out

#### See

[https://dev.wildberries.ru/openapi/promotion#tag/Parametry-kampanij/paths/~1adv~1v0~1auction~1nms/patch](https://dev.wildberries.ru/openapi/promotion#tag/Parametry-kampanij/paths/~1adv~1v0~1auction~1nms/patch)

#### Example

```ts
const result = await sdk.promotion.updateAuctionNm({
 nms: [{ advert_id: 12345, nms: { add: [11111111, 44444444], delete: [55555555] } }],
});
console.log(result);
```

***

### getAdvCount()

```ts
getAdvCount(): Promise<AdvCountResponse>;
```

Defined in: [modules/promotion/index.ts:421](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/modules/promotion/index.ts#L421)

Количество медиакампаний

Метод возвращает количество [медиакампаний](/openapi/promotion#tag/Media/paths/~1adv~1v1~1advert/get) продавца с группировкой по статусам. <div class="description_limit"> <a href="/openapi/api-information#tag/Vvedenie/Limity-zaprosov">Лимит запросов</a> на один аккаунт продавца: | Период | Лимит | Интервал | Всплеск | | --- | --- | --- | --- | | 1 секунда | 10 запросов | 100 миллисекунд | 10 запросов | </div>

#### Returns

`Promise`\<[`AdvCountResponse`](../type-aliases/AdvCountResponse.md)\>

Успешно

#### Throws

When API key is invalid (401/403)

#### Throws

When rate limit exceeded (429)

#### Throws

When request data is invalid (400/422)

#### Throws

When network request fails or times out

#### See

[https://dev.wildberries.ru/openapi/promotion#tag/Media/paths/~1adv~1v1~1count/get](https://dev.wildberries.ru/openapi/promotion#tag/Media/paths/~1adv~1v1~1count/get)

#### Example

```ts
const result = await sdk.promotion.getAdvCount();
console.log(result);
```

***

### getAdvAdverts()

```ts
getAdvAdverts(options?: GetAdvAdvertsParams): Promise<AdvAdvertItem[]>;
```

Defined in: [modules/promotion/index.ts:446](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/modules/promotion/index.ts#L446)

Список медиакампаний

Метод возвращает список всех [медиакампаний](/openapi/promotion#tag/Media/paths/~1adv~1v1~1advert/get) продавца по их типам и статусам. <div class="description_limit"> <a href="/openapi/api-information#tag/Vvedenie/Limity-zaprosov">Лимит запросов</a> на один аккаунт продавца: | Период | Лимит | Интервал | Всплеск | | --- | --- | --- | --- | | 1 секунда | 10 запросов | 100 миллисекунд | 10 запросов | </div>

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `options?` | [`GetAdvAdvertsParams`](../type-aliases/GetAdvAdvertsParams.md) | Query parameters |

#### Returns

`Promise`\<[`AdvAdvertItem`](../type-aliases/AdvAdvertItem.md)[]\>

Успешно

#### Throws

When API key is invalid (401/403)

#### Throws

When rate limit exceeded (429)

#### Throws

When request data is invalid (400/422)

#### Throws

When network request fails or times out

#### See

[https://dev.wildberries.ru/openapi/promotion#tag/Media/paths/~1adv~1v1~1adverts/get](https://dev.wildberries.ru/openapi/promotion#tag/Media/paths/~1adv~1v1~1adverts/get)

#### Example

```ts
const result = await sdk.promotion.getAdvAdverts({});
console.log(result);
```

***

### getAdvAdvert()

```ts
getAdvAdvert(options?: AdvIdParams): Promise<AdvAdvertResponse>;
```

Defined in: [modules/promotion/index.ts:472](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/modules/promotion/index.ts#L472)

Информация о медиакампании

Метод возвращает информацию о кампании [WB Медиа](https://cmp.wildberries.ru/cmpf/list). Вместо карточек товаров в медиакампаниях продвигаются рекламные баннеры продавца на сайте и в приложении WB. <div class="description_limit"> <a href="/openapi/api-information#tag/Vvedenie/Limity-zaprosov">Лимит запросов</a> на один аккаунт продавца: | Период | Лимит | Интервал | Всплеск | | --- | --- | --- | --- | | 1 секунда | 10 запросов | 100 миллисекунд | 10 запросов | </div>

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `options?` | [`AdvIdParams`](../type-aliases/AdvIdParams.md) | Query parameters |

#### Returns

`Promise`\<[`AdvAdvertResponse`](../type-aliases/AdvAdvertResponse.md)\>

Успешно

#### Throws

When API key is invalid (401/403)

#### Throws

When rate limit exceeded (429)

#### Throws

When request data is invalid (400/422)

#### Throws

When network request fails or times out

#### See

[https://dev.wildberries.ru/openapi/promotion#tag/Media/paths/~1adv~1v1~1advert/get](https://dev.wildberries.ru/openapi/promotion#tag/Media/paths/~1adv~1v1~1advert/get)

#### Example

```ts
const result = await sdk.promotion.getAdvAdvert({ id: 12345 });
console.log(result);
```

***

### ~~getAdvFullstats()~~

```ts
getAdvFullstats(options?: GetAdvFullstatsParams): Promise<ResponseFullStats>;
```

Defined in: [modules/promotion/index.ts:513](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/modules/promotion/index.ts#L513)

Статистика кампаний

Метод формирует статистику для кампаний независимо от типа. <br><br> Максимальный период в запросе — 31 день. <br><br> Для кампаний в статусах `7`, `9` и `11`. <div class="description_limit"> <a href="/openapi/api-information#tag/Vvedenie/Limity-zaprosov">Лимит запросов</a> на один аккаунт продавца: | Период | Лимит | Интервал | Всплеск | | --- | --- | --- | --- | | 1 минута | 3 запроса | 20 секунд | 1 запрос | </div>

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `options?` | [`GetAdvFullstatsParams`](../type-aliases/GetAdvFullstatsParams.md) | Query parameters |

#### Returns

`Promise`\<[`ResponseFullStats`](../type-aliases/ResponseFullStats.md)\>

Успешно

#### Throws

When API key is invalid (401/403)

#### Throws

When rate limit exceeded (429)

#### Throws

When request data is invalid (400/422)

#### Throws

When network request fails or times out

#### Deprecated

Wildberries отключает `GET /adv/v3/fullstats` **2027-02-08**.
Метод остаётся на месте до этой даты и выводит одно предупреждение о
депрекации на процесс; удаление запланировано в следующем мажорном релизе.
Переходите на [PromotionModule.getAdvV4Fullstats](#getadvv4fullstats)
(`GET /api/advert/v4/fullstats`): `ids` (строка) → `advertIds` (массив),
вместо вложенной статистики `days[]` — плоские строки с полями `date`,
`placement`, `conversionType`.

#### Example

```typescript
// Deprecated: use getAdvV4Fullstats() before 2027-02-08
const stats = await sdk.promotion.getAdvFullstats({
  ids: '123,456',
  beginDate: '2026-12-01',
  endDate: '2026-12-21',
});
console.log(stats);
```

#### See

 - [PromotionModule.getAdvV4Fullstats](#getadvv4fullstats)
 - [https://dev.wildberries.ru/openapi/promotion#tag/Statistika/paths/~1adv~1v3~1fullstats/get](https://dev.wildberries.ru/openapi/promotion#tag/Statistika/paths/~1adv~1v3~1fullstats/get)

***

### getAdvV4Fullstats()

```ts
getAdvV4Fullstats(options: GetV4FullStatsParams): Promise<V4FullStatsResponse>;
```

Defined in: [modules/promotion/index.ts:575](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/modules/promotion/index.ts#L575)

Статистика кампаний (V4, плоский формат)

Метод формирует статистику для кампаний независимо от типа — по одной строке
на комбинацию кампания × артикул × дата × размещение (`placement`) × тип конверсии
(`conversionType`). Это цель миграции для [PromotionModule.getAdvFullstats](#getadvfullstats)
(`GET /adv/v3/fullstats`), который Wildberries отключает 2027-02-08.

Отличия от v3 `getAdvFullstats()`:
- `ids` (строка) → `advertIds` (массив, 1–50 значений)
- вместо вложенной статистики `days[]` — плоские строки с полем `date`
- появились `placement`, `conversionType`, `nmId`; `currency` стал обязательным
- `sum_price` → `sumPrice`

Максимальный период в запросе — 31 день; SDK не проверяет это на клиенте.
Ошибки валидации приходят как 400 `StandardizedBatchError`
(`title`, `detail`, `request_id`, `origin`, `status`).
Для кампаний в статусах `7`, `9` и `11`.

Денежные поля `sum`, `cpc`, `sumPrice` приходят числами (double) в валюте `currency`.
`clicks` и `sum` заполняются только для `conversionType = 'direct'`;
`views = 0` для `multicard` / `associated`, если показ был засчитан на другом товаре;
`avgPos` присутствует только для `placement = 'search'` и `conversionType = 'direct'`.

Rate limit: 3 requests per minute, 20 second interval, burst 1
Для токенов класса Base (без секретного ключа) — 1 request per hour.

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `options` | [`GetV4FullStatsParams`](../-internal-/interfaces/GetV4FullStatsParams.md) | Query parameters |

#### Returns

`Promise`\<[`V4FullStatsResponse`](../-internal-/interfaces/V4FullStatsResponse.md)\>

Flat statistics rows

#### Throws

When API key is invalid (401/403)

#### Throws

When rate limit exceeded (429)

#### Throws

When request data is invalid (400/422)

#### Throws

When network request fails or times out

#### Since

7.1.0

#### See

[https://dev.wildberries.ru/docs/openapi/promotion#tag/Statistika/paths/~1api~1advert~1v4~1fullstats/get](https://dev.wildberries.ru/docs/openapi/promotion#tag/Statistika/paths/~1api~1advert~1v4~1fullstats/get)

#### Example

```typescript
const { rows } = await sdk.promotion.getAdvV4Fullstats({
  advertIds: [1234567, 2345678],
  beginDate: '2026-12-01',
  endDate: '2026-12-21',
});
for (const row of rows) {
  console.log(row.advertId, row.nmId, row.date, row.placement, row.conversionType, `${row.sum} ${row.currency}`);
}
```

***

### ~~createAdvStat()~~

```ts
createAdvStat(data: 
  | RequestWithDate
  | RequestWithInterval
  | (
  | RequestWithDate
  | RequestWithInterval
  | RequestWithCampaignID)[]): Promise<
  | StatInterval
  | StatDate
| Stat[]>;
```

Defined in: [modules/promotion/index.ts:615](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/modules/promotion/index.ts#L615)

Статистика медиакампаний

Метод формирует статистику кампаний сервиса [WB Медиа](https://cmp.wildberries.ru/cmpf/statistics). Статистику можно группировать по датам и/или интервалам. <div class="description_limit"> <a href="/openapi/api-information#tag/Vvedenie/Limity-zaprosov">Лимит запросов</a> на один аккаунт продавца: | Период | Лимит | Интервал | Всплеск | | --- | --- | --- | --- | | 1 секунда | 10 запросов | 100 миллисекунд | 10 запросов | </div>

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `data` | \| [`RequestWithDate`](../-internal-/interfaces/RequestWithDate.md) \| [`RequestWithInterval`](../-internal-/interfaces/RequestWithInterval.md) \| ( \| [`RequestWithDate`](../-internal-/interfaces/RequestWithDate.md) \| [`RequestWithInterval`](../-internal-/interfaces/RequestWithInterval.md) \| [`RequestWithCampaignID`](../-internal-/interfaces/RequestWithCampaignID.md))[] | Массив от 1 до 100 запросов; каждый элемент — `{ id, dates }`, `{ id, interval }` или `{ id }`. Одиночный объект `{ id, dates }` / `{ id, interval }` принимается типом только для совместимости с прежней сигнатурой: WB ожидает массив. |

#### Returns

`Promise`\<
  \| [`StatInterval`](../-internal-/interfaces/StatInterval.md)
  \| [`StatDate`](../-internal-/interfaces/StatDate.md)
  \| [`Stat`](../-internal-/interfaces/Stat.md)[]\>

Успешно

#### Deprecated

Wildberries отключает `POST /adv/v1/stats` **2027-02-15**.
Метод остаётся на месте до этой даты и выводит одно предупреждение о
депрекации на процесс; удаление запланировано в следующем мажорном релизе.
Переходите на новую статистику WB Медиа:
[PromotionModule.getMediaCampaignsStats](#getmediacampaignsstats) (кампании),
[PromotionModule.getMediaGroupsStats](#getmediagroupsstats) (группы),
[PromotionModule.getMediaCreativesStats](#getmediacreativesstats) (креативы).
Это POST-запросы с телом `{ dateFrom, dateTo, campaignIds? }` и постраничной
выдачей `{ data, next }`; денежные поля приходят строками.

#### Throws

When API key is invalid (401/403)

#### Throws

When rate limit exceeded (429)

#### Throws

When request data is invalid (400/422)

#### Throws

When network request fails or times out

#### See

[https://dev.wildberries.ru/openapi/promotion#tag/Statistika/paths/~1adv~1v1~1stats/post](https://dev.wildberries.ru/openapi/promotion#tag/Statistika/paths/~1adv~1v1~1stats/post)

#### Example

```ts
const result = await sdk.promotion.createAdvStat([{ id: 12345 }]);
console.log(result);
```

***

### getMediaCampaignsStats()

```ts
getMediaCampaignsStats(data: MediaStatsBaseRequest, options?: MediaStatsParams): Promise<MediaCampaignsStatsResponse>;
```

Defined in: [modules/promotion/index.ts:673](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/modules/promotion/index.ts#L673)

Статистика WB Медиа по кампаниям

Метод возвращает статистику [медиакампаний](https://cmp.wildberries.ru/cmpf/statistics)
по кампаниям за период. Заменяет устаревший [PromotionModule.createAdvStat](#createadvstat)
(`POST /adv/v1/stats`), который Wildberries отключает 2027-02-15.

Ответ постраничный: передавайте курсор `next` из ответа, пока он не станет
пустой строкой. В каждом запросе серии передавайте то же тело (`dateFrom`,
`dateTo`, `campaignIds`) и тот же `limit`.

Денежные поля `sum`, `cpc`, `cpm` — строки в валюте `currency` (`'5000.00'`).

Rate limit: 10 requests per minute, 6 second interval, burst 10

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `data` | [`MediaStatsBaseRequest`](../-internal-/interfaces/MediaStatsBaseRequest.md) | Период (`dateFrom`, `dateTo` включительно) и необязательные `campaignIds` (1–100) |
| `options?` | [`MediaStatsParams`](../-internal-/interfaces/MediaStatsParams.md) | Query-параметры постраничной выдачи |

#### Returns

`Promise`\<[`MediaCampaignsStatsResponse`](../-internal-/interfaces/MediaCampaignsStatsResponse.md)\>

Статистика по кампаниям и курсор `next` (пустая строка — все данные получены)

#### Throws

When API key is invalid (401/403)

#### Throws

When rate limit exceeded (429)

#### Throws

When request data is invalid (400/422)

#### Throws

When network request fails or times out

#### Since

7.1.0

#### See

[https://dev.wildberries.ru/docs/openapi/promotion#tag/Media/paths/~1advert~1v1~1media~1campaigns~1stats/post](https://dev.wildberries.ru/docs/openapi/promotion#tag/Media/paths/~1advert~1v1~1media~1campaigns~1stats/post)

#### Example

```typescript
const request = { dateFrom: '2026-12-01', dateTo: '2026-12-21', campaignIds: [1234567] };
let next = '';
do {
  const page = await sdk.promotion.getMediaCampaignsStats(request, { next, limit: 50 });
  for (const row of page.data) {
    console.log(row.campaignId, row.paymentType, row.campaignType, `${row.sum} ${row.currency}`);
  }
  next = page.next;
} while (next !== '');
```

***

### getMediaGroupsStats()

```ts
getMediaGroupsStats(data: MediaGroupsStatsRequest, options?: MediaStatsParams): Promise<MediaGroupsStatsResponse>;
```

Defined in: [modules/promotion/index.ts:724](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/modules/promotion/index.ts#L724)

Статистика WB Медиа по группам

Метод возвращает статистику [медиакампаний](https://cmp.wildberries.ru/cmpf/statistics)
по группам за период. Заменяет устаревший [PromotionModule.createAdvStat](#createadvstat)
(`POST /adv/v1/stats`), который Wildberries отключает 2027-02-15.

Ответ постраничный: передавайте курсор `next` из ответа, пока он не станет
пустой строкой. В каждом запросе серии передавайте то же тело (`dateFrom`,
`dateTo`, `campaignIds`, `groupIds`) и тот же `limit`.

`views` заполняется только для кампаний с оплатой `cpm`.

Rate limit: 10 requests per minute, 6 second interval, burst 10

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `data` | [`MediaGroupsStatsRequest`](../-internal-/interfaces/MediaGroupsStatsRequest.md) | Период (`dateFrom`, `dateTo` включительно), необязательные `campaignIds` и `groupIds` (1–100) |
| `options?` | [`MediaStatsParams`](../-internal-/interfaces/MediaStatsParams.md) | Query-параметры постраничной выдачи |

#### Returns

`Promise`\<[`MediaGroupsStatsResponse`](../-internal-/interfaces/MediaGroupsStatsResponse.md)\>

Статистика по группам и курсор `next` (пустая строка — все данные получены)

#### Throws

When API key is invalid (401/403)

#### Throws

When rate limit exceeded (429)

#### Throws

When request data is invalid (400/422)

#### Throws

When network request fails or times out

#### Since

7.1.0

#### See

[https://dev.wildberries.ru/docs/openapi/promotion#tag/Media/paths/~1advert~1v1~1media~1groups~1stats/post](https://dev.wildberries.ru/docs/openapi/promotion#tag/Media/paths/~1advert~1v1~1media~1groups~1stats/post)

#### Example

```typescript
const page = await sdk.promotion.getMediaGroupsStats(
  { dateFrom: '2026-12-01', dateTo: '2026-12-21', groupIds: [987654] },
  { limit: 50 }
);
for (const row of page.data) {
  console.log(row.groupId, row.campaignId, row.clicks, row.attribution.postClick.orders);
}
```

***

### getMediaCreativesStats()

```ts
getMediaCreativesStats(data: MediaCreativesStatsRequest, options?: MediaStatsParams): Promise<MediaCreativesStatsResponse>;
```

Defined in: [modules/promotion/index.ts:775](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/modules/promotion/index.ts#L775)

Статистика WB Медиа по креативам

Метод возвращает статистику [медиакампаний](https://cmp.wildberries.ru/cmpf/statistics)
по креативам за период. Заменяет устаревший [PromotionModule.createAdvStat](#createadvstat)
(`POST /adv/v1/stats`), который Wildberries отключает 2027-02-15.

Ответ постраничный: передавайте курсор `next` из ответа, пока он не станет
пустой строкой. В каждом запросе серии передавайте то же тело (`dateFrom`,
`dateTo`, `campaignIds`, `creativeIds`) и тот же `limit`.

`views` заполняется только для кампаний с оплатой `cpm`.

Rate limit: 10 requests per minute, 6 second interval, burst 10

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `data` | [`MediaCreativesStatsRequest`](../-internal-/interfaces/MediaCreativesStatsRequest.md) | Период (`dateFrom`, `dateTo` включительно), необязательные `campaignIds` и `creativeIds` (1–100) |
| `options?` | [`MediaStatsParams`](../-internal-/interfaces/MediaStatsParams.md) | Query-параметры постраничной выдачи |

#### Returns

`Promise`\<[`MediaCreativesStatsResponse`](../-internal-/interfaces/MediaCreativesStatsResponse.md)\>

Статистика по креативам и курсор `next` (пустая строка — все данные получены)

#### Throws

When API key is invalid (401/403)

#### Throws

When rate limit exceeded (429)

#### Throws

When request data is invalid (400/422)

#### Throws

When network request fails or times out

#### Since

7.1.0

#### See

[https://dev.wildberries.ru/docs/openapi/promotion#tag/Media/paths/~1advert~1v1~1media~1creatives~1stats/post](https://dev.wildberries.ru/docs/openapi/promotion#tag/Media/paths/~1advert~1v1~1media~1creatives~1stats/post)

#### Example

```typescript
const page = await sdk.promotion.getMediaCreativesStats(
  { dateFrom: '2026-12-01', dateTo: '2026-12-21', creativeIds: [555] },
  { next: '', limit: 50 }
);
for (const row of page.data) {
  console.log(row.creativeId, row.groupId, row.campaignId, row.video?.completionRate);
}
```

***

### getCalendarPromotions()

```ts
getCalendarPromotions(options?: GetCalendarPromotionsParams): Promise<PromotionsListResponse>;
```

Defined in: [modules/promotion/index.ts:812](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/modules/promotion/index.ts#L812)

Список акций

Метод возвращает список [акций](/openapi/promotion#tag/Kalendar-akcij/paths/~1api~1v1~1calendar~1promotions~1details/get) в WB с датами и временем проведения. <div class="description_limit"> <a href="/openapi/api-information#tag/Vvedenie/Limity-zaprosov">Лимит запросов</a> на один аккаунт продавца для всех методов категории <strong>Календарь акций</strong>: | Период | Лимит | Интервал | Всплеск | | --- | --- | --- | --- | | 6 секунд | 10 запросов | 600 миллисекунд | 5 запросов | </div>

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `options?` | [`GetCalendarPromotionsParams`](../type-aliases/GetCalendarPromotionsParams.md) | Query parameters. `startDateTime`, `endDateTime` и `allPromo` обязательны для WB; `limit` (1–1000) и `offset` — необязательны |

#### Returns

`Promise`\<[`PromotionsListResponse`](../interfaces/PromotionsListResponse.md)\>

Список акций в `data.promotions` (до task-295 метод возвращал `unknown`)

#### Throws

When API key is invalid (401/403)

#### Throws

When rate limit exceeded (429)

#### Throws

When request data is invalid (400/422)

#### Throws

When network request fails or times out

#### See

[https://dev.wildberries.ru/openapi/promotion#tag/Kalendar-akcij/paths/~1api~1v1~1calendar~1promotions/get](https://dev.wildberries.ru/openapi/promotion#tag/Kalendar-akcij/paths/~1api~1v1~1calendar~1promotions/get)

#### Example

```ts
const result = await sdk.promotion.getCalendarPromotions({
 startDateTime: '2026-12-01T00:00:00Z',
 endDateTime: '2026-12-31T23:59:59Z',
 allPromo: false,
});
for (const promotion of result.data?.promotions ?? []) {
 console.log(promotion.id, promotion.name, promotion.type);
}
```

***

### getPromotionsDetails()

```ts
getPromotionsDetails(options?: GetPromotionsDetailsQuery): Promise<PromotionsDetailsResponse>;
```

Defined in: [modules/promotion/index.ts:838](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/modules/promotion/index.ts#L838)

Детальная информация об акциях

Метод возвращает подробную информацию об [акции](/openapi/promotion#tag/Kalendar-akcij/paths/~1api~1v1~1calendar~1promotions~1details/get) по ID. <div class="description_limit"> <a href="/openapi/api-information#tag/Vvedenie/Limity-zaprosov">Лимит запросов</a> на один аккаунт продавца для всех методов категории <strong>Календарь акций</strong>: | Период | Лимит | Интервал | Всплеск | | --- | --- | --- | --- | | 6 секунд | 10 запросов | 600 миллисекунд | 5 запросов | </div>

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `options?` | [`GetPromotionsDetailsQuery`](../type-aliases/GetPromotionsDetailsQuery.md) | WB requires 1–100 unique promotion IDs. Arrays use repeated query keys. Legacy strings are sent as a single value without splitting on commas. |

#### Returns

`Promise`\<[`PromotionsDetailsResponse`](../interfaces/PromotionsDetailsResponse.md)\>

Response data

#### Throws

When API key is invalid (401/403)

#### Throws

When rate limit exceeded (429)

#### Throws

For invalid ID arrays before dispatch or WB errors (400/422)

#### Throws

When network request fails or times out

#### See

[https://dev.wildberries.ru/openapi/promotion#tag/Kalendar-akcij/paths/~1api~1v1~1calendar~1promotions~1details/get](https://dev.wildberries.ru/openapi/promotion#tag/Kalendar-akcij/paths/~1api~1v1~1calendar~1promotions~1details/get)

#### Example

```ts
const result = await sdk.promotion.getPromotionsDetails({ promotionIDs: [123, 456] });
console.log(result);
```

***

### getPromotionsNomenclatures()

```ts
getPromotionsNomenclatures(options?: GetPromotionsNomenclaturesParams): Promise<PromotionsNomenclaturesResponse>;
```

Defined in: [modules/promotion/index.ts:881](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/modules/promotion/index.ts#L881)

Список товаров для участия в акции

Метод формирует список товаров, подходящих для участия в [акции](/openapi/promotion#tag/Kalendar-akcij/paths/~1api~1v1~1calendar~1promotions~1details/get). Эти товары можно добавить в акцию с помощью [отдельного метода](/openapi/promotion#tag/Kalendar-akcij/paths/~1api~1v1~1calendar~1promotions~1upload/post). <div class="description_important"> Данный метод неприменим для автоакций. </div> <div class="description_limit"> <a href="/openapi/api-information#tag/Vvedenie/Limity-zaprosov">Лимит запросов</a> на один аккаунт продавца для всех методов категории <strong>Календарь акций</strong>: | Период | Лимит | Интервал | Всплеск | | --- | --- | --- | --- | | 6 секунд | 10 запросов | 600 миллисекунд | 5 запросов | </div>

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `options?` | [`GetPromotionsNomenclaturesParams`](../type-aliases/GetPromotionsNomenclaturesParams.md) | Query parameters |

#### Returns

`Promise`\<[`PromotionsNomenclaturesResponse`](../interfaces/PromotionsNomenclaturesResponse.md)\>

Response data

#### Throws

When API key is invalid (401/403)

#### Throws

When rate limit exceeded (429)

#### Throws

When request data is invalid (400/422)

#### Throws

When network request fails or times out

#### See

[https://dev.wildberries.ru/openapi/promotion#tag/Kalendar-akcij/paths/~1api~1v1~1calendar~1promotions~1nomenclatures/get](https://dev.wildberries.ru/openapi/promotion#tag/Kalendar-akcij/paths/~1api~1v1~1calendar~1promotions~1nomenclatures/get)

#### Example

```ts
const result = await sdk.promotion.getPromotionsNomenclatures({ promotionID: 123, inAction: true });
console.log(result);
```

***

### createPromotionsUpload()

```ts
createPromotionsUpload(data: PromotionSupplierTaskRequest): Promise<PromotionUploadResponse>;
```

Defined in: [modules/promotion/index.ts:951](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/modules/promotion/index.ts#L951)

Добавить товары в акцию

Метод создаёт задание на загрузку товаров в
[акцию](https://dev.wildberries.ru/openapi/promotion#tag/Kalendar-akcij/paths/~1api~1v1~1calendar~1promotions~1details/get)
из календаря акций WB. Тело запроса `data` отправляется в WB без изменений:

- `data.promotionID` — ID акции (см. [PromotionModule.getCalendarPromotions](#getcalendarpromotions));
- `data.nomenclatures` — артикулы WB, от 1 до 1000 уникальных значений; подходящие
  товары возвращает [PromotionModule.getPromotionsNomenclatures](#getpromotionsnomenclatures) с `inAction: false`;
- `data.uploadNow` — когда установить скидку: `true` — сейчас, `false` — в момент
  старта акции. В схеме WB поле необязательное, значение по умолчанию не
  документировано — передавайте его явно.

Метод меняет цены: акционная скидка применяется к реальным товарам продавца.
SDK требует конверт с полем `data`. Значения полей проверяет WB (400/422).

Неприменим для автоакций (`type: 'auto'` в ответе `getCalendarPromotions`).

В ответе приходит `data.uploadID`. Состояние загрузки проверяется методами раздела
«Цены и скидки»: `sdk.products.getHistoryTasks({ uploadID })` — обработанная загрузка,
`sdk.products.getBufferTasks({ uploadID })` — загрузка в обработке (скидки календаря
акций, которые применятся только в момент старта акции). Ошибки по отдельным товарам:
`sdk.products.getGoodsTask()` и `sdk.products.getBufferGoodsTask()`.

В 8.x метод требует тело запроса. В 7.x (включая 7.1.0) `createPromotionsUpload()`
сохранял сигнатуру 7.0.0 без аргументов; код для 7.1.0 может вызывать
[PromotionModule.uploadPromotionProducts](#uploadpromotionproducts) с тем же телом.
По умолчанию после отправки SDK не повторяет запись при 5xx или сетевом сбое.
Повторы в этих случаях можно включить через `retryConfig.retryWrites`.
При HTTP 429 повтор возможен независимо от этой настройки.

Rate limit: 10 запросов за 6 секунд, интервал 600 мс, всплеск 5 (общий для всех
методов календаря акций)

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `data` | [`PromotionSupplierTaskRequest`](../interfaces/PromotionSupplierTaskRequest.md) | Тело запроса: `{ data: { promotionID, uploadNow, nomenclatures } }` |

#### Returns

`Promise`\<[`PromotionUploadResponse`](../interfaces/PromotionUploadResponse.md)\>

`data.uploadID` — ID загрузки, `data.alreadyExists` — загрузка с такими данными уже существует

#### Throws

Если отсутствует тело запроса или его поле `data`

#### Throws

When API key is invalid (401/403)

#### Throws

When rate limit exceeded (429)

#### Throws

When request data is invalid (400/422)

#### Throws

When network request fails or times out

#### See

[https://dev.wildberries.ru/openapi/promotion#tag/Kalendar-akcij/paths/~1api~1v1~1calendar~1promotions~1upload/post](https://dev.wildberries.ru/openapi/promotion#tag/Kalendar-akcij/paths/~1api~1v1~1calendar~1promotions~1upload/post)

#### Example

```typescript
const result = await sdk.promotion.createPromotionsUpload({
  data: {
    promotionID: 1854,
    uploadNow: true,
    nomenclatures: [75632091, 31322455, 642080796],
  },
});

const uploadID = result.data?.uploadID;
if (uploadID !== undefined) {
  console.log('alreadyExists:', result.data?.alreadyExists);
  const status = await sdk.products.getHistoryTasks({ uploadID });
  console.log(status.data);
}
```

***

### uploadPromotionProducts()

```ts
uploadPromotionProducts(data: PromotionSupplierTaskRequest): Promise<PromotionUploadResponse>;
```

Defined in: [modules/promotion/index.ts:978](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/modules/promotion/index.ts#L978)

Добавить товары в акцию — то же, что [PromotionModule.createPromotionsUpload](#createpromotionsupload).

Добавлен в 7.1.0, чтобы код для 7.x вызывал загрузку с телом запроса.
В 8.x оба метода принимают одно и то же тело, используют общий лимит календаря
акций и одинаковую политику повторов записи. Метод меняет цены и неприменим
для автоакций.

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `data` | [`PromotionSupplierTaskRequest`](../interfaces/PromotionSupplierTaskRequest.md) | Тело запроса: `{ data: { promotionID, uploadNow, nomenclatures } }` |

#### Returns

`Promise`\<[`PromotionUploadResponse`](../interfaces/PromotionUploadResponse.md)\>

`data.uploadID` — ID загрузки, `data.alreadyExists` — загрузка с такими данными уже существует

#### Since

7.1.0

#### Throws

Если отсутствует тело запроса или его поле `data`

#### See

[https://dev.wildberries.ru/openapi/promotion#tag/Kalendar-akcij/paths/~1api~1v1~1calendar~1promotions~1upload/post](https://dev.wildberries.ru/openapi/promotion#tag/Kalendar-akcij/paths/~1api~1v1~1calendar~1promotions~1upload/post)

#### Example

```typescript
const result = await sdk.promotion.uploadPromotionProducts({
  data: { promotionID: 1854, uploadNow: true, nomenclatures: [75632091] },
});
console.log(result.data?.uploadID);
```

***

### getNormqueryStats()

```ts
getNormqueryStats(data: V0GetNormQueryStatsRequest): Promise<V0GetNormQueryStatsResponse>;
```

Defined in: [modules/promotion/index.ts:1017](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/modules/promotion/index.ts#L1017)

Статистика поисковых кластеров

Метод возвращает статистику по поисковым кластерам за указанный период.
Можно использовать только для кампаний с моделью оплаты `cpm` — за показы.

Rate limit: 10 requests per minute, 6 second interval, burst 20

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `data` | [`V0GetNormQueryStatsRequest`](../-internal-/interfaces/V0GetNormQueryStatsRequest.md) | Request body with date range and campaign/product items |

#### Returns

`Promise`\<[`V0GetNormQueryStatsResponse`](../-internal-/interfaces/V0GetNormQueryStatsResponse.md)\>

Statistics for search clusters

#### Throws

When API key is invalid (401/403)

#### Throws

When rate limit exceeded (429)

#### Throws

When request data is invalid (400/422)

#### Throws

When network request fails or times out

#### See

[https://dev.wildberries.ru/openapi/promotion#tag/Statistika/paths/~1adv~1v0~1normquery~1stats/post](https://dev.wildberries.ru/openapi/promotion#tag/Statistika/paths/~1adv~1v0~1normquery~1stats/post)

#### Example

```typescript
const stats = await sdk.promotion.getNormqueryStats({
  from: '2025-10-07',
  to: '2025-10-08',
  items: [{ advert_id: 1825035, nm_id: 983512347 }]
});
console.log(stats.stats);
```

#### Remarks

Prefer the V1 successor [PromotionModule.getNormqueryStatsV1](#getnormquerystatsv1)
(`/adv/v1/normquery/stats`), which returns daily-detailed statistics and supports
both `cpm` and `cpc` campaigns.

***

### getNormqueryList()

```ts
getNormqueryList(data: V0GetNormQueryListRequest): Promise<V0GetNormQueryListWireResponse>;
```

Defined in: [modules/promotion/index.ts:1051](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/modules/promotion/index.ts#L1051)

Active, Excluded and Archived Search Cluster Lists

Метод возвращает списки активных, исключённых и архивных поисковых кластеров
с количеством просмотров от 100 по ID кампаний и артикулам WB.

Rate limit: 5 requests per second, 200ms interval, burst 10

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `data` | [`V0GetNormQueryListRequest`](../-internal-/interfaces/V0GetNormQueryListRequest.md) | Request body with campaign/product items (max 100) |

#### Returns

`Promise`\<[`V0GetNormQueryListWireResponse`](../interfaces/V0GetNormQueryListWireResponse.md)\>

Active, excluded and archived clusters per campaign/product. Both items and active can be null;
every row carries both IDs and all three lists.

#### Throws

When API key is invalid (401/403)

#### Throws

When rate limit exceeded (429)

#### Throws

When request data is invalid (400/422)

#### Throws

When network request fails or times out

#### See

[https://dev.wildberries.ru/openapi/promotion#tag/Search-Clusters/paths/~1adv~1v0~1normquery~1list/post](https://dev.wildberries.ru/openapi/promotion#tag/Search-Clusters/paths/~1adv~1v0~1normquery~1list/post)

#### Example

```typescript
const result = await sdk.promotion.getNormqueryList({
  items: [{ advertId: 123456789, nmId: 987654321 }]
});
for (const row of result.items ?? []) {
  console.log(row.advertId, row.nmId, row.normQueries.active ?? [], row.normQueries.archived);
}
```

***

### getNormqueryStatsV1()

```ts
getNormqueryStatsV1(data: V1GetNormQueryStatsRequest): Promise<V1GetNormQueryStatsWireResponse>;
```

Defined in: [modules/promotion/index.ts:1093](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/modules/promotion/index.ts#L1093)

Daily Search Clusters Statistics (v1)

Метод возвращает статистику (просмотры, клики, добавления в корзину, заказы,
CTR, CPC, CPM и т.д.) по поисковым кластерам за указанный период с детализацией
по дням. Применимо для кампаний с моделью оплаты `cpm` — за показы, и `cpc` —
за клики.

V1-преемник метода [PromotionModule.getNormqueryStats](#getnormquerystats) (`/adv/v0/normquery/stats`).

Rate limit: 10 requests per minute, 6 second interval, burst 20

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `data` | [`V1GetNormQueryStatsRequest`](../-internal-/interfaces/V1GetNormQueryStatsRequest.md) | Request body with date range and campaign/product items (max 100) |

#### Returns

`Promise`\<[`V1GetNormQueryStatsWireResponse`](../interfaces/V1GetNormQueryStatsWireResponse.md)\>

Daily-detailed statistics for search clusters

#### Remarks

WB can omit dailyStats or stat and return null for CPC views, ctr and cpm.

#### Throws

When API key is invalid (401/403)

#### Throws

When rate limit exceeded (429)

#### Throws

When request data is invalid (400/422)

#### Throws

When network request fails or times out

#### See

[https://dev.wildberries.ru/openapi/promotion#tag/Statistics/paths/~1adv~1v1~1normquery~1stats/post](https://dev.wildberries.ru/openapi/promotion#tag/Statistics/paths/~1adv~1v1~1normquery~1stats/post)

#### Example

```typescript
const stats = await sdk.promotion.getNormqueryStatsV1({
  from: '2026-01-01',
  to: '2026-01-30',
  items: [{ advertId: 123456789, nmId: 987654321 }]
});
for (const item of stats.items) {
  for (const { date, stat } of item.dailyStats ?? []) {
    if (stat) console.log(date, stat.views ?? 'N/A', stat.ctr ?? 'N/A', stat.cpm ?? 'N/A');
  }
}
```

***

### getNormqueryBids()

```ts
getNormqueryBids(data: V0GetNormQueryBidsRequest): Promise<V0GetNormQueryBidsResponse>;
```

Defined in: [modules/promotion/index.ts:1125](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/modules/promotion/index.ts#L1125)

Список ставок поисковых кластеров

Метод возвращает список поисковых кластеров со ставками по ID кампаний и артикулам WB.

Rate limit: 5 requests per second, 200ms interval, burst 10

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `data` | [`V0GetNormQueryBidsRequest`](../-internal-/interfaces/V0GetNormQueryBidsRequest.md) | Request body with campaign/product items |

#### Returns

`Promise`\<[`V0GetNormQueryBidsResponse`](../interfaces/V0GetNormQueryBidsResponse.md)\>

List of search cluster bids

#### Throws

When API key is invalid (401/403)

#### Throws

When rate limit exceeded (429)

#### Throws

When request data is invalid (400/422)

#### Throws

When network request fails or times out

#### See

[https://dev.wildberries.ru/openapi/promotion#tag/Poiskovye-klastery/paths/~1adv~1v0~1normquery~1get-bids/post](https://dev.wildberries.ru/openapi/promotion#tag/Poiskovye-klastery/paths/~1adv~1v0~1normquery~1get-bids/post)

#### Example

```typescript
const bids = await sdk.promotion.getNormqueryBids({
  items: [{ advert_id: 1825035, nm_id: 983512347 }]
});
console.log(bids.bids);
```

***

### setNormqueryBids()

```ts
setNormqueryBids(data: V0SetNormQueryBidsRequest): Promise<void>;
```

Defined in: [modules/promotion/index.ts:1174](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/modules/promotion/index.ts#L1174)

Установить ставки для поисковых кластеров

Метод устанавливает ставки на поисковые кластеры.
Можно использовать только для кампаний с ручной ставкой и моделью оплаты `cpm` — за показы.

**Единицы**: `bid` указывается в **целых рублях (₽)**, а НЕ в копейках — это
  ставка CPM (цена за 1000 показов) для конкретного поискового кластера
  (`norm_query`). В отличие от [PromotionModule.updateBids](#updatebids), где
  `bid_kopecks` — в копейках и применяется к кампании/артикулу, а не к кластеру.
  Не путайте единицы — частый footgun.

**Модель**: это устаревшая поверхность биддинга normquery/catalog (`/adv/v0/...`).
  Для нового кода предпочитайте [PromotionModule.updateBids](#updatebids) (V1, копейки);
  этот метод — только если нужен CPM-контроль per search-cluster в ручной
  `cpm`-кампании.

Rate limit: 2 requests per second, 500ms interval, burst 4

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `data` | [`V0SetNormQueryBidsRequest`](../-internal-/interfaces/V0SetNormQueryBidsRequest.md) | Request body with bids to set |

#### Returns

`Promise`\<`void`\>

void on success

#### Throws

When API key is invalid (401/403)

#### Throws

When rate limit exceeded (429)

#### Throws

When request data is invalid (400/422)

#### Throws

When network request fails or times out

#### Throws

Before sending, when more than 100 items are given, a key is missing, or a bid is not a positive whole number of rubles

#### Throws

When a 2xx response explicitly reports rejected items (`failed`/`errors`)

#### See

[https://dev.wildberries.ru/openapi/promotion#tag/Poiskovye-klastery/paths/~1adv~1v0~1normquery~1bids/post](https://dev.wildberries.ru/openapi/promotion#tag/Poiskovye-klastery/paths/~1adv~1v0~1normquery~1bids/post)

#### Example

```typescript
await sdk.promotion.setNormqueryBids({
  bids: [{
    advert_id: 1825035,
    nm_id: 983512347,
    norm_query: 'Фраза 1',
    bid: 1000
  }]
});
```

***

### deleteNormqueryBids()

```ts
deleteNormqueryBids(data: 
  | V0SetNormQueryBidsRequest
| V0DeleteNormQueryBidsRequest): Promise<void>;
```

Defined in: [modules/promotion/index.ts:1218](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/modules/promotion/index.ts#L1218)

Удалить ставки поисковых кластеров

Метод удаляет ставки с поисковых кластеров.
Можно использовать только для кампаний с ручной ставкой и моделью оплаты `cpm` — за показы.

Rate limit: 5 requests per second, 200ms interval, burst 10

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `data` | \| [`V0SetNormQueryBidsRequest`](../-internal-/interfaces/V0SetNormQueryBidsRequest.md) \| [`V0DeleteNormQueryBidsRequest`](../interfaces/V0DeleteNormQueryBidsRequest.md) | Clusters whose bids are removed (up to 100); a `bid` field, if present, is not sent |

#### Returns

`Promise`\<`void`\>

void on success

#### Throws

When API key is invalid (401/403)

#### Throws

When rate limit exceeded (429)

#### Throws

When request data is invalid (400/422)

#### Throws

When network request fails or times out

#### Throws

Before sending, when more than 100 items are given or a cluster key is missing

#### Throws

When a 2xx response explicitly reports rejected items (`failed`/`errors`)

#### See

[https://dev.wildberries.ru/openapi/promotion#tag/Poiskovye-klastery/paths/~1adv~1v0~1normquery~1bids/delete](https://dev.wildberries.ru/openapi/promotion#tag/Poiskovye-klastery/paths/~1adv~1v0~1normquery~1bids/delete)

#### Example

```typescript
await sdk.promotion.deleteNormqueryBids({
  bids: [{
    advert_id: 1825035,
    nm_id: 983512347,
    norm_query: 'Фраза 1'
  }]
});
```

***

### getV1Config()

```ts
getV1Config(): Promise<V2GetConfigResponse>;
```

Defined in: [modules/promotion/index.ts:1258](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/modules/promotion/index.ts#L1258)

Конфигурация кабинета продвижения (V1)

Возвращает валюту, код валюты [кабинета продавца](https://cmp.wildberries.ru/campaigns/finances)
и допустимые шаги ставок (`cpmStep`, `cpcStep`) для метода
[PromotionModule.postV1NormqueryBids](#postv1normquerybids).

Rate limit: 1 request per minute, 1 min interval, burst 10

#### Returns

`Promise`\<[`V2GetConfigResponse`](../-internal-/interfaces/V2GetConfigResponse.md)\>

Account currency, currency code and allowed bid steps (CPM and CPC)

#### Throws

When API key is invalid (401/403)

#### Throws

When rate limit exceeded (429)

#### Throws

When request data is invalid (400/422)

#### Throws

When network request fails or times out

#### Since

4.0.0

#### See

[https://dev.wildberries.ru/openapi/promotion#tag/Kampanii/operation/getV1Config](https://dev.wildberries.ru/openapi/promotion#tag/Kampanii/operation/getV1Config)

#### Example

```typescript
const config = await sdk.promotion.getV1Config();
console.log(config.currency, config.currencyCode, config.cpmStep, config.cpcStep);
```

***

### postV1NormqueryBids()

```ts
postV1NormqueryBids(data: V1SetNormQueryBidsRequest): Promise<V1SetNormQueryBidsResponse>;
```

Defined in: [modules/promotion/index.ts:1300](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/modules/promotion/index.ts#L1300)

Установить ставки для поисковых кластеров в валюте кабинета (V1)

Устанавливает ставки для поисковых кластеров в валюте [кабинета продавца](https://cmp.wildberries.ru/campaigns/finances).
Доступно только для кампаний с ручной ставкой и моделью оплаты `cpm` — за показы.
Допустимый шаг ставки возвращается методом [PromotionModule.getV1Config](#getv1config).

Отличается от [PromotionModule.setNormqueryBids](#setnormquerybids) (v0, `/adv/v0/normquery/bids`):
v1 принимает ставку в `bidMinorUnits` и работает в валюте кабинета продавца.

Rate limit: 2 requests per second, 500ms interval, burst 4

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `data` | [`V1SetNormQueryBidsRequest`](../-internal-/interfaces/V1SetNormQueryBidsRequest.md) | Request body with bids in minor currency units (max 100 items) |

#### Returns

`Promise`\<[`V1SetNormQueryBidsResponse`](../-internal-/interfaces/V1SetNormQueryBidsResponse.md)\>

Result with successfully applied bids and failed bids (with reasons)

#### Throws

When API key is invalid (401/403)

#### Throws

When rate limit exceeded (429)

#### Throws

When request data is invalid (400/422)

#### Throws

When network request fails or times out

#### Since

4.0.0

#### See

[https://dev.wildberries.ru/openapi/promotion#tag/Poiskovye-klastery/operation/postV1NormqueryBids](https://dev.wildberries.ru/openapi/promotion#tag/Poiskovye-klastery/operation/postV1NormqueryBids)

#### Example

```typescript
const result = await sdk.promotion.postV1NormqueryBids({
  bids: [{
    advertId: 1825035,
    nmId: 983512347,
    normQuery: 'Фраза 1',
    bidMinorUnits: 1000
  }]
});
console.log(result.success, result.failed);
```

***

### getNormqueryMinus()

```ts
getNormqueryMinus(data: V0GetNormQueryMinusRequest): Promise<V0GetNormQueryMinusResponse>;
```

Defined in: [modules/promotion/index.ts:1330](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/modules/promotion/index.ts#L1330)

Список минус-фраз кампаний

Метод возвращает список минус-фраз по ID кампаний и артикулам WB.

Rate limit: 5 requests per second, 200ms interval, burst 10

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `data` | [`V0GetNormQueryMinusRequest`](../-internal-/interfaces/V0GetNormQueryMinusRequest.md) | Request body with campaign/product items |

#### Returns

`Promise`\<[`V0GetNormQueryMinusResponse`](../-internal-/interfaces/V0GetNormQueryMinusResponse.md)\>

List of minus-phrases

#### Throws

When API key is invalid (401/403)

#### Throws

When rate limit exceeded (429)

#### Throws

When request data is invalid (400/422)

#### Throws

When network request fails or times out

#### See

[https://dev.wildberries.ru/openapi/promotion#tag/Poiskovye-klastery/paths/~1adv~1v0~1normquery~1get-minus/post](https://dev.wildberries.ru/openapi/promotion#tag/Poiskovye-klastery/paths/~1adv~1v0~1normquery~1get-minus/post)

#### Example

```typescript
const minusPhrases = await sdk.promotion.getNormqueryMinus({
  items: [{ advert_id: 1825035, nm_id: 983512347 }]
});
console.log(minusPhrases.items);
```

***

### setNormqueryMinus()

```ts
setNormqueryMinus(data: V0SetMinusNormQueryRequest): Promise<void>;
```

Defined in: [modules/promotion/index.ts:1363](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/modules/promotion/index.ts#L1363)

Установка и удаление минус-фраз

Метод устанавливает и удаляет минус-фразы в кампаниях с ручной ставкой и моделью оплаты `cpm` — за показы.
Отправка пустого массива удаляет все минус-фразы.

Rate limit: 5 requests per second, 200ms interval, burst 10

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `data` | [`V0SetMinusNormQueryRequest`](../-internal-/interfaces/V0SetMinusNormQueryRequest.md) | Request body with minus-phrases to set |

#### Returns

`Promise`\<`void`\>

void on success

#### Throws

When API key is invalid (401/403)

#### Throws

When rate limit exceeded (429)

#### Throws

When request data is invalid (400/422)

#### Throws

When network request fails or times out

#### Throws

When a 2xx response explicitly reports rejected items (`failed`/`errors`)

#### See

[https://dev.wildberries.ru/openapi/promotion#tag/Poiskovye-klastery/paths/~1adv~1v0~1normquery~1set-minus/post](https://dev.wildberries.ru/openapi/promotion#tag/Poiskovye-klastery/paths/~1adv~1v0~1normquery~1set-minus/post)

#### Example

```typescript
await sdk.promotion.setNormqueryMinus({
  advert_id: 1825035,
  nm_id: 983512347,
  norm_queries: ['Фраза 1', 'Фраза 2']
});
```

***

### getAdvertsV3()

```ts
getAdvertsV3(options?: GetV3AdvertsParams): Promise<V3GetAdvertsResponse>;
```

Defined in: [modules/promotion/index.ts:1430](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/modules/promotion/index.ts#L1430)

Информация о кампаниях (V3)

Метод возвращает информацию о рекламных кампаниях по их ID, статусам и типу оплаты.
Заменяет `getAdvertsV2()`, который Wildberries отключает 2027-01-10.

Данные синхронизируются с базой раз в 3 минуты. Статусы кампаний меняются раз в минуту.
Ставки кампаний меняются раз в 30 секунд.

Пагинация: ответ содержит не более `limit` кампаний и курсор `next`. Передайте его
в следующем вызове, пока `next` не станет пустой строкой — значит получены все кампании.

Rate limit: 5 requests per second, 200ms interval, burst 5.
Для токенов класса Base (без секретного ключа) — 1 request per hour.

Миграция с `getAdvertsV2()`:
- `ids` → `advertIds`
- `payment_type` → `paymentType` (camelCase)
- `adverts[].id` → `advertId`, поля ответа в camelCase
- статусы `-1` (удалена) и `8` (отменена) больше не возвращаются и не принимаются
- `nm_settings[].bids_kopecks { search, recommendations }` → `nms[].bids[]` — по элементу
  `{ type: 'search' | 'recommendations' | 'combined', value }` на место размещения
- появилась пагинация `limit` / `next`

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `options?` | [`GetV3AdvertsParams`](../-internal-/interfaces/GetV3AdvertsParams.md) | Query parameters for filtering and pagination |

#### Returns

`Promise`\<[`V3GetAdvertsResponse`](../-internal-/interfaces/V3GetAdvertsResponse.md)\>

Page of campaigns and the `next` cursor (empty string = all campaigns received)

#### Throws

When API key is invalid (401/403)

#### Throws

When rate limit exceeded (429)

#### Throws

When request data is invalid (400/422)

#### Throws

When network request fails or times out

#### Since

7.1.0

#### See

[https://dev.wildberries.ru/docs/openapi/promotion#tag/Kampanii/paths/~1api~1advert~1v3~1adverts/get](https://dev.wildberries.ru/docs/openapi/promotion#tag/Kampanii/paths/~1api~1advert~1v3~1adverts/get)

#### Example

```typescript
let next = '';
do {
  const page = await sdk.promotion.getAdvertsV3({ statuses: '9,11', paymentType: 'cpm', next, limit: 50 });
  for (const advert of page.adverts) {
    console.log(advert.advertId, advert.status, advert.settings.name);
    for (const nm of advert.nms) {
      for (const bid of nm.bids) {
        console.log(`  nmId=${nm.nmId} ${bid.type}=${bid.value} kop`);
      }
    }
  }
  next = page.next;
} while (next !== '');
```

***

### ~~getAdvertsV2()~~

```ts
getAdvertsV2(options?: GetAdvertsV2Params): Promise<GetAdvertsV2Response>;
```

Defined in: [modules/promotion/index.ts:1484](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/modules/promotion/index.ts#L1484)

Информация о кампаниях (V2)

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `options?` | [`GetAdvertsV2Params`](../type-aliases/GetAdvertsV2Params.md) | Query parameters for filtering campaigns |

#### Returns

`Promise`\<[`GetAdvertsV2Response`](../interfaces/GetAdvertsV2Response.md)\>

List of campaigns with bid_type (unified/manual) and bids in kopecks

#### Deprecated

Wildberries отключает `GET /api/advert/v2/adverts` 2027-01-10
([release-notes id 597](https://dev.wildberries.ru/en/release-notes?id=597)).
Используйте `getAdvertsV3()`: `ids` → `advertIds`, `payment_type` → `paymentType`,
`adverts[].id` → `advertId`, статусы `-1`/`8` больше не возвращаются,
`nm_settings[].bids_kopecks` → `nms[].bids`, добавлена пагинация `limit`/`next`.

Метод возвращает информацию о рекламных кампаниях с единой или ручной ставкой
по их статусам, типам оплаты и ID. Replaces deprecated v1 endpoints.

Данные синхронизируются с базой раз в 3 минуты. Статусы кампаний меняются раз в минуту.
Ставки кампаний меняются раз в 30 секунд.

Rate limit: 5 requests per second, 200ms interval, burst 5

#### Throws

When API key is invalid (401/403)

#### Throws

When rate limit exceeded (429)

#### Throws

When request data is invalid (400/422)

#### Throws

When network request fails or times out

#### Since

3.4.0 — Return type changed from GetAdverts to GetAdvertsV2Response

#### See

[https://dev.wildberries.ru/docs/openapi/promotion#tag/Kampanii/paths/~1api~1advert~1v2~1adverts/get](https://dev.wildberries.ru/docs/openapi/promotion#tag/Kampanii/paths/~1api~1advert~1v2~1adverts/get)

#### Example

```typescript
// Deprecated: use getAdvertsV3() before 2027-01-10
const campaigns = await sdk.promotion.getAdvertsV2({
  ids: '12345,23456',
  statuses: '9,11',
  payment_type: 'cpm',
});
for (const advert of campaigns.adverts) {
  console.log(advert.id, advert.bid_type, advert.status);
  for (const nm of advert.nm_settings) {
    console.log(`  nmId=${nm.nm_id} search=${nm.bids_kopecks.search} reco=${nm.bids_kopecks.recommendations}`);
  }
}
```

***

### getBidsMinV2()

```ts
getBidsMinV2(data: BidsMinRequest): Promise<BidsMinResponse>;
```

Defined in: [modules/promotion/index.ts:1525](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/modules/promotion/index.ts#L1525)

Минимальные ставки для карточек товаров (V1 API)

Метод возвращает минимальные ставки для карточек товаров в копейках
по типу оплаты и местам размещения. Replaces deprecated v0 endpoint.

Rate limit: 20 requests per minute, 3 second interval, burst 5

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `data` | [`BidsMinRequest`](../type-aliases/BidsMinRequest.md) | Request body with campaign ID, product IDs, payment type, and placement types |

#### Returns

`Promise`\<[`BidsMinResponse`](../type-aliases/BidsMinResponse.md)\>

Minimum bids for products by placement type (in kopecks)

#### Throws

When API key is invalid (401/403)

#### Throws

When rate limit exceeded (429)

#### Throws

When request data is invalid (400/422)

#### Throws

When network request fails or times out

#### See

[https://dev.wildberries.ru/openapi/promotion#tag/Sozdanie-kampanij/paths/~1api~1advert~1v1~1bids~1min/post](https://dev.wildberries.ru/openapi/promotion#tag/Sozdanie-kampanij/paths/~1api~1advert~1v1~1bids~1min/post)

#### Example

```typescript
const minBids = await sdk.promotion.getBidsMinV2({
  advert_id: 98765432,
  nm_ids: [12345678, 87654321],
  payment_type: 'cpm',
  placement_types: ['combined', 'search', 'recommendation']
});
console.log(minBids.bids);
```

***

### getBidsRecommendations()

```ts
getBidsRecommendations(params: GetBidsRecommendationsParams): Promise<V0BidsRecommendationsWireResponse>;
```

Defined in: [modules/promotion/index.ts:1586](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/modules/promotion/index.ts#L1586)

Рекомендуемые ставки для карточек товаров и поисковых кластеров

Метод возвращает рекомендуемые ставки для кампаний с оплатой за показы (`cpm`)
и за клики (`cpc`). Для CPM доступны рекомендации по карточке и поисковым
кластерам, для CPC — по диапазонам позиций выдачи.

Данные синхронизируются с базой раз в 3 минуты.
Для приостановленных кампаний `normQueries` может быть пустым массивом.

**Кэширование**: данные обновляются на стороне WB раз в ~3 минуты, поэтому
  кэшируйте ответ на стороне клиента с TTL ~180 с. Это удержит вас в рамках
  лимита 5 запросов/мин (и спасёт от 429) — более частые вызовы всё равно
  вернут устаревшие данные.

Rate limit: 5 requests per minute, 12-second interval, burst 5

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `params` | [`GetBidsRecommendationsParams`](../-internal-/interfaces/GetBidsRecommendationsParams.md) | Campaign ID and WB article ID |

#### Returns

`Promise`\<[`V0BidsRecommendationsWireResponse`](../type-aliases/V0BidsRecommendationsWireResponse.md)\>

Recommended bids. For CPM campaigns (pay per impression): optional `base` (card-level)
and `normQueries` (per search cluster). For CPC campaigns (pay per click, supported
since WB news 2026-09): `levels` — recommended bids per listing position range
(1-2 / 3-10 / 11-34). The variant is discriminated by `paymentType`.
In 8.x, narrow the response by paymentType before reading the required
array for that model. WB can omit CPM reach objects and individual bid
amounts in either model. Use nullish checks to preserve zero.

#### Throws

When API key is invalid (401/403)

#### Throws

When rate limit exceeded (429)

#### Throws

When nmId does not belong to campaign or params invalid (400)

#### Throws

When network request fails or times out

#### Since

3.4.0

#### See

[https://dev.wildberries.ru/docs/openapi/promotion#tag/Upravlenie-kampaniyami/paths/~1api~1advert~1v0~1bids~1recommendations/get](https://dev.wildberries.ru/docs/openapi/promotion#tag/Upravlenie-kampaniyami/paths/~1api~1advert~1v0~1bids~1recommendations/get)

#### Example

```typescript
const reco = await sdk.promotion.getBidsRecommendations({
  advertId: 29081652,
  nmId: 148190095,
});
if (reco.paymentType === 'cpc') {
  for (const level of reco.levels) {
    console.log('1-2', level.range1To2.bidKopecks ?? 'N/A');
    console.log('3-10', level.range3To10.bidKopecks ?? 'N/A');
    console.log('11-34', level.range11To34.bidKopecks ?? 'N/A');
  }
} else if (reco.paymentType === 'cpm') {
  for (const nq of reco.normQueries) {
    console.log(nq.normQuery, nq.reachMin?.bidKopecks ?? 'N/A',
      nq.reachMedium?.bidKopecks ?? 'N/A', nq.reachMax?.bidKopecks ?? 'N/A');
  }
}
```

***

### getCampaignCount()

```ts
getCampaignCount(): Promise<GetCampaignCountResponse>;
```

Defined in: [modules/promotion/index.ts:1627](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/modules/promotion/index.ts#L1627)

Получение списков кампаний

Возвращает списки всех рекламных кампаний продавца с их ID.
Кампании сгруппированы по типу и статусу, у каждой указана дата последнего изменения.

Rate limit:
| Период | Лимит | Интервал | Всплеск |
| --- | --- | --- | --- |
| 1 сек | 5 запросов | 200 мс | 5 запросов |

#### Returns

`Promise`\<[`GetCampaignCountResponse`](../-internal-/interfaces/GetCampaignCountResponse.md)\>

Списки кампаний по типам и статусам

#### Throws

When API key is invalid (401/403)

#### Throws

When rate limit exceeded (429)

#### See

[https://dev.wildberries.ru/openapi/promotion#tag/Kampanii](https://dev.wildberries.ru/openapi/promotion#tag/Kampanii)

#### Example

```typescript
const campaigns = await sdk.promotion.getCampaignCount();
console.log(`Total campaigns: ${campaigns.all}`);
for (const group of campaigns.adverts || []) {
  console.log(`Type ${group.type}, Status ${group.status}: ${group.count} campaigns`);
}
```

***

### createCampaign()

```ts
createCampaign(data: CreateCampaignRequest): Promise<number>;
```

Defined in: [modules/promotion/index.ts:1663](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/modules/promotion/index.ts#L1663)

Создание кампании

Метод создаёт рекламную кампанию с единой или ручной ставкой.
Возвращает ID созданной кампании.

Rate limit:
| Период | Лимит | Интервал | Всплеск |
| --- | --- | --- | --- |
| 1 мин | 5 запросов | 12 сек | 5 запросов |

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `data` | [`CreateCampaignRequest`](../-internal-/interfaces/CreateCampaignRequest.md) | Данные для создания кампании |

#### Returns

`Promise`\<`number`\>

ID созданной кампании

#### Throws

When API key is invalid (401/403)

#### Throws

When rate limit exceeded (429)

#### Throws

When request data is invalid (400/422)

#### See

[https://dev.wildberries.ru/openapi/promotion#tag/Sozdanie-kampanij](https://dev.wildberries.ru/openapi/promotion#tag/Sozdanie-kampanij)

#### Example

```typescript
const campaignId = await sdk.promotion.createCampaign({
  name: 'My Campaign',
  nms: [12345678, 87654321],
  bid_type: 'manual',
  payment_type: 'cpm',
  placement_types: ['search', 'recommendation']
});
console.log(`Created campaign with ID: ${campaignId}`);
```

***

### getSupplierSubjects()

```ts
getSupplierSubjects(params?: GetSupplierSubjectsParams): Promise<
  | SupplierSubject[]
| null>;
```

Defined in: [modules/promotion/index.ts:1697](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/modules/promotion/index.ts#L1697)

Список предметов продавца

Метод возвращает список предметов, для которых можно создать кампанию.
Возвращает null, если нет товаров для создания кампаний.

Rate limit:
| Период | Лимит | Интервал | Всплеск |
| --- | --- | --- | --- |
| 1 мин | 5 запросов | 12 сек | 5 запросов |

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `params?` | [`GetSupplierSubjectsParams`](../-internal-/interfaces/GetSupplierSubjectsParams.md) | Параметры фильтрации |

#### Returns

`Promise`\<
  \| [`SupplierSubject`](../-internal-/interfaces/SupplierSubject.md)[]
  \| `null`\>

Список предметов или null

#### Throws

When API key is invalid (401/403)

#### Throws

When rate limit exceeded (429)

#### See

[https://dev.wildberries.ru/openapi/promotion#tag/Sozdanie-kampanij](https://dev.wildberries.ru/openapi/promotion#tag/Sozdanie-kampanij)

#### Example

```typescript
const subjects = await sdk.promotion.getSupplierSubjects({ payment_type: 'cpm' });
if (subjects) {
  for (const subject of subjects) {
    console.log(`${subject.name}: ${subject.count} products`);
  }
}
```

***

### getSupplierNms()

```ts
getSupplierNms(subjectIds: number[]): Promise<SupplierNmItem[]>;
```

Defined in: [modules/promotion/index.ts:1729](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/modules/promotion/index.ts#L1729)

Список карточек товаров продавца

Метод возвращает список карточек товаров по указанным предметам.
Используется для получения артикулов WB для добавления в кампанию.

Rate limit:
| Период | Лимит | Интервал | Всплеск |
| --- | --- | --- | --- |
| 1 мин | 5 запросов | 12 сек | 5 запросов |

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `subjectIds` | `number`[] | Массив ID предметов |

#### Returns

`Promise`\<[`SupplierNmItem`](../-internal-/interfaces/SupplierNmItem.md)[]\>

Список карточек товаров

#### Throws

When API key is invalid (401/403)

#### Throws

When rate limit exceeded (429)

#### Throws

When request data is invalid (400/422)

#### See

[https://dev.wildberries.ru/openapi/promotion#tag/Sozdanie-kampanij](https://dev.wildberries.ru/openapi/promotion#tag/Sozdanie-kampanij)

#### Example

```typescript
const products = await sdk.promotion.getSupplierNms([123, 456]);
for (const product of products) {
  console.log(`${product.title} (nmId: ${product.nm})`);
}
```

***

### startCampaign()

```ts
startCampaign(id: number): Promise<void>;
```

Defined in: [modules/promotion/index.ts:1762](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/modules/promotion/index.ts#L1762)

Запуск кампании

Метод запускает кампании в статусах:
- `4` — готова к запуску
- `11` — на паузе

Rate limit:
| Период | Лимит | Интервал | Всплеск |
| --- | --- | --- | --- |
| 1 сек | 5 запросов | 200 мс | 5 запросов |

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `id` | `number` | ID кампании |

#### Returns

`Promise`\<`void`\>

void

#### Throws

When API key is invalid (401/403)

#### Throws

When rate limit exceeded (429)

#### Throws

When campaign is in wrong status (400)

#### Throws

When a 2xx response explicitly reports rejected items (`failed`/`errors`)

#### See

[https://dev.wildberries.ru/openapi/promotion#tag/Upravlenie-kampaniyami](https://dev.wildberries.ru/openapi/promotion#tag/Upravlenie-kampaniyami)

#### Example

```typescript
await sdk.promotion.startCampaign(12345);
console.log('Campaign started successfully');
```

***

### pauseCampaign()

```ts
pauseCampaign(id: number): Promise<void>;
```

Defined in: [modules/promotion/index.ts:1794](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/modules/promotion/index.ts#L1794)

Пауза кампании

Метод ставит кампании на паузу. Работает только для кампаний в статусе:
- `9` — активна

Rate limit:
| Период | Лимит | Интервал | Всплеск |
| --- | --- | --- | --- |
| 1 сек | 5 запросов | 200 мс | 5 запросов |

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `id` | `number` | ID кампании |

#### Returns

`Promise`\<`void`\>

void

#### Throws

When API key is invalid (401/403)

#### Throws

When rate limit exceeded (429)

#### Throws

When campaign is in wrong status (400)

#### Throws

When a 2xx response explicitly reports rejected items (`failed`/`errors`)

#### See

[https://dev.wildberries.ru/openapi/promotion#tag/Upravlenie-kampaniyami](https://dev.wildberries.ru/openapi/promotion#tag/Upravlenie-kampaniyami)

#### Example

```typescript
await sdk.promotion.pauseCampaign(12345);
console.log('Campaign paused successfully');
```

***

### getMinusPhrases()

```ts
getMinusPhrases(request: GetMinusPhrasesRequest): Promise<GetMinusPhrasesResponse>;
```

Defined in: [modules/promotion/index.ts:1832](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/modules/promotion/index.ts#L1832)

Получить минус-фразы для кампаний

Возвращает список минус-фраз по ID кампаний и артикулам WB.

**nm_id по типу кампании:**
- Type 8 (устаревший): nm_id=0 для всей кампании
- Type 9 (актуальный): nm_id = реальный артикул WB

Rate limit: 5 requests per second, 200ms interval, burst 10

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `request` | [`GetMinusPhrasesRequest`](../-internal-/interfaces/GetMinusPhrasesRequest.md) | Запрос с массивом items (max 100) |

#### Returns

`Promise`\<[`GetMinusPhrasesResponse`](../-internal-/interfaces/GetMinusPhrasesResponse.md)\>

Promise<GetMinusPhrasesResponse>

#### Throws

When API key is invalid (401/403)

#### Throws

When rate limit exceeded (429)

#### Throws

When request data is invalid (400/422)

#### Throws

When network request fails or times out

#### See

[https://dev.wildberries.ru/openapi/promotion#tag/Poiskovye-klastery/paths/~1adv~1v0~1normquery~1get-minus/post](https://dev.wildberries.ru/openapi/promotion#tag/Poiskovye-klastery/paths/~1adv~1v0~1normquery~1get-minus/post)

#### Example

```typescript
const result = await sdk.promotion.getMinusPhrases({
  items: [{ advert_id: 123456, nm_id: 789012 }]
});
console.log(result.items[0].norm_queries); // ['фраза1', 'фраза2']
```

***

### setMinusPhrases()

```ts
setMinusPhrases(request: SetMinusPhrasesRequest): Promise<void>;
```

Defined in: [modules/promotion/index.ts:1878](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/modules/promotion/index.ts#L1878)

Установить минус-фразы для кампании

Устанавливает минус-фразы в кампаниях с ручной ставкой и CPM.

**ВАЖНО:** Отправка пустого массива norm_queries УДАЛЯЕТ ВСЕ минус-фразы!

**nm_id по типу кампании:**
- Type 8: nm_id=0 для настроек всей кампании
- Type 9: nm_id = реальный артикул WB

Rate limit: 5 requests per second, 200ms interval, burst 10

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `request` | [`SetMinusPhrasesRequest`](../-internal-/interfaces/SetMinusPhrasesRequest.md) | Запрос (max 1000 norm_queries) |

#### Returns

`Promise`\<`void`\>

Promise<void>

#### Throws

When API key is invalid (401/403)

#### Throws

When rate limit exceeded (429)

#### Throws

When request data is invalid (400/422)

#### Throws

When network request fails or times out

#### Throws

When a 2xx response explicitly reports rejected items (`failed`/`errors`)

#### See

[https://dev.wildberries.ru/openapi/promotion#tag/Poiskovye-klastery/paths/~1adv~1v0~1normquery~1set-minus/post](https://dev.wildberries.ru/openapi/promotion#tag/Poiskovye-klastery/paths/~1adv~1v0~1normquery~1set-minus/post)

#### Example

```typescript
// Установить минус-фразы
await sdk.promotion.setMinusPhrases({
  advert_id: 123456,
  nm_id: 789012,
  norm_queries: ['нежелательная фраза', 'другая фраза']
});

// Удалить ВСЕ минус-фразы
await sdk.promotion.setMinusPhrases({
  advert_id: 123456,
  nm_id: 789012,
  norm_queries: []  // УДАЛЯЕТ ВСЕ!
});
```

***

### getSearchClusterStats()

```ts
getSearchClusterStats(request: GetSearchClusterStatsRequest): Promise<GetSearchClusterStatsResponse>;
```

Defined in: [modules/promotion/index.ts:1922](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/modules/promotion/index.ts#L1922)

Получить статистику поисковых кластеров

Возвращает статистику по поисковым кластерам за период.

Поддерживает кампании cpm и cpc. Для cpc-кампаний поля `views`, `ctr`, `cpm` отсутствуют в ответе.

**nm_id по типу кампании:**
- Type 8: nm_id=0 для агрегированной статистики
- Type 9: nm_id = реальный артикул WB

Rate limit: 10 requests per minute, 6 second interval, burst 20

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `request` | [`GetSearchClusterStatsRequest`](../-internal-/interfaces/GetSearchClusterStatsRequest.md) | Запрос с периодом и items (max 100) |

#### Returns

`Promise`\<[`GetSearchClusterStatsResponse`](../-internal-/interfaces/GetSearchClusterStatsResponse.md)\>

Promise<GetSearchClusterStatsResponse>

#### Throws

When API key is invalid (401/403)

#### Throws

When rate limit exceeded (429)

#### Throws

When request data is invalid (400/422)

#### Throws

When network request fails or times out

#### See

[https://dev.wildberries.ru/openapi/promotion#tag/Statistika/paths/~1adv~1v0~1normquery~1stats/post](https://dev.wildberries.ru/openapi/promotion#tag/Statistika/paths/~1adv~1v0~1normquery~1stats/post)

#### Example

```typescript
const stats = await sdk.promotion.getSearchClusterStats({
  from: '2026-02-01',
  to: '2026-02-09',
  items: [{ advert_id: 123456, nm_id: 789012 }]
});
// stats.stats[0].stats[0].norm_query = "фраза"
// stats.stats[0].stats[0].views = 1949
```

***

### updateBids()

```ts
updateBids(data: UpdateBidsRequest): Promise<UpdateBidsResponse>;
```

Defined in: [modules/promotion/index.ts:1983](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/modules/promotion/index.ts#L1983)

Изменение ставок в кампаниях (V1 API с копейками)

Меняет ставки карточек товаров по артикулам WB в кампаниях с единой или ручной ставкой.
Для кампаний в статусах 4, 9 и 11.

**ВАЖНО**: Ставки указываются в КОПЕЙКАХ (bid_kopecks), не в рублях!

**Семантика placement** (поле `placement` каждой ставки):
- `combined` — поиск и рекомендации вместе (кампании с **единой** ставкой,
  `bid_type: unified` / Type 8)
- `search` / `recommendations` — одно место размещения (кампании с **ручной**
  ставкой, `bid_type: manual` / Type 9)

**Идемпотентность**: повторная установка той же ставки не списывает средства
  дважды, но каждый вызов всё равно расходует слот rate-limit (300/мин,
  интервал 200 мс) — избегайте no-op обновлений.

**Ошибки диапазона**: выход ставки за пределы допустимого диапазона возвращает
  HTTP 400 с телом `wrong bid value: <received>; min: <floor>` — BaseClient
  парсит его в [BidOutOfRangeError](BidOutOfRangeError.md) (поля `received` / `min` / `max?`),
  поэтому канонический минимальный bid доступен сразу, без отдельного запроса
  [PromotionModule.getBidsRecommendations](#getbidsrecommendations) (5/мин).

Rate limit: 5 requests per second, 200ms interval, burst 5

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `data` | [`UpdateBidsRequest`](../-internal-/interfaces/UpdateBidsRequest.md) | Request body with bids in kopecks |

#### Returns

`Promise`\<[`UpdateBidsResponse`](../-internal-/interfaces/UpdateBidsResponse.md)\>

Updated bids

#### Throws

When API key is invalid (401/403)

#### Throws

When rate limit exceeded (429)

#### Throws

When request data is invalid (400/422)

#### Throws

When network request fails or times out

#### See

[https://dev.wildberries.ru/openapi/promotion#tag/Upravlenie-kampaniyami/paths/~1api~1advert~1v1~1bids/patch](https://dev.wildberries.ru/openapi/promotion#tag/Upravlenie-kampaniyami/paths/~1api~1advert~1v1~1bids/patch)

#### Example

```typescript
const result = await sdk.promotion.updateBids({
  bids: [{
    advert_id: 12345,
    nm_bids: [{
      nm_id: 13335157,
      bid_kopecks: 250, // = 2.50 RUB
      placement: 'recommendations'
    }]
  }]
});
```

***

### updateCampaignProducts()

```ts
updateCampaignProducts(data: UpdateCampaignProductsRequest): Promise<UpdateCampaignProductsResponse>;
```

Defined in: [modules/promotion/index.ts:2018](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/modules/promotion/index.ts#L2018)

Управление товарами в кампаниях

Добавляет и удаляет карточки товаров в кампаниях типа 9.
Для кампаний в статусах 4, 9 и 11.
Для добавляемых товаров устанавливается текущая минимальная ставка.

Rate limit: 1 request per second, 1000ms interval, burst 1

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `data` | [`UpdateCampaignProductsRequest`](../-internal-/interfaces/UpdateCampaignProductsRequest.md) | Request body with campaigns and products to add/delete |

#### Returns

`Promise`\<[`UpdateCampaignProductsResponse`](../-internal-/interfaces/UpdateCampaignProductsResponse.md)\>

Results of product updates

#### Throws

When API key is invalid (401/403)

#### Throws

When rate limit exceeded (429)

#### Throws

When request data is invalid (400/422)

#### Throws

When network request fails or times out

#### See

[https://dev.wildberries.ru/openapi/promotion#tag/Upravlenie-kampaniyami/paths/~1adv~1v0~1auction~1nms/patch](https://dev.wildberries.ru/openapi/promotion#tag/Upravlenie-kampaniyami/paths/~1adv~1v0~1auction~1nms/patch)

#### Example

```typescript
const result = await sdk.promotion.updateCampaignProducts({
  campaigns: [{
    advert_id: 12345,
    add_nms: [111, 222],
    delete_nms: [333]
  }]
});
```

***

### getRecommendationsList()

```ts
getRecommendationsList(data: ListRecommendationsRequest): Promise<ListRecommendationsResponse>;
```

Defined in: [modules/promotion/index.ts:2062](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/modules/promotion/index.ts#L2062)

Get Seller Recommendations list (item recommendations in product cards)

Returns the current seller-recommendation assignments for product cards
(the "Seller Recommendations" block shown in product listings).

Lives on the **content-api** domain (Content-category methods), although
documented under the promotion tag. Auth: Personal or Service token
(Content category). Gating: Jam subscription (Advanced/Premium) OR the
"Seller Recommendations in listings" Tariff-Builder option.

Rate limit: 100 requests per minute

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `data` | [`ListRecommendationsRequest`](../-internal-/interfaces/ListRecommendationsRequest.md) | Optional filter (WB item numbers). The exact filter shape is INFERRED — verify against the live spec (task-156 AC#9). |

#### Returns

`Promise`\<[`ListRecommendationsResponse`](../-internal-/interfaces/ListRecommendationsResponse.md)\>

Recommendation entries per item in `data`; per-item `errors` on partial success (HTTP 200)

#### Throws

When API key is invalid (401/403)

#### Throws

When rate limit exceeded (429)

#### Throws

When request data is invalid (400)

#### Throws

When network request fails or times out

#### See

[https://dev.wildberries.ru/docs/openapi/work-with-products](https://dev.wildberries.ru/docs/openapi/work-with-products)

#### Example

```typescript
const result = await sdk.promotion.getRecommendationsList({ nmIDs: [12345678] });
for (const entry of result.data ?? []) {
  console.log(`${entry.nmID}: ${entry.tagsIDs.join(', ')}`);
}
```

***

### setRecommendations()

```ts
setRecommendations(data: SetRecommendationsRequest): Promise<SetRecommendationsResponse>;
```

Defined in: [modules/promotion/index.ts:2106](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/modules/promotion/index.ts#L2106)

Set Seller Recommendations (item recommendations in product cards)

Sets, updates, or removes seller recommendations for product cards.
Send an empty `tagsIDs` array to clear a product's recommendations.

PARTIAL SUCCESS: WB returns HTTP **200** even when some items fail — the
per-item failures are listed in the `errors` array of the response body
(each `{ nmID, error }`). Always inspect `result.errors` instead of relying
on the status code.

Lives on the **content-api** domain. Auth: Personal or Service token
(Content category). Gating: Jam subscription (Advanced/Premium) OR the
"Seller Recommendations in listings" Tariff-Builder option.

Rate limit: 100 requests per minute

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `data` | [`SetRecommendationsRequest`](../-internal-/type-aliases/SetRecommendationsRequest.md) | Per-product recommendation assignments |

#### Returns

`Promise`\<[`SetRecommendationsResponse`](../-internal-/interfaces/SetRecommendationsResponse.md)\>

Response envelope; `data` is `null`. Check `errors` for partial failures.

#### Throws

When API key is invalid (401/403)

#### Throws

When rate limit exceeded (429)

#### Throws

When request data is invalid (400)

#### Throws

When network request fails or times out

#### See

[https://dev.wildberries.ru/docs/openapi/work-with-products](https://dev.wildberries.ru/docs/openapi/work-with-products)

#### Example

```typescript
const result = await sdk.promotion.setRecommendations([
  { nmID: 12345678, tagsIDs: [11111111, 22222222] },
]);
if (result.errors.length) {
  console.warn('Partial failure:', result.errors);
}
```

***

### getV0DailyLimits()

```ts
getV0DailyLimits(advertIds: string | number[]): Promise<V0GetDailyLimitsResponse>;
```

Defined in: [modules/promotion/index.ts:2149](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/modules/promotion/index.ts#L2149)

Настройки дневных лимитов CPC-кампаний (V0)

Метод возвращает текущие настройки дневных лимитов CPC-кампаний —
максимальных сумм, которые кампании могут потратить на продвижение за день.

**Единицы**: `dailyLimit`, `spentToday` и `requiredLimit` указываются
в минорных единицах валюты — 0.01 базовой единицы валюты
[кабинета продавца](https://cmp.wildberries.ru/campaigns/finances).

Доступен по токенам **Personal** и **Service** (Продвижение).

Rate limit: 5 requests per minute, 12s interval, burst 5 (Personal/Service tokens)

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `advertIds` | `string` \| `number`[] | ID кампаний (макс. 100); массив объединяется в строку через запятую, можно передать и готовую строку (`'12346567,987654321'`) |

#### Returns

`Promise`\<[`V0GetDailyLimitsResponse`](../-internal-/interfaces/V0GetDailyLimitsResponse.md)\>

Текущие настройки дневных лимитов запрошенных кампаний

#### Throws

When API key is invalid (401/403)

#### Throws

When rate limit exceeded (429)

#### Throws

When request data is invalid (400)

#### Throws

When network request fails or times out

#### Since

4.4.0

#### See

[https://dev.wildberries.ru/openapi/promotion#tag/campaignManagement/operation/getV0DailyLimits](https://dev.wildberries.ru/openapi/promotion#tag/campaignManagement/operation/getV0DailyLimits)

#### Example

```typescript
const result = await sdk.promotion.getV0DailyLimits([12346, 987654321]);
for (const advert of result.adverts) {
  console.log(advert.advertId, advert.enabled, advert.dailyLimit, advert.valid);
}
```

***

### putV0DailyLimits()

```ts
putV0DailyLimits(data: V0PutDailyLimitsRequest): Promise<V0PutDailyLimitsResponse>;
```

Defined in: [modules/promotion/index.ts:2206](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/modules/promotion/index.ts#L2206)

Установка дневных лимитов CPC-кампаний (V0)

Метод включает, обновляет или отключает дневной лимит бюджета кампаний.

**Write-метод**: изменяет лимиты реальных кампаний — не вызывать
в live-кабинете без явного одобрения пользователя.

**Единицы**: `dailyLimit` указывается в минорных единицах валюты —
0.01 базовой единицы валюты [кабинета продавца](https://cmp.wildberries.ru/campaigns/finances).
Минимально допустимая сумма возвращается полем `minDailyLimit` метода
[PromotionModule.getV1Config](#getv1config).

При `enabled: true` поля `dailyLimit` и `carryOverEnabled` обязательны.
Если установленный лимит ниже рекомендованного минимума (`requiredLimit`
в ответе), бюджет может расходоваться неравномерно и возможны ошибки
в кампании.

Доступен по токенам **Personal** и **Service** (Продвижение).

Rate limit: 5 requests per minute, 12s interval, burst 5 (Personal/Service tokens)

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `data` | [`V0PutDailyLimitsRequest`](../-internal-/interfaces/V0PutDailyLimitsRequest.md) | ID кампаний (1–100) и новые настройки лимита |

#### Returns

`Promise`\<[`V0PutDailyLimitsResponse`](../-internal-/interfaces/V0PutDailyLimitsResponse.md)\>

Результат по каждой кампании: `belowMinLimit` и рекомендованный
  минимум `requiredLimit` (в минорных единицах валюты)

#### Throws

When API key is invalid (401/403)

#### Throws

When rate limit exceeded (429)

#### Throws

When request data is invalid (400)

#### Throws

When network request fails or times out

#### Since

4.4.0

#### See

[https://dev.wildberries.ru/openapi/promotion#tag/campaignManagement/operation/putV0DailyLimits](https://dev.wildberries.ru/openapi/promotion#tag/campaignManagement/operation/putV0DailyLimits)

#### Example

```typescript
const result = await sdk.promotion.putV0DailyLimits({
  advertIds: [1234, 5603],
  enabled: true,
  dailyLimit: 100000,
  carryOverEnabled: true
});
for (const advert of result.adverts) {
  if (advert.belowMinLimit) {
    console.warn(`Лимит кампании ${advert.advertId} ниже минимума:`, advert.requiredLimit);
  }
}
```

***

### getAutobidSettings()

```ts
getAutobidSettings(advertIds: string): Promise<V0GetAutobidResponse>;
```

Defined in: [modules/promotion/index.ts:2252](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/modules/promotion/index.ts#L2252)

Настройки автобиддера CPC-кампаний (V0)

Метод возвращает текущие настройки автобиддера — максимальные ставки за клик
(`maxBid`) и диапазоны поисковых позиций (`positionRange`), которые он
поддерживает для связок кампания + артикул.

**Единицы**: `maxBid` указывается в минорных единицах валюты — 0.01 базовой
единицы валюты [кабинета продавца](https://cmp.wildberries.ru/campaigns/finances).

**Токены**: Personal, Service и Base-with-secret — токен Base без секрета
не подходит.

**Предусловие**: автобиддер должен быть активирован для продавца на портале
(WB включает его для каждого продавца отдельно) — иначе метод вернёт `403`.

Для проверки операции чтения через `isOperationReadonly()` используйте ключ
`promotion.getV0Autobid`. Имя метода `promotion.getAutobidSettings` в реестре отсутствует.

Rate limit: 5 requests per second, 200ms interval, burst 1 (Personal/Service/Base-with-secret tokens)

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `advertIds` | `string` | ID кампаний через запятую, одной строкой (макс. 100), напр. `'123456789,9876543231'` |

#### Returns

`Promise`\<[`V0GetAutobidResponse`](../-internal-/interfaces/V0GetAutobidResponse.md)\>

Настройки автобиддера по каждой запрошенной связке кампания + артикул

#### Throws

When API key is invalid (401/403)

#### Throws

When rate limit exceeded (429)

#### Throws

When request data is invalid (400)

#### Throws

When network request fails or times out

#### Since

7.1.0

#### See

[https://dev.wildberries.ru/openapi/promotion#tag/campaignManagement/operation/getV0Autobid](https://dev.wildberries.ru/openapi/promotion#tag/campaignManagement/operation/getV0Autobid)

#### Example

```typescript
const result = await sdk.promotion.getAutobidSettings('123456789,9876543231');
for (const setting of result.settings) {
  console.log(setting.advertId, setting.nmId, setting.enabled, setting.maxBid);
}
```

***

### manageAutobidder()

```ts
manageAutobidder(data: V0PutAutobidRequest): Promise<void>;
```

Defined in: [modules/promotion/index.ts:2321](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/modules/promotion/index.ts#L2321)

Настройка автобиддера CPC-кампаний (V0)

Метод включает, обновляет или выключает автобиддер для артикулов кампании.
Автобиддер автоматически поддерживает заданный диапазон поисковых позиций
(`positionRange`), не превышая максимальную ставку за клик (`maxBid`).

**Write-метод, влияет на ставки**: автобиддер тратит реальный бюджет кампании —
не вызывать в live-кабинете без явного одобрения пользователя.

**Статусы кампании**: метод доступен только для кампаний в статусах
`4` (готова к запуску), `9` (активна) и `11` (на паузе).

**Правила**:
- при `enabled: true` поля `positionRange` и `maxBid` обязательны;
- при `enabled: false` текущие настройки сохраняются — автобиддер можно
  включить повторно;
- допустимые диапазоны `positionRange`: `{ from: 1, to: 2 }`,
  `{ from: 3, to: 10 }`, `{ from: 11, to: 34 }`;
- `maxBid` указывается в минорных единицах валюты — 0.01 базовой единицы
  валюты [кабинета продавца](https://cmp.wildberries.ru/campaigns/finances),
  должен быть кратным шагу ставки и не превышать максимум — оба значения
  возвращаются полями `cpcStep` / `cpcMaxBid` метода
  [PromotionModule.getV1Config](#getv1config). Минимальная ставка — ответ метода
  [PromotionModule.getBidsMinV2](#getbidsminv2) (`type: 'search'`).

**Токены**: Personal, Service и Base-with-secret — токен Base без секрета
не подходит.

**Предусловие**: автобиддер должен быть активирован для продавца на портале
(WB включает его для каждого продавца отдельно) — иначе метод вернёт `403`.

Для проверки операции записи через `isOperationReadonly()` используйте ключ
`promotion.putV0Autobid`. Имя метода `promotion.manageAutobidder` в реестре отсутствует.

Rate limit: 1 request per second, 1s interval, burst 1 (Personal/Service/Base-with-secret tokens)

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `data` | [`V0PutAutobidRequest`](../-internal-/interfaces/V0PutAutobidRequest.md) | ID кампании и настройки автобиддера по артикулам (минимум 1 элемент) |

#### Returns

`Promise`\<`void`\>

Пустой ответ — WB не возвращает тело при успехе

#### Throws

When API key is invalid (401/403)

#### Throws

When rate limit exceeded (429)

#### Throws

When request data is invalid (400): неверный диапазон
  позиций, тело запроса, `nmId`, `maxBid` или ID кампании

#### Throws

When network request fails or times out

#### Since

7.1.0

#### See

[https://dev.wildberries.ru/openapi/promotion#tag/campaignManagement/operation/putV0Autobid](https://dev.wildberries.ru/openapi/promotion#tag/campaignManagement/operation/putV0Autobid)

#### Example

```typescript
await sdk.promotion.manageAutobidder({
  advertId: 123456789,
  settings: [{
    nmId: 9876543231,
    enabled: true,
    positionRange: { from: 3, to: 10 },
    maxBid: 350
  }]
});
```

***

### getV0Positions()

```ts
getV0Positions(options: GetV0PositionsParams): Promise<V0PositionsResponse>;
```

Defined in: [modules/promotion/index.ts:2375](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/modules/promotion/index.ts#L2375)

Позиции в поисковой выдаче (V0)

Метод возвращает позиции товаров в поисковой выдаче за период: медианные
позиции с бустом (`posMedian`) и без него (`posNoboostMedian`) и распределение
показов по фиксированным диапазонам позиций (`ranges`: `1-2`, `3-10`, `11-34`,
`35-50`, `51-100`, `101-300`, `301+`). По одной строке на комбинацию
кампания × артикул × дата.

`posMedianDiff = posNoboostMedian - posMedian` — насколько позиция без буста
ниже позиции с бустом.

Поля показов в `ranges` (`views`, `viewsShare`, `viewsNoBoost`) заполняются
только для CPM-кампаний (оплата за показы); для CPC-кампаний они отсутствуют.
Процентные поля (`clicksShare`, `ctr`, `viewsShare`) приходят числами.

**Токены**: только Personal и Service. Токены класса Base (в том числе
Base с секретом) не подходят — метод вернёт `403`.

Ошибки валидации приходят как 400 `StandardizedBatchError`
(`title`, `detail`, `request_id`, `origin`, `status`).

Rate limit: 10 requests per minute, 6 second interval, burst 1

#### Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `options` | [`GetV0PositionsParams`](../-internal-/interfaces/GetV0PositionsParams.md) | Query parameters |

#### Returns

`Promise`\<[`V0PositionsResponse`](../-internal-/interfaces/V0PositionsResponse.md)\>

Position rows per campaign × item × date

#### Throws

When API key is invalid or the token category is not allowed (401/403)

#### Throws

When rate limit exceeded (429)

#### Throws

When request data is invalid (400)

#### Throws

When network request fails or times out

#### Since

7.1.0

#### See

[https://dev.wildberries.ru/docs/openapi/promotion#tag/Statistika/paths/~1api~1advert~1v0~1positions/get](https://dev.wildberries.ru/docs/openapi/promotion#tag/Statistika/paths/~1api~1advert~1v0~1positions/get)

#### Example

```typescript
const { rows } = await sdk.promotion.getV0Positions({
  advertIds: [1234567],
  beginDate: '2026-12-01',
  endDate: '2026-12-07',
});
for (const row of rows) {
  console.log(row.date, row.nmId, `с бустом: ${row.posMedian}`, `без буста: ${row.posNoboostMedian}`);
}
```
