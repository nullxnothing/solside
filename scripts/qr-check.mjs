import { spawnSync } from 'node:child_process';
import { FixtureEconomy } from '../packages/economy/fixture.mjs';

const ledger = new FixtureEconomy();
const result = spawnSync(process.platform === 'win32' ? 'py' : 'python3', ['tests/qr.py'], {
  input: ledger.provision('nova'),
  stdio: ['pipe', 'inherit', 'inherit'],
});
if (result.error) throw result.error;
process.exitCode = result.status ?? 1;
