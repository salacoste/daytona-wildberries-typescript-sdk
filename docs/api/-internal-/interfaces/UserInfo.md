[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / UserInfo

# Interface: UserInfo

Defined in: [types/general.types.ts:225](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/general.types.ts#L225)

User information

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="id"></a> `id` | `number` | User ID | [types/general.types.ts:227](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/general.types.ts#L227) |
| <a id="role"></a> `role` | `""` \| `"user"` | User role: "user" for activated users, "" for non-activated | [types/general.types.ts:229](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/general.types.ts#L229) |
| <a id="position"></a> `position` | `string` | User position | [types/general.types.ts:231](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/general.types.ts#L231) |
| <a id="phone"></a> `phone` | `string` | Phone number | [types/general.types.ts:233](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/general.types.ts#L233) |
| <a id="email"></a> `email` | `string` | Email | [types/general.types.ts:235](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/general.types.ts#L235) |
| <a id="isowner"></a> `isOwner` | `boolean` | Whether user is the profile owner | [types/general.types.ts:237](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/general.types.ts#L237) |
| <a id="firstname"></a> ~~`firstName?`~~ | `string` | First name **Deprecated** Wildberries stopped returning this field in `GET /api/v1/users` on **2026-12-21** (WB ID integration). The field stays optional and is `undefined` at runtime. No replacement field was announced — identify users by `id` and use `position`, `phone`, `email`. Removing the field is a breaking change planned for the next major release (v8.0.0). | [types/general.types.ts:247](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/general.types.ts#L247) |
| <a id="secondname"></a> ~~`secondName?`~~ | `string` | Last name **Deprecated** Wildberries stopped returning this field in `GET /api/v1/users` on **2026-12-21** (WB ID integration). The field stays optional and is `undefined` at runtime. No replacement field was announced — identify users by `id` and use `position`, `phone`, `email`. Removing the field is a breaking change planned for the next major release (v8.0.0). | [types/general.types.ts:257](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/general.types.ts#L257) |
| <a id="patronymic"></a> ~~`patronymic?`~~ | `string` | Patronymic **Deprecated** Wildberries stopped returning this field in `GET /api/v1/users` on **2026-12-21** (WB ID integration). The field stays optional and is `undefined` at runtime. No replacement field was announced — identify users by `id` and use `position`, `phone`, `email`. Removing the field is a breaking change planned for the next major release (v8.0.0). | [types/general.types.ts:267](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/general.types.ts#L267) |
| <a id="goodsreturn"></a> `goodsReturn` | `boolean` | Whether user can approve goods returns | [types/general.types.ts:269](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/general.types.ts#L269) |
| <a id="isinvitee"></a> `isInvitee` | `boolean` | Whether user was invited | [types/general.types.ts:271](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/general.types.ts#L271) |
| <a id="inviteeinfo"></a> `inviteeInfo` | [`InviteeInfo`](InviteeInfo.md) \| `null` | Invitation info (null if not invited) | [types/general.types.ts:273](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/general.types.ts#L273) |
| <a id="access"></a> `access` | [`AccessItem`](AccessItem.md)[] | Access permissions | [types/general.types.ts:275](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/general.types.ts#L275) |
