import { constrainedExpression } from './ConstrainedExpressions.js';
import type {
  ConstrainedDeligneLusztigExpression,
  SymplecticExpressionParameter,
  SelfDualDeligneLusztigExpression,
} from './ConstrainedExpressionTypes.js';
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
 * A q-free GL_n Deligne-Lusztig formula: sum Q(q)*theta(t) on a named Jordan stratum.
 * Torus coordinates retain individual eigenvalue orbits, including Frobenius
 * conjugates. Coefficients reuse the existing exact type-A Green factors.
 * Class-existence assumptions are exposed separately and checked at specialization.
 */
export class DeligneLusztigExpression {
  /** Caller-owned split GL datum with its unchanged integral central lattice. */
  readonly group: RootDatum;
  /** Caller-owned identity coset, when supplied. */
  readonly coset?: RootDatumCoset;
  /** Certified natural weights; eigenvalue coordinates refer to this ordered basis. */
  readonly naturalWeights: Matrix;
  /** Actual root-free subcoset with the caller's full lattice and written wF. */
  readonly torus: RootDatumSubcoset;
  /** Natural-weight indices in each torus cycle, ordered from x to F(x), F^2(x), ... . */
  readonly torusCycles: readonly (readonly number[])[];
  /** Extension degrees parallel to the formal theta arguments; cycle order is retained. */
  readonly torusDegrees: readonly number[];
  /** Named primary factors, preserving input orbit order and normalized Jordan partitions. */
  readonly parameter: readonly GeneralLinearEigenvalueType[];
  /** Nonzero, exact-degree and disjoint-orbit assumptions, independent of the expression. */
  readonly conditions: readonly EigenvalueClassCondition[];
  /** Determinant of the class, with extension-field norm nodes retained explicitly. */
  readonly determinant: EigenvalueExpression;
  /** Distinct torus points and their exact Green coefficients; zero is an empty array. */
  readonly terms: readonly DeligneLusztigExpressionTerm[];

  /**
   * Construct the symbolic sum from a split GL datum, a zero-based torus Weyl
   * word, and named primary eigenvalue orbits. No q, eigenvalue or theta is chosen.
   * maximumTerms is a positive enumeration bound; an exceeded bound throws before
   * returning any partial sum. Natural-weight indices refer to naturalWeights.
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

/**
 * Construct sum Q(q)*theta(t) for a named GL_n Jordan stratum and rational torus.
 * Returns formal terms, Frobenius/norm nodes, and separate field-existence conditions.
 * @throws RangeError for invalid GL/primary/word data or exceeded maximumTerms.
 * @example
 * const expression = deligneLusztigExpression(rootdatum('gl', 2), [0], [{eigenvalue:'a', degree:1, partition:[1,1]}]);
 * expression.terms[0].coefficient.toString(); // "-q + 1"
 */
export function deligneLusztigExpression(
  input: RootDatum | RootDatumCoset,
  word: readonly number[],
  parameter: readonly GeneralLinearEigenvalueType[],
  maximumTerms?: number,
): DeligneLusztigExpression;

/**
 * Construct the odd-characteristic Sp4/GSp4 formula on distinct self-dual eigenspaces a,-a.
 * Degree-one a gives fixed A1 factors; degree two imposes F(a)=-a and exchanges them.
 * The result retains the embedded centralizer, exact rational label and rooted factor partitions.
 * Identity/regular selections follow that label; an exchanged factor cycle uses one Green factor at q^2.
 * @throws RangeError for an invalid multiplier branch, rational label, characteristic or orbit bound.
 * @example
 * const mu = symbolicElement('mu',{fieldDegree:1});
 * const a = symbolicElement('a',{fieldDegree:2});
 * deligneLusztigExpression(rootdatum('csp',4),[0,1],{kind:'symplectic',stratum:'self-dual-pair',element:a,multiplier:mu}).connectedCentralizer.phi.slice(0,2); // [1,0]
 */
export function deligneLusztigExpression(
  input: RootDatum | RootDatumCoset,
  word: readonly number[],
  parameter: Extract<SymplecticExpressionParameter, { readonly stratum: 'self-dual-pair' }>,
  maximumTerms?: number,
): SelfDualDeligneLusztigExpression;

/**
 * Construct a q-free symplectic formula from constrained elements and an embedded torus.
 * regular-cycles supports split Sp_(2n)/GSp_(2n) in arbitrary rank. A positive
 * length-d representative lies in F_(q^d); a negative one has prescribed
 * N_(2d/d)=mu. Each theta coordinate uses the first defining weight on one
 * torus cycle, ordered by defining-weight position and followed by mu in GSp.
 * Equal signed types give the exact
 * coefficient-one Weyl sum; distinct types give an empty intersection.
 * The remaining named strata retain their established rank-two charts.
 * Field/norm declarations stay in elements; class regularity stays in conditions.
 * Theta arguments refer to coordinateWeights in the caller's original lattice.
 * Quartic data with N_(4/2)(a)=mu support the regular orbit, scalar a^2=mu,
 * F(a)=a, and the odd outside-field branch F(a)=-a. Scalar unipotent labels
 * reuse the ambient Green provider; exchanged factors select identity or regular unipotence.
 * regular-norm supplies two disjoint quadratic norm pairs. The existing quadratic
 * prescribed-norm parameter represents a repeated pair on either signed torus.
 * fixed-norm supplies a quadratic norm element and a self-dual base-field eigenvalue;
 * its class conditions retain b^2=mu and a^2!=mu, with identity or regular A1 unipotence.
 * regular-split-norm takes ordered representatives in F_q and a quadratic field
 * with prescribed norm mu; its mixed-torus formula has four coefficient-one terms.
 * fixed-split uses a nonfixed base-field reciprocal pair and a self-dual plane;
 * the shared A1 Green factor is q+1 on the split torus and 1-q on the mixed torus.
 * self-dual-pair retains both distinct self-dual planes, their full rational centralizer labels
 * and a possible Frobenius factor exchange. All rational labels remain distinct when values agree.
 * An exact empty intersection gives no terms; specialization still validates its class conditions.
 * @throws RangeError for unsupported lattices, nonzero Green combinations or strata,
 * or an exceeded orbit bound.
 * @example
 * const one = symbolicConstant(1);
 * const a = symbolicElement('a',{fieldDegree:1});
 * const b = symbolicElement('b',{fieldDegree:4,norm:one,normToDegree:2});
 * deligneLusztigExpression(rootdatum('sp',6),[2,1,0,1],{kind:'symplectic',stratum:'regular-cycles',cycles:[{length:1,sign:1,element:a},{length:2,sign:-1,element:b}]}).terms.length; // 8
 * @example
 * const mu = symbolicElement('mu', {fieldDegree:1});
 * const a = symbolicElement('a', {fieldDegree:4, norm:mu, normToDegree:2});
 * deligneLusztigExpression(rootdatum('csp',4), [0,1], {kind:'symplectic',stratum:'quartic',element:a,multiplier:mu,relation:'square-multiplier'}).terms.length; // 2
 * @example
 * const one = symbolicConstant(1);
 * const a = symbolicElement('a', {fieldDegree:2, norm:one});
 * const b = symbolicElement('b', {fieldDegree:2, norm:one});
 * deligneLusztigExpression(rootdatum('sp',4), [0,1,0,1], {kind:'symplectic',stratum:'regular-norm',eigenvalues:[a,b]}).terms.length; // 8
 * @example
 * const one = symbolicConstant(1);
 * const a = symbolicElement('a', {fieldDegree:2, norm:one});
 * const b = symbolicElement('b', {fieldDegree:1});
 * deligneLusztigExpression(rootdatum('sp',4), [0,1,0,1], {kind:'symplectic',stratum:'fixed-norm',element:a,fixed:b,unipotent:'regular'}).terms[0].coefficient.toString(); // "1"
 */
export function deligneLusztigExpression(
  input: RootDatum | RootDatumCoset,
  word: readonly number[],
  parameter: SymplecticExpressionParameter,
  maximumTerms?: number,
): ConstrainedDeligneLusztigExpression;

/** Build the selected symbolic expression without specializing q or theta. */
export function deligneLusztigExpression(
  input: RootDatum | RootDatumCoset,
  word: readonly number[],
  parameter: readonly GeneralLinearEigenvalueType[] | SymplecticExpressionParameter,
  maximumTerms: number = 100_000,
): DeligneLusztigExpression | ConstrainedDeligneLusztigExpression {
  if ('kind' in parameter) {
    return constrainedExpression(input, word, parameter, maximumTerms);
  }
  return new DeligneLusztigExpression(input, word, parameter, maximumTerms);
}
