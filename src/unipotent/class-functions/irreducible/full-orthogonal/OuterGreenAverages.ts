import { ONE, q, ZERO, type LaurentPolynomial } from '../../../../algebra/LaurentPolynomial.js';
import { Rational } from '../../../../algebra/Rational.js';
import type { ValuePolynomial } from '../../../../algebra/RationalLaurentPolynomial.js';
import { polynomialCombination } from '../../../green/GreenKernel.js';
import type { EigenvalueExpression } from '../../symbolic/ExpressionTypes.js';
import { expressionKey } from '../../symbolic/SymbolicElementArithmetic.js';
import type { RelativeSignedCycle } from '../../symbolic/signed-cycles/SignedBlockMatching.js';
import { valueProduct } from '../even-symplectic/EvenPolynomials.js';
import { signedTerms } from '../ClassicalSymbolExpansion.js';
import { OrthogonalCharacterTerms } from '../orthogonal/OrthogonalCharacterTerms.js';
import { fixedLineTraces } from './SingularLines.js';
import type { EvenFieldData } from './OuterTypes.js';
import { outerCycleStatistics, outerCycleKey } from './OuterTorusWeights.js';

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

// Only the split C4 plus split identity four-space in O8+ is certified.
// The two fixed planes may both be anisotropic, since their sum is split.
// See the positive-three-cycle proof in docs/outer-orthogonal-traces.md.
function positiveThreeCycleEntry(data: EvenFieldData): LaurentPolynomial | undefined {
  const { fixed, cycles } = data.parameter;
  if (
    data.fixedRank !== 4 ||
    cycles.length !== 0 ||
    typeof fixed === 'string' ||
    fixed.length !== 3
  ) {
    return undefined;
  }
  const chain = fixed.find((b) => b.kind === 'cyclic');
  const planes = fixed.filter((b) => b.kind === 'paired' && b.length === 1);
  if (
    chain?.length !== 4 ||
    chain.form !== 'split' ||
    planes.length !== 2 ||
    planes[0].form !== planes[1].form
  ) {
    return undefined;
  }
  return q.pow(2).sub(1).pow(2);
}

// The five averages include 1/z_w. An individual certified entry has weight one.
function pivots(data: EvenFieldData, budget: number): Pivot[] {
  const rank = data.fixedRank - 1;
  const traces = fixedLineTraces(data);
  const values = [ONE, ZERO, traces.positive, traces.negative, traces.steinberg];
  const rows = values.map(() => new Map<string, Rational>());
  const basis: Pivot[] = [];
  let count = 0;
  for (const { cycles, weight } of signedTerms([[rank], []], 0, -1)) {
    if (++count > budget) {
      throw new RangeError('Twisted Green averages exceed maximumTerms');
    }
    const key = outerCycleKey(cycles);
    const { positive, negative, determinant } = outerCycleStatistics(cycles);
    const vector = [1, determinant, 2 * positive, 2 * negative, 2 * positive * determinant];
    rows.forEach((r, i) => r.set(key, weight.mul(vector[i])));
  }
  const positiveThree = positiveThreeCycleEntry(data);
  if (positiveThree) {
    values.push(positiveThree);
    rows.push(new Map([...rows[0].keys()].map((key) => [key, new Rational(key === '3' ? 1 : 0)])));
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
  return basis;
}

/**
 * A fixed primary with certified averages and individual entries. Keep each
 * character argument separate until its entire torus functional is known.
 */
export class OuterGreenAverages {
  readonly #basis: Pivot[];
  readonly #requests = new Map<string, Request>();

  constructor(data: EvenFieldData, budget: number) {
    this.#basis = pivots(data, budget);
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
    const key = outerCycleKey(cycles);
    request.weights.set(
      key,
      difference(request.weights.get(key) ?? ZERO, coefficient, weight.neg()),
    );
    this.#requests.set(id, request);
  }

  /** Reject any part of a request not certified by the known entries and averages. */
  collect(terms: OrthogonalCharacterTerms): void {
    for (const { argument, weights } of this.#requests.values()) {
      for (const pivot of this.#basis) {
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
