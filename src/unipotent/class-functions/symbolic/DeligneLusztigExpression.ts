import type {
  ProjectiveSymplecticExpression,
  ProjectiveSymplecticParameter,
  ProjectiveSymplecticJordanParameter,
  ProjectiveSymplecticJordanExpression,
} from '../catalogs/projective/ProjectiveSymplecticExpressions.js';
import type { ProjectiveUnitaryParameter } from '../catalogs/projective/ProjectiveUnitaryTypes.js';
import type { ProjectiveLinearParameter } from '../catalogs/projective/ProjectiveLinearTypes.js';
import type {
  ProjectiveDeligneLusztigExpression,
  ProjectiveUnitaryDeligneLusztigExpression,
} from '../catalogs/projective/ProjectiveExpressions.js';
import type { SpecialLinearParameter } from '../catalogs/SpecialLinearClassCatalog.js';
import type { SpecialUnitaryParameter } from '../catalogs/SpecialUnitaryDomain.js';
import type { UnitaryJordanParameter } from '../catalogs/UnitaryClassCatalog.js';
import type { EvenOrthogonalJordanParameter } from '../catalogs/EvenOrthogonalJordanTypes.js';
import { constrainedExpression } from './ConstrainedExpressions.js';
import type {
  ConstrainedDeligneLusztigExpression,
  ConstrainedParameter,
  EvenOrthogonalRegularCycleParameter,
  OddOrthogonalRegularCycleParameter,
  OddOrthogonalJordanParameter,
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
 * The primary parameters describe one supplied class family. Returns formal
 * terms, Frobenius/norm nodes, and separate field-existence conditions.
 * @param input Certified split GL datum or its identity Frobenius coset.
 * @param word Zero-based simple-reflection word specifying the embedded rational torus.
 * @param parameter Chosen primary eigenvalue orbits and their Jordan partitions.
 * @param maximumTerms Bound on emitted formal torus terms; defaults to 100,000.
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
 * Compute a split PGL torus sum on a marked regular or mixed Jordan family.
 * Arguments use the original adjoint character lattice. The common scalar
 * quotient is applied once to GL lift matches, retaining all component weights.
 * The rational scalar-stabilizer condition is checked even for an empty sum.
 * @param input Split adjoint type-A datum or its identity Frobenius coset.
 * @param word Zero-based Weyl word specifying the actual embedded torus.
 * @param parameter Marks from projectiveLinearClassTypes, including their exact decorated scalar order.
 * @param maximumTerms Bound on lifted GL matches; defaults to 100,000.
 * @throws RangeError for incompatible lattices, malformed marks or exceeded point bounds.
 */
export function deligneLusztigExpression(
  input: RootDatum | RootDatumCoset,
  word: readonly number[],
  parameter: ProjectiveLinearParameter,
  maximumTerms?: number,
): ProjectiveDeligneLusztigExpression;

/**
 * Compute a mixed PGSp sum from a catalog parameter, retaining rational labels
 * and every covering Green contribution in the original adjoint torus lattice.
 * The profile's scalar order preserves the full Jordan decoration.
 * @throws RangeError for incompatible marks, rational branches or point bounds.
 */
export function deligneLusztigExpression(
  input: RootDatum | RootDatumCoset,
  word: readonly number[],
  parameter: ProjectiveSymplecticJordanParameter,
  maximumTerms?: number,
): ProjectiveSymplecticJordanExpression;

/**
 * Construct a regular PGSp formula from a marked GSp lift, projected into the
 * caller's adjoint torus lattice. Theta exponents are original X coordinates.
 * Equal projected lift contributions are added once, including scalar-stabilized
 * classes; multiplier square class and rational scalar order are checked even
 * on an empty intersection. Mixed PGSp classes have their own catalog scope.
 * @throws RangeError for a nonadjoint lattice, nonregular marks, invalid field
 * branches, a malformed torus word or an exceeded lifted-match bound.
 */
export function deligneLusztigExpression(
  input: RootDatum | RootDatumCoset,
  word: readonly number[],
  parameter: ProjectiveSymplecticParameter,
  maximumTerms?: number,
): ProjectiveSymplecticExpression;

/**
 * Compute a PGU torus sum on a marked regular or mixed Jordan family.
 * Arguments use the caller's adjoint lattice, so theta descends through
 * norm-one scalars. The unitary lift supplies inverse-Frobenius phases and
 * all Green contributions, with no extra scalar sum or stabilizer multiplier.
 * @param input Adjoint unitary datum or compatible coset in the original root frame.
 * @param word Zero-based word specifying the actual embedded rational torus.
 * @param parameter Marks from projectiveUnitaryClassTypes, with the exact decorated scalar order.
 * @param maximumTerms Bound on lifted matching points; defaults to 100,000.
 * @throws RangeError for incompatible lattices, periods, norms or exceeded point bounds.
 */
export function deligneLusztigExpression(
  input: RootDatum | RootDatumCoset,
  word: readonly number[],
  parameter: ProjectiveUnitaryParameter,
  maximumTerms?: number,
): ProjectiveUnitaryDeligneLusztigExpression;

/**
 * Compute a uniform Deligne–Lusztig sum on the determinant kernel in split SL.
 * A degree-d orbit contributes its q-power conjugates and a GL Green factor over
 * q^d. The product of norms, with Jordan multiplicities, must equal one.
 * @param input Simply connected split type-A datum or its identity Frobenius coset.
 * @param word Zero-based Weyl word specifying the marked torus.
 * @param parameter Marks from specialLinearClassTypes. The formula reconstructs
 * the orbit and determinant conditions from these marks.
 * @param maximumTerms Upper bound on distinct torus arguments (default 100,000).
 * @throws RangeError for incompatible lattice, word, primary data or point budget.
 */
export function deligneLusztigExpression(
  input: RootDatum | RootDatumCoset,
  word: readonly number[],
  parameter: SpecialLinearParameter,
  maximumTerms?: number,
): ConstrainedDeligneLusztigExpression<SpecialLinearParameter>;

/**
 * Compute the uniform torus sum for a marked SU family in its determinant-one lattice.
 * The n natural weights sum to zero. One theta argument per wF cycle suffices,
 * and the product of the inverse-Frobenius orbit determinants must be one.
 * Every SU label inside the marked U class has this same value.
 * @param input Simply connected unitary coset in the supplied integral basis.
 * @param word Zero-based torus Weyl word in that basis.
 * @param parameter A specialUnitaryClassTypes record's parameter. Its primary marks
 * determine the periods, disjointness conditions and determinant relation.
 * @param maximumTerms Bound on distinct matching points, default 100,000.
 * @throws RangeError for an incompatible lattice, invalid marks or exceeded point bound.
 */
export function deligneLusztigExpression(
  input: RootDatumCoset,
  word: readonly number[],
  parameter: SpecialUnitaryParameter,
  maximumTerms?: number,
): ConstrainedDeligneLusztigExpression<SpecialUnitaryParameter>;

/**
 * Compute a full unitary torus sum on the marked parameter of a Jordan family.
 * Each coordinate starts at the least natural weight in its torus cycle. A
 * degree-d primary allows d phases under x ↦ x^(−q). Norm and orbit conditions
 * are checked at specialization, including when the intersection is empty.
 * @param input Full U_n coset with its integral central direction.
 * @param word Zero-based torus Weyl word in the supplied frame.
 * @param parameter A unitaryClassTypes record's parameter or compatible marked data.
 * @param maximumTerms Limit on distinct matches, default 100,000.
 * @throws RangeError for incompatible unitary, torus or primary data or an exceeded limit.
 */
export function deligneLusztigExpression(
  input: RootDatumCoset,
  word: readonly number[],
  parameter: UnitaryJordanParameter,
  maximumTerms?: number,
): ConstrainedDeligneLusztigExpression<UnitaryJordanParameter>;

/**
 * Construct the regular semisimple formula in split or nonsplit even SO at odd q.
 * The torus word uses the caller's zero-based root indices. With no ±1 plane,
 * the SO orientation selects even or odd reciprocal parity in the defining frame.
 * With both planes the two simultaneous component transports contribute twice.
 * @param parameter A marked class, for example from evenOrthogonalClassTypes.
 * @param maximumTerms Bound on distinct matching points, default 100,000.
 * @throws RangeError for an incompatible form, invalid label or exceeded point budget.
 */
export function deligneLusztigExpression(
  input: RootDatum | RootDatumCoset,
  word: readonly number[],
  parameter: EvenOrthogonalRegularCycleParameter,
  maximumTerms?: number,
): ConstrainedDeligneLusztigExpression<EvenOrthogonalRegularCycleParameter>;

/**
 * Compute the signed Green sum for a marked even SO Jordan family at odd q.
 * The zero-based word specifies a torus in the supplied split or nonsplit
 * vector datum. Use the parameter of a semisimple or all-class catalog record.
 * The SO orientation couples reciprocal phases to the connected ±1 labels.
 * An empty sum records a torus miss under the returned class conditions.
 * @throws RangeError for incompatible labels, rank, Frobenius or trace parameters,
 * or more than maximumTerms distinct points (default 100,000).
 */
export function deligneLusztigExpression(
  input: RootDatum | RootDatumCoset,
  word: readonly number[],
  parameter: EvenOrthogonalJordanParameter,
  maximumTerms?: number,
): ConstrainedDeligneLusztigExpression<EvenOrthogonalJordanParameter>;

/**
 * Construct a symbolic formula for an odd SO Jordan family. The signed torus
 * word uses zero-based simple roots. Each distinct point retains the sum of
 * its component transports, including both orientations on very-even supports.
 * Use the parameter returned by the semisimple or full catalog.
 * @throws RangeError for invalid labels, incompatible ranks or a term-budget overflow.
 */
export function deligneLusztigExpression(
  input: RootDatum | RootDatumCoset,
  word: readonly number[],
  parameter: OddOrthogonalJordanParameter,
  maximumTerms?: number,
): ConstrainedDeligneLusztigExpression<OddOrthogonalJordanParameter>;

/**
 * Construct the regular semisimple formula in split SO(2n+1) for odd q.
 * A −1 plane selects a positive or negative one-cycle. Its two rational
 * component transports give coefficient two at each distinct matching point.
 * Without the plane, every coefficient is one. A different signed torus
 * returns an empty sum and retains the class conditions.
 * @param input Split odd SO vector datum or its identity Frobenius coset.
 * @param word Zero-based torus word in the supplied root frame.
 * @param parameter A regular class, for example the parameter of an oddOrthogonalClassTypes record.
 * @param maximumTerms Bound on distinct returned torus points, default 100,000.
 * @throws RangeError for an unsupported lattice, invalid cycle data or an exceeded term budget.
 * @example
 * const G = rootdatum('so', 5);
 * const info = oddOrthogonalClassTypes(G).classInfo({primary:[{degree:1,sign:1}],minusOne:'nonsplit'});
 * deligneLusztigExpression(G,[0],info.parameter).terms.map(t=>t.coefficient.toString()); // ["2","2"]
 */
export function deligneLusztigExpression(
  input: RootDatum | RootDatumCoset,
  word: readonly number[],
  parameter: OddOrthogonalRegularCycleParameter,
  maximumTerms?: number,
): ConstrainedDeligneLusztigExpression<OddOrthogonalRegularCycleParameter>;

/**
 * Construct the odd-characteristic Sp4/GSp4 formula on distinct self-dual eigenspaces a,-a.
 * Degree-one a gives fixed A1 factors; degree two imposes F(a)=-a and exchanges them.
 * The result retains the embedded centralizer, exact rational label and rooted factor partitions.
 * Identity/regular selections follow that label; an exchanged factor cycle uses one Green factor at q^2.
 * @param input Certified split Sp4/GSp4 datum or its identity coset, in the caller's root frame.
 * @param word Zero-based torus Weyl word; the returned torus retains the full lattice.
 * @param parameter Supplied self-dual eigenvalues and optional connected rational unipotent label.
 * @param maximumTerms Bound on the geometric matching orbit; defaults to 100,000.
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
 * Construct a symbolic Sp_(2n)/GSp_(2n) formula for a supplied class description.
 * The parameter selects a class family; finite-field catalogs are obtained
 * separately with semisimpleClasses and mixedClasses. No q, eigenvalue phases
 * or torus-character exponents are chosen until specialize is called.
 * regular-cycles supports arbitrary rank: positive length-d cycles lie in
 * F_(q^d); negative cycles retain N_(2d/d)=mu. Equal signed class/torus types
 * give coefficient-one Weyl sums, and distinct types give empty intersections.
 * semisimple-cycles adds multiplicities of non-self-dual eigenvalue cycles, merging equal
 * Frobenius/reciprocal representatives. Their connected-centralizer blocks are
 * GL_m(q^d) for positive cycles and U_m(q^d) for negative cycles; each distinct
 * torus point receives its exact Green value once. Each block accepts a Jordan
 * unipotentPartition (default [1,...,1]); the shared type-A factors give
 * Q_rho^lambda(q^d) or Q_rho^lambda(-q^d) with the unitary return twist.
 * selfDualBlocks adds symplectic eigenspaces a^2=mu, with exact rational Sp
 * labels for nonidentity unipotence. All named labels share characteristic 0
 * (odd) or 2. selfDualUnipotentOrbit records the simultaneous GSp similitude
 * action; exchanged factors use the same Green solver over q^2.
 * Each rank-r block contributes Sp_(2r)(q); degree-two a exchanges two factors
 * and contributes Sp_(2r)(q^2). Conditions retain the nonsquare/odd branch.
 * The named rank-two strata also allow repeated eigenvalues, scalar classes
 * and rational unipotent selections in their connected centralizers.
 *
 * The immutable result keeps the caller's lattice and actual embedded torus.
 * coordinateWeights records each theta argument's ambient character; regular
 * cycle coordinates are ordered by their first defining-weight position,
 * followed by mu in GSp. Named rank-two strata use their documented torus charts.
 * Field and norm declarations stay in elements; class equations, regularity
 * and characteristic assumptions stay in conditions. specialize validates
 * both before evaluating any term, including an empty intersection.
 * maximumTerms defaults to 100,000. Cycle strata bound distinct returned
 * matches; named rank-two strata bound the geometric Weyl orbit before
 * imposing the rational torus equations.
 * @param input Certified split Sp/GSp datum or its identity Frobenius coset.
 * @param word Zero-based simple-reflection word specifying the embedded rational torus.
 * @param parameter Chosen eigenvalue cycles or rank-two stratum, with optional centralizer unipotence.
 * @param maximumTerms Enumeration budget for the selected matching path; defaults to 100,000.
 * @throws RangeError for unsupported lattices, nonzero Green combinations or strata,
 * or an exceeded orbit bound.
 * @example
 * const a = symbolicElement('a', {fieldDegree:2, norm:symbolicConstant(1)});
 * deligneLusztigExpression(rootdatum('sp',6),[1,2,1,0,1,2],{kind:'symplectic',stratum:'semisimple-cycles',cycles:[{length:1,sign:-1,element:a,multiplicity:3}]}).terms[0].coefficient.toString(); // "q^3 + 1"
 * @example
 * const a = symbolicElement('a', {fieldDegree:2, norm:symbolicConstant(1)});
 * deligneLusztigExpression(rootdatum('sp',6),[0,1,0,1,2,1,0,1,2],{kind:'symplectic',stratum:'semisimple-cycles',cycles:[{length:1,sign:-1,element:a,multiplicity:3,unipotentPartition:[2,1]}]}).terms[0].coefficient.coefficients.map(String); // ["1", "-2"]
 * @example
 * const mu = symbolicElement('mu',{fieldDegree:1});
 * const a = symbolicElement('a',{fieldDegree:2});
 * deligneLusztigExpression(rootdatum('csp',8),[1,2,3],{kind:'symplectic',stratum:'semisimple-cycles',cycles:[],selfDualBlocks:[{rank:2,element:a}],multiplier:mu}).terms.length; // 2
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
  parameter: readonly GeneralLinearEigenvalueType[] | ConstrainedParameter,
  maximumTerms: number = 100_000,
): DeligneLusztigExpression | ConstrainedDeligneLusztigExpression<ConstrainedParameter> {
  if ('kind' in parameter) {
    return constrainedExpression(input, word, parameter, maximumTerms);
  }
  return new DeligneLusztigExpression(input, word, parameter, maximumTerms);
}
