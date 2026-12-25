[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / Penalty

# Interface: Penalty

Defined in: [types/reports.types.ts:230](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/reports.types.ts#L230)

Measurement-penalty report item (one element of `data.reports[]` in the
`MeasurementPenalties` response schema).

## See

EPIC 43 - Flattened to match swagger MeasurementPenalties `data.reports[]` item shape.
Response is single-wrapped by [MeasurementPenaltiesResponse](MeasurementPenaltiesResponse.md) (`{ data: { reports: Penalty[], total } }`).

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="nmid"></a> `nmId?` | `number` | Артикул WB | [types/reports.types.ts:232](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/reports.types.ts#L232) |
| <a id="dimid"></a> `dimId?` | `number` | ID замера | [types/reports.types.ts:234](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/reports.types.ts#L234) |
| <a id="subjectname"></a> `subjectName?` | `string` | Предмет | [types/reports.types.ts:236](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/reports.types.ts#L236) |
| <a id="prcover"></a> `prcOver?` | `number` | Разница в габаритах, % | [types/reports.types.ts:238](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/reports.types.ts#L238) |
| <a id="volume"></a> `volume?` | `number` | Объём, л (фактические габариты) | [types/reports.types.ts:240](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/reports.types.ts#L240) |
| <a id="width"></a> `width?` | `number` | Ширина, см (фактические габариты) | [types/reports.types.ts:242](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/reports.types.ts#L242) |
| <a id="length"></a> `length?` | `number` | Длина, см (фактические габариты) | [types/reports.types.ts:244](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/reports.types.ts#L244) |
| <a id="height"></a> `height?` | `number` | Высота, см (фактические габариты) | [types/reports.types.ts:246](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/reports.types.ts#L246) |
| <a id="volumesup"></a> `volumeSup?` | `number` | Объём, л (габариты карточки товара) | [types/reports.types.ts:248](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/reports.types.ts#L248) |
| <a id="widthsup"></a> `widthSup?` | `number` | Ширина, см (габариты карточки товара) | [types/reports.types.ts:250](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/reports.types.ts#L250) |
| <a id="lengthsup"></a> `lengthSup?` | `number` | Длина, см (габариты карточки товара) | [types/reports.types.ts:252](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/reports.types.ts#L252) |
| <a id="heightsup"></a> `heightSup?` | `number` | Высота, см (габариты карточки товара) | [types/reports.types.ts:254](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/reports.types.ts#L254) |
| <a id="photourls"></a> `photoUrls?` | `string`[] | Фото замеров | [types/reports.types.ts:256](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/reports.types.ts#L256) |
| <a id="dtbonus"></a> `dtBonus?` | `string` | Дата штрафа | [types/reports.types.ts:258](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/reports.types.ts#L258) |
| <a id="isvalid"></a> `isValid?` | `boolean` | Статус обмера: - `false` — отменён - `true` — подтверждён | [types/reports.types.ts:260](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/reports.types.ts#L260) |
| <a id="isvaliddt"></a> `isValidDt?` | `string` | Дата и время подтверждения или отмены обмера | [types/reports.types.ts:262](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/reports.types.ts#L262) |
| <a id="reversalamount"></a> `reversalAmount?` | `number` | Сумма сторно | [types/reports.types.ts:264](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/reports.types.ts#L264) |
| <a id="penaltyamount"></a> `penaltyAmount?` | `number` | Сумма штрафа | [types/reports.types.ts:266](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/reports.types.ts#L266) |
| <a id="datestart"></a> `dateStart?` | `string` | Дата и время начала действия коэффициента (повышающего множителя) на складе. **Since** 4.4.0 (WB news 2026-09) | [types/reports.types.ts:272](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/reports.types.ts#L272) |
| <a id="dateend"></a> `dateEnd?` | `string` | Дата и время окончания действия коэффициента (повышающего множителя) на складе. **Since** 4.4.0 (WB news 2026-09) | [types/reports.types.ts:278](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/reports.types.ts#L278) |
