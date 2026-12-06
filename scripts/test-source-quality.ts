import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { auditSourceQuality, publicTypeIssues, sourceIssues } from './source-quality.ts';

const badTypes = [
  'type Value = any;',
  'type Value = object;',
  'type Value = Object;',
  'type Value = Function;',
  'type Value = {};',
  'type Value = Record<string, any>;',
  'type Value = String;',
  'type Value = unknown;',
  'function helper(input = 0) { return input; }',
  'interface Value {}',
  'const values = Array(3).fill(0);',
  'const value = input as unknown as number;',
] as const;

for (const source of badTypes) {
  assert(sourceIssues('sample.ts', source).length > 0, source);
  assert(sourceIssues('sample.d.ts', source, false).length > 0, source);
}

const badStyle = [
  'if (ready) work();',
  'if (ready) { work(); } else wait();',
  'for (const value of values) use(value);',
  'for (;;) step();',
  'for (const key in value) use(key);',
  'while (ready) step();',
  'do step(); while (ready);',
  'const value = ready ? left : right;',
  'const choose = value => value ? left ? a : b : c;',
] as const;

for (const source of badStyle) {
  assert(sourceIssues('sample.ts', source).length > 0, source);
}

assert.deepEqual(
  sourceIssues(
    'sample.ts',
    `interface Metadata { readonly rank: number }
     const absolute = (value: number) => value < 0 ? -value : value;
     const matrix = Array<number>(3).fill(0);
     const frozen = Object.freeze({ rank: 2 });
     function parse(value: unknown): number {
       if (typeof value === 'number') { return value; }
       throw new TypeError('Expected a number');
     }
     function helper(value: number) { return value + 1; }
     const parsed: unknown = JSON.parse('1');`,
  ),
  [],
);

const consumer = await mkdtemp(join(tmpdir(), 'tschevie-quality-'));

try {
  await mkdir(join(consumer, 'src'));
  await writeFile(
    join(consumer, 'package.json'),
    JSON.stringify({ type: 'module', exports: { '.': { types: './dist/index.d.ts' } } }),
  );
  await writeFile(join(consumer, 'src/index.ts'), "export { Value } from './Value.js';\n");
  await writeFile(
    join(consumer, 'src/Value.ts'),
    'class Base { value(input = 0) { return input; } } export class Value extends Base {}',
  );
  const issues = publicTypeIssues(consumer).map((issue) => issue.rule);
  assert(issues.includes('explicit public parameter type'));
  assert(issues.includes('explicit public return type'));
  await writeFile(
    join(consumer, 'src/Value.ts'),
    `function helper(value: number) { return value + 1; }
     class Base { value(input: number = 0): number { return helper(input); } }
     export class Value extends Base {}`,
  );
  assert.deepEqual(publicTypeIssues(consumer), []);
  await writeFile(
    join(consumer, 'src/Value.ts'),
    `export class Value {
       parse(text: string): number { return JSON.parse(text); }
     }`,
  );
  assert(publicTypeIssues(consumer).some((issue) => issue.rule === 'precise inferred call result'));
  await writeFile(
    join(consumer, 'src/Value.ts'),
    `export class Value {
       parse(text: string): number {
         const input: unknown = JSON.parse(text);
         if (typeof input === 'number') { return input; }
         throw new TypeError('Expected a number');
       }
     }`,
  );
  assert.deepEqual(publicTypeIssues(consumer), []);
  await writeFile(
    join(consumer, 'src/Value.ts'),
    `export class Value {
       check(n: number, b: bigint, ready: boolean): boolean {
         if (n) { return true; }
         while (b) { b--; }
         for (; n; n--) { break; }
         do { n--; } while (n % 2);
         if (ready && n) { return true; }
         if (n || ready) { return true; }
         return !b;
       }
     }`,
  );
  assert.equal(
    publicTypeIssues(consumer).filter((issue) => issue.rule === 'explicit numeric comparison')
      .length,
    7,
  );
  await writeFile(
    join(consumer, 'src/Value.ts'),
    `export class Value {
       check(n: number, b: bigint, ready: boolean): boolean {
         if (n !== 0) { return true; }
         while (b !== 0n) { b--; }
         for (; n !== 0; n--) { break; }
         do { n--; } while (n % 2 !== 0);
         if (ready && n !== 0) { return true; }
         if (n !== 0 || ready) { return true; }
         return b === 0n;
       }
     }`,
  );
  assert.deepEqual(publicTypeIssues(consumer), []);
} finally {
  await rm(consumer, { recursive: true, force: true });
}

const repository = fileURLToPath(new URL('../', import.meta.url));
const result = auditSourceQuality(repository);
console.log(
  `Source quality passed: ${result.sources} source files, ${result.declarations} declaration files; public types, precise type regressions, explicit numeric comparisons and control-flow conventions verified`,
);
