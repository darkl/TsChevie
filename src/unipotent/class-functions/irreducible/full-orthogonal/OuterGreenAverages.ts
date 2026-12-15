import { ONE, ZERO, q, type LaurentPolynomial } from '../../../../algebra/LaurentPolynomial.js';
import { Rational } from '../../../../algebra/Rational.js';
import type { ValuePolynomial } from '../../../../algebra/RationalLaurentPolynomial.js';
import { polynomialCombination } from '../../../green/GreenKernel.js';
import type { EigenvalueExpression } from '../../symbolic/ExpressionTypes.js';
import { expressionKey } from '../../symbolic/SymbolicElementArithmetic.js';
import type { RelativeSignedCycle } from '../../symbolic/signed-cycles/SignedBlockMatching.js';
import { valueProduct } from '../even-symplectic/EvenPolynomials.js';
import { signedTerms } from '../ClassicalSymbolExpansion.js';
import { OrthogonalCharacterTerms } from '../orthogonal/OrthogonalCharacterTerms.js';
import { fixedLineTraces, type LineRow } from './SingularLines.js';
import type { EvenFieldData } from './OuterTypes.js';

type WeylRow = 'trivial' | LineRow;

function statistics(cycles: readonly RelativeSignedCycle[]) {
  let positive = 0,
    negative = 0,
    determinant = 1;
  for (const c of cycles) {
    if (c.length === 1) {
      if (c.sign === 1) {
        positive++;
      } else {
        negative++;
      }
    }
    determinant *= (-1) ** (c.length - 1) * c.sign;
  }
  return { positive, negative, determinant };
}

/** Twisted Weyl coefficients in the positive-at-a-symmetry convention. */
export function twistedWeight(
  cycles: readonly RelativeSignedCycle[],
  row: WeylRow,
  dual: boolean,
): number {
  const { positive, negative, determinant } = statistics(cycles);
  let trace = 1;
  if (row === 'reflection') {
    trace = positive - negative;
  }
  if (row === 'standard') {
    trace = positive + negative - 1;
  }
  if (dual) {
    return determinant * trace;
  }
  return trace;
}

function cycleKey(cycles: readonly RelativeSignedCycle[]): string {
  return cycles
    .map((c) => c.length * c.sign)
    .sort((a, b) => a - b)
    .join(',');
}

interface Pivot {
  readonly key: string;
  readonly weights: Map<string, Rational>;
  readonly trace: ValuePolynomial;
}

interface Request {
  readonly argument: readonly EigenvalueExpression[];
  readonly weights: Map<string, ValuePolynomial>;
}

function difference(a: ValuePolynomial, b: ValuePolynomial, scale: Rational): ValuePolynomial {
  return polynomialCombination([
    [a, 1],
    [b, scale.neg()],
  ]);
}

// Evaluate this fixed primary before averaging over dual Weyl types.
// See the descent, plane congruence and extension argument in the guide.
export function cyclicPlaneTrace(
  data: EvenFieldData,
): ((cycles: readonly RelativeSignedCycle[]) => LaurentPolynomial) | undefined {
  const { fixed } = data.parameter;
  if (
    data.shape !== 'other' ||
    typeof fixed === 'string' ||
    fixed.length !== 2 ||
    !fixed.some((c) => c.kind === 'cyclic')
  ) {
    return undefined;
  }
  const plane = fixed.find((c) => c.kind === 'paired' && c.length === 1);
  if (!plane) {
    return undefined;
  }
  return (cycles) => {
    const { positive, negative } = statistics(cycles);
    if (plane.form === 'split') {
      return q.mul(2 * positive - 1).add(1);
    }
    return q.mul(1 - 2 * negative).add(1);
  };
}

// Shorten a long cyclic chain alongside two cyclic two-blocks.
// The short Witt product survives above folded rank three. At rank
// three the two plane signs occur equally often in line descent.
function shortPairTrace(
  data: EvenFieldData,
  cycles: readonly RelativeSignedCycle[],
): LaurentPolynomial | undefined {
  const { fixed } = data.parameter;
  if (typeof fixed === 'string' || fixed.length !== 3 || fixed.some((c) => c.kind !== 'cyclic')) {
    return undefined;
  }
  const pair = fixed.filter((c) => c.length === 2);
  if (pair.length !== 2) {
    return undefined;
  }
  const { positive, negative } = statistics(cycles);
  const rank = data.fixedRank - 1;
  const steps = Math.min(positive, rank - 3);
  const remaining = rank - steps;
  if (remaining > 3 && !cycles.some((c) => c.sign === 1 && c.length === remaining)) {
    return undefined;
  }
  const a = positive - steps;
  const signed = a - negative;
  const doubles = cycles.reduce((sum, c) => sum + Number(c.length === 2) * c.sign, 0);
  const quadratic = (signed ** 2 - a - negative) / 2 + doubles;
  // Terminal column from the five independent equations, or the
  // full positive cycle (constant one). Sum the plane traces above it.
  let planeSum = steps * (1 - 2 * negative);
  if (pair[0].form === pair[1].form) {
    planeSum = steps * (a + positive - 2);
  }
  return q
    .pow(2)
    .mul(quadratic + planeSum)
    .add(q.mul(positive - negative))
    .add(1);
}

interface Reduction {
  readonly known: Map<string, LaurentPolynomial>;
  readonly basis: Pivot[];
}

// Eliminate in the five known averages, functionals on Q_w(u) including 1/z_w.
function pivots(data: EvenFieldData, budget: number): Reduction {
  const known = new Map<string, LaurentPolynomial>();
  const rank = data.fixedRank - 1;
  const traces = fixedLineTraces(data);
  const values: ValuePolynomial[] = [ONE, ZERO, traces.positive, traces.negative, traces.steinberg];
  const rows = values.map(() => new Map<string, Rational>());
  const basis: Pivot[] = [];
  let count = 0;
  for (const { cycles, weight } of signedTerms([[rank], []], 0, -1)) {
    if (++count > budget) {
      throw new RangeError('Twisted Green averages exceed maximumTerms');
    }
    const key = cycleKey(cycles);
    const { positive, negative, determinant } = statistics(cycles);
    const vector = [1, determinant, 2 * positive, 2 * negative, 2 * positive * determinant];
    const trace = shortPairTrace(data, cycles);
    if (trace) {
      known.set(key, trace);
      rows.forEach((_, i) => {
        values[i] = difference(values[i], trace, weight.mul(vector[i]));
      });
    } else {
      rows.forEach((r, i) => r.set(key, weight.mul(vector[i])));
    }
  }
  for (const [i, weights] of rows.entries()) {
    let trace: ValuePolynomial = values[i];
    for (const pivot of basis) {
      const scale = weights.get(pivot.key)!;
      if (scale.equals(0)) {
        continue;
      }
      for (const [key, x] of pivot.weights) {
        weights.set(key, weights.get(key)!.sub(x.mul(scale)));
      }
      trace = difference(trace, pivot.trace, scale);
    }
    const lead = [...weights].find(([, x]) => !x.equals(0));
    if (!lead) {
      if (!trace.isZero) {
        throw new Error('Inconsistent twisted Green averages');
      }
      continue;
    }
    const [key, scale] = lead;
    for (const [k, x] of weights) {
      weights.set(k, x.div(scale));
    }
    basis.push({
      key,
      weights,
      trace: polynomialCombination([[trace, new Rational(1).div(scale)]]),
    });
  }
  return { known, basis };
}

/**
 * A fixed primary away from a symmetry or a cyclic block. Keep each
 * character argument separate until its entire torus functional is known.
 */
export class OuterGreenAverages {
  readonly #reduction: Reduction;
  readonly #requests = new Map<string, Request>();

  constructor(data: EvenFieldData, budget: number) {
    this.#reduction = pivots(data, budget);
  }

  /** Add one weighted torus allocation to its formal argument. */
  add(
    argument: readonly EigenvalueExpression[],
    cycles: readonly RelativeSignedCycle[],
    coefficient: LaurentPolynomial,
    weight: Rational,
  ): void {
    const id = JSON.stringify(argument.map(expressionKey));
    const request = this.#requests.get(id) ?? {
      argument,
      weights: new Map<string, ValuePolynomial>(),
    };
    const key = cycleKey(cycles);
    request.weights.set(
      key,
      difference(request.weights.get(key) ?? ZERO, coefficient, weight.neg()),
    );
    this.#requests.set(id, request);
  }

  /** Reject any part of a request not certified by the known averages. */
  collect(terms: OrthogonalCharacterTerms): void {
    for (const { argument, weights } of this.#requests.values()) {
      for (const [key, scale] of weights) {
        const trace = this.#reduction.known.get(key);
        if (trace) {
          terms.add(argument, valueProduct([trace, scale]), new Rational(1));
          weights.delete(key);
        }
      }
      for (const pivot of this.#reduction.basis) {
        const scale = weights.get(pivot.key);
        if (!scale || scale.isZero) {
          continue;
        }
        for (const [key, x] of pivot.weights) {
          if (!x.equals(0)) {
            weights.set(key, difference(weights.get(key) ?? ZERO, scale, x));
          }
        }
        terms.add(argument, valueProduct([pivot.trace, scale]), new Rational(1));
      }
      if ([...weights.values()].some((x) => !x.isZero)) {
        throw new RangeError('The requested twisted Green trace is outside the proved averages');
      }
    }
  }
}
