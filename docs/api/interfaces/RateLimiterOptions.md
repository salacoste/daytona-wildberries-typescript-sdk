[Wildberries API TypeScript SDK](../modules.md) / RateLimiterOptions

# Interface: RateLimiterOptions

Defined in: [client/rate-limiter.ts:166](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/client/rate-limiter.ts#L166)

Optional tuning for [RateLimiter](../-internal-/classes/RateLimiter.md).

## Properties

| Property | Type | Default value | Description | Defined in |
| ------ | ------ | ------ | ------ | ------ |
| <a id="queuewarningms"></a> `queueWarningMs?` | `number` | `60000` | Queue time after which [onQueueWarning](#onqueuewarning) reports a still-waiting request. Use a positive safe integer. | [client/rate-limiter.ts:172](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/client/rate-limiter.ts#L172) |
| <a id="onqueuewarning"></a> `onQueueWarning?` | (`event`: [`QueueWarningEvent`](QueueWarningEvent.md)) => `void` | `undefined` | Listener called once per request that stays queued past `queueWarningMs`. Without a listener, long waits are not reported and no warning timers are scheduled. | [client/rate-limiter.ts:177](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/client/rate-limiter.ts#L177) |
