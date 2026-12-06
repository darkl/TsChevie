import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { requiredFixture } from './fixtures/FixtureIO.ts';

const script = fileURLToPath(new URL('../scripts/exhaustive-ci-gate.ts', import.meta.url));
const zero = '0'.repeat(40);
let directory: string;
const revisions = new Map<number, string>();
const environment = {
  ...process.env,
  GIT_CONFIG_NOSYSTEM: '1',
  GIT_CONFIG_GLOBAL: '/dev/null',
  GIT_AUTHOR_NAME: 'Codex',
  GIT_AUTHOR_EMAIL: 'codex@openai.com',
  GIT_COMMITTER_NAME: 'Codex',
  GIT_COMMITTER_EMAIL: 'codex@openai.com',
};

function git(...args: string[]): string {
  const result = spawnSync('git', args, { cwd: directory, env: environment, encoding: 'utf8' });
  expect(result.status, result.stderr).toBe(0);

  return result.stdout.trim();
}

interface GateEvent {
  readonly before?: string;
  readonly after?: string;
  readonly ref?: string;
  readonly deleted?: boolean;
}

function gate(event: GateEvent, eventName: string = 'push', ref: string = 'refs/heads/main') {
  const eventPath = join(directory, 'event.json');
  const output = join(directory, 'output.txt');
  writeFileSync(eventPath, JSON.stringify(event));
  writeFileSync(output, '');
  const result = spawnSync(process.execPath, [script], {
    cwd: directory,
    env: {
      ...environment,
      GITHUB_EVENT_NAME: eventName,
      GITHUB_REF: ref,
      GITHUB_EVENT_PATH: eventPath,
      GITHUB_OUTPUT: output,
    },
    encoding: 'utf8',
  });

  return { ...result, output: readFileSync(output, 'utf8') };
}

function push(before: number, after: number): GateEvent {
  let beforeRevision = zero;
  if (before !== 0) {
    beforeRevision = revisions.get(before)!;
  }

  return { before: beforeRevision, after: revisions.get(after)!, ref: 'refs/heads/main' };
}

beforeAll(() => {
  directory = mkdtempSync(join(tmpdir(), 'tschevie-ci-gate-'));
  git('init', '--initial-branch=main');

  for (let count = 1; count <= 14; count++) {
    if (count === 6) {
      git('switch', '-c', 'side');
      git('commit', '--allow-empty', '-m', 'side one');
      git('commit', '--allow-empty', '-m', 'side two');
      git('switch', 'main');
      git('merge', '--no-ff', 'side', '-m', 'merge side');
    } else {
      git('commit', '--allow-empty', '-m', `main ${count}`);
    }

    revisions.set(count, git('rev-parse', 'HEAD'));
  }
});

afterAll(() => {
  if (directory !== undefined) {
    rmSync(directory, { recursive: true, force: true });
  }
});

describe('six-commit exhaustive CI gate in a synthetic first-parent history', () => {
  it.each([
    [5, 6, true],
    [9, 10, false],
    [11, 12, true],
    [5, 13, true],
    [6, 11, false],
    [12, 14, false],
    [0, 5, false],
    [0, 6, true],
  ] as const)('counts %i to %i: trigger=%s', (before, after, expected) => {
    const result = gate(push(before, after));
    expect(result.status, result.stderr).toBe(0);
    expect(result.output).toContain(`before_count=${before}\n`);
    expect(result.output).toContain(`after_count=${after}\n`);
    expect(result.output.match(/^should_run=/gm)).toHaveLength(1);
    expect(result.output).toContain(`should_run=${expected}\n`);
  });

  it('distinguishes first-parent boundaries from total reachable commits', () => {
    expect(git('rev-list', '--count', revisions.get(10)!)).toBe('12');
    expect(git('rev-list', '--first-parent', '--count', revisions.get(10)!)).toBe('10');
    expect(gate(push(9, 10)).output).toContain('should_run=false\n');
    expect(gate(push(11, 12)).output).toContain('should_run=true\n');
  });

  it.each([
    ['pull_request', 'refs/pull/1/merge'],
    ['push', 'refs/heads/topic'],
    ['push', 'refs/tags/v1'],
    ['workflow_dispatch', 'refs/heads/main'],
  ])('does not schedule an automatic run for %s on %s', (eventName, ref) => {
    const result = gate({}, eventName, ref);
    expect(result.status, result.stderr).toBe(0);
    expect(result.output).toContain('should_run=false\n');
  });

  it('skips deletion events without resolving a missing after revision', () => {
    const result = gate({ ...push(12, 14), deleted: true, after: zero });
    expect(result.status, result.stderr).toBe(0);
    expect(result.output).toContain('should_run=false\n');
  });

  it.each([
    ['before', '--all', /full Git object IDs/],
    ['after', 'f'.repeat(40), /valid commit|valid object|bad object/],
    ['ref', 'refs/heads/topic', /identify refs/],
  ] as const)('rejects invalid %s data', (field, value, message) => {
    const result = gate({ ...push(5, 6), [field]: value });
    expect(result.status).not.toBe(0);
    expect(result.output).not.toContain('should_run=true');
    expect(result.stderr).toMatch(message);
  });

  it('rejects a non-forward update', () => {
    const result = gate({
      ...push(12, 14),
      before: requiredFixture(revisions.get(14)),
      after: requiredFixture(revisions.get(12)),
    });
    expect(result.status).not.toBe(0);
    expect(result.output).not.toContain('should_run=true');
  });

  it('fails on incomplete shallow history rather than counting its boundary as a root', () => {
    const shallow = join(directory, '.git', 'shallow');
    writeFileSync(shallow, `${revisions.get(6)}\n`);
    try {
      const result = gate(push(9, 10));
      expect(result.status).not.toBe(0);
      expect(result.stderr).toMatch(/shallow/i);
    } finally {
      rmSync(shallow);
    }
  });
});
