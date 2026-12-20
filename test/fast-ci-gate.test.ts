import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { requiredFixture } from './fixtures/FixtureIO.ts';
import { isJsonObject, parseJson } from './fixtures/JsonValues.ts';

const script = fileURLToPath(new URL('../scripts/fast-ci-gate.ts', import.meta.url));
const workflow = readFileSync(new URL('../.github/workflows/ci.yml', import.meta.url), 'utf8');
const lanes = ['fast_checks', 'fast_unit', 'fast_installed'] as const;
const variables = ['FAST_CHECKS_RESULT', 'FAST_UNIT_RESULT', 'FAST_INSTALLED_RESULT'] as const;

function gate(results: readonly (string | undefined)[]) {
  const env = { ...process.env };
  for (let index = 0; index < variables.length; index++) {
    const value = results[index];
    const variable = variables[index];
    if (value === undefined) {
      delete env[variable];
    } else {
      env[variable] = value;
    }
  }

  return spawnSync(process.execPath, [script], { env, encoding: 'utf8' });
}

function job(name: string): string {
  const headers = [...workflow.matchAll(/^  ([a-z_]+):$/gm)];
  const index = headers.findIndex((header) => header[1] === name);
  const start = requiredFixture(headers[index]).index;
  let end = workflow.length;
  const next = headers[index + 1];
  if (next !== undefined) {
    end = next.index;
  }

  return workflow.slice(start, end);
}

describe('required hosted fast gate', () => {
  it('succeeds only after all three lanes pass', () => {
    const result = gate(['success', 'success', 'success']);
    expect(result.status, result.stderr).toBe(0);
    expect(result.stdout).toContain('All fast lanes passed');
  });

  for (let index = 0; index < lanes.length; index++) {
    it.each(['failure', 'cancelled', 'skipped', 'unknown', undefined] as const)(
      `rejects ${lanes[index]} result %s`,
      (state) => {
        const results: (string | undefined)[] = ['success', 'success', 'success'];
        results[index] = state;
        const result = gate(results);
        expect(result.status).not.toBe(0);
        expect(result.stderr).toContain(`${lanes[index]} did not succeed`);
      },
    );
  }

  it('retains fast as the required gate even if a dependency fails or skips', () => {
    const body = job('fast');
    expect(body).toContain('needs: [fast_checks, fast_unit, fast_installed]');
    expect(body).toContain('always()');
    expect(body).toContain("github.event_name != 'workflow_dispatch' || inputs.suite == 'fast'");
    expect(body).toContain('run: node scripts/fast-ci-gate.ts');
    for (let index = 0; index < lanes.length; index++) {
      expect(body).toContain(variables[index] + ': ${{ needs.' + lanes[index] + '.result }}');
    }
  });

  it('keeps the npm cache on install jobs and disables automatic caching on the gates', () => {
    for (const name of [...lanes, 'exhaustive']) {
      expect(job(name)).toContain('cache: npm');
    }
    for (const name of ['fast', 'exhaustive_gate']) {
      expect(job(name)).toContain('package-manager-cache: false');
      expect(job(name)).not.toContain('cache: npm');
    }
  });

  it('runs every existing fast stage with failures propagated', () => {
    const stages = [
      ['fast_checks', ['format:check', 'build', 'check:types', 'test:quality']],
      ['fast_unit', ['build', 'test:fast']],
      ['fast_installed', ['build', 'test:installed:fast']],
    ] as const;
    const manifest = parseJson(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
    if (
      !isJsonObject(manifest) ||
      !isJsonObject(manifest.scripts) ||
      typeof manifest.scripts['check:fast'] !== 'string'
    ) {
      throw new Error('The local fast command must list its validation stages');
    }

    const local = manifest.scripts['check:fast'].split(' && ');
    const hosted = [...new Set(stages.flatMap(([, commands]) => commands))];
    expect(hosted.map((command) => `npm run ${command}`)).toEqual(local);

    for (const [name, commands] of stages) {
      const body = job(name);
      expect(body).toContain('node-version-file: .node-version');
      expect(body).toContain('run: npm ci --ignore-scripts');
      expect(body).not.toContain('continue-on-error');
      expect(body).not.toContain('needs:');
      for (const command of commands) {
        expect(body).toContain(`run: npm run ${command}\n`);
      }
    }
  });

  it('runs the packed browser smoke only in the periodic exhaustive job', () => {
    const slow = job('exhaustive');
    expect(slow).toContain('node-version-file: .node-version');
    expect(slow).toContain('uses: browser-actions/setup-chrome@v2');
    expect(slow).toContain('id: chromium');
    expect(slow).toContain('chrome-version: stable');
    expect(slow).toContain('install-dependencies: true');
    expect(slow).toContain('BROWSER_BIN: ${{ steps.chromium.outputs.chrome-path }}');
    expect(slow).toContain("BROWSER_NO_SANDBOX: '1'");
    expect(slow).toContain('run: npm run test:browser');
    expect(slow).not.toContain('continue-on-error');
    expect(slow.indexOf('run: npm run check:full')).toBeLessThan(
      slow.indexOf('run: npm run test:browser'),
    );
    for (const name of [...lanes, 'fast', 'exhaustive_gate']) {
      expect(job(name)).not.toMatch(/test:browser|setup-chrome|BROWSER_BIN/);
    }
  });

  it('pins an explicit exhaustive request to its event SHA without changing cadence', () => {
    const slow = job('exhaustive');
    expect(slow).toContain('ref: ${{ github.sha }}');
    expect(slow).toContain(
      "github.event_name == 'workflow_dispatch' && inputs.suite == 'exhaustive'",
    );
    expect(slow).toContain("needs.exhaustive_gate.outputs.should_run == 'true'");
    expect(slow).toContain('timeout-minutes: 120');
    expect(job('exhaustive_gate')).toContain('node scripts/exhaustive-ci-gate.ts');
    expect(job('exhaustive_gate')).toContain("github.ref == 'refs/heads/main'");
    expect(job('exhaustive_gate')).not.toContain('browser');
    expect(workflow).not.toMatch(/^  (release|schedule):/m);
  });
});
