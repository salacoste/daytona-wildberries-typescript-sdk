[Wildberries API TypeScript SDK](../modules.md) / PromotionSupplierTaskRequestData

# Interface: PromotionSupplierTaskRequestData

Defined in: [types/promotion.types.ts:2155](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L2155)

Данные запроса на добавление товаров в акцию — содержимое поля `data`
в [PromotionSupplierTaskRequest](PromotionSupplierTaskRequest.md).

В схеме WB (`PromotionsSupplierTaskRequest`) нет списка `required`: формально все три
поля необязательны. SDK требует `promotionID` и `nomenclatures` — без них загрузка
не имеет смысла. `uploadNow` оставлен необязательным; какое значение WB применяет,
если поле не передано, в документации не указано — передавайте его явно.

Изменено в task-293: `uploadNow` стал необязательным (до этого тип не использовался
ни одним методом SDK).

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="promotionid"></a> `promotionID` | `number` | ID акции (целое число, не меньше 1) | [types/promotion.types.ts:2157](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L2157) |
| <a id="uploadnow"></a> `uploadNow?` | `boolean` | Когда установить скидку: `true` — сейчас, `false` — в момент старта акции. Значение по умолчанию в документации WB не указано. | [types/promotion.types.ts:2162](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L2162) |
| <a id="nomenclatures"></a> `nomenclatures` | `number`[] | Артикулы WB, которые можно добавить в акцию: от 1 до 1000 уникальных значений, каждое не меньше 1 | [types/promotion.types.ts:2167](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/promotion.types.ts#L2167) |
