import { twistedD2HarishChandraData } from '../shared/TwistedD2Levi.js';
import { so4HarishChandraData } from '../shared/SO4Levi.js';
import { transpose, type Matrix } from '../../../algebra/Matrix.js';
import type { LaurentPolynomial } from '../../../algebra/LaurentPolynomial.js';
import type { ValuePolynomial } from '../../../algebra/RationalLaurentPolynomial.js';
import type { RootDatum } from '../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../rootdata/RootDatumCoset.js';
import type {
  HarishChandraInput,
  HarishChandraDirection,
  HarishChandraMatrix,
  HarishChandraCharacter,
  HarishChandraData,
} from './HarishChandraTypes.js';
import { typeAHarishChandraData } from './TypeAHarishChandra.js';
import { classicalDHarishChandraData } from './ClassicalDHarishChandra.js';
import { classicalHarishChandraData } from './ClassicalHarishChandra.js';
import { applyCharacterMap } from '../shared/CharacterMap.js';
import { leviAmbient, leviProviderKey, normalizedLeviInput } from '../shared/LeviInput.js';
import type { LeviFactors, NormalizedLeviInput } from '../shared/LeviInput.js';
import { productLeviData } from '../shared/ProductLevi.js';
import type { RationalLeviFactor } from '../lusztig/LusztigTypes.js';

type HarishChandraProvider = (
  group: RootDatum,
  indices: readonly number[],
  coset?: RootDatumCoset,
  factors?: LeviFactors,
) => HarishChandraData;

const providers: ReadonlyMap<string, HarishChandraProvider> = new Map<
  string,
  HarishChandraProvider
>([
  ['A', typeAHarishChandraData],
  ['B', classicalHarishChandraData],
  ['C', classicalHarishChandraData],
  ['D', classicalDHarishChandraData],
  ['torus', typeAHarishChandraData],
  ['product', productData],
  ['twistedD2', twistedD2HarishChandraData],
  ['so4', so4HarishChandraData],
]);
const dataCache = new WeakMap<NormalizedLeviInput, Map<string, HarishChandraData>>();

function productData(
  group: RootDatum,
  roots: readonly number[],
  coset?: RootDatumCoset,
  factors?: LeviFactors,
): HarishChandraData {
  const data = productLeviData(
    group,
    roots,
    [],
    coset,
    (input: RootDatum | RootDatumCoset, indices: readonly number[]): HarishChandraData =>
      familyData(input, indices),
    (factor: HarishChandraData): LaurentPolynomial => factor.parabolicIndex,
    factors,
  );
  return Object.freeze({ ...data, parabolicIndex: data.degreeIndex });
}

function familyData(input: NormalizedLeviInput, roots: readonly number[]): HarishChandraData {
  const { group, coset, factors } = leviAmbient(input);
  let family = 'product';

  if (factors === undefined) {
    family = leviProviderKey(group, coset);
  }

  const provider = providers.get(family);
  if (provider === undefined) {
    throw new RangeError(
      'Harish-Chandra tables support standard Levis in split type-A/B/C/D, unitary type-A, order-two D or triality D4 components, certified products, or a torus',
    );
  }

  if (roots.some((i) => !Number.isSafeInteger(i) || i < 0 || i >= group.semisimpleRank)) {
    throw new RangeError('Standard Levi indices must be zero-based simple-root indices');
  }

  if (new Set(roots).size !== roots.length) {
    throw new RangeError('Standard Levi indices must be distinct');
  }

  const indices = Object.freeze([...roots].sort((a, b) => a - b));
  const key = indices.join(',');
  let records = dataCache.get(input);
  let data = records?.get(key);

  if (data === undefined) {
    data = provider(group, indices, coset, factors);

    if (records === undefined) {
      records = new Map<string, HarishChandraData>();
      dataCache.set(input, records);
    }

    records.set(key, data);
  }

  return data;
}

/**
 * Exact Harish–Chandra induction or adjoint restriction in unipotent-character bases.
 * Supported A/B/C/D forms include split and graph-twisted groups, central isogenies
 * and extensions, and certified products with fixed or cycled lattice factors.
 * Split SO4 uses its native A1 x A1 character labels and coupled central quotient.
 * Interchanging D2 uses orbit-A1 partitions at q^2, preserving the actual paired lattice.
 * Cycled factors use one return provider over q^d, with its character labels.
 * scalar[source][target] contains bigint multiplicities. Induction
 * sources use Levi factor parameters in tensor order; restriction reverses the axes.
 * The actual Levi retains the ambient character and cocharacter lattices,
 * independently of the product models used to index its characters.
 */
export class HarishChandraTable {
  /** Direction of the map; restriction is adjoint in the orthonormal irreducible bases. */
  readonly kind: HarishChandraDirection;
  /** Original ambient datum, including its integral isogeny and central directions. */
  readonly group: RootDatum;
  /** Original split, unitary, order-two D or triality Frobenius coset, retaining its full ambient central action, when supplied. */
  readonly coset?: RootDatumCoset;
  /** Standard Levi in the same ambient character/cocharacter lattices as group. */
  readonly levi: RootDatum;
  /** Ambient Frobenius restricted to the actual Levi, when supplied. */
  readonly leviCoset?: RootDatumCoset;
  /** Sorted zero-based simple roots of the Levi, in the input numbering. */
  readonly leviSimpleRoots: readonly number[];
  /** Canonical provider chains in factor-orbit order; cyclic copies follow the forward full Frobenius in the caller's root indices. */
  readonly chain: readonly number[];
  /** GL character-model block sizes, including singletons. A cyclic ambient orbit uses its representative model over q^d. SO4 and certified products concatenate component models. Split A sums to semisimpleRank+1,
   * split B/C/D to semisimpleRank-classicalRank. Order-two D sums to
   * semisimpleRank-max(1,classicalRank), retaining its anisotropic torus in the actual Levi. Triality proper Levis use size two per selected
   * A1 node; its Borel uses size one per input root. Full triality uses one classical factor. */
  readonly blockSizes: readonly number[];
  /** Input simple-root indices within each ordered character-model block; a cyclic ambient orbit uses its representative. Singleton blocks have empty rows. */
  readonly blockRoots: Matrix;
  /** Rank of the initial B/C/D Levi factor for a single ambient component; zero leaves GL models and any residual torus. Products retain separate factor parameters. Split D2/D3 use A1 x A1/A3; twisted D2/D3 use A1(q^2)/unitary A3 models. */
  readonly classicalRank?: number;
  /** Caller roots of the initial classical factor: B/C chain order or sorted input order for D. Empty at rank zero, omitted in A. */
  readonly classicalRoots?: readonly number[];
  /** Chosen split-D fork end (0 or 1) for an all-GL Levi; split D segments use 0 and other forms omit it. */
  readonly forkOrientation?: 0 | 1;
  /** Rational GL/U cycles for unitary and triality Levis; split Levis use the geometric block tuple. */
  readonly factors?: readonly RationalLeviFactor[];
  /** Actual root datum at the source of this direction. */
  readonly sourceGroup: RootDatum;
  /** Actual root datum at the target of this direction. */
  readonly targetGroup: RootDatum;
  /** Irreducibles in source order; Levi tuples place a classical factor first, then GL/unitary factors. Split D2 retains its nested A1 x A1 parameter; twisted D2 and D3 use their partition-index models. */
  readonly sourceCharacters: readonly HarishChandraCharacter[];
  /** Irreducibles in target order, with exact generic degree polynomials. */
  readonly targetCharacters: readonly HarishChandraCharacter[];
  /** Source labels parallel to scalar rows. */
  readonly rowNames: readonly string[];
  /** Target labels parallel to scalar columns. */
  readonly columnNames: readonly string[];
  /** Exact multiplicities with source rows and target columns; restriction transposes induction. */
  readonly scalar: HarishChandraMatrix;
  /** Rational parabolic flag index [G^F:P^F]; split type A gives a q-multinomial, independently of isogeny. */
  readonly parabolicIndex: LaurentPolynomial;
  /** Generic degrees of induced Levi irreducibles, always in Levi product order for either direction. */
  readonly inducedDegrees: readonly ValuePolynomial[];

  /**
   * Select a Frobenius-stable standard Levi by distinct zero-based simple-root indices.
   * Omission selects the torus in a Frobenius-stable Borel; all simple roots give the identity map.
   * Inputs include split A/B/C/D, unitary A, order-two D and triality D4 across their supported central isogenies and extensions.
   * Split SO4 retains its coupled quotient, both GL2 maximal Levis and root-fixed central Frobenius.
   * Interchanging D2 supports the empty/full root orbit across its integral forms and central extensions.
   * Certified ambient products tensor their factor maps in Cartesian order, last factor fastest.
   * Reordered paired roots preserve the caller's frame. In a unitary group,
   * exchanged geometric blocks contribute one GL factor and a fixed block contributes a unitary factor.
   * B/C/D cuspidal series induce relative signed partitions. Split D principal coefficients retain both degenerate constituents through the actual Weyl embedding.
   * Order-two D preserves actual defects d=2 mod 4 and uses relative B characters after cuspidal rank d^2/4.
   * Triality proper Levis use the six actual principal G2 characters and exclude both cuspidals.
   * Multiplicities use exact Weyl-character inner products and Schur rules.
   * scalar[source][target] follows the exposed rowNames and columnNames; restriction transposes induction.
   * @throws RangeError for invalid/duplicate indices, a Levi not stable under Frobenius or unsupported input.
   */
  constructor(
    input: HarishChandraInput,
    leviSimpleRoots: readonly number[] = [],
    direction: HarishChandraDirection = 'induction',
  ) {
    if (direction !== 'induction' && direction !== 'restriction') {
      throw new RangeError('Harish-Chandra direction must be induction or restriction');
    }

    const data = familyData(normalizedLeviInput(input, 'Harish-Chandra'), leviSimpleRoots);
    this.kind = direction;
    this.group = data.group;
    this.levi = data.levi;
    this.leviSimpleRoots = data.leviSimpleRoots;
    this.chain = data.chain;
    this.blockSizes = data.blockSizes;
    this.blockRoots = data.blockRoots;

    if (data.classicalRank !== undefined) {
      this.classicalRank = data.classicalRank;
    }

    if (data.classicalRoots !== undefined) {
      this.classicalRoots = data.classicalRoots;
    }

    if (data.forkOrientation !== undefined) {
      this.forkOrientation = data.forkOrientation;
    }

    if (data.factors !== undefined) {
      this.factors = data.factors;
    }

    this.parabolicIndex = data.parabolicIndex;
    this.inducedDegrees = data.inducedDegrees;

    if (data.coset !== undefined) {
      this.coset = data.coset;
    }

    if (data.leviCoset !== undefined) {
      this.leviCoset = data.leviCoset;
    }

    if (direction === 'induction') {
      this.sourceGroup = data.levi;
      this.targetGroup = data.group;
      this.sourceCharacters = data.leviCharacters;
      this.targetCharacters = data.groupCharacters;
      this.scalar = data.scalar;
    } else {
      this.sourceGroup = data.group;
      this.targetGroup = data.levi;
      this.sourceCharacters = data.groupCharacters;
      this.targetCharacters = data.leviCharacters;
      this.scalar = Object.freeze(transpose(data.scalar).map((r) => Object.freeze(r)));
    }

    this.rowNames = Object.freeze(this.sourceCharacters.map((c) => c.name));
    this.columnNames = Object.freeze(this.targetCharacters.map((c) => c.name));
    Object.freeze(this);
  }

  /**
   * Apply this map to a virtual character in source order, returning exact target coefficients.
   * Safe integer numbers and bigint inputs are accepted; negative multiplicities are allowed.
   * @throws RangeError for the wrong vector length, fractional/unsafe numbers or invalid scalar inputs.
   * @example harishChandraInduction(rootdatum('gl',3),[0]).apply([0,1]); // [0n,1n,1n]
   */
  apply(coefficients: readonly (number | bigint)[]): readonly bigint[] {
    return applyCharacterMap(this.scalar, coefficients, 'Harish-Chandra');
  }
}

const tableCache = new WeakMap<NormalizedLeviInput, Map<string, HarishChandraTable>>();

function cached(
  input: HarishChandraInput,
  roots: readonly number[],
  direction: HarishChandraDirection,
): HarishChandraTable {
  const normalizedInput = normalizedLeviInput(input, 'Harish-Chandra');
  const data = familyData(normalizedInput, roots);
  const key = `${direction}:${data.leviSimpleRoots.join(',')}`;
  let records = tableCache.get(normalizedInput);
  let table = records?.get(key);

  if (table === undefined) {
    table = new HarishChandraTable(normalizedInput, roots, direction);

    if (records === undefined) {
      records = new Map<string, HarishChandraTable>();
      tableCache.set(normalizedInput, records);
    }

    records.set(key, table);
  }

  return table;
}

/**
 * Return cached exact Harish–Chandra induction from a standard rational Levi in supported A/B/C/D forms or a certified product of them.
 * Rows are rational Levi factor tuples (last factor fastest), columns ambient characters in CHEVIE order.
 * Explicit ordinary directProduct inputs retain each supplied rational factor and its full Frobenius.
 * Supported internal D2 root interchanges stay within their declared PSO4, Spin4 or SO4 factor.
 * Certified length-d factor cycles use the return Frobenius over q^d, retaining the full caller-root chain.
 * Independent lattice factors can contain coupled Dynkin components such as SO4.
 * Certified ambient products tensor the supported factor maps, preserving nested Levi parameters
 * and the caller's actual lattices and full Frobenius. The last factor varies fastest.
 * The actual integral Levi is retained even when its central quotient couples its components.
 * Omitted Levi indices select the Borel torus; all simple roots select the identity map.
 * apply takes a virtual character in rowNames order and returns coefficients in columnNames order.
 * @throws RangeError for invalid indices, a Levi not stable under Frobenius or an unsupported target.
 * @example harishChandraInduction(rootdatum('gl',3),[0]).scalar; // [[1n,1n,0n],[0n,1n,1n]]
 * @example harishChandraInduction(rootdatum('u',3)).scalar; // [[1n,0n,1n]]
 * @example harishChandraInduction(rootdatum('sl',2).product(rootdatum('sl',2))).scalar; // [[1n,1n,1n,1n]]
 * @example harishChandraInduction(rootdatum('so',4),[0]).scalar; // [[1n,1n,0n,0n],[0n,0n,1n,1n]]
 * @example harishChandraInduction(rootdatum('so-',4)).scalar; // [[1n,1n]]
 */
export function harishChandraInduction(
  input: HarishChandraInput,
  leviSimpleRoots: readonly number[] = [],
): HarishChandraTable {
  return cached(input, leviSimpleRoots, 'induction');
}

/**
 * Return cached exact restriction adjoint to Harish–Chandra induction for the selected standard Levi.
 * Source rows are ambient irreducibles, target columns are Levi product irreducibles.
 * In the orthonormal unipotent-character bases its scalar matrix is the induction transpose.
 * @throws RangeError for invalid indices, a Levi not stable under Frobenius or an unsupported target.
 * @example harishChandraRestriction(rootdatum('gl',3),[0]).apply([0,1,0]); // [1n,1n]
 */
export function harishChandraRestriction(
  input: HarishChandraInput,
  leviSimpleRoots: readonly number[] = [],
): HarishChandraTable {
  return cached(input, leviSimpleRoots, 'restriction');
}
