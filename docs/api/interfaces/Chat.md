[Wildberries API TypeScript SDK](../modules.md) / Chat

# Interface: Chat

Defined in: [types/communications.types.ts:586](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/communications.types.ts#L586)

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="chatid"></a> `chatID?` | `string` | ID чата | [types/communications.types.ts:588](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/communications.types.ts#L588) |
| <a id="replysign"></a> `replySign?` | `string` | Подпись чата. Требуется при [отправке сообщения](https://dev.wildberries.ru/openapi/user-communication#tag/Chat-s-pokupatelyami/paths/~1api~1v1~1seller~1message/post). **Deadline 2026-06-04**: WB updated `replySign` format on this date. Values cached before then must be refreshed via `getSellerChats()` to remain valid for send-message after the cutoff. New-format pattern: `<version>:<UUID>:<crypto-signature>` (e.g. `1:1e265a58-...:66f136e9...`). | [types/communications.types.ts:596](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/communications.types.ts#L596) |
| <a id="clientname"></a> `clientName?` | `string` | Имя покупателя | [types/communications.types.ts:598](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/communications.types.ts#L598) |
| <a id="goodcard"></a> `goodCard?` | [`GoodCard`](../-internal-/interfaces/GoodCard.md) | - | [types/communications.types.ts:599](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/communications.types.ts#L599) |
| <a id="lastmessage"></a> `lastMessage?` | [`LastMessage`](../-internal-/interfaces/LastMessage.md) | - | [types/communications.types.ts:600](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/communications.types.ts#L600) |
