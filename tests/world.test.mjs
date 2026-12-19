import test from 'node:test';
import assert from 'node:assert/strict';
import { Worker, MessageChannel } from 'node:worker_threads';
import { World } from '../services/multiplayer/world.mjs';

// Rehearse the three reported symptoms without trusting either client's local IDs.
function compareFrame(authority, frame) {
  const players = new Set(frame.players.map((player) => player.id));
  if (players.size !== frame.players.length) throw Error('clone');
  if (frame.vehicles.length !== authority.vehicles.length) throw Error('vehicle count');
  if (frame.players.some((p) => !authority.players.some((a) => a.id === p.id && a.x === p.x)))
    throw Error('diverged position');
  assert.deepEqual(frame, authority);
}
test('captured state comparison catches cloned IDs, local-only movement and extra vehicles', () => {
  const world = new World();
  const a = world.connect('nova');
  world.connect('rio');
  a.act(1, 'move', 1);
  const state = world.snapshot();
  const clone = structuredClone(state);
  clone.players[1].id = 'nova';
  assert.throws(() => compareFrame(state, clone), /clone/);
  const diverged = structuredClone(state);
  diverged.players[0].x = 0;
  assert.throws(() => compareFrame(state, diverged), /diverged/);
  const duplicate = structuredClone(state);
  duplicate.vehicles.push({ ...duplicate.vehicles[0], id: 'local-copy' });
  assert.throws(() => compareFrame(state, duplicate), /vehicle count/);
});

test('disconnect revokes the old session even after reconnect', () => {
  const world = new World(),
    player = world.connect('nova');
  assert.throws(() => world.connect('nova'));
  assert.equal(player.act(1, 'move', 1), 'ok');
  assert.equal(player.act(1, 'move', 1), 'sequence');
  assert.equal(player.act(2, 'move', 999), 'invalid movement');
  assert.equal(player.act(3, 'move', 1), 'ok');
  assert.equal(player.act(4, 'enter', 'driver'), 'too far');
  assert.equal(player.act(5, 'enter', '__proto__'), 'invalid seat');
  assert.equal(player.act(6, 'withdraw'), 'unsupported');
  player.disconnect();
  world.connect('nova');
  assert.equal(player.act(7, 'move', 1), 'disconnected');
  assert.equal(player.disconnect(), false);
  assert.deepEqual(world.snapshot().players, [{ id: 'nova', x: 2 }]);
  assert.throws(
    () =>
      new World({
        revision: 2,
        carX: 2,
        characters: [
          ['nova', 2],
          ['nova', 3],
        ],
      }),
  );
});

function stream(port) {
  const history = [],
    waiters = [];
  port.on('message', (msg) => {
    history.push(msg);
    for (const waiter of [...waiters])
      if (waiter.match(msg)) {
        waiters.splice(waiters.indexOf(waiter), 1);
        waiter.resolve(msg);
      }
  });
  function until(match) {
    return history.find(match) ?? new Promise((resolve) => waiters.push({ match, resolve }));
  }
  return {
    history,
    until,
    at: async (revision) => (await until((m) => m.frame?.revision === revision)).frame,
  };
}
function join(server, id) {
  const { port1, port2 } = new MessageChannel();
  const events = stream(port1);
  let seq = 0;
  server.postMessage({ id, port: port2 }, [port2]);
  return {
    ...events,
    close: () => port1.close(),
    act: async (action, value) => {
      const n = ++seq;
      port1.postMessage({ seq: n, action, value });
      return (await events.until((m) => m.seq === n)).result;
    },
  };
}

test(
  'two client logs agree with the authority through seat contention, handoff, exit and restart',
  { timeout: 8000 },
  async (t) => {
    const url = new URL('../services/multiplayer/host.mjs', import.meta.url);
    const host = new Worker(url);
    t.after(() => host.terminate());
    const log = stream(host);
    host.postMessage({ id: 'nova' });
    assert.equal((await log.until((m) => m.error)).error, 'invalid channel');
    const a = join(host, 'nova'),
      b = join(host, 'rio');
    t.after(() => {
      a.close();
      b.close();
    });
    const shared = async (rev, left = a, right = b) => {
      const frame = await log.at(rev);
      compareFrame(frame, await left.at(rev));
      compareFrame(frame, await right.at(rev));
      assert.equal(frame.vehicles.length, 1);
      assert.equal(new Set(frame.players.map((p) => p.id)).size, 2);
      return frame;
    };
    await shared(2);
    const duplicate = join(host, 'nova');
    assert.equal((await duplicate.until((m) => m.error)).error, 'join refused');
    assert.equal(await a.act('move', 1), 'ok');
    assert.deepEqual(
      (await shared(3)).players.map((p) => p.x),
      [1, 0],
    );
    const results = await Promise.all([a.act('enter', 'driver'), b.act('enter', 'driver')]);
    assert.deepEqual([...results].sort(), ['occupied', 'ok']);
    const [driver, passenger, driverId, passengerId] =
      results[0] === 'ok' ? [a, b, 'nova', 'rio'] : [b, a, 'rio', 'nova'];
    assert.equal((await shared(4)).vehicles[0].driver, driverId);
    assert.equal(await passenger.act('enter', 'passenger'), 'ok');
    await shared(5);
    assert.equal(await passenger.act('move', 5), 'passenger');
    assert.equal(await driver.act('move', 5), 'ok');
    assert.deepEqual(
      (await shared(6)).players.map((p) => p.x),
      [5, 5],
    );
    assert.equal(await driver.act('swap'), 'ok');
    assert.equal((await shared(7)).vehicles[0].driver, passengerId);
    assert.equal(await passenger.act('exit'), 'ok');
    assert.equal((await shared(8)).vehicles[0].driver, driverId);
    assert.equal(await passenger.act('enter', 'passenger'), 'ok');
    await shared(9);
    driver.close();
    assert.equal((await passenger.at(10)).vehicles[0].driver, passengerId);
    const back = join(host, driverId);
    t.after(() => back.close());
    const state = await shared(11, passenger, back);
    assert.deepEqual(state.vehicles[0], {
      id: 'vehicle-1',
      driver: passengerId,
      passenger: null,
      x: 5,
    });
    assert.equal(state.players[1].x, 5);
    host.postMessage({ checkpoint: true });
    const { checkpoint } = await log.until((m) => m.checkpoint);
    await host.terminate();
    const next = new Worker(url, { workerData: checkpoint });
    t.after(() => next.terminate());
    const again = join(next, driverId);
    t.after(() => again.close());
    const restored = await again.at(12);
    assert.deepEqual(restored.vehicles, [{ id: 'vehicle-1', x: 5, driver: null, passenger: null }]);
    assert.deepEqual(restored.players, [{ id: driverId, x: 5 }]);
    if (process.env.SOLSIDE_TEST_TRACE === '1') {
      t.diagnostic(
        JSON.stringify({
          synthetic: true,
          server: log.history,
          nova: a.history,
          rio: b.history,
          reconnected: back.history,
          restarted: again.history,
        }),
      );
    }
    t.diagnostic(
      'Shared revisions 2 through 9 and 11, driver loss 10, restored 12. Synthetic clients only.',
    );
  },
);

for (const count of [2, 8, 16, 32, 40, 48]) {
  test(count + ' synthetic identities, one driver and one passenger slot', () => {
    const world = new World();
    const clients = Array.from({ length: count }, (_, i) => world.connect('p' + i));
    for (const [i, client] of clients.entries()) {
      assert.equal(
        client.act(1, 'enter', i % 2 ? 'passenger' : 'driver'),
        i < 2 ? 'ok' : 'occupied',
      );
    }
    assert.equal(world.snapshot().players.length, count);
    for (const client of clients) client.disconnect();
    assert.deepEqual(world.snapshot().vehicles, [
      { id: 'vehicle-1', x: 0, driver: null, passenger: null },
    ]);
    assert.equal(world.snapshot().players.length, 0);
  });
}
