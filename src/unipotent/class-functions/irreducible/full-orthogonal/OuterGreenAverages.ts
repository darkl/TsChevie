import { ONE, q, ZERO, type LaurentPolynomial } from '../../../../algebra/LaurentPolynomial.js';
import { rootdatum } from '../../../../rootdata/RootDatumConstructors.js';
import type { Bipartition } from '../../../classical/characters/ClassicalSymbols.js';
import {
  evenOrthogonalOuterSpringerData,
  type EvenOrthogonalOuterSpringerData,
} from './OuterSpringer.js';
import { Rational } from '../../../../algebra/Rational.js';
import type { ValuePolynomial } from '../../../../algebra/RationalLaurentPolynomial.js';
import { polynomialCombination } from '../../../green/GreenKernel.js';
import type { EigenvalueExpression } from '../../symbolic/ExpressionTypes.js';
import { expressionKey } from '../../symbolic/SymbolicElementArithmetic.js';
import type { RelativeSignedCycle } from '../../symbolic/signed-cycles/SignedBlockMatching.js';
import { valueProduct } from '../../../green/factorization/GreenPolynomials.js';
import { signedTerms } from '../ClassicalSymbolExpansion.js';
import { OrthogonalCharacterTerms } from '../orthogonal/OrthogonalCharacterTerms.js';
import { fixedLineTraces } from './SingularLines.js';
import type { EvenFieldData } from './OuterTypes.js';
import { outerCycleStatistics, outerCycleKey } from './OuterTorusWeights.js';

const principalData = new Map<number, EvenOrthogonalOuterSpringerData>();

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

// One full positive cycle on C4 plus an identity complement in split O.
// The two fixed-space Witt forms have the same rational-parabolic proof.
function positiveFullCycleEntry(data: EvenFieldData): LaurentPolynomial | undefined {
  const { fixed, cycles } = data.parameter;
  const m = data.fixedRank - 2;
  if (m < 1 || cycles.length !== 0 || typeof fixed === 'string') {
    return undefined;
  }
  const chains = fixed.filter((b) => b.kind === 'cyclic');
  const planes = fixed.filter((b) => b.kind === 'paired' && b.length === 1);
  if (
    chains.length !== 1 ||
    chains[0].length !== 4 ||
    planes.length !== m ||
    fixed.length !== m + 1
  ) {
    return undefined;
  }
  const tau = planes.reduce((sign, b) => (b.form === 'split' ? sign : -sign), 1);
  if ((chains[0].form === 'split') !== (tau === 1)) {
    return undefined;
  }
  let trace = q.pow(m).mul(-tau).add(1);
  for (let i = 1; i < m; i++) {
    trace = trace.mul(
      q
        .pow(2 * i)
        .neg()
        .add(1),
    );
  }
  return trace;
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
  const positiveFullCycle = positiveFullCycleEntry(data);
  if (positiveFullCycle) {
    values.push(positiveFullCycle);
    rows.push(
      new Map([...rows[0].keys()].map((key) => [key, new Rational(key === String(rank) ? 1 : 0)])),
    );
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
 * Remaining entries on a split fixed primary use the principal comparison.
 */
export class OuterGreenAverages {
  #basis: Pivot[] | undefined;
  readonly #data: EvenFieldData;
  readonly #budget: number;
  readonly #requests = new Map<string, Request>();

  constructor(data: EvenFieldData, budget: number) {
    this.#data = data;
    this.#budget = budget;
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

  /** Resolve certified averages, then use principal Green entries on a split fixed primary. */
  collect(terms: OrthogonalCharacterTerms): void {
    const individual = positiveFullCycleEntry(this.#data);
    const individualKey = String(this.#data.fixedRank - 1);
    for (const { argument, weights } of this.#requests.values()) {
      // A known individual entry needs no enumeration of the relative Weyl classes.
      if (
        individual !== undefined &&
        [...weights].every(([key, value]) => key === individualKey || value.isZero)
      ) {
        terms.add(
          argument,
          valueProduct([individual, weights.get(individualKey) ?? ZERO]),
          new Rational(1),
        );
        continue;
      }
      this.#basis ??= pivots(this.#data, this.#budget);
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
      const remaining = [...weights].filter(([, x]) => !x.isZero);
      if (remaining.length === 0) {
        continue;
      }
      const fixed = this.#data.parameter.fixed;
      if (
        typeof fixed === 'string' ||
        fixed.filter((b) => b.form === 'nonsplit').length % 2 !== 0
      ) {
        throw new RangeError('The requested twisted Green trace is outside the proved averages');
      }
      const rank = this.#data.fixedRank;
      let data = principalData.get(rank);
      if (data === undefined) {
        data = evenOrthogonalOuterSpringerData(rootdatum('so', 2 * rank));
        principalData.set(rank, data);
      }
      const parameter = { kind: 'even-field', cycles: [], fixed } as const;
      for (const [key, coefficient] of remaining) {
        // Keys here come solely from outerCycleKey and the internal pivot rows.
        const parts = key.split(',').map(Number);
        const torus: Bipartition = [
          parts.filter((x) => x > 0).sort((a, b) => b - a),
          parts
            .filter((x) => x < 0)
            .map((x) => -x)
            .sort((a, b) => b - a),
        ];
        const trace = data.greenValue(torus, parameter, this.#budget);
        terms.add(argument, valueProduct([trace, coefficient]), new Rational(1));
      }
    }
  }
}
