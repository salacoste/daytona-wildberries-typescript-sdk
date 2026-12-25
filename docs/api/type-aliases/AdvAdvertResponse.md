[Wildberries API TypeScript SDK](../modules.md) / AdvAdvertResponse

# Type Alias: AdvAdvertResponse

```ts
type AdvAdvertResponse = {
  advertId?: number;
  name?: string;
  brand?: string;
  type?: number;
  status?: number;
  createTime?: string;
  extended?: {
     reason?: string;
     expenses?: number;
     from?: string;
     to?: string;
     updated_at?: string;
     price?: number;
     budget?: number;
     operation?: number;
     contract_id?: number;
  };
  items?: {
     id?: number;
     name?: string;
     status?: number;
     place?: number;
     budget?: number;
     daily_limit?: number;
     category_name?: string;
     cpm?: number;
     url?: string;
     advert_type?: number;
     created_at?: string;
     updated_at?: string;
     date_from?: string;
     date_to?: string;
     nms?: number[];
     bottomText1?: string;
     bottomText2?: string;
     message?: string;
     additionalSettings?: number;
     receiversCount?: number;
     subject_id?: number;
     subject_name?: string;
     action_name?: string;
     show_hours?: {
        From?: number;
        To?: number;
     }[];
     Erid?: string;
  }[];
};
```

Defined in: [types/promotion.types.ts:1932](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1932)

## Properties

| Property | Type | Defined in |
| ------ | ------ | ------ |
| <a id="advertid"></a> `advertId?` | `number` | [types/promotion.types.ts:1933](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1933) |
| <a id="name"></a> `name?` | `string` | [types/promotion.types.ts:1934](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1934) |
| <a id="brand"></a> `brand?` | `string` | [types/promotion.types.ts:1935](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1935) |
| <a id="type"></a> `type?` | `number` | [types/promotion.types.ts:1936](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1936) |
| <a id="status"></a> `status?` | `number` | [types/promotion.types.ts:1937](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1937) |
| <a id="createtime"></a> `createTime?` | `string` | [types/promotion.types.ts:1938](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1938) |
| <a id="extended"></a> `extended?` | \{ `reason?`: `string`; `expenses?`: `number`; `from?`: `string`; `to?`: `string`; `updated_at?`: `string`; `price?`: `number`; `budget?`: `number`; `operation?`: `number`; `contract_id?`: `number`; \} | [types/promotion.types.ts:1939](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1939) |
| `extended.reason?` | `string` | [types/promotion.types.ts:1940](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1940) |
| `extended.expenses?` | `number` | [types/promotion.types.ts:1941](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1941) |
| `extended.from?` | `string` | [types/promotion.types.ts:1942](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1942) |
| `extended.to?` | `string` | [types/promotion.types.ts:1943](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1943) |
| `extended.updated_at?` | `string` | [types/promotion.types.ts:1944](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1944) |
| `extended.price?` | `number` | [types/promotion.types.ts:1945](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1945) |
| `extended.budget?` | `number` | [types/promotion.types.ts:1946](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1946) |
| `extended.operation?` | `number` | [types/promotion.types.ts:1947](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1947) |
| `extended.contract_id?` | `number` | [types/promotion.types.ts:1948](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1948) |
| <a id="items"></a> `items?` | \{ `id?`: `number`; `name?`: `string`; `status?`: `number`; `place?`: `number`; `budget?`: `number`; `daily_limit?`: `number`; `category_name?`: `string`; `cpm?`: `number`; `url?`: `string`; `advert_type?`: `number`; `created_at?`: `string`; `updated_at?`: `string`; `date_from?`: `string`; `date_to?`: `string`; `nms?`: `number`[]; `bottomText1?`: `string`; `bottomText2?`: `string`; `message?`: `string`; `additionalSettings?`: `number`; `receiversCount?`: `number`; `subject_id?`: `number`; `subject_name?`: `string`; `action_name?`: `string`; `show_hours?`: \{ `From?`: `number`; `To?`: `number`; \}[]; `Erid?`: `string`; \}[] | [types/promotion.types.ts:1950](https://github.com/salacoste/daytona-wildberries-typescript-sdk/blob/9165bf108530140b3ce2a677322a82de2899f7ed/src/types/promotion.types.ts#L1950) |
