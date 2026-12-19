import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, symlink, rm, realpath, link } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { verifyIdentity } from '../apps/launcher/verify.mjs';

test('identity is pinned, links and existing data fail closed, no launch', async (t) => {
  const base = await realpath(await mkdtemp(join(tmpdir(), 'solside-')));
  t.after(() => rm(base, { recursive: true, force: true }));
  const [bin, profile, saves] = ['bin', 'profile', 'saves'].map((x) => join(base, x));
  for (const dir of [bin, profile, saves]) await mkdir(dir);
  const executable = join(bin, 'inert.txt');
  await writeFile(executable, 'fixture');
  const sha256 = createHash('sha256').update('fixture').digest('hex');
  const entry = { id: 'fixture', executable, sha256, profile, saves };
  assert.deepEqual(await verifyIdentity(entry, 'fixture'), {
    id: 'fixture',
    identityMatched: true,
    launchEnabled: false,
  });
  await assert.rejects(verifyIdentity(entry, 'other'), /matching/);
  await assert.rejects(verifyIdentity({ ...entry, sha256: '0'.repeat(64) }, entry.id), /mismatch/);
  await assert.rejects(verifyIdentity({ ...entry, saves: profile }, entry.id), /separate/);
  const alias = join(base, 'alias');
  await symlink(bin, alias, 'junction');
  await assert.rejects(
    verifyIdentity({ ...entry, executable: join(alias, 'inert.txt') }, entry.id),
    /Linked/,
  );
  await writeFile(join(saves, 'old'), 'keep');
  await assert.rejects(verifyIdentity(entry, entry.id), /empty/);
  await link(executable, join(bin, 'other'));
  await assert.rejects(verifyIdentity(entry, entry.id), /shared/);
});
