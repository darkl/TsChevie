import { transpose, type Matrix } from '../algebra/Matrix.js';
import type { LaurentPolynomial } from '../algebra/LaurentPolynomial.js';
import type { ValuePolynomial } from '../algebra/RationalLaurentPolynomial.js';
import { Coxeter } from '../coxeter/Coxeter.js';
import { RootDatum } from '../rootdata/RootDatum.js';
import { RootDatumCoset } from '../rootdata/RootDatumCoset.js';
import { applyCharacterMap } from './CharacterMap.js';
import type {
  LusztigInput,
  LusztigDirection,
  LusztigMatrix,
  LusztigCharacter,
  LusztigData,
  RationalLeviFactor,
} from './LusztigTypes.js';
import { typeALusztigData } from './TypeALusztig.js';

const providers: ReadonlyMap<string, typeof typeALusztigData> = new Map<
  string,
  typeof typeALusztigData
>([
  ['A', typeALusztigData],
  ['torus', typeALusztigData],
]);
const dataCache = new WeakMap<RootDatum | RootDatumCoset, Map<string, LusztigData>>();

function normalizedInput(input: LusztigInput): RootDatum | RootDatumCoset {
  if (input instanceof Coxeter) {
    return input.datum;
  }

  if (!(input instanceof RootDatum || input instanceof RootDatumCoset)) {
    throw new RangeError('Lusztig tables require a supported split root datum');
  }

  return input;
}

function familyData(
  input: RootDatum | RootDatumCoset,
  roots: readonly number[],
  word: readonly number[],
): LusztigData {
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
      'Lusztig tables support rational Levis in one split type-A component or a torus',
    );
  }

  const invalid = (i: number): boolean =>
    !Number.isSafeInteger(i) || i < 0 || i >= group.semisimpleRank;

  if (Array.from(roots).some(invalid) || new Set(roots).size !== roots.length) {
    throw new RangeError('Standard Levi indices must be distinct zero-based simple-root indices');
  }

  if (Array.from(word).some(invalid)) {
    throw new RangeError(
      'Lusztig twist word must use zero-based ambient simple-reflection indices',
    );
  }

  const indices = Object.freeze([...roots].sort((a, b) => a - b));
  const twist = Object.freeze([...word]);
  const key = `${indices}|${twist}`;
  let records = dataCache.get(input);
  let data = records?.get(key);

  if (data === undefined) {
    data = provider(group, indices, twist, coset);

    if (records === undefined) {
      records = new Map<string, LusztigData>();
      dataCache.set(input, records);
    }

    records.set(key, data);
  }

  return data;
}

/**
 * Exact Lusztig induction or adjoint restriction for rational Levis in split type A.
 * Signed bigint scalar[source][target] coefficients use orthonormal irreducible
 * bases. Frobenius cycles of equal GL blocks give the source partition factors.
 * The actual integral Levi and its full normalized Frobenius stay on the result.
 */
export class LusztigTable {
  /** Direction; restriction is the adjoint of the same induction matrix. */
  readonly kind: LusztigDirection;
  /** Original ambient paired root datum, including its isogeny and central lattice. */
  readonly group: RootDatum;
  /** Original root-trivial ambient Frobenius coset, when supplied. */
  readonly coset?: RootDatumCoset;
  /** Selected standard Levi in the unchanged ambient character and cocharacter lattices. */
  readonly levi: RootDatum;
  /** Normalized rational Levi Frobenius, obtained from the ambient twist word and full ambient action. */
  readonly leviCoset: RootDatumCoset;
  /** Sorted zero-based input simple roots defining the geometric Levi. */
  readonly leviSimpleRoots: readonly number[];
  /** Ambient simple reflections, in written multiplication order on character rows. */
  readonly twistWord: readonly number[];
  /** Oriented A-chain, starting at the lower-numbered endpoint in the input root frame. */
  readonly chain: readonly number[];
  /** Geometric GL block sizes, including singletons, before Frobenius descent. */
  readonly blockSizes: readonly number[];
  /** Selected input simple-root indices for each geometric block; singleton rows are empty. */
  readonly blockRoots: Matrix;
  /** Rational character factors GL_m(q^d), in increasing first-block order. */
  readonly factors: readonly RationalLeviFactor[];
  /** Actual datum at the source of this direction; the Levi retains coupled central quotients. */
  readonly sourceGroup: RootDatum;
  /** Actual datum at the target of this direction. */
  readonly targetGroup: RootDatum;
  /** Irreducibles in source order; rational Levi degrees use q^d for each length-d cycle. */
  readonly sourceCharacters: readonly LusztigCharacter[];
  /** Irreducibles in target order; partition tuple factors follow factors, last varying fastest. */
  readonly targetCharacters: readonly LusztigCharacter[];
  /** Source character labels, parallel to scalar rows. */
  readonly rowNames: readonly string[];
  /** Target character labels, parallel to scalar columns. */
  readonly columnNames: readonly string[];
  /** Signed exact multiplicities; adjoint restriction transposes induction. */
  readonly scalar: LusztigMatrix;
  /** Signed degree ratio epsilon_G epsilon_L |G^F|_(p') / |L^F|_(p'), with central factors canceled. */
  readonly degreeIndex: LaurentPolynomial;
  /** Degrees of induced Levi irreducibles in rational factor order, for either direction. */
  readonly inducedDegrees: readonly ValuePolynomial[];

  /**
   * Select a geometric standard Levi by zero-based simple roots and its rational form by an ambient Weyl word.
   * The word must normalize the selected root subsystem; within-Levi factors normalize away.
   * Omitted roots select a maximal torus, and an empty word gives Harish–Chandra induction.
   * Signed coefficients are computed by exact Adams operations and Littlewood–Richardson products.
   * @throws RangeError for invalid roots/word, a nonnormalizing twist, unsupported target or direction.
   */
  constructor(
    input: LusztigInput,
    leviSimpleRoots: readonly number[] = [],
    twistWord: readonly number[] = [],
    direction: LusztigDirection = 'induction',
  ) {
    if (direction !== 'induction' && direction !== 'restriction') {
      throw new RangeError('Lusztig direction must be induction or restriction');
    }

    const data = familyData(normalizedInput(input), leviSimpleRoots, twistWord);
    this.kind = direction;
    this.group = data.group;
    this.levi = data.levi;
    this.leviCoset = data.leviCoset;
    this.leviSimpleRoots = data.leviSimpleRoots;
    this.twistWord = data.twistWord;
    this.chain = data.chain;
    this.blockSizes = data.blockSizes;
    this.blockRoots = data.blockRoots;
    this.factors = data.factors;
    this.degreeIndex = data.degreeIndex;
    this.inducedDegrees = data.inducedDegrees;

    if (data.coset !== undefined) {
      this.coset = data.coset;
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
      this.scalar = Object.freeze(transpose(data.scalar).map((row) => Object.freeze(row)));
    }

    this.rowNames = Object.freeze(this.sourceCharacters.map((character) => character.name));
    this.columnNames = Object.freeze(this.targetCharacters.map((character) => character.name));
    Object.freeze(this);
  }

  /**
   * Apply the signed map to a virtual source character and return immutable bigint target coefficients.
   * Safe integer numbers and bigint values are accepted; negative multiplicities are allowed.
   * @throws RangeError for an incompatible length, unsafe/nonintegral input or a sparse coefficient vector.
   * @example lusztigInduction(rootdatum('gl',3),[],[0]).apply([1]); // [-1n,0n,1n]
   */
  apply(coefficients: readonly (number | bigint)[]): readonly bigint[] {
    return applyCharacterMap(this.scalar, coefficients, 'Lusztig');
  }
}

const tableCache = new WeakMap<RootDatum | RootDatumCoset, Map<string, LusztigTable>>();

function cached(
  input: LusztigInput,
  roots: readonly number[],
  word: readonly number[],
  direction: LusztigDirection,
): LusztigTable {
  const group = normalizedInput(input);
  const data = familyData(group, roots, word);
  const key = `${direction}:${data.leviSimpleRoots}|${data.twistWord}`;
  let records = tableCache.get(group);
  let table = records?.get(key);

  if (table === undefined) {
    table = new LusztigTable(group, roots, word, direction);

    if (records === undefined) {
      records = new Map<string, LusztigTable>();
      tableCache.set(group, records);
    }

    records.set(key, table);
  }

  return table;
}

/**
 * Return cached exact Lusztig induction from a rational Levi of one split type-A component.
 * The second argument selects geometric simple roots; the third is a normalizing ambient reflection word.
 * Rows are rational Levi partition tuples and columns ambient partitions; coefficients may be negative.
 * An empty twist agrees with harishChandraInduction. The actual Levi lattices are preserved for all isogenies.
 * @throws RangeError for invalid indices/word, a nonnormalizing twist or unsupported ambient root Frobenius.
 * @example lusztigInduction(rootdatum('gl',3),[],[0]).scalar; // [[-1n,0n,1n]]
 */
export function lusztigInduction(
  input: LusztigInput,
  leviSimpleRoots: readonly number[] = [],
  twistWord: readonly number[] = [],
): LusztigTable {
  return cached(input, leviSimpleRoots, twistWord, 'induction');
}

/**
 * Return exact restriction adjoint to lusztigInduction for the same geometric Levi and rational twist.
 * Rows are ambient characters and columns rational Levi partition tuples. The scalar matrix is the
 * induction transpose, so the signed virtual-character maps satisfy exact inner-product adjunction.
 * @throws RangeError for invalid indices/word, a nonnormalizing twist or unsupported target.
 * @example lusztigRestriction(rootdatum('gl',3),[],[0]).apply([1,0,0]); // [-1n]
 */
export function lusztigRestriction(
  input: LusztigInput,
  leviSimpleRoots: readonly number[] = [],
  twistWord: readonly number[] = [],
): LusztigTable {
  return cached(input, leviSimpleRoots, twistWord, 'restriction');
}
