[Wildberries API TypeScript SDK](../modules.md) / GetUsersParams

# Interface: GetUsersParams

Defined in: [types/user-management.types.ts:171](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/user-management.types.ts#L171)

Параметры запроса для получения списка пользователей

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="limit"></a> `limit?` | `number` | Количество активных или приглашённых пользователей в ответе **Default** `100 Maximum: 100` | [types/user-management.types.ts:177](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/user-management.types.ts#L177) |
| <a id="offset"></a> `offset?` | `number` | Сколько элементов пропустить. Например, для значения 10 ответ начнется с 11 элемента **Default** `0` | [types/user-management.types.ts:182](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/user-management.types.ts#L182) |
| <a id="isinviteonly"></a> `isInviteOnly?` | `boolean` | Фильтр по типу пользователей: - `true` — список приглашённых пользователей, которые ещё не активировали доступ - `false` или не указан — список активных пользователей профиля продавца **Default** `false` | [types/user-management.types.ts:189](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/user-management.types.ts#L189) |
