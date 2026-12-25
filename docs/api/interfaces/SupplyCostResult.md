[Wildberries API TypeScript SDK](../modules.md) / SupplyCostResult

# Interface: SupplyCostResult

Defined in: [utils/calculateSupplyCost.ts:44](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/utils/calculateSupplyCost.ts#L44)

Result of supply cost calculation

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="acceptancecost"></a> `acceptanceCost` | `number` | Acceptance cost in rubles | [utils/calculateSupplyCost.ts:46](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/utils/calculateSupplyCost.ts#L46) |
| <a id="storagecost"></a> `storageCost` | `number` | Storage cost in rubles | [utils/calculateSupplyCost.ts:48](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/utils/calculateSupplyCost.ts#L48) |
| <a id="logisticscost"></a> `logisticsCost` | `number` | Logistics/delivery cost in rubles | [utils/calculateSupplyCost.ts:50](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/utils/calculateSupplyCost.ts#L50) |
| <a id="totalcost"></a> `totalCost` | `number` | Total cost (acceptance + storage + logistics) | [utils/calculateSupplyCost.ts:52](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/utils/calculateSupplyCost.ts#L52) |
| <a id="warehousename"></a> `warehouseName` | `string` | Warehouse name | [utils/calculateSupplyCost.ts:54](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/utils/calculateSupplyCost.ts#L54) |
| <a id="appliedcoefficients"></a> `appliedCoefficients` | \{ `acceptance`: `number`; `storage`: `number`; `delivery`: `number`; \} | Applied coefficients for transparency | [utils/calculateSupplyCost.ts:56](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/utils/calculateSupplyCost.ts#L56) |
| `appliedCoefficients.acceptance` | `number` | - | [utils/calculateSupplyCost.ts:57](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/utils/calculateSupplyCost.ts#L57) |
| `appliedCoefficients.storage` | `number` | - | [utils/calculateSupplyCost.ts:58](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/utils/calculateSupplyCost.ts#L58) |
| `appliedCoefficients.delivery` | `number` | - | [utils/calculateSupplyCost.ts:59](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/utils/calculateSupplyCost.ts#L59) |
