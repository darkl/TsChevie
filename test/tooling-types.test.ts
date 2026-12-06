import { expect, it } from 'vitest';
import { toolingTypeIssues } from '../scripts/ToolingTypes.ts';

it.each(['any', 'object', 'Object', '{}', 'Record<string, any>'])(
  'rejects a loose %s helper boundary',
  (type: string) => {
    expect(
      toolingTypeIssues('helper.ts', `function read(value:${type}):void {void value;}`),
    ).not.toEqual([]);
  },
);
it('rejects unchecked fixture suppressions while accepting exact named contracts', () => {
  expect(toolingTypeIssues('fixture.ts', '// @ts-ignore\nconst value=1;')).not.toEqual([]);
  expect(
    toolingTypeIssues(
      'fixture.ts',
      "interface Term {exponent:number;coordinate:string}\nfunction read(value:Term):string {return value.coordinate;}\nconst text='any object @ts-ignore';",
    ),
  ).toEqual([]);
  expect(
    toolingTypeIssues('helper.ts', '// @ts-expect-error hidden problem\nconst value=1;'),
  ).not.toEqual([]);
  expect(
    toolingTypeIssues(
      'test/package-declarations.ts',
      '// @ts-expect-error Negative installed API type test.\nconst value=1;',
    ),
  ).toEqual([]);
});
