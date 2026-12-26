import { expect, it } from 'vitest';
import ts from 'typescript';
import { checkToolingDiagnostics, toolingTypeIssues } from '../scripts/ToolingTypes.ts';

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
      'test/package-declarations/Spin.contract.ts',
      '// @ts-expect-error Negative installed API type test.\nconst value=1;',
    ),
  ).toEqual([]);
  expect(
    toolingTypeIssues(
      'test/package-declarations/helper.ts',
      '// @ts-expect-error Outside the negative contracts.',
    ),
  ).not.toEqual([]);
});

function toolingProgram(text: string): ts.Program {
  const options: ts.CompilerOptions = {
    strict: true,
    noEmit: true,
    skipLibCheck: true,
    target: ts.ScriptTarget.ES2022,
    types: [],
  };
  const host = ts.createCompilerHost(options);
  const original = host.getSourceFile;
  host.getSourceFile = (
    file: string,
    version: ts.ScriptTarget | ts.CreateSourceFileOptions,
    onError?: (message: string) => void,
    shouldCreateNewSourceFile?: boolean,
  ): ts.SourceFile | undefined => {
    if (file === 'tooling-diagnostic.ts') {
      return ts.createSourceFile(file, text, ts.ScriptTarget.ES2022, true);
    }

    return original(file, version, onError, shouldCreateNewSourceFile);
  };
  return ts.createProgram(['tooling-diagnostic.ts'], options, host);
}

it('retains strict semantic, syntax and negative-type diagnostics in the shared compiler program', () => {
  expect(() => checkToolingDiagnostics(toolingProgram('const value: string = 3;'))).toThrow(
    /not assignable/,
  );
  expect(() => checkToolingDiagnostics(toolingProgram('const value: string = ;'))).toThrow(
    /Expression expected/,
  );
  expect(() =>
    checkToolingDiagnostics(
      toolingProgram('// @ts-expect-error unused directive\nconst value = 3;'),
    ),
  ).toThrow(/Unused.*expect-error/);
  expect(() =>
    checkToolingDiagnostics(toolingProgram('const value: string = "checked";')),
  ).not.toThrow();
});
