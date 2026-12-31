// Shared preconditions for the single-file native Apply session.
import fs from 'node:fs';
import path from 'node:path';

export class PilotError extends Error {}

export function check(ok, reason) {
  if (!ok) throw new PilotError(reason);
}

export function local(folder) {
  check(typeof folder === 'string' && /^[A-Za-z]:[\\/]/.test(folder), 'Expected an absolute local folder.');
  const real = fs.realpathSync.native(folder);
  check(path.relative(real, folder) === '' && fs.statSync(real).isDirectory(), 'Unverified local folder.');
  return real;
}

export function snapshot(file) {
  const stat = fs.lstatSync(file, { bigint: true });
  check(
    stat.isFile() && stat.nlink === 1n && path.relative(fs.realpathSync.native(file), file) === '',
    'Target must remain an unlinked regular file.',
  );
  return { device: stat.dev, inode: stat.ino, size: stat.size, modified: stat.mtimeNs };
}
