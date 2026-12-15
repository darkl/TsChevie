import { q, ZERO, type LaurentPolynomial } from '../../../../algebra/LaurentPolynomial.js';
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
import type { SymbolRows } from '../../../classical/characters/ClassicalSymbols.js';

export type LineRow = 'reflection' | 'standard';

function dualSymbol(rows: SymbolRows): SymbolRows {
  const top = Math.max(...rows.flat());
  const reverse = (row: readonly number[]) =>
    Array.from({ length: top + 1 }, (_, i) => i).filter((i) => !row.includes(top - i));
  return [reverse(rows[1]), reverse(rows[0])];
}

// The two nonconstant constituents of the singular-line permutation module.
// In D4 two further rows of the same degree have fork labels.
export function lineRow(core: OrthogonalCharacterCore, dual: boolean = false): LineRow | undefined {
  const n = core.rank;
  if (n < 3) {
    return undefined;
  }
  const rows = markedSymbol(core).rows;
  let [a, b] = rows;
  if (dual) {
    [a, b] = dualSymbol(rows);
  }
  if (a.length === b.length && a.at(-1)! < b.at(-1)!) {
    [a, b] = [b, a];
  }

  const same = (row: readonly number[], expected: readonly number[]) =>
    row.length === expected.length && row.every((v, i) => v === expected[i]);
  if (core.form === 'nonsplit') {
    if (same(a, [1, n - 1]) && b.length === 0) {
      return 'standard';
    }
    if (same(a, [0, 1, n]) && same(b, [1])) {
      return 'reflection';
    }
    return undefined;
  }
  if (same(a, [n - 1]) && same(b, [1])) {
    return 'standard';
  }
  if (same(a, [1, n]) && same(b, [0, 1])) {
    return 'reflection';
  }
  return undefined;
}

// See docs/outer-orthogonal-traces.md. The polar radical of the kernel
// has nonzero quadratic form exactly when there is a cyclic two-block.
export function fixedLineTraces(data: EvenFieldData): {
  readonly positive: LaurentPolynomial;
  readonly negative: LaurentPolynomial;
  readonly steinberg: LaurentPolynomial;
} {
  const { fixed } = data.parameter;
  let dim = 0,
    planes = 0,
    mark = 1;
  if (fixed === 'reflection') {
    dim = 2 * data.fixedRank - 1;
    mark = 0;
  } else if (fixed === 'regular') {
    dim = 1;
    if (data.fixedRank === 1) {
      mark = 0;
    }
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
  const count = (sign: 1 | -1) =>
    q
      .pow(dim - 1)
      .sub(1)
      .divExact(q.mul(sign).sub(1))
      .add(q.pow(dim - planes - 1).mul(mark));
  // On the perpendicular quotient of a singular fixed line, rank(u-1)
  // drops by two exactly on lines in im(u-1). The polar radical has
  // dimension dim - 2*planes, with one further equation for a cyclic 2.
  const rank = 2 * data.fixedRank - dim;
  let lines = ZERO;
  if (rank === 3) {
    lines = q
      .pow(dim - 2 * planes - Number(mark === 0))
      .sub(1)
      .divExact(q.sub(1));
  } else if (rank === 1) {
    lines = count(1);
  }
  return {
    positive: count(1),
    negative: count(-1),
    steinberg: lines.mul(q.pow((data.fixedRank - 2) ** 2)),
  };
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
  const traces = fixedLineTraces(data);
  let value = traces.positive;
  if (sign === -1) {
    value = traces.negative;
  }
  terms?.add([symbolicConstant(1).expression], value, weight);
  for (const c of data.parameter.cycles) {
    if (c.sign !== sign || c.length !== 1) {
      continue;
    }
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
    let numerator = plus.sub(minus);
    if (standard) {
      numerator = plus.add(minus).sub(2);
    }
    terms.add([], numerator, new Rational(extension, 2));
  }
  const result = terms.finish();
  if (result.length > budget) {
    throw new RangeError('Line character expansion exceeds maximumTerms');
  }
  return result;
}
