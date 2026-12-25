[Wildberries API TypeScript SDK](../modules.md) / QuestionsListResponse

# Interface: QuestionsListResponse

Defined in: [types/communications.types.ts:523](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/communications.types.ts#L523)

Response from [CommunicationsModule.questions](../classes/CommunicationsModule.md#questions) — one page of the questions list.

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
| <a id="data"></a> `data?` | \{ `countUnanswered?`: `number`; `countArchive?`: `number`; `questions?`: [`QuestionItem`](QuestionItem.md)[]; \} | - | - | [types/communications.types.ts:524](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/communications.types.ts#L524) |
| `data.countUnanswered?` | `number` | Количество вопросов без ответа | - | [types/communications.types.ts:526](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/communications.types.ts#L526) |
| `data.countArchive?` | `number` | Количество отвеченных вопросов | - | [types/communications.types.ts:528](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/communications.types.ts#L528) |
| `data.questions?` | [`QuestionItem`](QuestionItem.md)[] | Страница списка вопросов | - | [types/communications.types.ts:530](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/communications.types.ts#L530) |
