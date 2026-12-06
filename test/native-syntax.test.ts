import { expect, it } from 'vitest';
import { nativeSyntaxIssues } from '../scripts/NativeSyntax.ts';

it.each([
  'enum Value { One }',
  'class Value { constructor(readonly value:number) {} }',
  'namespace Value { export const one=1; }',
  'import Value = require("value");',
  'export = Value;',
  'const value=<number>input;',
])('rejects syntax requiring TypeScript generation: %s', (source: string) => {
  expect(nativeSyntaxIssues('sample.ts', source).length).toBeGreaterThan(0);
});

it('accepts erasable declarations and type-only namespaces', () => {
  expect(
    nativeSyntaxIssues(
      'sample.ts',
      'import type {Value} from "./value.ts"; interface Row { value:number } type Rows=Row[]; const value=input as number; namespace Types { export type Row=number[]; }',
    ),
  ).toEqual([]);
});
