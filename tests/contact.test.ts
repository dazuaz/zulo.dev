import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { stripTypeScriptTypes } from 'node:module';
import test from 'node:test';
import { createContext, SourceTextModule, SyntheticModule } from 'node:vm';

const source = stripTypeScriptTypes(await readFile(new URL('../src/pages/api/contact.ts', import.meta.url), 'utf8'));
const valid = { reference: 'e46153e6-cb07-451a-ae9d-366d300cb433', name: 'Alex', email: 'alex@example.com', message: 'Hello\nCan we talk?' };

async function setup(options: {
  env?: Record<string, string>;
  bot?: boolean;
  botError?: boolean;
  fetchError?: boolean;
  status?: number;
} = {}) {
  const calls: { url: string; init: RequestInit }[] = [];
  const context = createContext({
    Response, AbortSignal,
    console: { error() {} },
    fetch: async (url: string, init: RequestInit) => {
      calls.push({ url, init });
      if (options.fetchError) throw new Error('Network failure');
      return Response.json({ id: 'test-email', message: 'private provider detail' }, { status: options.status ?? 200 });
    },
  });
  const bot = new SyntheticModule(['checkBotId'], function () {
    this.setExport('checkBotId', async () => {
      if (options.botError) throw new Error('Verification unavailable');
      return { isBot: options.bot ?? false };
    });
  }, { context });
  const route = new SourceTextModule(source, {
    context,
    initializeImportMeta(meta) {
      meta.env = options.env ?? { RESEND_API_KEY: 'test-key', CONTACT_TO_EMAIL: 'owner@example.com' };
    },
  });
  const localModule = async (file: string) => new SourceTextModule(
    stripTypeScriptTypes(await readFile(new URL('../src/lib/' + file + '.ts', import.meta.url), 'utf8')), { context }
  );
  const inquiry = await localModule('inquiry');
  const business = await localModule('business');
  await route.link(specifier => {
    if (specifier === '../../lib/inquiry') return inquiry;
    if (specifier === './business') return business;
    assert.equal(specifier, 'botid/server');
    return bot;
  });
  await route.evaluate();
  const post = (body: unknown = valid, raw = false) => (route.namespace as { POST: Function }).POST({
    request: new Request('https://zulo.dev/api/contact', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: raw ? body : JSON.stringify(body),
    }),
  }) as Promise<Response>;
  return { post, calls };
}

test('sends the full inquiry only to the configured inbox with visitor Reply-To', async () => {
  const { post, calls } = await setup();
  const response = await post({ ...valid, name: ' Alex\r\nSmith ', message: 'x'.repeat(5000) });
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { ok: true, status: 'accepted', reference: valid.reference });
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, 'https://api.resend.com/emails');
  const payload = JSON.parse(calls[0].init.body as string);
  assert.equal(payload.from, 'Zulo <contact@zulo.dev>');
  assert.deepEqual(payload.to, ['owner@example.com']);
  assert.equal(payload.reply_to, valid.email);
  assert.equal(payload.subject, "Let's talk: Alex Smith");
  assert.ok(payload.text.endsWith('x'.repeat(5000)));
  assert.equal(payload.html, undefined);
  assert.ok(calls[0].init.signal);
});

test('supports a configured sender', async () => {
  const { post, calls } = await setup({ env: {
    RESEND_API_KEY: 'test-key', CONTACT_TO_EMAIL: 'owner@example.com', CONTACT_FROM_EMAIL: 'Zulo <forms@zulo.dev>',
  } });
  assert.equal((await post()).status, 200);
  assert.equal(JSON.parse(calls[0].init.body as string).from, 'Zulo <forms@zulo.dev>');
});

test('invalid input never triggers an email', async () => {
  const { post, calls } = await setup();
  for (const body of [null, [], 'string', {}, { ...valid, name: '' }, { ...valid, email: 'invalid' }, { ...valid, message: 'x'.repeat(5001) }]) {
    assert.equal((await post(body)).status, 400);
  }
  assert.equal((await post('{', true)).status, 400);
  assert.equal(calls.length, 0);
});

test('bots and unavailable verification never trigger an email', async () => {
  for (const [options, status] of [[{ bot: true }, 403], [{ botError: true }, 503]] as const) {
    const { post, calls } = await setup(options);
    assert.equal((await post()).status, status);
    assert.equal(calls.length, 0);
  }
});

test('missing credentials or destination fail without sending', async () => {
  for (const env of [{}, { RESEND_API_KEY: 'test-key' }, { RESEND_API_KEY: 'test-key', CONTACT_TO_EMAIL: 'invalid' }]) {
    const { post, calls } = await setup({ env });
    assert.equal((await post()).status, 500);
    assert.equal(calls.length, 0);
  }
});

test('provider rejections and network failures never report success or expose provider details', async () => {
  for (const options of [{ status: 401 }, { status: 422 }, { status: 429 }, { status: 500 }, { fetchError: true }]) {
    const { post } = await setup(options);
    const response = await post();
    assert.equal(response.status, 502);
    assert.deepEqual(await response.json(), { error: 'We could not confirm acceptance. Retry the same inquiry here or email Daniel with your reference.' });
  }
});

test('retries forward the same provider key, payload and customer reference', async () => {
  const { post, calls } = await setup();
  const body = { ...valid, topic: 'expenses' };
  await post(body);
  await post(body);
  await post({ ...body, reference: crypto.randomUUID() });
  const keys = calls.map(call => new Headers(call.init.headers).get('Idempotency-Key'));
  assert.equal(keys[0], 'inquiry/' + valid.reference);
  assert.equal(keys[0], keys[1]);
  assert.notEqual(keys[0], keys[2]);
  assert.equal(calls[0].init.body, calls[1].init.body);
  const text = JSON.parse(calls[0].init.body as string).text;
  assert.ok(text.includes(valid.reference));
  assert.ok(text.includes('Finance operations'));
});

test('rejects invalid or missing references and unknown topics before sending', async () => {
  const { post, calls } = await setup();
  for (const override of [{ reference: undefined }, { reference: 'bad' }, { topic: 'unknown' }]) {
    assert.equal((await post({ ...valid, ...override })).status, 400);
  }
  assert.equal(calls.length, 0);
});
