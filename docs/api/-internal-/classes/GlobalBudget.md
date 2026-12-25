[Wildberries API TypeScript SDK](../../modules.md) / [\<internal\>](../modules.md) / \_GlobalBudget

# Class: \_GlobalBudget

Defined in: [client/rate-limiter.ts:303](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/client/rate-limiter.ts#L303)

Each rolling window needs only the timestamps of its most recent limit attempts.

## Constructors

### Constructor

```ts
new _GlobalBudget(windows: RequestWindow[]): _GlobalBudget;
```

Defined in: [client/rate-limiter.ts:308](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/client/rate-limiter.ts#L308)

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `windows` | [`RequestWindow`](../interfaces/RequestWindow.md)[] |

#### Returns

`_GlobalBudget`

## Methods

### nextAvailableAt()

```ts
nextAvailableAt(now: number): number;
```

Defined in: [client/rate-limiter.ts:313](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/client/rate-limiter.ts#L313)

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `now` | `number` |

#### Returns

`number`

***

### consume()

```ts
consume(now: number): void;
```

Defined in: [client/rate-limiter.ts:322](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/client/rate-limiter.ts#L322)

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `now` | `number` |

#### Returns

`void`

***

### reset()

```ts
reset(): void;
```

Defined in: [client/rate-limiter.ts:344](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/client/rate-limiter.ts#L344)

#### Returns

`void`
