// Test double only. No address accepted here is valid on a chain.
// All SOL amounts are integer lamports. BAY is an indivisible fixture token.
const valid = (s) => typeof s === 'string' && /^[a-z][a-z0-9-]{0,31}$/.test(s);
const amount = (n) => Number.isSafeInteger(n) && n > 0 && n <= 1_000_000_000;
const fee = 1_000_000;
export const bay = Object.freeze({
  name: 'Bay Drive',
  ticker: 'BAY',
  description: 'A draft for the local phone demo.',
  artwork: 'fixture:coupe',
  platform: 'pump.fun',
  rewards: null,
});

export class FixtureEconomy {
  #accounts = new Map();
  #requests = new Map();
  #held = new Map();
  #clock;

  constructor(clock = Date.now) {
    this.#clock = clock;
  }

  provision(account) {
    if (!valid(account) || account === 'external') throw Error('Invalid account');
    if (!this.#accounts.has(account)) {
      this.#accounts.set(account, {
        address: 'demo:' + account,
        lamports: 2_500_000_000,
        bay: 0,
        available: true,
      });
    }
    return this.#accounts.get(account).address;
  }
  #user(account) {
    const row = this.#accounts.get(account);
    if (!row) throw Error('Unknown account');
    return row;
  }
  balance(account) {
    const user = this.#user(account);
    return user.available ? { lamports: user.lamports, bay: user.bay } : null;
  }
  setAvailable(account, available) {
    this.#user(account).available = available === true;
  }

  review(account, id, request) {
    if (!valid(id) || !request || Object.getPrototypeOf(request) !== Object.prototype)
      throw Error('Invalid request');
    const { kind, lamports, to } = request;
    const sender = this.#user(account).address;
    let destination, result;
    switch (kind) {
      case 'send':
        if (!valid(to) || account === to || !amount(lamports)) throw Error('Invalid transfer');
        destination = this.#user(to).address;
        result = { asset: 'SOL', amount: lamports };
        break;
      case 'withdraw':
        if (to !== 'demo:external' || !amount(lamports)) throw Error('Fixture withdrawals only');
        destination = to;
        result = { asset: 'SOL', amount: lamports };
        break;
      case 'swap':
        if (lamports !== 100_000_000 || to !== bay.ticker) throw Error('No fixture quote');
        destination = 'fixture:swap';
        result = { asset: bay.ticker, amount: 480 };
        break;
      case 'launch':
        if (lamports !== 0 || to !== bay.ticker) throw Error('Only sample draft supported');
        destination = 'fixture:draft';
        result = { draft: bay };
        break;
      default:
        throw Error('Unsupported request');
    }
    // Limit the request shape. A caller may not supply an owner, price or fee.
    if (Object.keys(request).some((k) => !['kind', 'lamports', 'to'].includes(k)))
      throw Error('Unexpected field');
    const key = account + '/' + id;
    const params = {
      kind,
      sender,
      destination,
      asset: 'SOL',
      lamports,
      fee,
      total: lamports + fee,
      result,
    };
    const prior = this.#requests.get(key);
    if (prior) {
      if (JSON.stringify(params) !== prior.params) throw Error('Idempotency conflict');
      return prior.view;
    }
    const view = Object.freeze({
      ...params,
      id,
      result: Object.freeze(result),
      expires: this.#clock() + 30_000,
    });
    this.#requests.set(key, { params: JSON.stringify(params), view, state: 'review', to });
    return view;
  }

  #record(account, id) {
    if (!valid(account) || !valid(id)) throw Error('Invalid identity');
    const row = this.#requests.get(account + '/' + id);
    if (!row) throw Error('No matching review');
    return row;
  }
  receipt(account, id) {
    const { state, view } = this.#record(account, id);
    return { state, view };
  }
  cancel(account, id) {
    const row = this.#record(account, id);
    if (row.state !== 'review') throw Error('Cannot cancel');
    row.state = 'cancelled';
  }
  confirm(account, view) {
    const row = this.#record(account, view?.id);
    if (view !== row.view) throw Error('Review changed');
    if (row.state !== 'review') return row.state;
    if (this.#clock() >= view.expires) return (row.state = 'expired');
    const balance = this.balance(account);
    if (balance === null) throw Error('Unavailable');
    const held = this.#held.get(account) ?? 0;
    if (balance.lamports - held < view.total) throw Error('Insufficient balance');
    this.#held.set(account, held + view.total);
    return (row.state = 'pending');
  }

  // Only the fixture harness supplies outcomes. Timeout is never a failed receipt.
  reconcile(account, id, outcome) {
    const row = this.#record(account, id);
    if (row.state !== 'pending' || outcome === 'timeout') return row.state;
    if (!['confirmed', 'failed'].includes(outcome)) throw Error('Unknown outcome');
    const { total, kind, lamports, result } = row.view;
    if (outcome === 'confirmed') {
      const sender = this.#user(account);
      sender.lamports -= total;
      if (kind === 'send') this.#user(row.to).lamports += lamports;
      if (kind === 'swap') sender.bay += result.amount;
    }
    this.#held.set(account, this.#held.get(account) - total);
    return (row.state = outcome);
  }
}
