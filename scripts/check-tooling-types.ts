import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import ts from 'typescript';
import { repository } from './package-consumer.ts';
import {
  checkToolingDiagnostics,
  inferredToolingIssues,
  toolingTypeIssues,
} from './ToolingTypes.ts';

const config = ts.readConfigFile(join(repository, 'tsconfig.tools.json'), ts.sys.readFile);
assert.equal(config.error, undefined);
const parsed = ts.parseJsonConfigFileContent(config.config, ts.sys, repository);
assert.equal(parsed.errors.length, 0);
const program = ts.createProgram(parsed.fileNames, parsed.options);
checkToolingDiagnostics(program);
const issues = parsed.fileNames.flatMap((file) =>
  toolingTypeIssues(relative(repository, file), readFileSync(file, 'utf8')),
);
issues.push(
  ...inferredToolingIssues(program, parsed.fileNames).map((issue) => ({
    ...issue,
    file: relative(repository, issue.file),
  })),
);
if (issues.length !== 0) {
  throw new Error(issues.map((issue) => `${issue.file}:${issue.line}: ${issue.rule}`).join('\n'));
}
console.log(`Precise TypeScript tooling passed: ${parsed.fileNames.length} modules`);
