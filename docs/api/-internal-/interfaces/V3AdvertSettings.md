[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / V3AdvertSettings

# Interface: V3AdvertSettings

Defined in: [types/promotion.types.ts:1570](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L1570)

Настройки кампании в V3. Поля в camelCase, `placements` — массив.

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="paymenttype"></a> `paymentType` | `"cpm"` \| `"cpc"` | Тип оплаты: `cpm` — за показы, `cpc` — за клик | [types/promotion.types.ts:1572](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L1572) |
| <a id="name"></a> `name` | `string` | Название кампании | [types/promotion.types.ts:1574](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L1574) |
| <a id="placements"></a> `placements` | [`V3Placements`](../type-aliases/V3Placements.md)[] | Места размещения | [types/promotion.types.ts:1576](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L1576) |
