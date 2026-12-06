import { readFileSync } from 'node:fs';
import { relative, resolve } from 'node:path';
import { nativeSyntaxIssues } from './NativeSyntax.ts';
import { repository } from './package-consumer.ts';
import { typescriptFiles } from './source-quality.ts';

// The library keeps its tsc build. These source files run through native Node
// or Vitest, and their dependency imports must not require TypeScript transforms.
const files = [
  ...typescriptFiles(resolve(repository, 'scripts')),
  ...typescriptFiles(resolve(repository, 'test')),
  resolve(repository, 'vitest.config.ts'),
  resolve(repository, 'vitest.fast.config.ts'),
];
const issues = files.flatMap((file) =>
  nativeSyntaxIssues(file, readFileSync(file, 'utf8')).map(
    (issue) => `${relative(repository, file)}:${issue.line}: ${issue.syntax}`,
  ),
);
if (issues.length !== 0) {
  throw new Error(issues.join('\n'));
}
console.log(`Native TypeScript syntax passed: ${files.length} tooling, fixture and test modules`);
