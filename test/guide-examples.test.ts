import { expect, it } from 'vitest';
import { guideExamples } from '../scripts/GuideExamples.ts';

it('keeps a typed public-guide example executable with its exact expected output', () => {
  const examples = guideExamples(
    [
      '```ts',
      'import type { Rational } from "tschevie";',
      'const value: number = 2;',
      'console.log(value);',
      '```',
      '',
      '```text',
      '2',
      '```',
    ].join('\n'),
    'guide.md',
  );
  expect(examples).toHaveLength(1);
  expect(examples[0].language).toBe('ts');
  expect(examples[0].code).toContain('value: number = 2');
  expect(examples[0].expected).toBe('2');
  expect(Object.isFrozen(examples[0])).toBe(true);
});

it('preserves JavaScript examples and ignores nonexecutable fences', () => {
  const examples = guideExamples(
    [
      '```sh',
      'npm install tschevie',
      '```',
      '',
      '```js',
      'console.log("exact");',
      '```',
      '```text',
      'exact',
      '```',
    ].join('\n'),
    'guide.md',
  );
  expect(examples.map((e) => [e.language, e.expected])).toEqual([['js', 'exact']]);
});

it('requires expected output for both supported guide languages', () => {
  for (const language of ['js', 'ts']) {
    expect(() => guideExamples('```' + language + '\nconsole.log(2);\n```', 'missing.md')).toThrow(
      /missing.md: executable examples need an expected-output text fence/,
    );
  }
});
