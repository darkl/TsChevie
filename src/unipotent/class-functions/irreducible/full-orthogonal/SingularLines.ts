import { q, type LaurentPolynomial } from '../../../../algebra/LaurentPolynomial.js';
import { Rational } from '../../../../algebra/Rational.js';
import { OrthogonalCharacterTerms } from '../orthogonal/OrthogonalCharacterTerms.js';
import { expressionPower } from '../../symbolic/SymbolicElementArithmetic.js';
import type {
  OrthogonalCharacterTerm,
  OrthogonalCharacterCore,
} from '../orthogonal/OrthogonalCharacterTypes.js';
import { symbolicConstant } from '../../symbolic/SymbolicElements.js';
import type { EvenFieldData } from './OuterTypes.js';
import { markedSymbol } from '../orthogonal/OrthogonalPairedExpansion.js';

export type LineRow = 'reflection' | 'standard';

// The two nonconstant constituents of the singular-line permutation module.
// In D4 two further rows of the same degree have fork labels.
export function lineRow(core: OrthogonalCharacterCore): LineRow | undefined {
  const n = core.rank;
  if (n < 3) return undefined;
  const [a, b] = markedSymbol(core).rows;
  const nonsplit = core.form === 'nonsplit';
  const same = (row: readonly number[], expected: readonly number[]) =>
    row.length === expected.length && row.every((v, i) => v === expected[i]);
  if (same(a, nonsplit ? [1, n - 1] : [n - 1]) && same(b, nonsplit ? [] : [1])) {
    return 'standard';
  }
  if (same(a, nonsplit ? [0, 1, n] : [1, n]) && same(b, nonsplit ? [1] : [0, 1])) {
    return 'reflection';
  }
  return undefined;
}

// See docs/outer-orthogonal-traces.md. The polar radical of the kernel
// has nonzero quadratic form exactly when there is a cyclic two-block.
function fixedTrace(data: EvenFieldData, sign: 1 | -1): LaurentPolynomial {
  const { fixed } = data.parameter;
  let dim = 0,
    planes = 0,
    mark = 1;
  if (fixed === 'reflection') {
    dim = 2 * data.fixedRank - 1;
    mark = 0;
  } else if (fixed === 'regular') {
    dim = 1;
    if (data.fixedRank === 1) mark = 0;
  } else {
    for (const b of fixed) {
      dim += 1 + Number(b.kind === 'paired');
      if (b.length === 1) {
        planes++;
        mark *= 1 - 2 * Number(b.form === 'nonsplit');
      } else if (b.kind === 'cyclic' && b.length === 2) {
        mark = 0;
      }
    }
  }
  return q
    .pow(dim - 1)
    .sub(1)
    .divExact(q.mul(sign).sub(1))
    .add(q.pow(dim - planes - 1).mul(mark));
}

// Raw twisted induction from one signed singleton with trivial residual.
// The split case counts stable singular lines. For a negative singleton
// use the opposite line relation and the unitary Green average at −q.
function lineAverage(
  data: EvenFieldData,
  sign: 1 | -1,
  terms?: OrthogonalCharacterTerms,
  extension: 1 | -1 = 1,
): LaurentPolynomial {
  const weight = new Rational(sign * extension);
  let value = fixedTrace(data, sign);
  terms?.add([symbolicConstant(1).expression], value, weight);
  for (const c of data.parameter.cycles) {
    if (c.sign !== sign || c.length !== 1) continue;
    const t = q.mul(sign);
    const lines = t
      .pow(c.unipotentPartition?.length ?? c.multiplicity)
      .sub(1)
      .divExact(t.sub(1));
    value = value.add(lines.mul(2));
    for (const power of [1, -1]) {
      terms?.add([expressionPower(c.element.expression, power)], lines, weight);
    }
  }
  return value;
}

/** The two extensions realized on the singular lines, and their marked torus relatives. */
export function outerLineTerms(
  data: EvenFieldData,
  extension: 1 | -1,
  budget: number,
  selection: LineRow | 1 | -1,
): readonly OrthogonalCharacterTerm[] {
  const terms = new OrthogonalCharacterTerms();
  if (typeof selection === 'number') {
    lineAverage(data, selection, terms, extension);
  } else {
    const standard = selection === 'standard';
    const plus = lineAverage(data, 1);
    const minus = lineAverage(data, -1);
    const numerator = standard ? plus.add(minus).sub(2) : plus.sub(minus);
    terms.add([], numerator, new Rational(extension, 2));
  }
  const result = terms.finish();
  if (result.length > budget) {
    throw new RangeError('Line character expansion exceeds maximumTerms');
  }
  return result;
}
