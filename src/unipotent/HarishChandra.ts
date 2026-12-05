import { integer } from '../algebra/Rational.js';
import { transpose, type Matrix } from '../algebra/Matrix.js';
import type { LaurentPolynomial } from '../algebra/LaurentPolynomial.js';
import type { ValuePolynomial } from '../algebra/RationalLaurentPolynomial.js';
import { Coxeter } from '../coxeter/Coxeter.js';
import { RootDatum } from '../rootdata/RootDatum.js';
import { RootDatumCoset } from '../rootdata/RootDatumCoset.js';
import type {
  HarishChandraInput,
  HarishChandraDirection,
  HarishChandraMatrix,
  HarishChandraCharacter,
  HarishChandraData,
} from './HarishChandraTypes.js';
import { typeAHarishChandraData } from './TypeAHarishChandra.js';

const providers: ReadonlyMap<string, typeof typeAHarishChandraData> = new Map<
  string,
  typeof typeAHarishChandraData
>([
  ['A', typeAHarishChandraData],
  ['torus', typeAHarishChandraData],
]);
const dataCache = new WeakMap<RootDatum | RootDatumCoset, Map<string, HarishChandraData>>();

function normalizedInput(input: HarishChandraInput): RootDatum | RootDatumCoset {
  if (input instanceof Coxeter) {
    return input.datum;
  }

  if (!(input instanceof RootDatum || input instanceof RootDatumCoset)) {
    throw new RangeError('Harish-Chandra tables require a supported split root datum');
  }

  return input;
}

function familyData(
  input: RootDatum | RootDatumCoset,
  roots: readonly number[],
): HarishChandraData {
  let group: RootDatum;
  let coset: RootDatumCoset | undefined;

  if (input instanceof RootDatumCoset) {
    group = input.W;
    coset = input;
  } else {
    group = input;
  }

  const provider = providers.get(group.components[0]?.type ?? 'torus');
  if (group.components.length > 1 || provider === undefined) {
    throw new RangeError(
      'Harish-Chandra tables support standard Levis in one split type-A component or a torus',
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
    data = provider(group, indices, coset);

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
 * Supported targets have one split type-A component, including central isogenies
 * and extensions. scalar[source][target] contains bigint multiplicities. Induction
 * sources use Cartesian Levi partition tuples; restriction reverses the axes.
 * The actual Levi paired lattice is retained independently of that character indexing.
 */
export class HarishChandraTable {
  /** Direction of the map; restriction is adjoint in the orthonormal irreducible bases. */
  readonly kind: HarishChandraDirection;
  /** Original ambient datum, including its integral isogeny and central directions. */
  readonly group: RootDatum;
  /** Original root-trivial Frobenius coset when supplied. */
  readonly coset?: RootDatumCoset;
  /** Standard Levi in the same ambient character/cocharacter lattices as group. */
  readonly levi: RootDatum;
  /** Ambient Frobenius restricted to the actual Levi, when supplied. */
  readonly leviCoset?: RootDatumCoset;
  /** Sorted zero-based simple roots of the Levi, in the input numbering. */
  readonly leviSimpleRoots: readonly number[];
  /** A-chain starting at the lower-numbered endpoint, fixing factor order under root reordering. */
  readonly chain: readonly number[];
  /** Ordered GL block sizes, including singleton factors; their sum is semisimpleRank+1. */
  readonly blockSizes: readonly number[];
  /** Input simple-root indices within each ordered block; singleton blocks have empty rows. */
  readonly blockRoots: Matrix;
  /** Actual root datum at the source of this direction. */
  readonly sourceGroup: RootDatum;
  /** Actual root datum at the target of this direction. */
  readonly targetGroup: RootDatum;
  /** Irreducibles in source order; Levi characters retain product partition parameters. */
  readonly sourceCharacters: readonly HarishChandraCharacter[];
  /** Irreducibles in target order, with exact generic degree polynomials. */
  readonly targetCharacters: readonly HarishChandraCharacter[];
  /** Source labels parallel to scalar rows. */
  readonly rowNames: readonly string[];
  /** Target labels parallel to scalar columns. */
  readonly columnNames: readonly string[];
  /** Exact multiplicities with source rows and target columns; restriction transposes induction. */
  readonly scalar: HarishChandraMatrix;
  /** Flag index [G^F:P^F] as a q-multinomial, independent of central isogeny. */
  readonly parabolicIndex: LaurentPolynomial;
  /** Generic degrees of induced Levi irreducibles, always in Levi product order for either direction. */
  readonly inducedDegrees: readonly ValuePolynomial[];

  /**
   * Select a standard Levi by input simple-root indices; omission selects a maximal torus.
   * The input may be GL/SL/PGL, an intermediate type-A quotient, a central extension
   * or a coset fixing every simple root. Reordered paired roots preserve the caller's frame.
   * Multiplicities use rank-general Littlewood–Richardson tableaux and no value tables.
   * @throws RangeError for invalid/duplicate indices, unsupported families or nontrivial root Frobenius.
   */
  constructor(
    input: HarishChandraInput,
    leviSimpleRoots: readonly number[] = [],
    direction: HarishChandraDirection = 'induction',
  ) {
    if (direction !== 'induction' && direction !== 'restriction') {
      throw new RangeError('Harish-Chandra direction must be induction or restriction');
    }

    const data = familyData(normalizedInput(input), leviSimpleRoots);
    this.kind = direction;
    this.group = data.group;
    this.levi = data.levi;
    this.leviSimpleRoots = data.leviSimpleRoots;
    this.chain = data.chain;
    this.blockSizes = data.blockSizes;
    this.blockRoots = data.blockRoots;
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
    if (coefficients.length !== this.sourceCharacters.length) {
      throw new RangeError(
        'Harish-Chandra coefficient vector must match the source character basis',
      );
    }

    const values = Array.from(coefficients, integer);
    return Object.freeze(
      this.targetCharacters.map((_, j) =>
        values.reduce((n, v, i) => n + v * this.scalar[i][j], 0n),
      ),
    );
  }
}

const tableCache = new WeakMap<RootDatum | RootDatumCoset, Map<string, HarishChandraTable>>();

function cached(
  input: HarishChandraInput,
  roots: readonly number[],
  direction: HarishChandraDirection,
): HarishChandraTable {
  const group = normalizedInput(input);
  const data = familyData(group, roots);
  const key = `${direction}:${data.leviSimpleRoots.join(',')}`;
  let records = tableCache.get(group);
  let table = records?.get(key);

  if (table === undefined) {
    table = new HarishChandraTable(group, roots, direction);

    if (records === undefined) {
      records = new Map<string, HarishChandraTable>();
      tableCache.set(group, records);
    }

    records.set(key, table);
  }

  return table;
}

/**
 * Return cached exact Harish–Chandra induction from a split type-A standard Levi to its ambient group.
 * Rows are Levi partition tuples in product order (last factor fastest), columns ambient partitions.
 * The actual integral Levi is retained even when its central quotient couples its components.
 * Omitted Levi indices select the maximal torus; all simple roots select the identity map.
 * @throws RangeError for invalid indices, unsupported target families or non-split root Frobenius.
 * @example harishChandraInduction(rootdatum('gl',3),[0]).scalar; // [[1n,1n,0n],[0n,1n,1n]]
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
 * @throws RangeError for invalid indices, unsupported target families or non-split root Frobenius.
 * @example harishChandraRestriction(rootdatum('gl',3),[0]).apply([0,1,0]); // [1n,1n]
 */
export function harishChandraRestriction(
  input: HarishChandraInput,
  leviSimpleRoots: readonly number[] = [],
): HarishChandraTable {
  return cached(input, leviSimpleRoots, 'restriction');
}
