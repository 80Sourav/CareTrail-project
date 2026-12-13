import { test, afterEach, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { simplifyMedicalText, chatAboutPrescription } from './services/aiService.js';

const document = { extractedText: 'Test record CT3842' };
const summary = { simpleSummary: 'Sample only', medicines: [], precautions: [] };
const keys = ['GEMINI_API_KEY', 'GROQ_API_KEY', 'GEMINI_MODEL', 'GROQ_MODEL'];

const original = Object.fromEntries(keys.map((key) => [key, process.env[key]]));
beforeEach(() => {
  for (const key of keys) delete process.env[key];
});
afterEach(() => {
  for (const key of keys) {
    if (original[key] === undefined) delete process.env[key];
    else process.env[key] = original[key];
  }
});

// Stub only the network. Requests and responses still pass through the installed SDKs.
const gemini = (text) => Response.json({ candidates: [{ content: { parts: [{ text }] } }] });
const groq = (content) => Response.json({ choices: [{ message: { content } }] });

test('missing credentials or unreadable input cannot produce a successful analysis', async () => {
  assert.equal(await simplifyMedicalText(document.extractedText), null);
  assert.equal(await chatAboutPrescription(document, 'Question'), null);
  assert.equal(await simplifyMedicalText(' '), null);
});

test('Gemini handles fenced JSON and includes history and the document in chat', async (t) => {
  process.env.GEMINI_API_KEY = 'stub';
  process.env.GEMINI_MODEL = 'sample-model';
  const requests = [];
  t.mock.method(globalThis, 'fetch', async (url, opts) => {
    requests.push({ url: String(url), ...JSON.parse(opts.body) });
    return gemini(requests.length === 1 ? '```json\n' + JSON.stringify(summary) + '\n```' : 'CT3842');
  });
  assert.deepEqual((await simplifyMedicalText(document.extractedText)).medicines, []);
  const history = [
    { role: 'user', content: 'Hello' },
    { role: 'assistant', content: 'Hi' },
  ];
  assert.equal(await chatAboutPrescription(document, 'Reference?', history), 'CT3842');
  assert.match(requests[0].url, /sample-model/);
  assert.deepEqual(
    requests[1].contents.map((m) => m.role),
    ['user', 'model', 'user']
  );
  assert.match(requests[1].contents.at(-1).parts[0].text, /CT3842/);
});

test('invalid Gemini output and unavailable Gemini chat fall back to Groq', async (t) => {
  process.env.GEMINI_API_KEY = 'stub';
  process.env.GROQ_API_KEY = 'stub';
  process.env.GROQ_MODEL = 'groq-test';
  const requests = [];
  t.mock.method(globalThis, 'fetch', async (url, opts) => {
    if (String(url).includes('googleapis.com')) return gemini(requests.length ? ' ' : '{"medicines":"bad"}');
    requests.push(JSON.parse(opts.body));
    return groq(
      requests.length === 1 ? JSON.stringify({ ...summary, medicines: [{ name: 'Demo' }] }) : 'CT3842'
    );
  });
  assert.equal((await simplifyMedicalText(document.extractedText)).medicines[0].name, 'Demo');
  assert.equal(await chatAboutPrescription(document, 'Reference?'), 'CT3842');
  assert.equal(requests[0].model, 'groq-test');
  assert.equal(requests[0].response_format.type, 'json_object');
  assert.match(requests[1].messages.at(-1).content, /CT3842/);
});

test('malformed provider results and empty replies stay unavailable', async (t) => {
  process.env.GROQ_API_KEY = 'stub';
  t.mock.method(globalThis, 'fetch', async () => groq(JSON.stringify({ ...summary, medicines: [{}] })));
  assert.equal(await simplifyMedicalText(document.extractedText), null);
  t.mock.method(globalThis, 'fetch', async () => groq(' '));
  assert.equal(await chatAboutPrescription(document, 'Question'), null);
});
