[Wildberries API TypeScript SDK](../modules.md) / PromotionSupplierTaskRequestData

# Interface: PromotionSupplierTaskRequestData

Defined in: [types/promotion.types.ts:2153](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L2153)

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
| <a id="promotionid"></a> `promotionID` | `number` | ID акции (целое число, не меньше 1) | [types/promotion.types.ts:2155](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L2155) |
| <a id="uploadnow"></a> `uploadNow?` | `boolean` | Когда установить скидку: `true` — сейчас, `false` — в момент старта акции. Значение по умолчанию в документации WB не указано. | [types/promotion.types.ts:2160](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L2160) |
| <a id="nomenclatures"></a> `nomenclatures` | `number`[] | Артикулы WB, которые можно добавить в акцию: от 1 до 1000 уникальных значений, каждое не меньше 1 | [types/promotion.types.ts:2165](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L2165) |
