/**
 * Unit tests for RetryHandler
 *
 * Tests retry logic, error classification, and exponential backoff calculation.
 */

import { inspect } from 'node:util';
import axios from 'axios';
import MockAdapter from 'axios-mock-adapter';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { WildberriesSDK } from '../../../src';
import { RetryHandler } from '../../../src/client/retry-handler';
import {
  AuthenticationError,
  ValidationError,
  RateLimitError,
  NetworkError,
  MetaValidationFailError,
} from '../../../src/errors';

describe('RetryHandler', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  describe('Basic retry behavior', () => {
    it('should succeed on first attempt without retry', async () => {
      const handler = new RetryHandler();
      const operation = vi.fn().mockResolvedValue('success');

      const result = await handler.executeWithRetry(operation, 'testOp');

      expect(result).toBe('success');
      expect(operation).toHaveBeenCalledTimes(1);
    });

    it('should retry once and succeed on second attempt', async () => {
      const handler = new RetryHandler();
      const operation = vi
        .fn()
        .mockRejectedValueOnce(new NetworkError('Server error', false, 500))
        .mockResolvedValueOnce('success');

      const promise = handler.executeWithRetry(operation, 'testOp');
      await vi.runAllTimersAsync();
      const result = await promise;

      expect(result).toBe('success');
      expect(operation).toHaveBeenCalledTimes(2);
    });

    it('should retry twice and succeed on third attempt', async () => {
      const handler = new RetryHandler();
      const operation = vi
        .fn()
        .mockRejectedValueOnce(new NetworkError('Error 1', false, 500))
        .mockRejectedValueOnce(new NetworkError('Error 2', false, 500))
        .mockResolvedValueOnce('success');

      const promise = handler.executeWithRetry(operation, 'testOp');
      await vi.runAllTimersAsync();
      const result = await promise;

      expect(result).toBe('success');
      expect(operation).toHaveBeenCalledTimes(3);
    });

    it('should throw after all retries exhausted', async () => {
      const handler = new RetryHandler({ maxRetries: 2 });
      const finalError = new NetworkError('Persistent error', false, 500);
      const operation = vi.fn().mockImplementation(() => Promise.reject(finalError));

      const promise = handler.executeWithRetry(operation, 'testOp');

      // Advance timers and await rejection in parallel to avoid unhandled rejection
      await Promise.all([vi.runAllTimersAsync(), expect(promise).rejects.toThrow(finalError)]);

      expect(operation).toHaveBeenCalledTimes(3); // Initial + 2 retries
    });

    it('should preserve error details when throwing after retries', async () => {
      const handler = new RetryHandler({ maxRetries: 1 });
      const error = new NetworkError('Test error', false, 503);
      const operation = vi.fn().mockImplementation(() => Promise.reject(error));

      const promise = handler.executeWithRetry(operation, 'testOp');

      // Advance timers and await rejection in parallel to avoid unhandled rejection
      await Promise.all([
        vi.runAllTimersAsync(),
        expect(promise).rejects.toMatchObject({
          message: 'Test error',
          statusCode: 503,
          isTimeout: false,
        }),
      ]);
    });
  });

  describe('Error classification', () => {
    it('should NOT retry on AuthenticationError', async () => {
      const handler = new RetryHandler();
      const error = new AuthenticationError('Invalid API key', 401);
      const operation = vi.fn().mockImplementation(() => Promise.reject(error));

      await expect(handler.executeWithRetry(operation, 'testOp')).rejects.toThrow(
        AuthenticationError
      );
      expect(operation).toHaveBeenCalledTimes(1); // No retry
    });

    it('should NOT retry on ValidationError', async () => {
      const handler = new RetryHandler();
      const error = new ValidationError('Bad request', undefined, 400);
      const operation = vi.fn().mockImplementation(() => Promise.reject(error));

      await expect(handler.executeWithRetry(operation, 'testOp')).rejects.toThrow(ValidationError);
      expect(operation).toHaveBeenCalledTimes(1); // No retry
    });

    it('should NOT retry on MetaValidationFailError (409 with metaDetails)', async () => {
      const handler = new RetryHandler({ maxRetries: 3 });
      const error = new MetaValidationFailError('Marking codes are invalid', 'MetaValidationFail', [
        { key: 'sgtin', value: '', decision: 'invalid' },
      ]);
      const operation = vi.fn().mockImplementation(() => Promise.reject(error));

      await expect(handler.executeWithRetry(operation, 'testOp')).rejects.toThrow(
        MetaValidationFailError
      );
      // Must NOT retry — each 409 counts as 10 requests against the rate-limit budget
      expect(operation).toHaveBeenCalledTimes(1);
    });

    it('should retry on RateLimitError (429)', async () => {
      const handler = new RetryHandler({ maxRetries: 1 });
      const operation = vi
        .fn()
        .mockRejectedValueOnce(new RateLimitError('Rate limit exceeded', 5000))
        .mockResolvedValueOnce('success');

      const promise = handler.executeWithRetry(operation, 'testOp');
      await vi.runAllTimersAsync();
      const result = await promise;

      expect(result).toBe('success');
      expect(operation).toHaveBeenCalledTimes(2);
    });

    it('should retry on NetworkError with 5xx status', async () => {
      const handler = new RetryHandler({ maxRetries: 1 });
      const operation = vi
        .fn()
        .mockRejectedValueOnce(new NetworkError('Internal Server Error', false, 500))
        .mockResolvedValueOnce('success');

      const promise = handler.executeWithRetry(operation, 'testOp');
      await vi.runAllTimersAsync();
      const result = await promise;

      expect(result).toBe('success');
      expect(operation).toHaveBeenCalledTimes(2);
    });

    it.each([
      'products.getDirectoryTnvedAll',
      'products.getDirectoryOkpd',
      'products.getDirectoryOkpdAll',
    ])('should retry transient failures for read-only operation key %s', async (operationKey) => {
      const handler = new RetryHandler({ maxRetries: 1 });
      const operation = vi
        .fn()
        .mockRejectedValueOnce(new NetworkError('Service Unavailable', false, 503))
        .mockResolvedValueOnce('success');

      const promise = handler.executeWithRetry(operation, operationKey, { operationKey });
      await vi.runAllTimersAsync();

      await expect(promise).resolves.toBe('success');
      expect(operation).toHaveBeenCalledTimes(2);
    });

    it('should retry on NetworkError with 502 status', async () => {
      const handler = new RetryHandler({ maxRetries: 1 });
      const operation = vi
        .fn()
        .mockRejectedValueOnce(new NetworkError('Bad Gateway', false, 502))
        .mockResolvedValueOnce('success');

      const promise = handler.executeWithRetry(operation, 'testOp');
      await vi.runAllTimersAsync();
      const result = await promise;

      expect(result).toBe('success');
      expect(operation).toHaveBeenCalledTimes(2);
    });

    it('should retry on NetworkError with 503 status', async () => {
      const handler = new RetryHandler({ maxRetries: 1 });
      const operation = vi
        .fn()
        .mockRejectedValueOnce(new NetworkError('Service Unavailable', false, 503))
        .mockResolvedValueOnce('success');

      const promise = handler.executeWithRetry(operation, 'testOp');
      await vi.runAllTimersAsync();
      const result = await promise;

      expect(result).toBe('success');
      expect(operation).toHaveBeenCalledTimes(2);
    });

    it('should retry on NetworkError with 504 status', async () => {
      const handler = new RetryHandler({ maxRetries: 1 });
      const operation = vi
        .fn()
        .mockRejectedValueOnce(new NetworkError('Gateway Timeout', false, 504))
        .mockResolvedValueOnce('success');

      const promise = handler.executeWithRetry(operation, 'testOp');
      await vi.runAllTimersAsync();
      const result = await promise;

      expect(result).toBe('success');
      expect(operation).toHaveBeenCalledTimes(2);
    });

    it('should retry on NetworkError with timeout flag', async () => {
      const handler = new RetryHandler({ maxRetries: 1 });
      const operation = vi
        .fn()
        .mockRejectedValueOnce(new NetworkError('Request timeout', true, 0))
        .mockResolvedValueOnce('success');

      const promise = handler.executeWithRetry(operation, 'testOp');
      await vi.runAllTimersAsync();
      const result = await promise;

      expect(result).toBe('success');
      expect(operation).toHaveBeenCalledTimes(2);
    });

    it('should retry on NetworkError with no status (network failure)', async () => {
      const handler = new RetryHandler({ maxRetries: 1 });
      const operation = vi
        .fn()
        .mockRejectedValueOnce(new NetworkError('Network failure', false, 0))
        .mockResolvedValueOnce('success');

      const promise = handler.executeWithRetry(operation, 'testOp');
      await vi.runAllTimersAsync();
      const result = await promise;

      expect(result).toBe('success');
      expect(operation).toHaveBeenCalledTimes(2);
    });

    it('should NOT retry on NetworkError with 404 status', async () => {
      const handler = new RetryHandler();
      const error = new NetworkError('Not Found', false, 404);
      const operation = vi.fn().mockImplementation(() => Promise.reject(error));

      await expect(handler.executeWithRetry(operation, 'testOp')).rejects.toThrow(NetworkError);
      expect(operation).toHaveBeenCalledTimes(1); // No retry
    });

    it('should NOT retry on unknown error types', async () => {
      const handler = new RetryHandler();
      const error = new Error('Unknown error');
      const operation = vi.fn().mockImplementation(() => Promise.reject(error));

      await expect(handler.executeWithRetry(operation, 'testOp')).rejects.toThrow('Unknown error');
      expect(operation).toHaveBeenCalledTimes(1); // No retry
    });
  });

  describe('Exponential backoff calculation', () => {
    it('should complete multiple retries with delays', async () => {
      const handler = new RetryHandler({ retryDelay: 100, maxRetries: 2 });
      const operation = vi
        .fn()
        .mockRejectedValueOnce(new NetworkError('Error', false, 500))
        .mockRejectedValueOnce(new NetworkError('Error', false, 500))
        .mockResolvedValueOnce('success');

      const promise = handler.executeWithRetry(operation, 'testOp');
      await vi.runAllTimersAsync();
      const result = await promise;

      expect(result).toBe('success');
      expect(operation).toHaveBeenCalledTimes(3); // Initial + 2 retries
    });

    it('should retry with progressive delays (exponential backoff)', async () => {
      // Test that retries happen but don't verify exact timing
      // (timing verification would require complex setTimeout mocking)
      const handler = new RetryHandler({
        retryDelay: 100,
        exponentialBackoff: true,
        maxRetries: 2,
      });
      const operation = vi
        .fn()
        .mockRejectedValueOnce(new NetworkError('Error', false, 500))
        .mockRejectedValueOnce(new NetworkError('Error', false, 500))
        .mockResolvedValueOnce('success');

      const promise = handler.executeWithRetry(operation, 'testOp');
      await vi.runAllTimersAsync();
      const result = await promise;

      expect(result).toBe('success');
      expect(operation).toHaveBeenCalledTimes(3);
    });
  });

  describe('Linear backoff', () => {
    it('should use constant delay when exponential backoff disabled', async () => {
      const handler = new RetryHandler({
        retryDelay: 100,
        exponentialBackoff: false,
        maxRetries: 2,
      });
      const operation = vi
        .fn()
        .mockRejectedValueOnce(new NetworkError('Error', false, 500))
        .mockRejectedValueOnce(new NetworkError('Error', false, 500))
        .mockResolvedValueOnce('success');

      const promise = handler.executeWithRetry(operation, 'testOp');
      await vi.runAllTimersAsync();
      const result = await promise;

      expect(result).toBe('success');
      expect(operation).toHaveBeenCalledTimes(3);
    });
  });

  describe('Configuration', () => {
    it('should use default configuration when not provided', () => {
      const handler = new RetryHandler();
      // Config defaults are private, but we can test behavior
      // Default: maxRetries: 3, retryDelay: 1000, exponentialBackoff: true
      expect(handler).toBeDefined();
    });

    it('should accept custom maxRetries', async () => {
      const handler = new RetryHandler({ maxRetries: 1 });
      const operation = vi
        .fn()
        .mockImplementation(() => Promise.reject(new NetworkError('Error', false, 500)));

      const promise = handler.executeWithRetry(operation, 'testOp');

      // Advance timers and await rejection in parallel to avoid unhandled rejection
      await Promise.all([vi.runAllTimersAsync(), expect(promise).rejects.toThrow()]);

      expect(operation).toHaveBeenCalledTimes(2); // Initial + 1 retry
    });

    it('should accept custom retryDelay', async () => {
      const handler = new RetryHandler({ retryDelay: 100, maxRetries: 1 });
      const operation = vi
        .fn()
        .mockRejectedValueOnce(new NetworkError('Error', false, 500))
        .mockResolvedValueOnce('success');

      const promise = handler.executeWithRetry(operation, 'testOp');
      await vi.runAllTimersAsync();
      const result = await promise;

      expect(result).toBe('success');
      expect(operation).toHaveBeenCalledTimes(2); // Initial + 1 retry
    });

    it('should disable retries when maxRetries is 0', async () => {
      const handler = new RetryHandler({ maxRetries: 0 });
      const operation = vi
        .fn()
        .mockImplementation(() => Promise.reject(new NetworkError('Error', false, 500)));

      await expect(handler.executeWithRetry(operation, 'testOp')).rejects.toThrow();
      expect(operation).toHaveBeenCalledTimes(1); // No retries
    });
  });

  describe.each([undefined, 'warn', 'info', 'debug', 'error'] as const)(
    'Retry diagnostics at level %s',
    (logLevel) => {
      const verbose = logLevel === 'debug' || logLevel === 'info';

      function captureConsole() {
        const channels = ['log', 'info', 'debug', 'warn', 'error'] as const;
        const spies = channels.map((channel) =>
          vi.spyOn(console, channel).mockImplementation(() => undefined)
        );
        return () => {
          const calls = spies.flatMap((spy) => spy.mock.calls);
          expect(
            inspect(calls, { depth: null, maxArrayLength: null, maxStringLength: null })
          ).not.toMatch(/fixture-|PrivateSubclass/);
          return calls.flatMap(([line]) =>
            typeof line === 'string' && line.includes('"service":"RetryHandler"')
              ? [JSON.parse(line) as Record<string, unknown>]
              : []
          );
        };
      }

      it('keeps 429 and 400 details private while returning the final SDK error', async () => {
        const diagnostics = captureConsole();
        const transport = axios.create();
        const mock = new MockAdapter(transport, { onNoMatch: 'throwException' });
        vi.spyOn(axios, 'create').mockReturnValue(transport);
        const sdk = new WildberriesSDK({
          apiKey: 'offline-example',
          logLevel,
          retryConfig: { maxRetries: 2, retryDelay: 0 },
        });
        const endpoint = /\/click-collect\/orders\/meta\/details$/;
        const headers = { 'content-type': 'application/problem+json', 'retry-after': '1' };
        const body = { detail: 'fixture-validation', extra: { value: 'fixture-body' } };
        mock.onPost(endpoint).replyOnce(429, { detail: 'fixture-throttled' }, headers);
        mock.onPost(endpoint).replyOnce(400, body, headers);

        const request = sdk.inStorePickup.checkMetaValidation([12345]);
        const rejected = expect(request).rejects.toMatchObject({
          statusCode: 400,
          message: body.detail,
          response: body,
        });
        await vi.advanceTimersByTimeAsync(999);
        expect(mock.history.post).toHaveLength(1);
        await vi.runAllTimersAsync();
        await rejected;
        expect(mock.history.post).toHaveLength(2);
        const logs = diagnostics();
        const warning = logs.find((log) => log.level === 'warn');
        if (logLevel === 'error') expect(logs).toEqual([]);
        else expect(warning).toMatchObject({ operationName: 'POST', statusCode: 400, attempts: 1 });
        expect(logs.some((log) => log.level === 'info')).toBe(verbose);
        const debug = logs.find((log) => log.level === 'debug');
        if (logLevel === 'debug') {
          expect(debug).toMatchObject({ statusCode: 429, attempt: 1, delay: 1000 });
        } else expect(debug).toBeUndefined();
      });

      it('omits arbitrary operation and error text on successful retry', async () => {
        const diagnostics = captureConsole();
        class PrivateSubclass extends NetworkError {}
        const operation = vi
          .fn()
          .mockRejectedValueOnce(
            new PrivateSubclass('fixture-server', false, 503, new Error('fixture-cause'))
          )
          .mockResolvedValueOnce('fixture-result');
        const handler = new RetryHandler({ maxRetries: 1, retryDelay: 0 }, logLevel);
        const result = handler.executeWithRetry(operation, 'GET /fixture-path?fixture-query');
        await vi.runAllTimersAsync();
        await expect(result).resolves.toBe('fixture-result');
        expect(operation).toHaveBeenCalledTimes(2);
        const logs = diagnostics();
        if (verbose) {
          expect(logs.filter((log) => log.level === 'info')).toHaveLength(2);
          expect(logs.every((log) => log.operationName === 'GET')).toBe(true);
        } else expect(logs).toEqual([]);
      });

      it('preserves the exhausted error and backoff without logging payloads', async () => {
        const diagnostics = captureConsole();
        vi.spyOn(Math, 'random').mockReturnValue(0.5);
        const handler = new RetryHandler({ maxRetries: 2, retryDelay: 50 }, logLevel);
        const failure = new RateLimitError('fixture-final', 0, { detail: 'fixture-response' });
        const operation = vi.fn().mockRejectedValue(failure);
        const start = Date.now();
        const result = handler.executeWithRetry(operation, 'fixture-label', {
          operationKey: 'inStorePickup.checkMetaValidation',
        });
        await Promise.all([expect(result).rejects.toBe(failure), vi.runAllTimersAsync()]);
        expect(Date.now() - start).toBe(150);
        expect(operation).toHaveBeenCalledTimes(3);
        const logs = diagnostics();
        if (logLevel === 'error') expect(logs).toEqual([]);
        else {
          expect(logs[logs.length - 1]).toMatchObject({
            level: 'warn',
            operationName: 'inStorePickup.checkMetaValidation',
            attempts: 2,
            maxRetries: 2,
            statusCode: 429,
          });
        }
      });

      it('never coerces an unknown rejection while logging', async () => {
        const diagnostics = captureConsole();
        const failure = { toString: vi.fn(() => 'fixture-coerced') };
        const operation = vi
          .fn()
          .mockRejectedValueOnce(new NetworkError('fixture-first', false, 503))
          .mockRejectedValueOnce(failure);
        const handler = new RetryHandler({ maxRetries: 1, retryDelay: 0 }, logLevel);
        const result = handler.executeWithRetry(operation, 'fixture-label');
        await Promise.all([expect(result).rejects.toBe(failure), vi.runAllTimersAsync()]);
        expect(failure.toString).not.toHaveBeenCalled();
        diagnostics();
      });
    }
  );

  describe('Log level filtering', () => {
    it('should log retry attempts at info level when logLevel=info', async () => {
      const handler = new RetryHandler({ maxRetries: 1, retryDelay: 10 }, 'info');
      const infoSpy = vi
        .spyOn(console, 'info')
        // eslint-disable-next-line @typescript-eslint/no-empty-function
        .mockImplementation(() => {});
      const operation = vi
        .fn()
        .mockRejectedValueOnce(new NetworkError('Server error', false, 500))
        .mockResolvedValueOnce('success');

      const promise = handler.executeWithRetry(operation, 'GET /api/test');
      await vi.runAllTimersAsync();
      await promise;

      const infoLogs = infoSpy.mock.calls.map((c) => c[0] as string);
      const retryLog = infoLogs.find((l) => l.includes('Retrying'));
      expect(retryLog).toBeDefined();
      expect(retryLog).toContain('Retrying GET');
      expect(retryLog).not.toContain('/api/test');
      expect(retryLog).toContain('attempt 1/1');

      infoSpy.mockRestore();
    });

    it('should NOT log retry info when logLevel=warn', async () => {
      const handler = new RetryHandler({ maxRetries: 1, retryDelay: 10 }, 'warn');
      const infoSpy = vi
        .spyOn(console, 'info')
        // eslint-disable-next-line @typescript-eslint/no-empty-function
        .mockImplementation(() => {});
      const operation = vi
        .fn()
        .mockRejectedValueOnce(new NetworkError('Server error', false, 500))
        .mockResolvedValueOnce('success');

      const promise = handler.executeWithRetry(operation, 'GET /api/test');
      await vi.runAllTimersAsync();
      await promise;

      // info-level retry messages should be suppressed at warn level
      const retryLogs = infoSpy.mock.calls.filter((c) => (c[0] as string).includes('Retrying'));
      expect(retryLogs).toHaveLength(0);

      infoSpy.mockRestore();
    });

    it('should NOT log retry info when logLevel=error', async () => {
      const handler = new RetryHandler({ maxRetries: 1, retryDelay: 10 }, 'error');
      const infoSpy = vi
        .spyOn(console, 'info')
        // eslint-disable-next-line @typescript-eslint/no-empty-function
        .mockImplementation(() => {});
      const warnSpy = vi
        .spyOn(console, 'warn')
        // eslint-disable-next-line @typescript-eslint/no-empty-function
        .mockImplementation(() => {});
      const operation = vi
        .fn()
        .mockImplementation(() => Promise.reject(new NetworkError('Error', false, 500)));

      const promise = handler.executeWithRetry(operation, 'testOp');
      await Promise.all([vi.runAllTimersAsync(), expect(promise).rejects.toThrow()]);

      // Both info and warn should be suppressed at error level
      expect(infoSpy).not.toHaveBeenCalled();
      expect(warnSpy).not.toHaveBeenCalled();

      infoSpy.mockRestore();
      warnSpy.mockRestore();
    });

    it('should log debug context when logLevel=debug', async () => {
      const handler = new RetryHandler({ maxRetries: 1, retryDelay: 10 }, 'debug');
      const debugSpy = vi
        .spyOn(console, 'debug')
        // eslint-disable-next-line @typescript-eslint/no-empty-function
        .mockImplementation(() => {});
      const operation = vi
        .fn()
        .mockRejectedValueOnce(new NetworkError('Server error', false, 500))
        .mockResolvedValueOnce('success');

      const promise = handler.executeWithRetry(operation, 'GET /api/test');
      await vi.runAllTimersAsync();
      await promise;

      const debugLogs = debugSpy.mock.calls.map((c) => c[0] as string);
      const contextLog = debugLogs.find((l) => l.includes('Retry context'));
      expect(contextLog).toBeDefined();
      expect(contextLog).toContain('NetworkError');
      expect(contextLog).toContain('"statusCode":500');

      debugSpy.mockRestore();
    });

    it('should include error details in debug log for timeout errors', async () => {
      const handler = new RetryHandler({ maxRetries: 1, retryDelay: 10 }, 'debug');
      const debugSpy = vi
        .spyOn(console, 'debug')
        // eslint-disable-next-line @typescript-eslint/no-empty-function
        .mockImplementation(() => {});
      const operation = vi
        .fn()
        .mockRejectedValueOnce(new NetworkError('Request timeout', true, 0))
        .mockResolvedValueOnce('success');

      const promise = handler.executeWithRetry(operation, 'GET /api/slow');
      await vi.runAllTimersAsync();
      await promise;

      const debugLogs = debugSpy.mock.calls.map((c) => c[0] as string);
      const contextLog = debugLogs.find((l) => l.includes('Retry context'));
      expect(contextLog).toBeDefined();
      expect(contextLog).toContain('"isTimeout":true');

      debugSpy.mockRestore();
    });

    it('should log warn when all retries exhausted', async () => {
      const handler = new RetryHandler({ maxRetries: 1, retryDelay: 10 }, 'warn');
      const warnSpy = vi
        .spyOn(console, 'warn')
        // eslint-disable-next-line @typescript-eslint/no-empty-function
        .mockImplementation(() => {});
      const operation = vi
        .fn()
        .mockImplementation(() => Promise.reject(new NetworkError('Error', false, 500)));

      const promise = handler.executeWithRetry(operation, 'GET /api/fail');
      await Promise.all([vi.runAllTimersAsync(), expect(promise).rejects.toThrow()]);

      const warnLogs = warnSpy.mock.calls.map((c) => c[0] as string);
      const exhaustedLog = warnLogs.find((l) => l.includes('All retries exhausted'));
      expect(exhaustedLog).toBeDefined();
      expect(exhaustedLog).toContain('for GET');
      expect(exhaustedLog).not.toContain('/api/fail');

      warnSpy.mockRestore();
    });
  });

  describe('Generic type support', () => {
    it('should preserve return type for string', async () => {
      const handler = new RetryHandler();
      const operation = vi.fn().mockResolvedValue('success');

      const result: string = await handler.executeWithRetry(operation, 'testOp');

      expect(result).toBe('success');
    });

    it('should preserve return type for number', async () => {
      const handler = new RetryHandler();
      const operation = vi.fn().mockResolvedValue(42);

      const result: number = await handler.executeWithRetry(operation, 'testOp');

      expect(result).toBe(42);
    });

    it('should preserve return type for object', async () => {
      const handler = new RetryHandler();
      const data = { id: '123', name: 'Test' };
      const operation = vi.fn().mockResolvedValue(data);

      const result: { id: string; name: string } = await handler.executeWithRetry(
        operation,
        'testOp'
      );

      expect(result).toEqual(data);
    });
  });
});
