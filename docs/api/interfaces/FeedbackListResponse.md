[Wildberries API TypeScript SDK](../modules.md) / FeedbackListResponse

# Interface: FeedbackListResponse

Defined in: [types/communications.types.ts:781](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/communications.types.ts#L781)

Response from the feedbacks() method - list of feedbacks

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="data"></a> `data?` | \{ `countUnanswered?`: `number`; `countArchive?`: `number`; `feedbacks?`: [`FeedbackItem`](FeedbackItem.md)[]; \} | - | [types/communications.types.ts:782](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/communications.types.ts#L782) |
| `data.countUnanswered?` | `number` | Count of unanswered feedbacks | [types/communications.types.ts:784](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/communications.types.ts#L784) |
| `data.countArchive?` | `number` | Count of archived feedbacks | [types/communications.types.ts:786](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/communications.types.ts#L786) |
| `data.feedbacks?` | [`FeedbackItem`](FeedbackItem.md)[] | Array of feedback items | [types/communications.types.ts:788](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/communications.types.ts#L788) |
| <a id="error"></a> `error?` | `boolean` | Whether there was an error | [types/communications.types.ts:791](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/communications.types.ts#L791) |
| <a id="errortext"></a> `errorText?` | `string` | Error description | [types/communications.types.ts:793](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/communications.types.ts#L793) |
| <a id="additionalerrors"></a> `additionalErrors?` | `string`[] | Additional errors | [types/communications.types.ts:795](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/communications.types.ts#L795) |
