[Wildberries API TypeScript SDK](../modules.md) / extractBidRange

# Function: extractBidRange()

```ts
function extractBidRange(recommendations: BidRecommendations): BidRange | null;
```

Defined in: [utils/bid-validation.ts:48](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/eee779f3d53c062d664066ad143c14677103d2dc/src/utils/bid-validation.ts#L48)

Compute the effective bid range for an article from a recommendations response.

Each CPM cluster must supply finite `reachMin.bidKopecks` and
`reachMax.bidKopecks` with the lower amount at most the upper. Zero is valid.
Skip other clusters entirely. The range spans the lowest lower amount and
highest upper amount across usable clusters. Separate minimum metadata
(`bidKopecksMin`) never substitutes for a recommended amount.

Pure and network-free. Without a usable pair (including CPC and empty lists),
[validateBid](validateBid.md) skips validation and [clampBid](clampBid.md) returns the input bid.

## Parameters

| Parameter | Type | Description |
| ------ | ------ | ------ |
| `recommendations` | [`BidRecommendations`](../-internal-/type-aliases/BidRecommendations.md) | A `getBidsRecommendations` response (one advertId + nmId) |

## Returns

[`BidRange`](../interfaces/BidRange.md) \| `null`

The `{ min, max }` envelope in kopecks, or `null` if no pair is usable

## Example

```typescript
const reco = await sdk.promotion.getBidsRecommendations({ advertId: 1, nmId: 2 });
const range = extractBidRange(reco);
if (range) console.log(`valid range: ${range.min}–${range.max} kopecks`);
```

## Since

3.16.0
