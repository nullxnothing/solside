import test from 'node:test';
import assert from 'node:assert/strict';
import { FixtureEconomy, bay } from '../packages/economy/fixture.mjs';

function setup() {
  let now = 0;
  const sim = new FixtureEconomy(() => now);
  sim.provision('rio');
  sim.provision('nova');
  return { sim, advance: () => (now += 30000) };
}
const transfer = { kind: 'send', to: 'rio', lamports: 150_000_000 };

test('account callbacks reuse one demo address, never a game credential', async () => {
  const { sim } = setup();
  const ids = await Promise.all(Array.from({ length: 4 }, async () => sim.provision('nova')));
  assert.deepEqual([...new Set(ids)], ['demo:nova']);
  assert.notEqual(ids[0], sim.provision('rio'));
  assert.throws(() => sim.provision(''));
  assert.throws(() => sim.provision('external'));
  assert.throws(() => sim.review('nova', 'x', { kind: 'game-event' }));
});
test('a reviewed fixture is immutable, scoped, time-limited and cancellable', () => {
  const { sim, advance } = setup();
  const view = sim.review('nova', 'first', transfer);
  assert.equal(view.sender, 'demo:nova');
  assert.equal(view.destination, 'demo:rio');
  assert.equal(view.total, 151_000_000);
  assert.throws(() => {
    view.result.amount = 200;
  });
  assert.throws(() => sim.confirm('rio', view));
  assert.throws(() => sim.confirm('nova', { ...view, total: 0 }));
  assert.throws(() => sim.review('nova', 'first', { ...transfer, lamports: 1 }), /conflict/);
  sim.cancel('nova', 'first');
  assert.equal(sim.confirm('nova', view), 'cancelled');
  const swap = sim.review('nova', 'quote', { kind: 'swap', lamports: 100_000_000, to: 'BAY' });
  advance();
  assert.equal(sim.confirm('nova', swap), 'expired');
  assert.equal(sim.balance('nova').lamports, 2_500_000_000);
});
test('duplicate callbacks after timeout settle once, including fees', () => {
  const { sim, advance } = setup();
  const view = sim.review('nova', 'payment', transfer);
  assert.equal(sim.confirm('nova', view), 'pending');
  assert.equal(sim.reconcile('nova', 'payment', 'timeout'), 'pending');
  advance();
  sim.provision('nova');
  assert.equal(sim.receipt('nova', 'payment').state, 'pending');
  assert.equal(sim.confirm('nova', sim.review('nova', 'payment', transfer)), 'pending');
  assert.throws(() => sim.cancel('nova', 'payment'));
  assert.equal(sim.reconcile('nova', 'payment', 'confirmed'), 'confirmed');
  assert.equal(sim.reconcile('nova', 'payment', 'confirmed'), 'confirmed');
  assert.equal(sim.balance('nova').lamports, 2_349_000_000);
  assert.equal(sim.balance('rio').lamports, 2_650_000_000);
});
test('failed, unavailable and already reserved funds are distinct', () => {
  const { sim } = setup();
  const withdraw = (id) =>
    sim.review('nova', id, { kind: 'withdraw', to: 'demo:external', lamports: 1_000_000_000 });
  const view = withdraw('one');
  sim.setAvailable('nova', false);
  assert.equal(sim.balance('nova'), null);
  assert.throws(() => sim.confirm('nova', view), /Unavailable/);
  sim.setAvailable('nova', true);
  sim.confirm('nova', view);
  sim.confirm('nova', withdraw('two'));
  assert.throws(() => sim.confirm('nova', withdraw('three')), /Insufficient/);
  assert.equal(sim.reconcile('nova', 'one', 'failed'), 'failed');
  assert.equal(sim.balance('nova').lamports, 2_500_000_000);
  assert.equal(sim.confirm('nova', withdraw('three')), 'pending');
  for (const amt of [-1, 0, 1.25, Infinity, Number.MAX_SAFE_INTEGER]) {
    assert.throws(() => sim.review('nova', 'bad', { ...transfer, lamports: amt }));
  }
  assert.throws(() => sim.review('nova', 'bad', { ...transfer, fee: 0 }));
  assert.throws(() => sim.review('nova', 'bad', { ...transfer, kind: 'withdraw', to: 'real' }));
});
test('the sample quote credits only fixture units and launch stays a draft', () => {
  const { sim } = setup();
  const swap = sim.review('rio', 'swap', { kind: 'swap', to: 'BAY', lamports: 100_000_000 });
  sim.confirm('rio', swap);
  sim.reconcile('rio', 'swap', 'confirmed');
  assert.deepEqual(sim.balance('rio'), { lamports: 2_399_000_000, bay: 480 });
  const launch = sim.review('rio', 'draft', { kind: 'launch', lamports: 0, to: 'BAY' });
  assert.deepEqual(launch.result.draft, bay);
  assert.equal(launch.result.draft.rewards, null);
  assert.equal(sim.receipt('rio', 'draft').state, 'review');
});
