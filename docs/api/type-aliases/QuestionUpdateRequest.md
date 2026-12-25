[Wildberries API TypeScript SDK](../modules.md) / QuestionUpdateRequest

# Type Alias: QuestionUpdateRequest

```ts
type QuestionUpdateRequest = 
  | {
  id: string;
  wasViewed: boolean;
}
  | {
  id: string;
  answer: {
     text: string;
  };
  state: QuestionAnswerState;
};
```

Defined in: [types/communications.types.ts:550](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/communications.types.ts#L550)

Request body of [CommunicationsModule.updateQuestion](../classes/CommunicationsModule.md#updatequestion) — one of:
- mark the question as viewed (`wasViewed`)
- reject it, answer it or edit the answer (`answer` + `state`)

## Since

7.1.0
