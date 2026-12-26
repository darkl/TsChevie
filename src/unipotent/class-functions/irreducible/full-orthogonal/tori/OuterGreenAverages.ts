import { ONE, ZERO, type LaurentPolynomial } from '../../../../../algebra/LaurentPolynomial.js';
import type { Bipartition } from '../../../../classical/characters/ClassicalSymbols.js';
import {
  directFixedBlock,
  higherFixedBlock,
  foldedBlock,
  localGreenColumn,
  positiveFullCycleEntry,
} from './OuterGreenColumns.js';
import { Rational } from '../../../../../algebra/Rational.js';
import type { ValuePolynomial } from '../../../../../algebra/RationalLaurentPolynomial.js';
import { polynomialCombination } from '../../../../green/GreenKernel.js';
import type { EigenvalueExpression } from '../../../symbolic/ExpressionTypes.js';
import { expressionKey } from '../../../symbolic/SymbolicElementArithmetic.js';
import {
  signedCycleType,
  type RelativeSignedCycle,
  type SignedMatchingBlock,
} from '../../../symbolic/signed-cycles/SignedBlockMatching.js';
import { valueProduct } from '../../../../green/factorization/GreenPolynomials.js';
import { signedTerms } from '../../ClassicalSymbolExpansion.js';
import { OrthogonalCharacterTerms } from '../../orthogonal/OrthogonalCharacterTerms.js';
import { fixedLineTraces } from '../SingularLines.js';
import type { EvenFieldData } from '../OuterTypes.js';
import { outerCycleStatistics } from './OuterTorusWeights.js';

interface Pivot {
  readonly key: Bipartition;
  readonly weights: Map<Bipartition, Rational>;
  readonly trace: ValuePolynomial;
}

interface Request {
  readonly argument: readonly EigenvalueExpression[];
  readonly weights: Map<Bipartition, ValuePolynomial>;
}

/** Equal signed cycle lists share a key only after the character argument
 * has been recorded. Keep the actual torus for the principal fallback. */
class TorusTypes {
  readonly #types = new Map<string, Bipartition>();

  /** Resolve an unordered local torus, preserving the supplied character slots elsewhere. */
  get(cycles: readonly RelativeSignedCycle[]): Bipartition {
    const type = signedCycleType(cycles);
    const key = JSON.stringify(type);
    const prior = this.#types.get(key);
    if (prior !== undefined) {
      return prior;
    }
    this.#types.set(key, type);
    return type;
  }
}

function difference(a: ValuePolynomial, b: ValuePolynomial, scale: Rational): ValuePolynomial {
  return polynomialCombination([
    [a, 1],
    [b, scale.neg()],
  ]);
}

// The five averages include 1/z_w. An individual certified entry has weight one.
function pivots(
  data: EvenFieldData,
  budget: number,
  types: TorusTypes,
  full: Bipartition,
  individual: LaurentPolynomial | undefined,
): Pivot[] {
  const rank = data.fixedRank - 1;
  const traces = fixedLineTraces(data);
  const values = [ONE, ZERO, traces.positive, traces.negative, traces.steinberg];
  const rows = values.map(() => new Map<Bipartition, Rational>());
  const basis: Pivot[] = [];
  let count = 0;
  for (const { cycles, weight } of signedTerms([[rank], []], 0, -1)) {
    if (++count > budget) {
      throw new RangeError('Twisted Green averages exceed maximumTerms');
    }
    const key = types.get(cycles);
    const { positive, negative, determinant } = outerCycleStatistics(cycles);
    const vector = [1, determinant, 2 * positive, 2 * negative, 2 * positive * determinant];
    rows.forEach((r, i) => r.set(key, weight.mul(vector[i])));
  }
  if (individual !== undefined) {
    values.push(individual);
    rows.push(new Map([...rows[0].keys()].map((key) => [key, new Rational(Number(key === full))])));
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
 * Individual entries outside their span use the principal comparison in either local Witt form.
 */
class OuterGreenAverages {
  readonly #types = new TorusTypes();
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
      weights: new Map<Bipartition, ValuePolynomial>(),
    };
    const key = this.#types.get(cycles);
    request.weights.set(
      key,
      difference(request.weights.get(key) ?? ZERO, coefficient, weight.neg()),
    );
    this.#requests.set(id, request);
  }

  /** Resolve certified averages, then use the remaining principal Green entries. */
  collect(terms: OrthogonalCharacterTerms): void {
    const individual = positiveFullCycleEntry(this.#data);
    const individualKey = this.#types.get([{ length: this.#data.fixedRank - 1, sign: 1 }]);
    let basis: Pivot[] | undefined;
    let column: ReturnType<typeof localGreenColumn> | undefined;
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
      basis ??= pivots(this.#data, this.#budget, this.#types, individualKey, individual);
      for (const pivot of basis) {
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
      for (const [torus, coefficient] of weights) {
        if (coefficient.isZero) {
          continue;
        }
        column ??= localGreenColumn(this.#data, this.#budget);
        terms.add(argument, valueProduct([column(torus), coefficient]), new Rational(1));
      }
    }
  }
}

/** The matcher computes the GL/U factors immediately. For a general fixed
 * primary, collect each torus functional before evaluating its Green entries. */
export function ordinaryFixedBlock(
  data: EvenFieldData,
  budget: number,
  defect: number,
):
  | {
      readonly block: SignedMatchingBlock;
      readonly averages?: OuterGreenAverages;
    }
  | undefined {
  if (defect !== 1) {
    const higher = higherFixedBlock(data, defect, budget);
    if (higher === undefined) {
      return undefined;
    }
    return { block: higher };
  }
  const block = directFixedBlock(data);
  if (block !== undefined) {
    return { block };
  }
  return { block: foldedBlock(data, () => ONE), averages: new OuterGreenAverages(data, budget) };
}
