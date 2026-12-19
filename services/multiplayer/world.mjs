// A one-dimensional, deterministic ownership fixture. No assets, game hooks or network.
const validPosition = (x) => Number.isSafeInteger(x) && Math.abs(x) <= 10000;
const validId = (id) => typeof id === 'string' && /^[a-z][a-z0-9-]{0,31}$/.test(id);

export class World {
  #parked = new Map();
  #active = new Map();
  #car = { id: 'vehicle-1', x: 0, driver: null, passenger: null };
  #revision = 0;

  constructor(checkpoint) {
    if (!checkpoint) return;
    const { revision, carX, characters } = checkpoint;
    if (
      !Number.isSafeInteger(revision) ||
      revision < 0 ||
      !validPosition(carX) ||
      !Array.isArray(characters)
    )
      throw Error('Bad checkpoint');
    this.#revision = revision;
    this.#car.x = carX;
    for (const [id, x] of characters) {
      if (!validId(id) || this.#parked.has(id) || !validPosition(x)) throw Error('Bad character');
      this.#parked.set(id, x);
    }
  }

  snapshot() {
    return {
      revision: this.#revision,
      players: Array.from(this.#active.keys(), (id) => ({ id, x: this.#parked.get(id) })),
      vehicles: [{ ...this.#car }],
    };
  }

  checkpoint() {
    // Session leases and occupied seats never survive a restart.
    return { revision: this.#revision, carX: this.#car.x, characters: [...this.#parked] };
  }

  connect(id) {
    if (!validId(id) || this.#active.has(id)) throw Error('Invalid or active character');
    const lease = Symbol();
    this.#active.set(id, lease);
    if (!this.#parked.has(id)) this.#parked.set(id, 0);
    this.#revision++;
    let last = 0;
    return {
      disconnect: () => {
        if (this.#active.get(id) !== lease) return false;
        this.#leave(id);
        this.#active.delete(id);
        this.#revision++;
        return true;
      },
      act: (sequence, action, value) => {
        if (this.#active.get(id) !== lease) return 'disconnected';
        if (sequence !== last + 1) return 'sequence';
        last = sequence;
        const error = this.#apply(id, action, value);
        if (error) return error;
        this.#revision++;
        return 'ok';
      },
    };
  }

  #leave(id) {
    const car = this.#car;
    if (car.driver === id) {
      car.driver = car.passenger;
      car.passenger = null;
    } else if (car.passenger === id) car.passenger = null;
    else return 'on foot';
  }

  #apply(id, action, value) {
    const car = this.#car;
    const seated = car.driver === id || car.passenger === id;
    switch (action) {
      case 'enter':
        if (seated || !['driver', 'passenger'].includes(value)) return 'invalid seat';
        if (car[value]) return 'occupied';
        if (Math.abs(this.#parked.get(id) - car.x) > 1) return 'too far';
        car[value] = id;
        this.#parked.set(id, car.x);
        break;
      case 'exit':
        return this.#leave(id);
      case 'swap':
        if (car.driver !== id || !car.passenger) return 'cannot transfer';
        [car.driver, car.passenger] = [car.passenger, car.driver];
        break;
      case 'move':
        if (seated && car.driver !== id) return 'passenger';
        if (!Number.isInteger(value) || Math.abs(value) > (seated ? 5 : 1))
          return 'invalid movement';
        const next = this.#parked.get(id) + value;
        if (!validPosition(next)) return 'out of bounds';
        if (seated) {
          car.x = next;
          if (car.passenger) this.#parked.set(car.passenger, next);
        }
        this.#parked.set(id, next);
        break;
      default:
        return 'unsupported';
    }
  }
}
