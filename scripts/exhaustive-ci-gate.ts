import { execFileSync } from 'node:child_process';
import { appendFileSync, readFileSync } from 'node:fs';

/** @typedef {{before: string, after: string, ref: string, deleted: boolean}} PushEvent */
/** @typedef {{before_count: number, after_count: number, boundaries: number, should_run: boolean}} GateResult */

/**
 * Read the untyped GitHub event and require the fields used by this gate.
 * @returns {PushEvent}
 */
function readPushEvent() {
  const path = process.env.GITHUB_EVENT_PATH;
  if (path === undefined || path.length === 0) {
    throw new Error('GITHUB_EVENT_PATH must name the push event JSON');
  }

  /** @type {unknown} */
  const event: unknown = JSON.parse(readFileSync(path, 'utf8'));
  if (
    typeof event !== 'object' ||
    event === null ||
    !('ref' in event) ||
    event.ref !== 'refs/heads/main'
  ) {
    throw new Error('The push event must identify refs/heads/main');
  }

  let deleted = false;
  if ('deleted' in event) {
    if (typeof event.deleted !== 'boolean') {
      throw new Error('The push deletion flag must be boolean');
    }

    deleted = event.deleted;
  }

  if (
    !('before' in event) ||
    !('after' in event) ||
    typeof event.before !== 'string' ||
    typeof event.after !== 'string' ||
    !/^(?:[a-f0-9]{40}|[a-f0-9]{64})$/i.test(event.before) ||
    !/^(?:[a-f0-9]{40}|[a-f0-9]{64})$/i.test(event.after)
  ) {
    throw new Error('The push before and after fields must be full Git object IDs');
  }

  return { before: event.before, after: event.after, ref: event.ref, deleted };
}

/**
 * Execute Git directly: event values are validated object IDs, never shell commands.
 * @returns {string}
 */
function git(/** @type {string[]} */ args: (string[])) {
  return execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
}

/**
 * Count the complete main-line history of one commit, excluding merged side commits.
 * @returns {number}
 */
function firstParentCount(revision: string): number {
  const count = Number(git(['rev-list', '--first-parent', '--count', revision, '--']));
  if (!Number.isSafeInteger(count) || count < 1) {
    throw new Error('Git returned an invalid first-parent commit count');
  }

  return count;
}

/**
 * Decide once per push, even when a multi-commit push crosses several six-commit boundaries.
 * A new main branch starts at count zero. Deleted branches and non-main/non-push events skip.
 * Incomplete history or a non-forward main update fails instead of silently missing a boundary.
 * @returns {GateResult}
 */
function decide() {
  const skip = { before_count: 0, after_count: 0, boundaries: 0, should_run: false };
  if (process.env.GITHUB_EVENT_NAME !== 'push' || process.env.GITHUB_REF !== 'refs/heads/main') {
    return skip;
  }

  const event = readPushEvent();
  if (event.deleted || /^0+$/.test(event.after)) {
    return skip;
  }

  if (git(['rev-parse', '--is-shallow-repository']) !== 'false') {
    throw new Error('Exhaustive CI needs complete history; the checkout is shallow');
  }

  let before = 0;
  if (!/^0+$/.test(event.before)) {
    git(['merge-base', '--is-ancestor', event.before, event.after]);
    before = firstParentCount(event.before);
  }

  const after = firstParentCount(event.after);
  if (after < before) {
    throw new Error('The main first-parent history must advance');
  }

  const boundaries = Math.floor(after / 6) - Math.floor(before / 6);

  return {
    before_count: before,
    after_count: after,
    boundaries,
    should_run: boundaries > 0,
  };
}

const result = decide();
const output = process.env.GITHUB_OUTPUT;
if (output === undefined || output.length === 0) {
  throw new Error('GITHUB_OUTPUT must name the job output file');
}

appendFileSync(
  output,
  Object.entries(result)
    .map(([name, value]) => `${name}=${value}\n`)
    .join(''),
);
console.log(
  `First-parent main commits: ${result.before_count} -> ${result.after_count}; ` +
    `six-commit boundaries crossed: ${result.boundaries}; exhaustive: ${result.should_run}`,
);
