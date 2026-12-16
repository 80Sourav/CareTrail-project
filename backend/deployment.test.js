import { test } from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { randomUUID } from 'node:crypto';
import mongoose from 'mongoose';
import { createApp } from './app.js';
import connectDB from './config/db.js';
import User from './models/User.js';
import Prescription from './models/Prescription.js';

const origin = 'https://caretrail.example.com';
process.env.FRONTEND_URL = origin + '/';
delete process.env.GEMINI_API_KEY;
delete process.env.GROQ_API_KEY;

async function start(t) {
  const server = createApp().listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => server.close());
  return (path, options) => fetch(`http://127.0.0.1:${server.address().port}${path}`, options);
}

test('health and login return 503 without a database, and uploads have no public route', async (t) => {
  const request = await start(t);
  const health = await request('/api/health');
  assert.equal(health.status, 503);
  assert.equal((await health.json()).status, 'unavailable');
  assert.equal((await request('/api/auth/login', { method: 'POST' })).status, 503);
  assert.equal((await request('/uploads/sample.pdf')).status, 404);
});

test('only the configured frontend can make browser requests', async (t) => {
  const request = await start(t);
  const preflight = (origin) => request('/api/auth/login', {
    method: 'OPTIONS',
    headers: { origin, 'Access-Control-Request-Method': 'POST' },
  });
  const allowed = await preflight(origin);
  assert.equal(allowed.status, 204);
  assert.equal(allowed.headers.get('access-control-allow-origin'), origin);
  const denied = await preflight(origin + '.other.example');
  assert.equal(denied.status, 403);
  assert.equal(denied.headers.get('access-control-allow-origin'), null);
});

test('prescription bytes stay out of JSON, including on create', () => {
  const doc = new Prescription({ fileData: Buffer.from('sample'), filePath: 'uploads/sample.pdf' });
  const json = JSON.parse(JSON.stringify(doc));
  assert.equal('fileData' in json, false);
  assert.equal('filePath' in json, false);
});

// Only use a new, isolated database on the local test server. Never use an Atlas URI.
const port = process.env.TEST_MONGO_PORT;
test('real MongoDB registration, private upload, reconnect and deletion', { skip: !port }, async (t) => {
  assert.match(port, /^\d{1,5}$/);
  process.env.MONGO_URI = `mongodb://127.0.0.1:${port}/caretrail_test_${randomUUID()}`;
  await connectDB();
  t.after(async () => {
    try {
      await mongoose.connection.dropDatabase();
    } finally {
      await mongoose.disconnect();
    }
  });
  const request = await start(t);
  assert.equal((await request('/api/health')).status, 200);
  const auth = (action, email, password = 'sample-password') => request('/api/auth/' + action, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'Test', email, password }),
  });
  const account = async (email) => {
    const response = await auth('register', email);
    assert.equal(response.status, 201);
    const { data } = await response.json();
    return { authorization: 'Bearer ' + data.token };
  };
  const owner = await account('owner@example.com');
  const other = await account('other@example.com');
  assert.equal((await auth('login', 'owner@example.com', 'incorrect')).status, 401);
  assert.equal((await auth('login', 'owner@example.com')).status, 200);
  const find = t.mock.method(User, 'findOne', async () => { throw new Error('database error'); });
  assert.equal((await auth('login', 'owner@example.com')).status, 500);
  find.mock.restore();

  const upload = (bytes) => {
    const body = new FormData();
    body.append('prescription', new Blob([bytes], { type: 'application/pdf' }), 'sample.pdf');
    return request('/api/prescriptions/upload', { method: 'POST', headers: owner, body });
  };
  assert.equal((await upload('invalid format')).status, 400);
  assert.equal((await upload(Buffer.alloc(10_000_001))).status, 413);
  const pdf = '%PDF-1.4\nSample\n%%EOF';
  const uploaded = await upload(pdf);
  assert.equal(uploaded.status, 201);
  const { data } = await uploaded.json();
  assert.equal(data.fileType, 'application/pdf');
  assert.equal('fileData' in data, false);
  await mongoose.disconnect();
  assert.equal((await request('/api/health')).status, 503);
  await connectDB();

  const path = '/api/prescriptions/' + data._id;
  for (const url of ['/api/prescriptions', path]) {
    const response = await request(url, { headers: owner });
    assert.equal(response.status, 200);
    assert.doesNotMatch(await response.text(), /fileData|filePath/);
  }
  assert.equal((await request(path + '/file')).status, 401);
  assert.equal((await request(path + '/file', { headers: other })).status, 404);
  assert.equal((await request(path, { method: 'DELETE', headers: other })).status, 404);
  const file = await request(path + '/file', { headers: owner });
  assert.equal(file.status, 200);
  assert.equal(file.headers.get('cache-control'), 'no-store');
  assert.equal(file.headers.get('content-type'), 'application/pdf');
  assert.equal(await file.text(), pdf);
  assert.equal((await request(path, { method: 'DELETE', headers: owner })).status, 200);
  assert.equal((await request(path + '/file', { headers: owner })).status, 404);
});
