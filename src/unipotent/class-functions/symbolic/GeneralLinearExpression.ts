import { freezeMatrix, integerInverse, multiply, type Matrix } from '../../../algebra/Matrix.js';
import type { RootDatum } from '../../../rootdata/RootDatum.js';
import { RootDatumCoset } from '../../../rootdata/RootDatumCoset.js';
import { subspets, type RootDatumSubcoset } from '../../../rootdata/RootDatumSubcoset.js';
import { enumerationBudget } from '../../../rootdata/semisimple/geometric/TorsionCoordinates.js';
import { generalLinearClassFrame } from '../GeneralLinearClassFrame.js';
import { generalLinearClassParameter } from '../GeneralLinearClasses.js';
import {
  eigenvalueConditions,
  eigenvalueDeterminant,
  generalLinearExpressionTerms,
} from './GeneralLinearTerms.js';
import { specializeExpression } from './EigenvalueSpecialization.js';
import type {
  DeligneLusztigExpressionSpecialization,
  DeligneLusztigExpressionTerm,
  EigenvalueClassCondition,
  EigenvalueExpression,
  GeneralLinearEigenvalueType,
  SpecializedDeligneLusztigExpression,
} from './ExpressionTypes.js';

// In natural weight coordinates qP*y=y. Following P's inverse gives
// y_(cycle[k])=F^k(y_(cycle[0])), fixing the character-coordinate convention.
function torusCycles(weights: Matrix, F: Matrix): readonly (readonly number[])[] {
  const P = multiply(multiply(weights, F), integerInverse(weights));
  const permutation = P.map((row) => row.findIndex((value) => value === 1));
  if (P.some((row, i) => row.some((value, j) => value !== Number(j === permutation[i])))) {
    throw new RangeError('The torus action must permute the certified natural GL weights');
  }

  const result: (readonly number[])[] = [];
  const seen = new Set<number>();
  for (let first = 0; first < weights.length; first++) {
    if (seen.has(first)) {
      continue;
    }

    const cycle: number[] = [];
    let current = first;
    do {
      cycle.push(current);
      seen.add(current);
      current = permutation.indexOf(current);
    } while (current !== first);
    result.push(Object.freeze(cycle));
  }
  return Object.freeze(result);
}

/**
 * A symbolic GL_n Deligne–Lusztig sum of Q(q)*theta(t) on a named Jordan stratum.
 * Torus coordinates retain individual eigenvalue orbits, including Frobenius
 * conjugates. Coefficients reuse the existing exact type-A Green factors.
 * Class-existence assumptions are exposed separately and checked at specialization.
 */
export class DeligneLusztigExpression {
  /** Caller-owned split GL datum with its unchanged integral central lattice. */
  readonly group: RootDatum;
  /** Caller-owned identity coset, when supplied. */
  readonly coset?: RootDatumCoset;
  /** Certified natural weights in the order used by the eigenvalue coordinates. */
  readonly naturalWeights: Matrix;
  /** Actual root-free subcoset with the caller's full lattice and written wF. */
  readonly torus: RootDatumSubcoset;
  /** Natural-weight indices in each torus cycle, ordered from x to F(x), F^2(x), ... . */
  readonly torusCycles: readonly (readonly number[])[];
  /** Extension degrees parallel to the formal theta arguments in torus cycle order. */
  readonly torusDegrees: readonly number[];
  /** Named primary factors, preserving input orbit order and normalized Jordan partitions. */
  readonly parameter: readonly GeneralLinearEigenvalueType[];
  /** Nonzero, exact-degree and disjoint-orbit assumptions, independent of the expression. */
  readonly conditions: readonly EigenvalueClassCondition[];
  /** Determinant of the class, with extension-field norm nodes retained explicitly. */
  readonly determinant: EigenvalueExpression;
  /** Distinct torus points and their exact Green coefficients. An empty array represents zero. */
  readonly terms: readonly DeligneLusztigExpressionTerm[];

  /**
   * Construct the symbolic sum from a split GL datum, a zero-based torus Weyl
   * word, and named primary eigenvalue orbits. No q, eigenvalue or theta is chosen.
   * Natural-weight indices refer to naturalWeights.
   * @param maximumTerms Positive limit on emitted terms, default 100,000.
   * @throws RangeError for an uncertified GL lattice, nonidentity F, invalid word,
   * malformed primary data, duplicate names or exceeded maximumTerms.
   */
  constructor(
    input: RootDatum | RootDatumCoset,
    word: readonly number[],
    parameter: readonly GeneralLinearEigenvalueType[],
    maximumTerms: number = 100_000,
  ) {
    let group: RootDatum;
    if (input instanceof RootDatumCoset) {
      group = input.W;
      this.coset = input;
    } else {
      group = input;
    }

    const weights = generalLinearClassFrame(group, this.coset);
    generalLinearClassParameter(group.rank, parameter);
    const names = new Set<string>();
    for (const primary of parameter) {
      if (
        typeof primary.eigenvalue !== 'string' ||
        !/^[A-Za-z][A-Za-z0-9_]*$/.test(primary.eigenvalue) ||
        names.has(primary.eigenvalue)
      ) {
        throw new RangeError('Eigenvalue names must be distinct nonempty identifiers');
      }
      names.add(primary.eigenvalue);
    }

    this.group = group;
    this.naturalWeights = freezeMatrix(weights);
    this.parameter = Object.freeze(
      parameter.map((primary) =>
        Object.freeze({
          eigenvalue: primary.eigenvalue,
          degree: primary.degree,
          partition: Object.freeze([...primary.partition].sort((a, b) => b - a)),
        }),
      ),
    );

    this.torus = subspets(input, [], word);
    this.torusCycles = torusCycles(weights, this.torus.F);
    this.torusDegrees = Object.freeze(this.torusCycles.map((cycle) => cycle.length));
    this.conditions = eigenvalueConditions(this.parameter);
    this.determinant = eigenvalueDeterminant(this.parameter);
    this.terms = generalLinearExpressionTerms(
      this.torusDegrees,
      this.parameter,
      enumerationBudget(maximumTerms, 'maximumTerms'),
    );
    Object.freeze(this);
  }

  /**
   * Choose q, exact eigenvalue phases and integral theta exponents after construction.
   * The exponents refer to the first weight in each torusCycles entry, so they
   * extend to an ambient character by summing exponent*naturalWeights[first].
   * @throws RangeError for a non-prime-power q, unsatisfied class conditions,
   * missing phases, wrong character length or an exact scalar beyond safe conductor size.
   */
  specialize(options: DeligneLusztigExpressionSpecialization): SpecializedDeligneLusztigExpression {
    return specializeExpression(
      this.parameter,
      this.determinant,
      this.torusDegrees,
      this.terms,
      options,
    );
  }
}
