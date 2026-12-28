// Restricted readers for the seven MIT Chevie.jl tbl/weyl3d4.jl models.
import assert from 'node:assert/strict';
import { parseJson } from '../../test/fixtures/JsonValues.ts';
import { LaurentPolynomial } from '../../dist/algebra/LaurentPolynomial.js';
import {
  checkedHeckeSources,
  heckeLiteral,
  heckeIntegerRows,
  heckeIntegers,
  heckeStrings,
  type HeckeLiteralPolynomial,
} from './HeckeLiteralSource.ts';
import { heckeSourcePolynomial } from './HeckeSourceExpression.ts';

export const trialitySourceFile = 'src/tbl/weyl3d4.jl';
export const trialitySourceDigest =
  '06a38753fb977963e1b6ee0fe8993fa2dc00c101969af96fcdf738363a5b4287';
/** Sparse entry in a literal matrix; power refers to normalized v. */
export type TrialitySourceEntry = readonly [
  row: number,
  source: number,
  coefficient: number,
  power: number,
];
export interface TrialitySourceModel {
  readonly dimension: number;
  readonly generators: readonly (readonly TrialitySourceEntry[])[];
  readonly phi: readonly TrialitySourceEntry[];
}
export interface TrialitySource {
  readonly models: readonly TrialitySourceModel[];
  readonly normalized: readonly (readonly HeckeLiteralPolynomial[])[];
  readonly classWords: readonly (readonly number[])[];
  readonly rowBipartitions: readonly (readonly (readonly number[])[])[];
  readonly restrictions: readonly number[];
  readonly columnLabels: readonly string[];
}
function rows(matrix: string): readonly (readonly string[])[] {
  return matrix
    .split(';')
    .map((row) => row.trim())
    .filter((row) => row.length !== 0)
    .map((row) => row.split(/\s+/));
}
function entries(literal: string, dimension: number, phi: boolean): readonly TrialitySourceEntry[] {
  const matrix = rows(literal),
    result: TrialitySourceEntry[] = [];
  assert.equal(matrix.length, dimension);
  for (const [i, row] of matrix.entries()) {
    assert.equal(row.length, dimension);
    for (const [j, cell] of row.entries()) {
      const p = heckeSourcePolynomial(cell, ['v']);
      for (const { coefficient, powers } of p.terms) {
        const c = Number(coefficient.toBigInt()),
          power = powers[0]?.[1] ?? 0;
        assert(Number.isSafeInteger(c));
        assert(powers.length <= 1);
        if (phi) {
          assert.equal(power, 0);
          assert(c === 1 || c === -1);
        } else {
          assert([0, 1, 2].includes(power));
        }
        result.push([i, j, c, power]);
      }
    }
  }
  return result;
}
function polynomial(cell: string): HeckeLiteralPolynomial {
  const p = heckeSourcePolynomial(cell, ['q']);
  const terms = p.terms.map((t) => {
    assert(t.powers.length <= 1);
    const power = t.powers[0]?.[1] ?? 0;
    assert(power >= 0);
    return [power, t.coefficient.toBigInt()] as const;
  });
  const degree = terms.reduce((d, [e]) => Math.max(d, e), 0);
  const values = Array<bigint>(degree + 1).fill(0n);
  for (const [e, c] of terms) {
    values[e] = c;
  }
  const result = new LaurentPolynomial(values);
  return { coefficients: result.coefficients.map(String), valuation: result.valuation };
}
/** Verify the revision/digest, then read arithmetic and matrices without Julia execution. */
export async function trialitySource(checkout: string): Promise<TrialitySource> {
  const [source] = await checkedHeckeSources(checkout, [
    [trialitySourceFile, trialitySourceDigest],
  ]);
  const table = heckeLiteral(source, ':irreducibles=>');
  const normalized = rows(table.slice(1, -1)).map((row) => row.map(polynomial));
  assert.equal(normalized.length, 7);
  assert(normalized.every((row) => row.length === 7));
  const start = source.indexOf('chevieset("3D4",:HeckeRepresentation,');
  assert(start >= 0);
  const body = source.slice(start, source.indexOf('chevieset("3D4",:sparse_fakedegrees', start));
  const branches = [...body.matchAll(/(?:if|elseif)\s+i==(\d+)/g)];
  assert.equal(branches.length, 7);
  const dimensions = [1, 1, 2, 6, 4, 4, 8];
  const models = branches.map((branch, i) => {
    assert.equal(Number(branch[1]), i + 1);
    const block = body.slice(branch.index, branches[i + 1]?.index);
    const literal = heckeLiteral(block, 'gens=');
    const matrices = [...literal.matchAll(/\[([^\[\]]*)\]/g)];
    assert.equal(matrices.length, 4);
    const generators = matrices.map((m) => entries(m[1], dimensions[i], false));
    const phiLiteral = heckeLiteral(block, 'F=');
    const phi = entries(phiLiteral.slice(1, -1), dimensions[i], true);
    assert.equal(phi.length, dimensions[i]);
    assert.equal(new Set(phi.map((e) => e[0])).size, dimensions[i]);
    assert.equal(new Set(phi.map((e) => e[1])).size, dimensions[i]);
    return { dimension: dimensions[i], generators, phi };
  });
  const classWords = heckeIntegerRows(
    parseJson(heckeLiteral(source, ':classwords=>').replaceAll('Int[]', '[]')),
  ).map((w) => w.map((s) => s - 1));
  const labels = parseJson(heckeLiteral(source, ':charparams,').replaceAll('Int[]', '[]'));
  assert(Array.isArray(labels));
  const rowBipartitions = labels.map((p: unknown) => {
    const pair = heckeIntegerRows(p);
    assert.equal(pair.length, 2);
    return pair;
  });
  const restrictions = heckeIntegers(parseJson(heckeLiteral(source, ':charRestrictions=>'))).map(
    (i) => i - 1,
  );
  const columnLabels = heckeStrings(parseJson(heckeLiteral(source, ':classnames,')));
  assert([classWords, rowBipartitions, restrictions, columnLabels].every((a) => a.length === 7));
  return { models, normalized, classWords, rowBipartitions, restrictions, columnLabels };
}
