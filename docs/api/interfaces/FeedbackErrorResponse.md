[Wildberries API TypeScript SDK](../modules.md) / FeedbackErrorResponse

# Interface: FeedbackErrorResponse

Defined in: [types/communications.types.ts:509](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/communications.types.ts#L509)

Standard `feedbacks-api` error envelope shared by all questions & feedbacks methods.

## Since

7.1.0

## Extended by

- [`FeedbackArchiveListResponse`](FeedbackArchiveListResponse.md)
- [`QuestionsListResponse`](QuestionsListResponse.md)
- [`QuestionResponse`](QuestionResponse.md)
- [`QuestionUpdateResponse`](QuestionUpdateResponse.md)

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="error"></a> `error?` | `boolean` | Есть ли ошибка | [types/communications.types.ts:511](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/communications.types.ts#L511) |
| <a id="errortext"></a> `errorText?` | `string` | Описание ошибки | [types/communications.types.ts:513](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/communications.types.ts#L513) |
| <a id="additionalerrors"></a> `additionalErrors?` | `string`[] | Дополнительные ошибки | [types/communications.types.ts:515](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/communications.types.ts#L515) |
