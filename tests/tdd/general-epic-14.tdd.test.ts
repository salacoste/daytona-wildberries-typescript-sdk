/**
 * TDD RED-PHASE Tests for EPIC 14: General -- New User Management Endpoints
 *
 * Originally written before implementation with guessed method names
 * (getUsersList / createUser / updateUser). The implementation
 * (3ea88e9288 "feat(general): add User Management endpoints") follows the WB swagger instead:
 *   getUsersList -> getUsers         (GET    /api/v1/users)
 *   createUser   -> createInvite     (POST   /api/v1/invite)
 *   updateUser   -> updateUserAccess (PUT    /api/v1/users/access)
 *   deleteUser   -> deleteUser       (DELETE /api/v1/user?deletedUserID=)
 * The cases below check the shipped names (TASK-421 cleanup).
 *
 * Acceptance Criteria verified:
 *  1. getUsers calls GET on user-management-api.wildberries.ru
 *  2. createInvite calls POST on user-management-api.wildberries.ru
 *  3. updateUserAccess calls PUT on user-management-api.wildberries.ru
 *  4. deleteUser calls DELETE on user-management-api.wildberries.ru
 *  5. (dropped) interface exports -- TypeScript interfaces are erased at runtime
 *  6. Base URL user-management-api.wildberries.ru used by every method
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { GeneralModule } from '../../src/modules/general';
import type { BaseClient } from '../../src/client/base-client';

const USER_MGMT_BASE = /^https:\/\/user-management-api\.wildberries\.ru\//;

describe('EPIC 14: General -- New User Management Endpoints', () => {
  let mockClient: {
    get: ReturnType<typeof vi.fn>;
    post: ReturnType<typeof vi.fn>;
    put: ReturnType<typeof vi.fn>;
    patch: ReturnType<typeof vi.fn>;
    delete: ReturnType<typeof vi.fn>;
  };
  let module: GeneralModule;

  beforeEach(() => {
    mockClient = {
      get: vi.fn(),
      post: vi.fn(),
      put: vi.fn(),
      patch: vi.fn(),
      delete: vi.fn(),
    };
    module = new GeneralModule(mockClient as unknown as BaseClient);
  });

  describe('Spec names that were not adopted', () => {
    it.each(['getUsersList', 'createUser', 'updateUser'])('%s does not exist', (name) => {
      expect((module as unknown as Record<string, unknown>)[name]).toBeUndefined();
    });
  });

  describe('AC #1: getUsers method calls GET on user-management-api.wildberries.ru', () => {
    it('should call only BaseClient.get on the users endpoint', async () => {
      mockClient.get.mockResolvedValue({ total: 0, countInResponse: 0, users: [] });

      await module.getUsers();

      expect(mockClient.get).toHaveBeenCalledTimes(1);
      expect(mockClient.post).not.toHaveBeenCalled();
      expect(mockClient.put).not.toHaveBeenCalled();
      expect(mockClient.patch).not.toHaveBeenCalled();
      expect(mockClient.delete).not.toHaveBeenCalled();
      const calledUrl = mockClient.get.mock.calls[0][0] as string;
      expect(calledUrl).toMatch(USER_MGMT_BASE);
      expect(calledUrl).toContain('/api/v1/users');
    });

    it('should return the response with a users array', async () => {
      const mockResponse = {
        total: 2,
        countInResponse: 2,
        users: [{ id: 1 }, { id: 2 }],
      };
      mockClient.get.mockResolvedValue(mockResponse);

      const result = await module.getUsers();

      expect(result).toEqual(mockResponse);
      expect(result.users).toHaveLength(2);
    });
  });

  describe('AC #2: createInvite method calls POST on user-management-api.wildberries.ru', () => {
    it('should call only BaseClient.post with the invite data as body', async () => {
      const inviteData = {
        invite: { phoneNumber: '79999999999', position: 'Manager' },
        access: [{ code: 'balance' as const, disabled: false }],
      };
      mockClient.post.mockResolvedValue({ inviteID: 'inv-1' });

      await module.createInvite(inviteData);

      expect(mockClient.post).toHaveBeenCalledTimes(1);
      expect(mockClient.get).not.toHaveBeenCalled();
      expect(mockClient.put).not.toHaveBeenCalled();
      expect(mockClient.patch).not.toHaveBeenCalled();
      expect(mockClient.delete).not.toHaveBeenCalled();
      const [calledUrl, calledData] = mockClient.post.mock.calls[0];
      expect(calledUrl).toMatch(USER_MGMT_BASE);
      expect(calledUrl).toContain('/api/v1/invite');
      expect(calledData).toEqual(inviteData);
    });
  });

  describe('AC #3: updateUserAccess method calls PUT on user-management-api.wildberries.ru', () => {
    it('should call only BaseClient.put with the access update as body', async () => {
      const updateData = {
        usersAccesses: [{ userId: 1, access: [{ code: 'finance' as const, disabled: true }] }],
      };
      mockClient.put.mockResolvedValue(undefined);

      await module.updateUserAccess(updateData);

      expect(mockClient.put).toHaveBeenCalledTimes(1);
      expect(mockClient.get).not.toHaveBeenCalled();
      expect(mockClient.post).not.toHaveBeenCalled();
      expect(mockClient.patch).not.toHaveBeenCalled();
      expect(mockClient.delete).not.toHaveBeenCalled();
      const [calledUrl, calledData] = mockClient.put.mock.calls[0];
      expect(calledUrl).toMatch(USER_MGMT_BASE);
      expect(calledUrl).toContain('/api/v1/users/access');
      expect(calledData).toEqual(updateData);
    });
  });

  describe('AC #4: deleteUser method calls DELETE on user-management-api.wildberries.ru', () => {
    it('should have a deleteUser method', () => {
      expect(typeof module.deleteUser).toBe('function');
    });

    it('should call BaseClient.delete with user-management-api domain', async () => {
      mockClient.delete.mockResolvedValue({ success: true });

      await module.deleteUser(1);

      expect(mockClient.delete).toHaveBeenCalledTimes(1);
      const calledUrl = mockClient.delete.mock.calls[0][0] as string;
      expect(calledUrl).toContain('user-management-api.wildberries.ru');
    });

    it('should use DELETE HTTP method (not GET/POST/PUT/PATCH)', async () => {
      mockClient.delete.mockResolvedValue({ success: true });

      await module.deleteUser(1);

      expect(mockClient.delete).toHaveBeenCalled();
      expect(mockClient.get).not.toHaveBeenCalled();
      expect(mockClient.post).not.toHaveBeenCalled();
      expect(mockClient.put).not.toHaveBeenCalled();
      expect(mockClient.patch).not.toHaveBeenCalled();
    });

    it('should pass the user identifier as the deletedUserID query parameter', async () => {
      // WB swagger: DELETE /api/v1/user?deletedUserID=<id> (not a path segment)
      mockClient.delete.mockResolvedValue({ success: true });

      await module.deleteUser(42);

      const options = mockClient.delete.mock.calls[0][2] as { params?: unknown };
      expect(options.params).toEqual({ deletedUserID: 42 });
    });

    it('should use user-management-api.wildberries.ru as the base URL', async () => {
      mockClient.delete.mockResolvedValue({});

      await module.deleteUser(1);

      const calledUrl = mockClient.delete.mock.calls[0][0] as string;
      expect(calledUrl).toMatch(USER_MGMT_BASE);
    });
  });
});
