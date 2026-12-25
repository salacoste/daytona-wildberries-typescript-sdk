[Wildberries API TypeScript SDK](../modules.md) / CreateInviteResponse

# Interface: CreateInviteResponse

Defined in: [types/user-management.types.ts:213](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/user-management.types.ts#L213)

Ответ на запрос создания приглашения

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="inviteid"></a> `inviteID` | `string` | ID приглашения Format: uuid | [types/user-management.types.ts:218](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/user-management.types.ts#L218) |
| <a id="expiredat"></a> `expiredAt` | `string` | Дата и время окончания срока действия приглашения Format: date-time | [types/user-management.types.ts:223](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/user-management.types.ts#L223) |
| <a id="issuccess"></a> `isSuccess` | `boolean` | Результат создания приглашения: - `true` — приглашение создано успешно - `false` — повторите запрос | [types/user-management.types.ts:229](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/user-management.types.ts#L229) |
| <a id="inviteurl"></a> `inviteUrl` | `string` | URL приглашения, по которому должен перейти пользователь Format: uri | [types/user-management.types.ts:234](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/user-management.types.ts#L234) |
