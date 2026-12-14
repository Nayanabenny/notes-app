const { test, before, after } = require('node:test');
const assert = require('node:assert');
const createApp = require('./app');

// Small in-memory stand-in for the MongoDB collection
const saved = [];
const notes = {
  find: () => ({ sort: () => ({ toArray: async () => saved }) }),
  insertOne: async (note) => saved.push(note)
};

let server;
let url;
const post = (body) => fetch(`${url}/api/notes`, {
  method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body)
});

before(async () => {
  server = createApp(notes).listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  url = `http://localhost:${server.address().port}`;
});
after(() => server.close());

test('health endpoint returns ok', async () => {
  assert.deepStrictEqual(await (await fetch(`${url}/health`)).json(), { status: 'ok' });
});

test('a note is saved and listed', async () => {
  assert.strictEqual((await post({ text: 'hello' })).status, 201);
  assert.strictEqual((await (await fetch(`${url}/api/notes`)).json())[0].text, 'hello');
});

test('an empty note is rejected', async () => {
  assert.strictEqual((await post({ text: ' ' })).status, 400);
});
