import assert from 'node:assert/strict';
import { test } from 'node:test';
import worker from './index.mjs';

const ORIGIN = 'https://paul-cs-seidel.github.io';
const VALID = { name: 'Ada', email: 'ada@example.com', subject: 'Frage', message: 'Hallo\nPaul' };

async function call(body, { origin = ORIGIN, method = 'POST', allowed = true, broken = false } = {}) {
  const sent = [];
  const env = {
    ORIGIN,
    LIMITER: { limit: async () => ({ success: allowed }) },
    EMAIL: {
      send: async (mail) => {
        if (broken) throw Object.assign(new Error('kaputt'), { code: 'E_TEST' });
        sent.push(mail);
      },
    },
  };
  const request = new Request('https://worker.test/', {
    method,
    headers: { Origin: origin },
    body: method === 'POST' ? (typeof body === 'string' ? body : JSON.stringify(body)) : undefined,
  });
  return { response: await worker.fetch(request, env), sent };
}

test('sends a valid message with the visitor as reply address', async () => {
  const { response, sent } = await call(VALID);
  assert.deepEqual(await response.json(), { ok: true });
  assert.equal(response.headers.get('Access-Control-Allow-Origin'), ORIGIN);
  assert.equal(sent[0].to, 'info@paul-seidel.com');
  assert.equal(sent[0].replyTo, 'ada@example.com');
  assert.equal(sent[0].subject, 'NoArt: Frage');
  assert.equal(sent[0].text, 'Hallo\nPaul\n\nAda\nada@example.com');
});

test('keeps line breaks out of the mail header', async () => {
  const { sent } = await call({ ...VALID, subject: 'Frage\r\nBcc: x@example.com' });
  assert.equal(sent[0].subject, 'NoArt: Frage Bcc: x@example.com');
});

test('answers the preflight request', async () => {
  const { response } = await call(null, { method: 'OPTIONS' });
  assert.equal(response.status, 204);
  assert.equal(response.headers.get('Access-Control-Allow-Headers'), 'Content-Type');
});

for (const [name, status, body, options] of [
  ['another website', 403, VALID, { origin: 'https://example.com' }],
  ['GET', 405, null, { method: 'GET' }],
  ['too many messages', 429, VALID, { allowed: false }],
  ['broken JSON', 400, '{', {}],
  ['null', 400, 'null', {}],
  ['a missing field', 400, { ...VALID, message: '  ' }, {}],
  ['a field that is no text', 400, { ...VALID, name: ['Ada'] }, {}],
  ['a message that is too long', 400, { ...VALID, message: 'a'.repeat(5001) }, {}],
  ['a bad address', 400, { ...VALID, email: 'a@b.de, c@d.de' }, {}],
  ['a failed delivery', 502, VALID, { broken: true }],
]) {
  test(`reports ${name}`, async (t) => {
    t.mock.method(console, 'error', () => {});
    const { response, sent } = await call(body, options);
    assert.equal(response.status, status);
    assert.ok((await response.json()).error);
    assert.equal(sent.length, 0);
  });
}
