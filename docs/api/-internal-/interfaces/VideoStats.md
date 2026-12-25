[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / VideoStats

# Interface: VideoStats

Defined in: [types/promotion.types.ts:1768](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L1768)

Видеометрика. Заполняется для кампаний типа `video`;
у остальных типов поле `video` отсутствует.

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="videostarted"></a> `videoStarted` | `number` | Количество запусков видео | [types/promotion.types.ts:1770](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L1770) |
| <a id="vp25"></a> `vp25` | `number` | Досмотры до 25% | [types/promotion.types.ts:1772](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L1772) |
| <a id="vp50"></a> `vp50` | `number` | Досмотры до 50% | [types/promotion.types.ts:1774](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L1774) |
| <a id="vp75"></a> `vp75` | `number` | Досмотры до 75% | [types/promotion.types.ts:1776](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L1776) |
| <a id="vp100"></a> `vp100` | `number` | Досмотры до 100% | [types/promotion.types.ts:1778](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L1778) |
| <a id="completionrate"></a> `completionRate` | `number` | Доля досмотров до конца: `vp100 / videoStarted`, `0` — если не было запусков | [types/promotion.types.ts:1780](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L1780) |
