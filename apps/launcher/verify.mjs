// Read-only identity check. Matching a digest is never permission to launch.
import { createHash } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { lstat, realpath, readdir } from 'node:fs/promises';
import { dirname, isAbsolute, normalize, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

async function inspect(path, directory) {
  if (!isAbsolute(path) || path !== normalize(path) || /^(?:\\\\|\/\/)/.test(path))
    throw Error('An exact local path is required');
  let current = path;
  while (true) {
    const stat = await lstat(current);
    if (stat.isSymbolicLink() || (current !== path && !stat.isDirectory()))
      throw Error('Linked path refused');
    if (current === path && (directory ? !stat.isDirectory() : !stat.isFile() || stat.nlink !== 1))
      throw Error('Unexpected file type or shared executable');
    if (dirname(current) === current) break;
    current = dirname(current);
  }
  if ((await realpath(path)) !== path) throw Error('Ambiguous runtime path');
}

export async function verifyIdentity(manifest, expectedId) {
  if (!expectedId || expectedId !== manifest?.id) throw Error('No matching runtime selected');
  const { executable, sha256, profile, saves } = manifest;
  if (!/^[0-9a-f]{64}$/i.test(sha256)) throw Error('Missing digest');
  await inspect(executable, false);
  for (const dir of [profile, saves]) {
    await inspect(dir, true);
    if ((await readdir(dir)).length) throw Error('Expected an empty test directory');
  }
  const paths = [dirname(executable), profile, saves].map((p) => p.toLowerCase() + sep);
  if (paths.some((p, i) => paths.some((q, j) => i !== j && p.startsWith(q))))
    throw Error('Use separate, non-overlapping directories');
  const hash = createHash('sha256');
  for await (const data of createReadStream(executable)) hash.update(data);
  if (hash.digest('hex') !== sha256.toLowerCase()) throw Error('Executable mismatch');
  return { id: expectedId, identityMatched: true, launchEnabled: false };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { readFile } = await import('node:fs/promises');
  try {
    if (!process.argv[2] || !process.argv[3]) throw Error('Provide a manifest and expected ID');
    const manifest = JSON.parse(await readFile(process.argv[2], 'utf8'));
    console.log(await verifyIdentity(manifest, process.argv[3]));
  } catch (error) {
    console.error('Preflight blocked.', error.code ?? error.message);
    process.exitCode = 1;
  }
}
