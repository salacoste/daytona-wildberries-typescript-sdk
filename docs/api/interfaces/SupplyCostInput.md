[Wildberries API TypeScript SDK](../modules.md) / SupplyCostInput

# Interface: SupplyCostInput

Defined in: [utils/calculateSupplyCost.ts:23](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/utils/calculateSupplyCost.ts#L23)

Input parameters for supply cost calculation

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="volume"></a> `volume` | `number` | Volume of goods in liters | [utils/calculateSupplyCost.ts:25](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/utils/calculateSupplyCost.ts#L25) |
| <a id="warehouseid"></a> `warehouseID` | `number` | Warehouse ID | [utils/calculateSupplyCost.ts:27](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/utils/calculateSupplyCost.ts#L27) |
| <a id="days"></a> `days` | `number` | Number of storage days | [utils/calculateSupplyCost.ts:29](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/utils/calculateSupplyCost.ts#L29) |
| <a id="boxtype"></a> `boxType?` | [`SupplyType`](../-internal-/type-aliases/SupplyType.md) | Supply type to price. Selected by the `boxTypeID` of the coefficients: - `'box'` — `boxTypeID` 2 (Boxes), falls back to QR-supply with boxes (no `boxTypeID`) - `'pallet'` — `boxTypeID` 5 (Monopallets) - `'supersafe'` — `boxTypeID` 6 (Supersafe) When omitted, the first coefficient of the warehouse is used. | [utils/calculateSupplyCost.ts:38](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/utils/calculateSupplyCost.ts#L38) |
