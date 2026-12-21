# User Management Module

The **User Management** module manages users of a seller profile — creating invitations, listing active/invited users, updating per-section access rights, and removing users.

---

## Overview

| Property | Value |
|----------|-------|
| **Module Name** | `userManagement` |
| **SDK Namespace** | `sdk.userManagement.*` |
| **Base URL** | `https://user-management-api.wildberries.ru` |
| **Source Swagger** | `wildberries_api_doc/01-general.yaml` (Seller user-management endpoints) |
| **Methods** | 4 |
| **Authentication** | API Key (Header) |

---

## Quick Start

```typescript
import { WildberriesSDK } from 'daytona-wildberries-typescript-sdk';

const sdk = new WildberriesSDK({ apiKey: process.env.WB_API_KEY! });

// 1. List active users (paginated)
const { total, users } = await sdk.userManagement.getUsers({ limit: 100, offset: 0 });

// 2. Invite a new user with section access
const invite = await sdk.userManagement.createInvite({
  invite: { phoneNumber: '+79991234567', position: 'Manager' },
  access: [
    { code: 'balance', disabled: false },
    { code: 'finance', disabled: true },
  ],
});
console.log(invite.inviteUrl);

// 3. Update access rights for an existing user
await sdk.userManagement.updateUserAccess({
  usersAccesses: [
    { userId: 12345, access: [{ code: 'finance', disabled: false }] },
  ],
});

// 4. Remove a user
await sdk.userManagement.deleteUser(12345);
```

---

## Methods Reference

| Method | HTTP | Endpoint | Description |
|--------|------|----------|-------------|
| `getUsers(params?)` | GET | `/api/v1/users` | List active or invited seller-profile users (paginated) |
| `createInvite(data)` | POST | `/api/v1/invite` | Create an invitation for a new user with access settings |
| `updateUserAccess(data)` | PUT | `/api/v1/users/access` | Update section access for one or more users |
| `deleteUser(deletedUserID)` | DELETE | `/api/v1/user` | Remove a user from the seller profile |

---

## Key Types

All types below are re-exported from the main SDK entry.

| Type | Description |
|------|-------------|
| `GetUsersParams` | `{ limit?, offset?, isInviteOnly? }` — pagination + invite-only filter |
| `GetUsersResponse` | `{ users: UserInfo[], total: number }` |
| `UserInfo` | Active or invited user (id, position, phone, email, role, isOwner, access, …) |
| `CreateInviteRequest` | `{ invite: InviteeInfo, access?: AccessItem[] }` |
| `CreateInviteResponse` | Invitation result (`inviteID`, `inviteUrl`, …) |
| `UpdateUserAccessRequest` | `{ usersAccesses: UserAccess[] }` (each `UserAccess` = `{ userId, access: AccessItem[] }`) |
| `AccessItem` | `{ code: AccessCode, disabled: boolean }` — per-section permission |
| `AccessCode` | Section-code union (e.g. `balance`, `finance`, …) |

```typescript
import type {
  UserInfo,
  CreateInviteRequest,
  AccessCode,
} from 'daytona-wildberries-typescript-sdk';
```

::: tip New access code: `reportRating` (Item Rating report)
Since **2026-12-21** (WB news, `#general`) the `access` array of `createInvite()`
(`POST /api/v1/invite`) and `updateUserAccess()` (`PUT /api/v1/users/access`) accepts
`{ code: 'reportRating', disabled: false }` to grant access to the **Item Rating report**
(«Оценка товара»). `disabled: true` denies it, as for every other code.

The value is added to the `AccessCode` union, so no cast is needed. The `AccessItem`
shape is unchanged (`code` + `disabled`); rate limits are unchanged.
:::

```typescript
// Grant the Item Rating report to a new invitee
await sdk.userManagement.createInvite({
  invite: { phoneNumber: '79991234567' },
  access: [{ code: 'reportRating', disabled: false }],
});

// Grant it to an existing user
await sdk.userManagement.updateUserAccess({
  usersAccesses: [{ userId: 12345, access: [{ code: 'reportRating', disabled: false }] }],
});
```

::: warning Name fields are no longer returned
Since **2026-12-21** (WB ID integration on the seller portal), `GET /api/v1/users` no
longer returns `firstName`, `secondName` and `patronymic`. WB has not announced any
replacement fields.

In the SDK the three fields are **optional and deprecated** on `UserInfo`
(`firstName?: string`, `secondName?: string`, `patronymic?: string`) and are `undefined`
at runtime. There is no runtime deprecation warning — the deprecation is type-level only.
Identify users by `id` and display `position`, `phone`, `email` or `role` instead.
Removing the three fields from the type is a breaking change planned for the next major
release (v8.0.0).
:::

```typescript
const { users } = await sdk.userManagement.getUsers();

for (const user of users) {
  // OK — always present
  console.log(user.id, user.position, user.phone, user.email, user.role);
  // Avoid — deprecated, undefined since 2026-12-21
  console.log(user.firstName, user.secondName, user.patronymic);
}
```

---

## Rate Limits

| Operation | Limit | Interval | Burst |
|-----------|-------|----------|-------|
| `getUsers` / `createInvite` / `updateUserAccess` | 60 req/min | 1s | 5 |
| `deleteUser` | 60 req/min | 1s | 10 |

> `basic` / `test` tokens receive reduced limits automatically (set `tokenType` in `SDKConfig`).

---

## Related Resources

- [API Reference: UserManagementModule](/api/classes/UserManagementModule)
- [User Management Guide](/guides/user-management)
- [Official WB API — Seller user management](https://dev.wildberries.ru/openapi/api-information#tag/Upravlenie-polzovatelyami-prodavca)
