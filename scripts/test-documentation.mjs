import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import ts from 'typescript';
import { auditDocumentation } from './documentation-audit.mjs';
import { repository, run, withInstalledPackage } from './package-consumer.mjs';

const source = auditDocumentation(repository, true);
assert.deepEqual(auditDocumentation(repository), source, 'Build changed public JSDoc or exports');

await withInstalledPackage(async (consumer) => {
  const installed = join(consumer, 'node_modules/tschevie');
  assert.deepEqual(
    auditDocumentation(installed),
    source,
    'Installed declaration hovers differ from source',
  );

  // Prove the gate rejects a missing constructor comment, rather than just counting exports.
  // Only the disposable installed copy is changed, and it is restored before examples run.
  const rational = join(installed, 'dist/algebra/Rational.d.ts');
  const original = await readFile(rational, 'utf8');
  const sf = ts.createSourceFile(rational, original, ts.ScriptTarget.Latest, true);
  const constructor = sf.statements
    .find(ts.isClassDeclaration)
    .members.find(ts.isConstructorDeclaration);
  const doc = constructor.jsDoc.at(-1);
  try {
    await writeFile(rational, original.slice(0, doc.getStart()) + original.slice(doc.end));
    assert.throws(
      () => auditDocumentation(installed),
      /Rational\.constructor/,
      'Missing constructor JSDoc must fail',
    );
  } finally {
    await writeFile(rational, original);
  }

  const files = [
    'README.md',
    'docs/green-values.md',
    'docs/root-data.md',
    'docs/green-algorithm.md',
    'docs/unipotent-data.md',
  ];
  const types = [];
  let examples = 0;
  for (const file of files) {
    const markdown = await readFile(join(installed, file), 'utf8');
    const fences = [...markdown.matchAll(/^```(\w*)\n([\s\S]*?)^```/gm)];
    for (let index = 0; index < fences.length; index++) {
      const [, language, code] = fences[index];
      if (language !== 'js') continue;
      const expected = fences[index + 1];
      assert.equal(
        expected?.[1],
        'text',
        `${file}: executable examples need an expected-output text fence`,
      );
      const name = join(consumer, `example-${++examples}`);
      await writeFile(name + '.mjs', code);
      await writeFile(name + '.mts', code);
      assert.equal(
        run(process.execPath, [name + '.mjs'], { cwd: consumer }).trim(),
        expected[2].trim(),
        `${file}: example ${examples}`,
      );
      types.push(name + '.mts');
    }
  }

  // Each @example finishes with an expression and its expected value after //.
  // The preceding lines may declare local variables. Both expressions use the installed API.
  const imports =
    'Rational, LaurentPolynomial, Coxeter, bruhat, rootdatum, Frobenius, greenTable, unipotentClasses, cyclotomicUnipotentValues';
  const assertions = [];
  for (const record of source.documentation) {
    for (const example of record.examples) {
      const lines = example.trim().split('\n');
      const last = lines.pop();
      const match = /^(.*);\s*\/\/\s*(.+)$/.exec(last);
      assert(match, `${record.label}: @example must end with expression; // expectedValue`);
      assertions.push(
        `{\n${lines.join('\n')}\nassert.deepEqual(${match[1]}, ${match[2]}, ${JSON.stringify(record.label)});\n}`,
      );
    }
  }
  const jsdoc = `import assert from 'node:assert/strict';\nimport {${imports}} from 'tschevie';\n${assertions.join('\n')}\n`;
  await writeFile(join(consumer, 'jsdoc.mjs'), jsdoc);
  await writeFile(join(consumer, 'jsdoc.mts'), jsdoc);
  run(process.execPath, [join(consumer, 'jsdoc.mjs')], { cwd: consumer });
  types.push(join(consumer, 'jsdoc.mts'));
  run(
    process.execPath,
    [
      join(repository, 'node_modules/typescript/bin/tsc'),
      '--strict',
      '--module',
      'NodeNext',
      '--target',
      'ES2022',
      '--skipLibCheck',
      '--noEmit',
      '--typeRoots',
      join(repository, 'node_modules/@types'),
      ...types,
    ],
    { cwd: consumer },
  );
  console.log(
    `Public documentation passed: ${Object.keys(source.exports).length} entry points, ${source.declarations} declarations, ${source.callables} callable declarations, ${examples} guide examples, ${assertions.length} JSDoc examples; installed hovers, runtime output and strict types agree`,
  );
});
