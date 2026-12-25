[Wildberries API TypeScript SDK](../modules.md) / QuestionAnswerState

# Type Alias: QuestionAnswerState

```ts
type QuestionAnswerState = "none" | "wbRu";
```

Defined in: [types/communications.types.ts:441](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/communications.types.ts#L441)

Question state accepted by `communications.updateQuestion()` when answering:
- `none` — отклонить вопрос
- `wbRu` — ответить на вопрос или отредактировать ответ

Narrower than [QuestionState](QuestionState.md): the WB spec lists these two values for the PATCH body.

## Since

7.1.0
