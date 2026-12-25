[Wildberries API TypeScript SDK](../modules.md) / ResponseFeedback

# Type Alias: ResponseFeedback

```ts
type ResponseFeedback = FeedbackItem[];
```

Defined in: [types/communications.types.ts:414](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/types/communications.types.ts#L414)

Массив отзывов

Array of [FeedbackItem](../interfaces/FeedbackItem.md) rows — the `data.feedbacks` payload of the feedback list methods.
Kept as an alias for backwards compatibility with existing `ResponseFeedback[number]` usage.
