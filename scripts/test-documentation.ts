import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import ts from 'typescript';
import { requiredFixture } from '../test/fixtures/FixtureIO.ts';
import { auditDocumentation } from './documentation-audit.ts';
import { repository, run, withInstalledPackage } from './package-consumer.ts';
import { guideExamples } from './GuideExamples.ts';
import { readPackageManifest } from './PackageManifest.ts';

/** Compare source and installed hovers, run every documented example and check packaged links. */
export async function verifyInstalledDocumentation(consumer: string): Promise<void> {
  const source = auditDocumentation(repository, true);
  assert.deepEqual(auditDocumentation(repository), source, 'Build changed public JSDoc or exports');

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
  const declaration = requiredFixture(sf.statements.find(ts.isClassDeclaration));
  const constructor = requiredFixture(declaration.members.find(ts.isConstructorDeclaration));
  const doc = requiredFixture(ts.getJSDocCommentsAndTags(constructor).at(-1));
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

  const manifest = readPackageManifest(installed);
  const files = manifest.files.filter((file: string) => file.endsWith('.md'));
  let links = 0;
  // Package documentation must remain navigable after installation, without test/ or scripts/.
  for (const file of files) {
    const markdown = await readFile(join(installed, file), 'utf8');
    for (const match of markdown.matchAll(/\[[^\]]*\]\(([^)\s]+)\)/g)) {
      // CommonMark encloses URLs containing parentheses in angle brackets.
      if (/^<?[a-z]+:/i.test(match[1])) {
        continue;
      }

      const [path, fragment] = match[1].split('#');
      let target = join(installed, file);

      if (path) {
        target = resolve(installed, dirname(file), decodeURIComponent(path));
      }

      const contents = await readFile(target, 'utf8');
      if (fragment) {
        const slug = (heading: string) =>
          heading
            .toLowerCase()
            .replace(/[^\p{L}\p{N} _-]/gu, '')
            .replace(/ /g, '-');
        const headings = [...contents.matchAll(/^#{1,6}\s+(.+)$/gm)].map((m) => slug(m[1]));
        assert(
          headings.includes(decodeURIComponent(fragment)),
          `${file}: missing section ${match[1]}`,
        );
      }
      links++;
    }
  }
  const types = [];
  let examples = 0;
  for (const file of files) {
    const markdown = await readFile(join(installed, file), 'utf8');
    for (const { language, code, expected } of guideExamples(markdown, file)) {
      const name = join(consumer, `example-${++examples}`);
      await writeFile(name + '.mts', code);
      let runtime = name + '.mjs';
      if (language === 'ts') {
        runtime = name + '.mts';
      } else {
        await writeFile(runtime, code);
      }
      assert.equal(
        run(process.execPath, [runtime], { cwd: consumer }).trim(),
        expected,
        `${file}: example ${examples}`,
      );
      types.push(name + '.mts');
    }
  }

  // Each @example finishes with an expression and its expected value after //.
  // The preceding lines may declare local variables. Both expressions use the installed API.
  const imports =
    'goClassTypes, pgoClassTypes, evenOrthogonalOuterCuspidalSource, evenOrthogonalOuterSpringerData, symplecticGelfandGraevSelector, sp18GelfandGraevSelector, sp8GelfandGraevSelector, trialityPhi3SquaredToralCharacterExpression, trialityPhi6SquaredToralCharacterExpression, trialitySplitToralCharacterExpression, trialityNonsplitToralCharacterExpression, trialityCubicToralCharacterExpression, trialityNonsplitCubicToralCharacterExpression, projectiveSymplecticClassTypes, ProjectiveSymplecticClassCatalog, torusCharacterPresentation, cyclicTorusCharacterParameters, projectiveUnitaryClassTypes, ProjectiveUnitaryClassCatalog, projectiveLinearClassTypes, ProjectiveLinearClassCatalog, ProjectiveLinearJordanCatalog, specialLinearClassTypes, specialUnitaryClassTypes, unitaryClassTypes, evenOrthogonalClassTypes, oddOrthogonalClassTypes, symplecticClassTypes, SymplecticClassCatalog, schurElements, HeckeCharacterTable, heckeCharacterTable, KazhdanLusztigCells, KazhdanLusztigBasis, HeckeAlgebra, HeckeElement, MultivariateLaurentPolynomial, DeligneLusztigCharacter, deligneLusztigCharacter, deligneLusztigExpression, symbolicElement, symbolicConstant, symbolicFrobenius, deligneLusztigMixedValue, ExactUnipotentCharacters, ReeFrobenius, Rational, QuadraticNumber, CyclotomicNumber, CyclotomicHalfPolynomial, CyclotomicRadicalValue, LaurentPolynomial, Coxeter, bruhat, rootdatum, directProduct, spets, subspets, twistings, ss, orbit, centralizer, weylTransporter, rationalSemisimpleClasses, semisimpleClasses, mixedClasses, semisimpleTorusIntersection, Frobenius, greenTable, unipotentValues, unipotentClasses, unipotentCharacters, harishChandraInduction, harishChandraRestriction, lusztigInduction, lusztigRestriction, iccTable, cyclotomicUnipotentValues';
  const assertions = [];
  for (const record of source.documentation) {
    for (const example of record.examples) {
      const lines = requiredFixture(example).trim().split('\n');
      const last = requiredFixture(lines.pop());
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
    `Public documentation passed: ${Object.keys(source.exports).length} entry points, ${source.declarations} declarations, ${source.callables} callable declarations, ${examples} guide examples, ${assertions.length} JSDoc examples, ${links} local links; installed hovers, runtime output and strict types agree`,
  );
}

if (import.meta.main) {
  await withInstalledPackage(verifyInstalledDocumentation);
}
