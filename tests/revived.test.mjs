import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdir, mkdtemp, readFile, rm, symlink, writeFile } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { tmpdir } from 'node:os';

test('ReVIved server is limited to a local two-seat test with no listing', async () => {
  const text = await readFile(new URL('../configs/revived-server.toml', import.meta.url), 'utf8');
  const settings = text.trim().split(/\r?\n/).map((line) => {
    const [name, value] = line.split(' = ');
    return [name, JSON.parse(value)];
  });
  assert.equal(new Set(settings.map(([k]) => k)).size, settings.length);
  assert.deepEqual(Object.fromEntries(settings), {
    name: 'Solside', lobby: 'local', bind: '127.0.0.1', port: 7777,
    max_players: 2, experimental_players: false, list_key_file: '',
  });
});

test('the launcher favourite and host use the same local server without selecting a game or save', async () => {
  const launcher = await readFile(new URL('../configs/launcher.toml', import.meta.url), 'utf8');
  const server = await readFile(new URL('../configs/revived-server.toml', import.meta.url), 'utf8');
  const host = server.match(/^bind = (.+)$/m)[1];
  const port = server.match(/^port = (.+)$/m)[1];
  const local = server.match(/^lobby = (.+)$/m)[1];
  const seats = server.match(/^max_players = (.+)$/m)[1];
  const name = server.match(/^name = (.+)$/m)[1];
  assert.deepEqual(launcher.trim().split(/\r?\n/).filter(Boolean), [
    'host = ' + host, 'port = ' + port, 'update_auto = false',
    '[[favourites]]', 'label = ' + name, 'host = ' + host, 'port = ' + port,
    '[hosting]', 'name = ' + name, 'bind = ' + host, 'port = ' + port,
    'lobby = ' + local, 'max_players = ' + seats,
  ]);
});

test('only graphics values from the two measured profiles are retained', async () => {
  const profile = JSON.parse(await readFile(new URL('../configs/graphics.json', import.meta.url)));
  assert.deepEqual(profile, {
    selected: 'quality',
    output: [1920, 1080],
    renderCap: 30,
    memoryBudgetMB: 4800,
    limitedResidency: true,
    textureRoomPercent: 50,
    profiles: {
      quality: { dlss: 'quality', frameMultiplier: 6, fullscreen: true },
      performance: { dlss: 'performance', frameMultiplier: 5, fullscreen: false },
    },
  });
});

test('an untrusted package is rejected before extraction', { skip: process.platform !== 'win32' }, async (t) => {
  const tmp = await mkdtemp(join(tmpdir(), 'solside-pin-'));
  t.after(() => rm(tmp, { recursive: true, force: true }));
  const dir = join(tmp, 'files');
  await mkdir(dir);
  const archive = join(dir, 'bad.zip');
  await writeFile(archive, Buffer.alloc(12839100));
  const reject = (path, message) => {
    const result = spawnSync('pwsh', ['-NoProfile', '-File', 'scripts/Install-ReVIved.ps1',
      '-Archive', path, '-VerifyOnly'], { encoding: 'utf8', timeout: 15000 });
    assert.equal(result.status, 1);
    assert.match(result.stderr, message);
  };
  reject(archive, /Release SHA-256 mismatch/);
  const alias = join(tmp, 'link');
  await symlink(dir, alias, 'junction');
  reject(join(alias, 'bad.zip'), /Linked path refused/);
  reject('\\\\localhost\\invalid-share\\bad.zip', /local fixed disk/);
});
