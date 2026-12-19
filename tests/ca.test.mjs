import test from 'node:test';
import assert from 'node:assert/strict';
import runtime from '../apps/web/server/ca-runtime.cjs';

async function request(handler, method = 'GET') {
  const headers = {};
  let body;
  const res = { setHeader: (key, value) => { headers[key] = value; }, end: value => { body = JSON.parse(value); } };
  await handler({ method }, res);
  return { body, status: res.statusCode, headers };
}

test('unset server config stays tba without loading the kit', async () => {
  const handler = runtime.createHandler({ env: {}, loadKit() { throw Error('must not load'); } });
  assert.deepEqual((await request(handler)).body, { state: 'tba', ca: null });
});

test('incomplete config and missing bundle never reveal the reserved CA', async () => {
  for (const env of [{ SOLSIDE_MINT: 'reserved' }, { SOLSIDE_MINT: 'reserved', SOLSIDE_CREATOR: 'creator' }]) {
    const handler = runtime.createHandler({ env, loadKit() { throw Error('private failure'); } });
    assert.deepEqual((await request(handler)).body, { state: 'unavailable', ca: null });
  }
});

test('a live result for any other mint stays hidden', async () => {
  const kit = {
    PublicKey: class {},
    Connection: class {},
    createContractAddressWatch: () => ({ check: async () => ({ state: 'live', ca: 'wrong-address' }) }),
  };
  const handler = runtime.createHandler({ env: { SOLSIDE_MINT: 'expected', SOLSIDE_CREATOR: 'creator' }, loadKit: () => kit });
  assert.deepEqual((await request(handler)).body, { state: 'tba', ca: null });
});

test('only GET is accepted', async () => {
  const response = await request(runtime.createHandler({ env: {} }), 'POST');
  assert.equal(response.status, 405);
  assert.equal(response.headers.Allow, 'GET');
  assert.deepEqual(response.body, { state: 'unavailable', ca: null });
});

test('verified results are cached and concurrent refreshes share a read', async () => {
  let reads = 0;
  let clock = 1;
  const kit = {
    PublicKey: class {},
    Connection: class {},
    createContractAddressWatch() {
      return { async check() { reads++; return { state: 'live', ca: 'verified-address', checkedAt: 'private', stats: {} }; } };
    },
  };
  const handler = runtime.createHandler({
    env: { SOLSIDE_MINT: 'verified-address', SOLSIDE_CREATOR: 'creator' },
    loadKit: () => kit,
    now: () => clock,
  });
  const results = await Promise.all([request(handler), request(handler)]);
  assert.equal(reads, 1);
  assert.deepEqual(results[0].body, { state: 'live', ca: 'verified-address' });
  await request(handler);
  assert.equal(reads, 1);
  clock += 15_001;
  await request(handler);
  assert.equal(reads, 2);
});

test('RPC errors swallowed by the shared watcher still become unavailable', async () => {
  const kit = {
    PublicKey: class {},
    Connection: class { async getMultipleAccountsInfo() { throw Error('private RPC URL'); } },
    createContractAddressWatch({ connection }) {
      return { async check() {
        try { await connection.getMultipleAccountsInfo([], 'finalized'); } catch {}
        return { state: 'tba', ca: null };
      } };
    },
  };
  const handler = runtime.createHandler({ env: { SOLSIDE_MINT: 'reserved', SOLSIDE_CREATOR: 'creator' }, loadKit: () => kit });
  assert.deepEqual((await request(handler)).body, { state: 'unavailable', ca: null });
});
