import { twistedD2CharacterProvider } from './type-d/so4/TwistedD2Characters.js';
import { unipotentFamilyType } from './FamilyType.js';
import { splitSO4CharacterProvider } from './type-d/so4/SO4Characters.js';
import { RootDatumProduct } from '../rootdata/RootDatumProduct.js';
import {
  productCharacterProvider,
  ProductUnipotentCharacters,
} from './products/ProductCharacters.js';
import { ExactUnipotentCharacters } from './ExactUnipotentCharacters.js';
import { ReeFrobenius } from '../rootdata/ReeFrobenius.js';
import { f4UnipotentCharacterProvider } from './exceptional/F4UnipotentCharacters.js';
import { Coxeter } from '../coxeter/Coxeter.js';
import { RootDatumCoset } from '../rootdata/RootDatumCoset.js';
import { classicalBCCharacterProvider } from './classical/characters/ClassicalBCCharacters.js';
import { classicalDCharacterProvider } from './type-d/ClassicalDCharacters.js';
import { typeACharacterProvider } from './type-a/UnitaryCharacters.js';
import { RootDatum } from '../rootdata/RootDatum.js';
import { TypeACharacterProvider } from './type-a/TypeACharacters.js';
import type {
  UnipotentCharacter,
  UnipotentCharacterFamily,
  UnipotentCharacterProvider,
  UnipotentHarishChandraSeries,
} from './UnipotentCharacterTypes.js';

/** Ordinary datum, Frobenius coset or Coxeter input for rational-coefficient standalone character metadata. */
export type UnipotentCharacterInput = RootDatum | RootDatumCoset | Coxeter;
type CharacterProviderFactory = (
  group: RootDatum,
  coset?: RootDatumCoset,
) => UnipotentCharacterProvider;
const typeA: CharacterProviderFactory = (group) => new TypeACharacterProvider(group);
const providers: ReadonlyMap<string, CharacterProviderFactory> = new Map([
  ['product', productCharacterProvider],
  ['A', typeACharacterProvider],
  ['B', classicalBCCharacterProvider],
  ['C', classicalBCCharacterProvider],
  ['D', classicalDCharacterProvider],
  ['so4', splitSO4CharacterProvider],
  ['twistedD2', twistedD2CharacterProvider],
  ['F', f4UnipotentCharacterProvider],
  ['torus', typeA],
]);

/**
 * Exact unipotent character metadata for split A/B/C/D, unitary A, order-two D, triality D4, split F4 and tori.
 * All isogenies and central-torus extensions with one supported component are included.
 * Certified integral products tensor the standalone factor catalogs in Cartesian order.
 * Twisted D2 has native orbit-A1 partitions with distinct actual and almost HC series.
 * Split SO4 retains its coupled lattice and native A1 x A1 character parameters.
 * Characters follow CHEVIE order; split A starts with Steinberg and ends with the
 * trivial character. Degree polynomials are generic in q and require no defining prime.
 * Use unipotentCharacters to reuse a cached record for the same input datum.
 */
export class UnipotentCharacters {
  /** Input root datum, retaining its full character/cocharacter lattices and central torus. */
  readonly group: RootDatum;
  /** Original Frobenius coset, including the full ambient central action, when supplied. */
  readonly coset?: RootDatumCoset;
  /** Character labels, parameters, exact degrees, a/A-values and Frobenius eigenvalues. */
  readonly characters: readonly UnipotentCharacter[];
  /** Harish–Chandra series in CHEVIE order, with global zero-based character indices. */
  readonly harishChandraSeries: readonly UnipotentHarishChandraSeries[];
  /**
   * Almost-character series in the fake-degree basis, with their relative Frobenius.
   * Their members and relative groups can differ from actual induction series.
   */
  readonly almostHarishChandraSeries: readonly UnipotentHarishChandraSeries[];
  /** Lusztig families and exact Fourier blocks, ordered by least global character index. */
  readonly families: readonly UnipotentCharacterFamily[];

  /**
   * Construct metadata from a split datum, a unitary or D graph coset or a Coxeter group's adjoint datum.
   * Tori have the single character Id with degree one. Type A uses partitions of
   * semisimpleRank+1; split B/C/D and order-two D use normalized symbols, including split-D constituent indices.
   * Triality and split F4 use an inducing cuspidal label and a relative Weyl-character parameter;
   * F4 B2 induction retains a signed-partition pair.
   * The input lattices and the ambient Frobenius action are retained.
   * @throws RangeError for unsupported factor APIs, other coupled central quotients or factor-permuting Frobenius.
   */
  constructor(input: UnipotentCharacterInput) {
    let group: RootDatum;

    if (input instanceof Coxeter) {
      group = input.datum;
    } else if (input instanceof RootDatumCoset) {
      group = input.W;
      this.coset = input;
    } else {
      group = input;
    }

    if (!(group instanceof RootDatum)) {
      throw new RangeError(
        'Unipotent characters require a supported root datum or Frobenius coset',
      );
    }

    const key = unipotentFamilyType(group, this.coset);

    const create = providers.get(key);

    if (create === undefined) {
      throw new RangeError(
        'Unipotent character metadata supports split type A, unitary type A, split B/C/D, order-two D, triality D4, split F4 and tori',
      );
    }

    const provider = create(group, this.coset);
    this.group = group;
    this.characters = provider.characters;
    this.harishChandraSeries = provider.harishChandraSeries;
    this.almostHarishChandraSeries = provider.almostHarishChandraSeries;
    this.families = provider.families;
    Object.freeze(this);
  }
}

const cache = new WeakMap<RootDatum | RootDatumCoset, UnipotentCharacters>();
const productCache = new WeakMap<RootDatumProduct, ProductUnipotentCharacters>();
const exactCache = new WeakMap<ReeFrobenius, ExactUnipotentCharacters>();

/**
 * Return immutable, cached split A/B/C/D, unitary A, order-two D, triality or split F4 characters for a datum, coset or Coxeter group.
 * Exact degree polynomials can be evaluated at any integer with degree.evaluate(q).
 * Certified independent factor cycles retain each return provider's rational
 * catalog over q^d, its Fourier phases and the cuspidal Levi in every copy.
 * Character and series-member indices are zero based in CHEVIE character order.
 * Families are ordered by least global character index, preserving each Fourier block and its member order.
 * harishChandraSeries and almostHarishChandraSeries are distinct structures.
 * Unitary generic and fake degrees use (-1)^A D(-q) and (-1)^a D(-q), respectively,
 * where D is the split hook polynomial; fake degrees use the preferred Frobenius extension.
 * Split B/C/D and order-two D use symbol families and hook fake degrees. Order-two D has actual defects
 * 2 modulo 4, almost defects 0 modulo 4 and preferred-extension signed fake degrees.
 * Its Fourier blocks retain the source orientation; generic degrees use D=S^T f.
 * Triality retains distinct actual and almost series, with harishChandra parameters.
 * Split F4 has 25 principal characters, five B2-induced bipartitions and seven cuspidals;
 * narrow harishChandraBipartition before reading its two relative partition rows.
 * Narrow parameter.kind before reading partition parts, symbol rows or relative parameters.
 * Construction is independent of class and Green-table computation.
 * @throws RangeError for unsupported factor APIs, other coupled central quotients or factor-permuting Frobenius.
 * @example unipotentCharacters(rootdatum("F4")).harishChandraSeries.map(s => s.characterIndices.length); // [25,5,1,1,1,1,1,1,1]
 * @example unipotentCharacters(rootdatum("3D4")).harishChandraSeries.map(s => s.characterIndices.length); // [6,1,1]
 * @example unipotentCharacters(rootdatum("spin-", 18)).harishChandraSeries.map(s => s.characterIndices.length); // [185,1]
 * @example unipotentCharacters(rootdatum("u", 6)).almostHarishChandraSeries.map(s => s.characterIndices.length); // [11]
 * @example unipotentCharacters(rootdatum("u", 10)).harishChandraSeries.map(s => s.characterIndices.length); // [36,5,1]
 * @example unipotentCharacters(rootdatum("sp", 12)).harishChandraSeries.map(s => s.relativeRank); // [6,4,0]
 * @example unipotentCharacters(rootdatum("gl", 3)).characters[1].degree.toString(); // "q^2 + q"
 */
export function unipotentCharacters(input: UnipotentCharacterInput): UnipotentCharacters;
/**
 * Return the cached standalone Ree F4 catalog of all 21 characters in exact cyclotomic half-powers.
 * Actual Harish–Chandra induction has sizes 7+2+2+ten singletons; almost induction
 * has sizes 11+3+seven singletons. Stable Springer blocks are a separate catalog.
 * Pass the field size Q to degree.evaluate(Q), using its exact positive square root.
 * The full Q=2 group retains both linear characters. No value tables are built.
 * @example unipotentCharacters(rootdatum('2F4')).characters[10].degree.evaluate(2).toBigInt(); // 1n
 */
export function unipotentCharacters(input: ReeFrobenius): ExactUnipotentCharacters;
/**
 * Return the cached standalone tensor catalog for an explicit direct product.
 * Characters and series use Cartesian factor order, with the last factor varying fastest.
 * Generic/fake degrees retain exact cyclotomic half-powers; Fourier blocks retain exact
 * cyclotomic coefficients. Hecke exponents use v=sqrt(q), including ordinary factors.
 * The result retains the actual integral direct sum and each original factor Frobenius.
 * @throws RangeError if a factor has no supported standalone character catalog.
 * @example unipotentCharacters(directProduct(rootdatum('gl',2),rootdatum('gl',2))).characters[0].degree.evaluate(3).toBigInt(); // 9n
 */
export function unipotentCharacters(input: RootDatumProduct): ProductUnipotentCharacters;
/** Return the corresponding rational or cyclotomic catalog for a supported input, retaining its scalar type. */
export function unipotentCharacters(
  input: UnipotentCharacterInput | ReeFrobenius | RootDatumProduct,
): UnipotentCharacters | ExactUnipotentCharacters | ProductUnipotentCharacters;
/** Select the exact exceptional-isogeny boundary once, then reuse the input's cached catalog. */
export function unipotentCharacters(
  input: UnipotentCharacterInput | ReeFrobenius | RootDatumProduct,
): UnipotentCharacters | ExactUnipotentCharacters | ProductUnipotentCharacters {
  if (input instanceof RootDatumProduct) {
    let result = productCache.get(input);

    if (result === undefined) {
      result = new ProductUnipotentCharacters(input);
      productCache.set(input, result);
    }

    return result;
  }

  if (input instanceof ReeFrobenius) {
    let result = exactCache.get(input);

    if (result === undefined) {
      result = new ExactUnipotentCharacters(input);
      exactCache.set(input, result);
    }

    return result;
  }

  let group: RootDatum | RootDatumCoset;

  if (input instanceof Coxeter) {
    group = input.datum;
  } else {
    group = input;
  }

  let result = cache.get(group);

  if (result === undefined) {
    result = new UnipotentCharacters(group);
    cache.set(group, result);
  }

  return result;
}
