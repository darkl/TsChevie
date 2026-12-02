import { Coxeter } from '../coxeter/Coxeter.js';
import { RootDatum } from '../rootdata/RootDatum.js';
import { TypeACharacterProvider } from './TypeACharacters.js';
import type {
  UnipotentCharacter,
  UnipotentCharacterFamily,
  UnipotentCharacterProvider,
  UnipotentHarishChandraSeries,
} from './UnipotentCharacterTypes.js';

type CharacterProviderFactory = (group: RootDatum) => UnipotentCharacterProvider;
const typeA: CharacterProviderFactory = (group) => new TypeACharacterProvider(group);
const providers: ReadonlyMap<string, CharacterProviderFactory> = new Map([
  ['A', typeA],
  ['torus', typeA],
]);

/**
 * Exact unipotent character metadata for split type A and split tori.
 * All isogenies and central-torus extensions with one type A component are supported.
 * Characters follow CHEVIE order; type A starts with Steinberg and ends with the
 * trivial character. Degree polynomials are generic in q and require no defining prime.
 * Use unipotentCharacters to reuse a cached record for the same input datum.
 */
export class UnipotentCharacters {
  /** Input root datum, retaining its full character/cocharacter lattices and central torus. */
  readonly group: RootDatum;
  /** Character labels, parameters, exact degrees, a/A-values and Frobenius eigenvalues. */
  readonly characters: readonly UnipotentCharacter[];
  /** Harish–Chandra series in CHEVIE order, with global zero-based character indices. */
  readonly harishChandraSeries: readonly UnipotentHarishChandraSeries[];
  /** Lusztig families and their exact Fourier blocks, independent of Green computation. */
  readonly families: readonly UnipotentCharacterFamily[];

  /**
   * Construct character metadata from a split root datum or a Coxeter group's adjoint datum.
   * Split tori have the single character Id with degree one; a single type A component
   * uses partitions of semisimpleRank+1 for every isogeny and central-torus extension.
   * @throws RangeError for other families, multiple semisimple components or Frobenius cosets.
   */
  constructor(input: RootDatum | Coxeter) {
    let group: RootDatum;

    if (input instanceof Coxeter) {
      group = input.datum;
    } else {
      group = input;
    }

    if (!(group instanceof RootDatum)) {
      throw new RangeError('Unipotent characters require a supported split root datum');
    }

    const create = providers.get(group.components[0]?.type ?? 'torus');

    if (group.components.length > 1 || create === undefined) {
      throw new RangeError('Unipotent character metadata supports split type A and split tori');
    }

    const provider = create(group);
    this.group = group;
    this.characters = provider.characters;
    this.harishChandraSeries = provider.harishChandraSeries;
    this.families = provider.families;
    Object.freeze(this);
  }
}

const cache = new WeakMap<RootDatum, UnipotentCharacters>();

/**
 * Return immutable, cached split type A character metadata for a root datum or Coxeter group.
 * Exact degree polynomials can be evaluated at any integer with degree.evaluate(q).
 * Character, family and Harish–Chandra indices are zero based in CHEVIE order.
 * @throws RangeError for unsupported families, products or Frobenius cosets.
 * @example unipotentCharacters(rootdatum("gl", 3)).characters[1].degree.toString(); // "q^2 + q"
 */
export function unipotentCharacters(input: RootDatum | Coxeter): UnipotentCharacters {
  let group: RootDatum;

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
