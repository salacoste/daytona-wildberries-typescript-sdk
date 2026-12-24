import { format } from 'node:util';
import axios, { type AxiosInstance } from 'axios';
import MockAdapter from 'axios-mock-adapter';
import { afterEach, expect, it, vi } from 'vitest';

const pickup = {
  getOrdersNew: vi.fn(),
  confirmBulk: vi.fn(),
  checkMetaValidation: vi.fn(),
  setSgtinBulk: vi.fn(),
  setUinBulk: vi.fn(),
  setImeiBulk: vi.fn(),
  setGtinBulk: vi.fn(),
  deleteMetaBulk: vi.fn(),
};

afterEach(() => {
  vi.doUnmock('../../../src');
  vi.resetModules();
  vi.restoreAllMocks();
  vi.resetAllMocks();
  vi.unstubAllEnvs();
});

async function runExample(
  workflow: 'metadataManagementWorkflow' | 'completeOrderWorkflow' = 'metadataManagementWorkflow',
  transport?: AxiosInstance
): Promise<string> {
  vi.stubEnv('WB_API_KEY', 'offline-example');
  if (transport) {
    vi.spyOn(axios, 'create').mockReturnValue(transport);
  } else {
    vi.doMock('../../../src', () => ({
      WildberriesSDK: class {
        readonly inStorePickup = pickup;
      },
    }));
  }
  const channels = ['log', 'info', 'debug', 'warn', 'error'] as const;
  const spies = channels.map((channel) =>
    vi.spyOn(console, channel).mockImplementation(() => undefined)
  );
  const example = await import('../../../examples/in-store-pickup-workflow');
  await example[workflow]();
  return spies.flatMap((spy) => spy.mock.calls.map((args) => format(...args))).join('\n');
}

it('shows repeated decisions and value presence without logging marking values', async () => {
  pickup.checkMetaValidation.mockResolvedValue({
    orders: [
      {
        orderId: 12345,
        isError: false,
        metaDetails: [
          { key: 'sgtin', decision: 'pending', value: 'private-marking' },
          { key: 'sgtin', decision: 'required', value: null },
        ],
      },
    ],
  });
  const output = await runExample();
  expect(output).toContain('pending');
  expect(output).toContain('value supplied');
  expect(output).toContain('required');
  expect(output).toContain('no value');
  expect(output).not.toContain('private-marking');
  expect(pickup.checkMetaValidation).toHaveBeenCalledTimes(2);
  expect(pickup.deleteMetaBulk).toHaveBeenCalledOnce();
});

it('stops before writes and omits error details when the marking read fails', async () => {
  pickup.checkMetaValidation.mockResolvedValue({
    orders: [{ orderId: 12345, isError: true, errors: [{ code: 409, detail: 'private-marking' }] }],
  });
  const output = await runExample();
  expect(output).toContain('409');
  expect(output).not.toContain('private-marking');
  expect(pickup.setSgtinBulk).not.toHaveBeenCalled();
});

it('skips deletion if the order is absent from the second read', async () => {
  pickup.checkMetaValidation
    .mockResolvedValueOnce({ orders: [{ orderId: 12345, isError: false, metaDetails: [] }] })
    .mockResolvedValueOnce({ orders: [] });
  expect(await runExample()).toContain('Cannot read markings');
  expect(pickup.setGtinBulk).toHaveBeenCalledOnce();
  expect(pickup.deleteMetaBulk).not.toHaveBeenCalled();
});

it('never prints a rejected marking payload', async () => {
  pickup.checkMetaValidation.mockRejectedValue(new Error('private-marking'));
  const output = await runExample();
  expect(output).toContain('Error managing metadata');
  expect(output).not.toContain('private-marking');
  expect(pickup.deleteMetaBulk).not.toHaveBeenCalled();
});

it('keeps marking write failures out of order workflow logs', async () => {
  pickup.getOrdersNew.mockResolvedValue({ orders: [{ id: 12345, requiredMeta: ['sgtin'] }] });
  pickup.setSgtinBulk.mockRejectedValue(new Error('private-marking'));
  const output = await runExample('completeOrderWorkflow');
  expect(pickup.setSgtinBulk).toHaveBeenCalledOnce();
  expect(output).toContain('Error in order workflow');
  expect(output).not.toContain('private-marking');
});

it('keeps HTTP error details out of SDK retry warnings and example logs after 429 then 400', async () => {
  const transport = axios.create();
  const mock = new MockAdapter(transport, { onNoMatch: 'throwException' });
  const endpoint = /\/click-collect\/orders\/meta\/details$/;
  const headers = { 'content-type': 'application/problem+json', 'retry-after': '1' };
  mock.onPost(endpoint).replyOnce(429, { detail: 'private-marking-429' }, headers);
  mock.onPost(endpoint).replyOnce(400, { detail: 'private-marking-400' }, headers);

  const output = await runExample('metadataManagementWorkflow', transport);
  expect(mock.history.post).toHaveLength(2);
  // Keep the example safe when run with 7.0.0, even after the SDK fix.
  expect(output).not.toContain('HTTP error response');
  expect(output).not.toContain('RetryHandler');
  expect(output).toContain('Error managing metadata');
  expect(output).not.toContain('private-marking');
});
