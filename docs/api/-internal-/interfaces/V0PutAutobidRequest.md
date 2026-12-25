[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / V0PutAutobidRequest

# Interface: V0PutAutobidRequest

Defined in: [types/promotion.types.ts:3626](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L3626)

Запрос метода PUT /api/advert/v0/autobid — настройка автобиддера кампании.

Метод доступен только для кампаний в статусах `4` (готова к запуску),
`9` (активна) и `11` (на паузе).

## Since

7.1.0

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="advertid"></a> `advertId` | `number` | ID кампании | [types/promotion.types.ts:3628](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L3628) |
| <a id="settings"></a> `settings` | [`V0PutAutobidSetting`](V0PutAutobidSetting.md)[] | Настройки автобиддера по артикулам (минимум 1 элемент) | [types/promotion.types.ts:3630](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L3630) |
