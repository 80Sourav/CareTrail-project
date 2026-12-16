import test from 'node:test';
import assert from 'node:assert/strict';
import { randomBytes, randomUUID } from 'node:crypto';
import mongoose from 'mongoose';

// Opt in explicitly. Never read a real database URI or provider key from .env.
test('production API with an isolated local database', {
  skip: process.env.TEST_LOCAL_MONGO !== '1',
}, async (t) => {
  const origin = 'https://app.example';
  const dbName = 'caretrail_test_' + randomUUID().replaceAll('-', '');
  Object.assign(process.env, {
    MONGO_URI: 'mongodb://127.0.0.1:27017/' + dbName,
    NODE_ENV: 'production', PORT: '0', FRONTEND_URL: origin,
    JWT_SECRET: randomBytes(32).toString('hex'),
    GEMINI_API_KEY: '', GROQ_API_KEY: '', TRUST_PROXY_HOPS: '',
  });
  const { server } = await import('./server.js');
  t.after(async () => {
    server.close();
    if (mongoose.connection.name === dbName) await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  });
  const base = 'http://127.0.0.1:' + server.address().port + '/api';
  const request = (path, options) => fetch(base + path, options);
  const auth = token => ({ Authorization: 'Bearer ' + token });
  const post = (path, body) => request(path, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
  });

  await t.test('health and origin allowlist', async () => {
    const health = await request('/health', { headers: { Origin: origin } });
    assert.equal(health.status, 200);
    assert.equal(health.headers.get('access-control-allow-origin'), origin);
    const other = await request('/health', { headers: { Origin: 'https://other.example' } });
    assert.equal(other.headers.get('access-control-allow-origin'), null);
  });

  const register = async name => {
    const result = await post('/auth/register', { name, email: name + '@example.invalid', password: randomUUID() });
    assert.equal(result.status, 201);
    return (await result.json()).data.token;
  };
  const owner = auth(await register('owner'));
  const other = auth(await register('other'));
  const form = new FormData();
  const sample = '%PDF-1.4\nSynthetic record\n%%EOF';
  form.append('prescription', new Blob([sample], { type: 'application/pdf' }), 'sample.pdf');
  const upload = await request('/prescriptions/upload', { method: 'POST', body: form, headers: owner });
  assert.equal(upload.status, 201);
  const record = (await upload.json()).data;
  const path = '/prescriptions/' + record._id;
  await t.test('only the owner can read and delete the original', async () => {
    assert.equal(record.original, undefined);
    assert.equal((await request(path + '/file')).status, 401);
    assert.equal((await request(path + '/file', { headers: other })).status, 404);
    assert.equal((await request(path, { method: 'DELETE', headers: other })).status, 404);
    const file = await request(path + '/file', { headers: owner });
    assert.equal(file.headers.get('content-type'), 'application/pdf');
    assert.equal(await file.text(), sample);
    assert.equal((await request(path, { method: 'DELETE', headers: owner })).status, 200);
    assert.equal((await request(path + '/file', { headers: owner })).status, 404);
  });

  await t.test('rate limits for authentication, upload and chat', async () => {
    for (const [endpoint, remaining, headers] of [
      ['/auth/login', 18, {}], ['/prescriptions/upload', 9, owner], [path + '/chat', 30, owner],
    ]) {
      const send = () => request(endpoint, { method: 'POST', headers: { ...headers, 'Content-Type': 'application/json' }, body: '{}' });
      for (let i = 0; i < remaining; i++) assert.equal((await send()).status, 400);
      assert.equal((await send()).status, 429);
    }
  });
});
