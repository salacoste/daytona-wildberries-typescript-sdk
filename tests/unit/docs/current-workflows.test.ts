import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { runInNewContext } from 'node:vm';
import ts from 'typescript';
import { expect, it, vi } from 'vitest';

const pages = [
  'docs/modules/in-store-pickup.md',
  'docs/ru/guides/in-store-pickup-getting-started.md',
  'docs/ru/guides/communications.md',
  ...['docs/guides', 'docs/ru/guides'].flatMap((dir) => [
    `${dir}/orders-dbs-workflows.md`,
    `${dir}/communications-getting-started.md`,
  ]),
];

function snippets(file: string) {
  return [...readFileSync(file, 'utf8').matchAll(/```typescript\n([\s\S]*?)\n```/g)].map(
    (match) => match[1]
  );
}

const historical = '// sdk-call-check: historical';

it.each(pages)('isolates only the removed calls in %s', (file) => {
  const blocks = snippets(file);
  const index = blocks.findIndex((code) => code.startsWith(historical));
  const dbs = file.endsWith('orders-dbs-workflows.md');
  const templates = file.endsWith('communications-getting-started.md');
  expect(blocks.filter((code) => code.startsWith(historical))).toHaveLength(
    dbs || templates ? 1 : 0
  );
  if (dbs) {
    const checks = blocks.filter((code) => code.includes('sdk.ordersDBS.checkMetaValidation('));
    expect(checks).toHaveLength(4);
    for (const check of checks) expect(check.split('\n')[0]).toContain('7.0.0');
  }
  if (index < 0) return;
  expect(blocks[index].match(/sdk\.\w+\.\w+/g)).toEqual(
    dbs ? ['sdk.ordersDBS.getMeta', 'sdk.ordersDBS.setImei'] : ['sdk.communications.templates']
  );
  expect(blocks[index + 1]).toContain(
    dbs ? 'sdk.ordersDBS.checkMetaValidation(' : 'sdk.communications.createFeedbacksAnswer('
  );
});

// Supply application inputs only. Reuse helpers from earlier fences on the same page.
const inputs = `
declare const orderIds: number[];
declare const chatId: string;
declare function getMetadataFromInventory(id:number): Promise<{
  imei?: string; sgtins?: string[]; uin?: string; gtin?: string; customsDeclaration?: string; originCountryCode: number;
}>;
`;

it('strictly type-checks current workflow snippets against source without executing them', () => {
  const files = new Map<string, string>();
  for (const page of pages) {
    const blocks = snippets(page);
    expect(blocks.length, page).toBeGreaterThan(0);
    for (const [index, code] of blocks.entries()) {
      if (code.startsWith(historical)) continue;
      let context = inputs;
      if (!code.includes('const sdk =')) {
        context +=
          "declare const sdk: import('daytona-wildberries-typescript-sdk').WildberriesSDK;\n";
      }
      if (
        index > 0 &&
        page.endsWith('in-store-pickup-getting-started.md') &&
        code.includes('sdk.')
      ) {
        context += `
          import { WBAPIError, RateLimitError } from 'daytona-wildberries-typescript-sdk';
          declare const orderId: number, orderCode: string, customerOrderCode: string, customerPasscode: string, imei: string;
          declare function getImeiFromInventory(article: string): string;
          declare function getSgtinsFromInventory(article: string): string[];
          ${/function checkResult[\s\S]*?\n}/.exec(blocks[0])?.[0]}
        `;
      }
      if (page.endsWith('orders-dbs-workflows.md') && index > 0) {
        context += blocks[0];
        if (code.includes('async function setAndReview')) {
          const flow = blocks.find((block) => block.includes('async function processMetadataBulk'));
          if (!flow) throw new Error('Missing metadata processing example');
          context += flow.slice(flow.indexOf('async function processMetadataBulk'));
        }
      }
      files.set(`${page}-${index + 1}.ts`, `export {};\n${context}\n${code}`);
    }
  }

  const options: ts.CompilerOptions = {
    strict: true,
    noEmit: true,
    skipLibCheck: true,
    target: ts.ScriptTarget.ES2022,
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    paths: {
      'daytona-wildberries-typescript-sdk': [resolve('src/index.ts')],
      'daytona-wildberries-typescript-sdk/communications': [
        resolve('src/modules/communications/index.ts'),
      ],
    },
  };
  const host = ts.createCompilerHost(options);
  host.readFile = (file) => files.get(file) ?? ts.sys.readFile(file);
  const program = ts.createProgram([...files.keys()], options, host);
  expect(ts.formatDiagnostics(ts.getPreEmitDiagnostics(program), host)).toBe('');
}, 30000);

// These fragments have no imports. Only synthetic inputs and mocked methods enter the sandbox.
function runMock(code: string, context: Record<string, unknown>): Promise<unknown> {
  const { outputText } = ts.transpileModule(`(async () => {\n${code}\n})()`, {
    compilerOptions: { target: ts.ScriptTarget.ES2022 },
  });
  return runInNewContext(outputText, context) as Promise<unknown>;
}

it('keeps pickup marking values private and checks the requested order before logging decisions', async () => {
  const blocks = snippets('docs/ru/guides/in-store-pickup-getting-started.md');
  const code = blocks.find((block) => block.includes('value != null'));
  if (!code) throw new Error('Missing marking example');
  const log = vi.fn();
  const checkMetaValidation = vi.fn();
  const context = { sdk: { inStorePickup: { checkMetaValidation } }, orderId: 7, console: { log } };
  const entry = {
    orderId: 7,
    isError: false,
    metaDetails: [
      { key: 'imei', decision: 'pending', value: 'private-test-value' },
      { key: 'imei', decision: 'required', value: null },
    ],
  };
  for (const orders of [[], [{ ...entry, orderId: 8 }], [{ ...entry, isError: true }]]) {
    checkMetaValidation.mockResolvedValueOnce({ orders });
    await expect(runMock(code, context)).rejects.toThrow();
  }
  expect(log).not.toHaveBeenCalled();
  checkMetaValidation.mockResolvedValueOnce({ orders: [entry] });
  await runMock(code, context);
  expect(checkMetaValidation).toHaveBeenCalledWith([7]);
  expect(log.mock.calls).toEqual([
    ['imei', 'pending', 'Значение передано:', true],
    ['imei', 'required', 'Значение передано:', false],
  ]);
});

it.each(pages.filter((page) => page.endsWith('orders-dbs-workflows.md')))(
  'requires one confirmed row per ID before replacement and review in %s',
  async (page) => {
    const blocks = snippets(page);
    const code = blocks.find((block) => block.includes('async function correctMetadata'));
    if (!code) throw new Error('Missing correction example');
    const deleteMetaBulk = vi.fn();
    const setImeiBulk = vi.fn();
    const checkMetaValidation = vi.fn().mockResolvedValue({ orders: [] });
    const context = { sdk: { ordersDBS: { deleteMetaBulk, setImeiBulk, checkMetaValidation } } };
    const run = () =>
      runMock(
        `${blocks[0]}\n${code}\nreturn correctMetadata([7, 8], 'imei', new Map([[7,'a'],[8,'b']]));`,
        context
      );
    const first = { orderId: 7, isError: false };
    const second = { orderId: 8, isError: false };
    const confirmed = { requestId: 'ok', results: [second, first] };
    const unconfirmed = [
      '',
      {
        orders: [
          { orderId: 7, success: true },
          { orderId: 8, success: true },
        ],
      },
      { results: [first, second] },
      { requestId: 'empty', results: [] },
      { requestId: 'missing', results: [first] },
      { requestId: 'duplicate', results: [first, second, first] },
      { requestId: 'no-flag', results: [first, { orderId: 8 }] },
      {
        requestId: 'mixed',
        results: [
          first,
          { orderId: 8, isError: true, errors: [{ code: 404, detail: 'NotFound' }] },
        ],
      },
    ];
    for (const response of unconfirmed) {
      deleteMetaBulk.mockResolvedValueOnce(response);
      await expect(run()).rejects.toThrow(/marking|маркировки/);
    }
    expect(deleteMetaBulk).toHaveBeenCalledWith({ orders: [7, 8], key: 'imei' });
    expect(setImeiBulk).not.toHaveBeenCalled();

    deleteMetaBulk.mockResolvedValue(confirmed);
    for (const response of unconfirmed) {
      setImeiBulk.mockResolvedValueOnce(response);
      await expect(run()).rejects.toThrow(/marking|маркировки/);
    }
    expect(checkMetaValidation).not.toHaveBeenCalled();

    setImeiBulk.mockResolvedValueOnce(confirmed);
    await expect(run()).resolves.toEqual([
      { orderId: 7, unavailable: true },
      { orderId: 8, unavailable: true },
    ]);
    expect(checkMetaValidation).toHaveBeenCalledWith({ orders: [7, 8] });
  }
);

it.each(pages.filter((page) => page.endsWith('communications-getting-started.md')))(
  'uses the selected chat signature and handles a missing signature in %s',
  async (page) => {
    const code = snippets(page).find((block) => block.includes('async function reply('));
    if (!code) throw new Error('Missing chat example');
    const getSellerChats = vi.fn();
    const createSellerMessage = vi.fn().mockResolvedValue({ result: { chatID: 'selected' } });
    const context = { sdk: { communications: { getSellerChats, createSellerMessage } } };
    const send = () => runMock(`${code}\nreturn reply('selected', 'test');`, context);
    const other = { chatID: 'other', replySign: 'wrong' };
    getSellerChats.mockResolvedValueOnce({ result: [other] });
    await expect(send()).rejects.toThrow(/replySign/);
    expect(createSellerMessage).not.toHaveBeenCalled();
    getSellerChats.mockResolvedValueOnce({
      result: [other, { chatID: 'selected', replySign: 'fresh' }],
    });
    await send();
    expect(createSellerMessage).toHaveBeenCalledWith({ replySign: 'fresh', message: 'test' });
  }
);

it('stops pickup on a mismatched order code, missing verification or a failed receipt', async () => {
  const blocks = snippets('docs/ru/guides/in-store-pickup-getting-started.md');
  const helper = /function checkResult[\s\S]*?\n}/.exec(blocks[0])?.[0];
  const example = blocks.find((block) => block.includes('if (result.ok === true)'));
  if (!helper || !example) throw new Error('Missing pickup verification');
  const createClientIdentity = vi.fn();
  const receiveBulk = vi.fn();
  const run = (customerOrderCode: string) =>
    runMock(`${helper}\n${example}`, {
      sdk: { inStorePickup: { createClientIdentity, receiveBulk } },
      orderId: 7,
      orderCode: 'selected',
      customerOrderCode,
      customerPasscode: 'synthetic',
      console: { error: vi.fn() },
    });
  await expect(run('other')).rejects.toThrow();
  expect(createClientIdentity).not.toHaveBeenCalled();
  createClientIdentity.mockResolvedValueOnce({}).mockResolvedValue({ ok: true });
  await run('selected');
  expect(receiveBulk).not.toHaveBeenCalled();
  receiveBulk.mockResolvedValueOnce({ results: [{ orderId: 7, isError: true }] });
  await expect(run('selected')).rejects.toThrow();
  receiveBulk.mockResolvedValueOnce({ results: [{ orderId: 7, isError: false }] });
  await run('selected');
  expect(receiveBulk).toHaveBeenCalledWith([7]);
});

// Extract only the handler, never the bot startup or polling loop.
it.each(['статус заказа', 'доставка'])('matches a fresh chat signature for "%s"', async (text) => {
  const block = snippets('docs/ru/guides/communications.md').find(
    (code) =>
      code.includes('async function handleCustomerMessage(') && code.includes(`includes('${text}')`)
  );
  const handler = /async function handleCustomerMessage\([\s\S]*?\n}/.exec(block ?? '')?.[0];
  if (!handler) throw new Error('Missing customer message handler');
  const getSellerChats = vi.fn();
  const createSellerMessage = vi.fn().mockResolvedValue({ result: { chatID: 'selected' } });
  const log = vi.fn();
  const run = (event: object) =>
    runMock(`${handler}\nreturn handleCustomerMessage(event);`, {
      event,
      sdk: { communications: { getSellerChats, createSellerMessage } },
      console: { log, warn: log, error: log },
    });
  const existing = {
    eventType: 'message',
    sender: 'client',
    chatID: 'selected',
    message: { text },
    isNewChat: false,
  };
  const first = { ...existing, isNewChat: true, replySign: 'synthetic-stale' };
  const other = { chatID: 'other', replySign: 'synthetic-other' };
  await run({ ...first, sender: 'seller' });
  await run({ ...first, chatID: undefined });
  expect(getSellerChats).not.toHaveBeenCalled();
  for (const result of [
    [other],
    [{ chatID: 'selected' }],
    [{ chatID: 'selected', replySign: '   ' }],
    [{ chatID: 'selected', replySign: 'x'.repeat(256) }],
  ]) {
    getSellerChats.mockResolvedValueOnce({ result });
    await run(first);
  }
  expect(createSellerMessage).not.toHaveBeenCalled();
  for (const event of [existing, first]) {
    const replySign = event.isNewChat ? 'synthetic-new' : 'synthetic-existing';
    getSellerChats.mockResolvedValueOnce({ result: [other, { chatID: event.chatID, replySign }] });
    await run(event);
    expect(createSellerMessage).toHaveBeenLastCalledWith({
      replySign,
      message: expect.any(String),
    });
  }
  expect(createSellerMessage).toHaveBeenCalledTimes(2);
  expect(JSON.stringify(log.mock.calls)).not.toContain('synthetic-');
});
