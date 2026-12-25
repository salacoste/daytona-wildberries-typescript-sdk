[Wildberries API TypeScript SDK](../modules.md) / QuestionState

# Type Alias: QuestionState

```ts
type QuestionState = "none" | "wbRu" | "suppliersPortalSynch";
```

Defined in: [types/communications.types.ts:430](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/communications.types.ts#L430)

Question state, as returned by `communications.questions()` / `communications.question()`:
- `none` — вопрос отклонён продавцом (такой вопрос не отображается на портале покупателей)
- `wbRu` — ответ предоставлен, вопрос отображается на сайте покупателей
- `suppliersPortalSynch` — новый вопрос

Values are the ones enumerated by the WB spec for `questions[].state`.

## Since

7.1.0
