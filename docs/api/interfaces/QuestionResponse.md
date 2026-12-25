[Wildberries API TypeScript SDK](../modules.md) / QuestionResponse

# Interface: QuestionResponse

Defined in: [types/communications.types.ts:539](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/communications.types.ts#L539)

Response from [CommunicationsModule.question](../classes/CommunicationsModule.md#question) — a single question.

## Since

7.1.0

## Extends

- [`FeedbackErrorResponse`](FeedbackErrorResponse.md)

## Properties

| Property | Type | Description | Inherited from | Defined in |
| ------ | ------ | ------ | ------ | ------ |
| <a id="error"></a> `error?` | `boolean` | Есть ли ошибка | [`FeedbackErrorResponse`](FeedbackErrorResponse.md).[`error`](FeedbackErrorResponse.md#error) | [types/communications.types.ts:511](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/communications.types.ts#L511) |
| <a id="errortext"></a> `errorText?` | `string` | Описание ошибки | [`FeedbackErrorResponse`](FeedbackErrorResponse.md).[`errorText`](FeedbackErrorResponse.md#errortext) | [types/communications.types.ts:513](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/communications.types.ts#L513) |
| <a id="additionalerrors"></a> `additionalErrors?` | `string`[] | Дополнительные ошибки | [`FeedbackErrorResponse`](FeedbackErrorResponse.md).[`additionalErrors`](FeedbackErrorResponse.md#additionalerrors) | [types/communications.types.ts:515](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/communications.types.ts#L515) |
| <a id="data"></a> `data?` | [`QuestionItem`](QuestionItem.md) | - | - | [types/communications.types.ts:540](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/communications.types.ts#L540) |
