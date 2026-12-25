[Wildberries API TypeScript SDK](../modules.md) / QuestionItem

# Interface: QuestionItem

Defined in: [types/communications.types.ts:485](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/communications.types.ts#L485)

One customer question, as returned by `communications.questions()` (list) and
`communications.question()` (single).

## Since

7.1.0

## Properties

| Property | Type | Description | Defined in |
| ------ | ------ | ------ | ------ |
| <a id="id"></a> `id?` | `string` | Id вопроса | [types/communications.types.ts:487](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/communications.types.ts#L487) |
| <a id="text"></a> `text?` | `string` | Текст вопроса | [types/communications.types.ts:489](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/communications.types.ts#L489) |
| <a id="createddate"></a> `createdDate?` | `string` | Дата и время создания вопроса | [types/communications.types.ts:491](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/communications.types.ts#L491) |
| <a id="state"></a> `state?` | [`QuestionState`](../type-aliases/QuestionState.md) | Статус вопроса — see [QuestionState](../type-aliases/QuestionState.md) | [types/communications.types.ts:493](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/communications.types.ts#L493) |
| <a id="answer"></a> `answer?` | [`QuestionAnswer`](QuestionAnswer.md) \| `null` | Ответ продавца. `null`, когда вопроса ещё нет ответа | [types/communications.types.ts:495](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/communications.types.ts#L495) |
| <a id="productdetails"></a> `productDetails?` | [`QuestionProductDetails`](QuestionProductDetails.md) | Информация о товаре | [types/communications.types.ts:497](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/communications.types.ts#L497) |
| <a id="wasviewed"></a> `wasViewed?` | `boolean` | Просмотрен ли вопрос | [types/communications.types.ts:499](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/communications.types.ts#L499) |
| <a id="iswarned"></a> `isWarned?` | `boolean` | Признак подозрительного вопроса (`true` — на портале продавца показывается баннер «Сообщение подозрительное») | [types/communications.types.ts:501](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/communications.types.ts#L501) |
