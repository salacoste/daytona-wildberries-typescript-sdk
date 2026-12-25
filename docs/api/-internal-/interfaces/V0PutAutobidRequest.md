[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / V0PutAutobidRequest

# Interface: V0PutAutobidRequest

Defined in: [types/promotion.types.ts:3620](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L3620)

Запрос метода PUT /api/advert/v0/autobid — настройка автобиддера кампании.

Метод доступен только для кампаний в статусах `4` (готова к запуску),
`9` (активна) и `11` (на паузе).

## Since

7.1.0

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="advertid"></a> `advertId` | `number` | ID кампании | [types/promotion.types.ts:3622](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L3622) |
| <a id="settings"></a> `settings` | [`V0PutAutobidSetting`](V0PutAutobidSetting.md)[] | Настройки автобиддера по артикулам (минимум 1 элемент) | [types/promotion.types.ts:3624](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L3624) |
