// One opt-in interactive review. No stored approval, automatic fallback or retry.
import { createInterface } from 'node:readline';
import { randomUUID } from 'node:crypto';
import { isDeepStrictEqual } from 'node:util';
import { PilotError } from './version-control-pilot.mjs';
import { openSvn } from './version-control-svn.mjs';
import { openLore } from './version-control-lore.mjs';

const noWrite = { readOnly: true, executed: false };
const refuse = (reason) => ({ ...noWrite, decision: 'refused', reason });
const cancel = () => ({ ...noWrite, decision: 'cancelled' });

async function next(lines) {
  const { value, done } = await lines.next();
  return done ? null : JSON.parse(value.replace(/^\uFEFF/, ''));
}

function eligible(scope) {
  return (
    scope.route === 'native' &&
    ['svn', 'lore'].includes(scope.provider) &&
    scope.client === scope.provider &&
    ['checkout', 'lock', 'add'].includes(scope.operation) &&
    scope.files.length === 1
  );
}

async function confirm(lines, preview) {
  const id = randomUUID();
  const issued = Date.now();
  process.stdout.write(JSON.stringify({ ...noWrite, decision: 'preview', id, preview }) + '\n');
  const reply = await next(lines);
  if (!reply || reply.decision === 'cancel') return null;
  if (
    reply.id !== id ||
    reply.decision !== 'approve' ||
    Object.keys(reply).length !== 3 ||
    !(Date.parse(reply.evidence?.observedAt) >= issued)
  )
    throw new PilotError('Expected explicit approval for this preview and a fresh observation.');
  return reply.evidence;
}

export async function applySession(review) {
  const reader = createInterface({ input: process.stdin, crlfDelay: Infinity });
  const lines = reader[Symbol.asyncIterator]();
  let pilot;
  try {
    const input = await next(lines);
    if (!input) return cancel();
    if (Object.hasOwn(input, 'approval')) return refuse('A previous approval cannot start an apply session.');
    const first = review(input, false);
    if (first.decision !== 'preview') return first;
    const { preview } = first;
    if (!eligible(preview)) return refuse('Apply supports one native SVN or Lore checkout, lock or addition.');
    const repository = input.evidence.repository;
    pilot = preview.provider === 'lore' ? openLore(preview, repository) : openSvn(preview, repository);
    const before = pilot.inspect();
    const evidence = await confirm(lines, { ...preview, repository, repositoryId: before.uuid });
    if (!evidence) return cancel();
    if (evidence.repository !== repository) return refuse('Repository changed.');
    const refreshed = { ...input, evidence, approval: { decision: 'approve', preview } };
    const checked = review(refreshed, true);
    if (checked.decision !== 'approved') return checked;
    if (!isDeepStrictEqual(before, pilot.inspect())) return refuse('File or repository changed during review.');
    return pilot.apply(before);
  } catch (error) {
    return refuse(
      error instanceof PilotError ? error.message : 'Could not verify the request or local provider state.',
    );
  } finally {
    reader.close();
    process.stdin.pause();
    pilot?.close?.();
  }
}
