import { twistedD2LusztigData } from '../shared/TwistedD2Levi.js';
import { so4LusztigData } from '../shared/SO4Levi.js';
import { transpose, type Matrix } from '../../../algebra/Matrix.js';
import type { LaurentPolynomial } from '../../../algebra/LaurentPolynomial.js';
import type { ValuePolynomial } from '../../../algebra/RationalLaurentPolynomial.js';
import type { RootDatum } from '../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../rootdata/RootDatumCoset.js';
import { applyCharacterMap } from '../shared/CharacterMap.js';
import { leviAmbient, leviProviderKey, normalizedLeviInput } from '../shared/LeviInput.js';
import type { LeviFactors, NormalizedLeviInput } from '../shared/LeviInput.js';
import type {
  LusztigInput,
  LusztigDirection,
  LusztigMatrix,
  LusztigCharacter,
  LusztigData,
  RationalLeviFactor,
} from './LusztigTypes.js';
import { classicalDLusztigData } from './ClassicalDLusztig.js';
import { classicalLusztigData } from './ClassicalLusztig.js';
import { productLeviData } from '../shared/ProductLevi.js';
import { typeALusztigData } from './TypeALusztig.js';

type LusztigProvider = (
  group: RootDatum,
  indices: readonly number[],
  word: readonly number[],
  coset?: RootDatumCoset,
  factors?: LeviFactors,
) => LusztigData;

const providers: ReadonlyMap<string, LusztigProvider> = new Map<string, LusztigProvider>([
  ['A', typeALusztigData],
  ['B', classicalLusztigData],
  ['C', classicalLusztigData],
  ['D', classicalDLusztigData],
  ['torus', typeALusztigData],
  ['product', productData],
  ['twistedD2', twistedD2LusztigData],
  ['so4', so4LusztigData],
]);
const dataCache = new WeakMap<NormalizedLeviInput, Map<string, LusztigData>>();

function productData(
  group: RootDatum,
  roots: readonly number[],
  word: readonly number[],
  coset?: RootDatumCoset,
  factors?: LeviFactors,
): LusztigData {
  return productLeviData(
    group,
    roots,
    word,
    coset,
    (
      input: RootDatum | RootDatumCoset,
      indices: readonly number[],
      twist: readonly number[],
    ): LusztigData => familyData(input, indices, twist),
    (factor: LusztigData): LaurentPolynomial => factor.degreeIndex,
    factors,
  );
}

function familyData(
  input: NormalizedLeviInput,
  roots: readonly number[],
  word: readonly number[],
): LusztigData {
  const { group, coset, factors } = leviAmbient(input);
  let family = 'product';

  if (factors === undefined) {
    family = leviProviderKey(group, coset);
  }

  const provider = providers.get(family);

  if (provider === undefined) {
    throw new RangeError(
      'Lusztig tables support rational Levis in split A/B/C/D, unitary A, order-two D or triality D4 components, certified products, or a torus',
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
    data = provider(group, indices, twist, coset, factors);

    if (records === undefined) {
      records = new Map<string, LusztigData>();
      dataCache.set(input, records);
    }

    records.set(key, data);
  }

  return data;
}

/**
 * Exact Lusztig induction or adjoint restriction for rational Levis in split A/B/C/D, unitary A, order-two D or triality D4.
 * Certified ambient products compose fixed factors and reduce length-d factor cycles
 * through the ordered return twist over q^d, using the return-provider labels.
 * Signed bigint scalar[source][target] coefficients use orthonormal irreducible
 * bases. Signed Frobenius cycles of GL blocks give partition factors, following
 * an initial classical factor when present. Split D2/D3 use A1 x A1/A3;
 * order-two D2/D3 use A1(q^2)/unitary A3 indexing models.
 * Order-two D uses preferred odd-signed-coset extensions and separate almost/actual symbols.
 * Triality uses preferred Weyl-coset extensions and actual Harish-Chandra labels.
 * The actual integral Levi and its full normalized Frobenius stay on the result.
 */
export class LusztigTable {
  /** Direction; restriction is the adjoint of the same induction matrix. */
  readonly kind: LusztigDirection;
  /** Original ambient paired root datum, including its isogeny and central lattice. */
  readonly group: RootDatum;
  /** Original ambient Frobenius coset, including its full central action, when supplied. */
  readonly coset?: RootDatumCoset;
  /** Selected standard Levi in the unchanged ambient character and cocharacter lattices. */
  readonly levi: RootDatum;
  /** Normalized rational Levi Frobenius, obtained from the ambient twist word and full ambient action. */
  readonly leviCoset: RootDatumCoset;
  /** Sorted zero-based input simple roots defining the geometric Levi. */
  readonly leviSimpleRoots: readonly number[];
  /** Ambient simple reflections, in written multiplication order on character rows. */
  readonly twistWord: readonly number[];
  /** Product chains follow ordered factor orbits and their full Frobenius transport. Oriented simple-root chain; A starts at the lower-numbered endpoint, B/C at its multiple-edge tip; D lists both fork ends first; triality retains the oriented component frame. */
  readonly chain: readonly number[];
  /** Rank of the initial B/C/D Levi segment in a single ambient component. Products retain separate nested factor parameters. */
  readonly classicalRank?: number;
  /** Initial classical support, when present, in the caller's numbering; D uses sorted input order. */
  readonly classicalRoots?: readonly number[];
  /** GL-model block sizes after the initial classical segment. Cyclic ambient factors retain the representative model over q^d. Triality type-A components use rank+1; its tori and full group have no GL blocks. */
  readonly blockSizes: readonly number[];
  /** Selected input simple-root indices for each representative character-model block; singleton rows are empty. */
  readonly blockRoots: Matrix;
  /** GL_m(q^d) or U_m(q^d) character-model factors, ordered by lowest block. Triality cycles use GL/U models, including unitary A2; triality tori have a single Id basis and an empty factor list. */
  readonly factors: readonly RationalLeviFactor[];
  /** Actual datum at the source of this direction; the Levi retains coupled central quotients. */
  readonly sourceGroup: RootDatum;
  /** Actual datum at the target of this direction. */
  readonly targetGroup: RootDatum;
  /** Irreducibles parallel to scalar rows; Levi tuples vary their last factor fastest and evaluate each orbit factor at q^d. */
  readonly sourceCharacters: readonly LusztigCharacter[];
  /** Irreducibles parallel to scalar columns. A Levi basis puts its classical factor first, then rational GL/U factors. */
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
   * The written word w acts on character rows before the full ambient F.
   * The composition wF must normalize the root subsystem; within-Levi factors normalize away.
   * Omitted roots select a maximal torus. An empty word on a Frobenius-stable Levi gives Harish–Chandra induction.
   * Signed coefficients use exact Weyl-coset inner products, Adams/Schur operations
   * and family Fourier matrices, including nonprincipal series. Triality proper-Levi
   * coset inner products recover both actual cuspidal constituents when present.
   * Split SO4 uses its native A1 x A1 characters while retaining the coupled Levi lattice and full Frobenius.
   * Interchanging D2 uses the general D coset kernel, retaining order-four tori and rejecting singleton Levis.
   * Certified products tensor factor maps in Cartesian order, last factor fastest,
   * retaining nested source parameters and the actual full-lattice Levi coset.
   * scalar[source][target] follows rowNames and columnNames for the selected direction.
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

    const data = familyData(normalizedLeviInput(input, 'Lusztig'), leviSimpleRoots, twistWord);
    this.kind = direction;
    this.group = data.group;
    this.levi = data.levi;
    this.leviCoset = data.leviCoset;
    this.leviSimpleRoots = data.leviSimpleRoots;
    this.twistWord = data.twistWord;
    this.chain = data.chain;

    if (data.classicalRank !== undefined) {
      this.classicalRank = data.classicalRank;
    }

    if (data.classicalRoots !== undefined) {
      this.classicalRoots = data.classicalRoots;
    }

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

const tableCache = new WeakMap<NormalizedLeviInput, Map<string, LusztigTable>>();

function cached(
  input: LusztigInput,
  roots: readonly number[],
  word: readonly number[],
  direction: LusztigDirection,
): LusztigTable {
  const normalizedInput = normalizedLeviInput(input, 'Lusztig');
  const data = familyData(normalizedInput, roots, word);
  const key = `${direction}:${data.leviSimpleRoots}|${data.twistWord}`;
  let records = tableCache.get(normalizedInput);
  let table = records?.get(key);

  if (table === undefined) {
    table = new LusztigTable(normalizedInput, roots, word, direction);

    if (records === undefined) {
      records = new Map<string, LusztigTable>();
      tableCache.set(normalizedInput, records);
    }

    records.set(key, table);
  }

  return table;
}

/**
 * Return cached exact Lusztig induction from a rational Levi in supported A/B/C/D forms or a certified product of them.
 * The second argument selects geometric simple roots; the third is an ambient reflection word w with wF normalizing the Levi.
 * Rows are rational Levi tensor parameters (last factor fastest), columns ambient characters
 * in CHEVIE order. Coefficients may be negative; apply maps row-order to column-order vectors.
 * An empty twist on a Frobenius-stable Levi agrees with harishChandraInduction; actual lattices and full Frobenius are retained.
 * Explicit ordinary directProduct inputs retain supplied rational factors and their full Frobenius.
 * Supported internal D2 root interchanges stay within their declared PSO4, Spin4 or SO4 factor.
 * Certified products tensor factor-orbit maps in Cartesian order, with nested source parameters and the last factor fastest.
 * A length-d orbit uses (wF)^d and the return-provider character basis over q^d, preserving the full caller-root chain.
 * @throws RangeError for invalid indices/word, a nonnormalizing twist or unsupported ambient root Frobenius.
 * @example lusztigInduction(rootdatum('gl',3),[],[0]).scalar; // [[-1n,0n,1n]]
 * @example lusztigInduction(rootdatum('sl',2).product(rootdatum('sl',2)),[],[0,1]).scalar; // [[1n,-1n,-1n,1n]]
 * @example lusztigInduction(rootdatum('so',4),[0],[1]).scalar; // [[-1n,1n,0n,0n],[0n,0n,-1n,1n]]
 * @example lusztigInduction(rootdatum('so-',4),[],[0]).scalar; // [[-1n,1n]]
 * @example lusztigInduction(rootdatum('u',3),[],[0]).scalar; // [[-1n,-1n,1n]]
 * @example lusztigInduction(rootdatum('sp',4),[],[0,1]).scalar; // [[0n,-1n,1n,1n,0n,1n]]
 * @example lusztigInduction(rootdatum('spin-',8),[0,1],[2,0,1,2]).apply([0,0,0,1]); // [-1n,0n,1n,0n,0n,1n,2n,0n,1n,0n]
 * @example lusztigInduction(rootdatum('3D4'),[],[0]).scalar; // [[1n,-1n,0n,0n,1n,-1n,0n,0n]]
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
 * Rows are ambient characters and columns rational Levi tensor parameters. The scalar matrix is the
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
