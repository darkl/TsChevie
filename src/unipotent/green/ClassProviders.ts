import { twistedD2Provider } from '../type-d/so4/TwistedD2Provider.js';
import { splitSO4Provider } from '../type-d/so4/SO4Provider.js';
import { CyclotomicLaurentPolynomial } from '../../algebra/CyclotomicLaurentPolynomial.js';
import type { ValuePolynomial } from '../../algebra/RationalLaurentPolynomial.js';
import { explicitFactors, IntegralFactorizationError } from '../../rootdata/DirectFactors.js';
import { RootDatumProduct } from '../../rootdata/RootDatumProduct.js';
import { unipotentFamilyType } from '../FamilyType.js';
import { CentralTorusClassFamily } from '../products/CentralTorusClasses.js';
import { ProductUnipotentFamily } from '../products/ProductFamily.js';
import { ReeFrobenius } from '../../rootdata/ReeFrobenius.js';
import { RootDatum } from '../../rootdata/RootDatum.js';
import { RootDatumCoset } from '../../rootdata/RootDatumCoset.js';
import { classicalBCProvider } from '../classical/ClassicalBCProvider.js';
import { F4UnipotentFamily } from '../exceptional/F4Provider.js';
import { G2Characteristic2UnipotentFamily } from '../exceptional/G2Characteristic2Provider.js';
import { G2Characteristic3UnipotentFamily } from '../exceptional/G2Characteristic3Provider.js';
import { G2UnipotentFamily } from '../exceptional/G2Provider.js';
import { ReeF4UnipotentFamily } from '../exceptional/ReeF4Provider.js';
import { finiteField, type FiniteField } from '../FiniteField.js';
import { factorOrbitFamily as productProvider } from '../products/FactorOrbitFamily.js';
import { typeAProvider } from '../type-a/TypeAProvider.js';
import { unitaryProvider } from '../type-a/UnitaryProvider.js';
import { typeDProvider } from '../type-d/TypeDProvider.js';
import type {
  UnipotentClassMetadata,
  UnipotentFamily,
  UnipotentValueProvider,
} from '../UnipotentFamily.js';
import type { ExactICCSeriesData, ICCSeriesData, ICCTableOptions } from './ICCTypes.js';
import { torusProvider } from './TorusProvider.js';
import type { UnipotentClasses } from './UnipotentClasses.js';

/** Polynomial domains implemented by the family table capabilities. */
export type ScalarPolynomial = ValuePolynomial | CyclotomicLaurentPolynomial;
/** Class-first family capability; value and ICC operations remain lazy. */
export type Family = UnipotentFamily<ScalarPolynomial>;
type FamilyFactory = (group: RootDatum, characteristic: number, coset?: RootDatumCoset) => Family;

const g2Factories: ReadonlyMap<number, () => Family> = new Map<number, () => Family>([
  [2, () => new G2Characteristic2UnipotentFamily()],
  [3, () => new G2Characteristic3UnipotentFamily()],
]);

// Select a family capability once; class-only construction leaves its value matrices lazy.
const splitFamilyFactories: ReadonlyMap<string, FamilyFactory> = new Map<string, FamilyFactory>([
  ['product', productProvider],
  ['A', typeAProvider],
  ['torus', torusProvider],
  ['B', classicalBCProvider],
  ['C', classicalBCProvider],
  ['D', typeDProvider],
  ['so4', splitSO4Provider],
  ['F', (group, characteristic) => new F4UnipotentFamily(group, characteristic)],
  [
    'G',
    (_group, characteristic) =>
      g2Factories.get(characteristic)?.() ?? new G2UnipotentFamily(characteristic),
  ],
]);

// A Frobenius coset has its own supported families, even when its diagram action is trivial.
const cosetFamilyFactories: ReadonlyMap<string, FamilyFactory> = new Map([
  ['product', productProvider],
  ['A', unitaryProvider],
  ['torus', torusProvider],
  ['B', classicalBCProvider],
  ['C', classicalBCProvider],
  ['D', typeDProvider],
  ['so4', splitSO4Provider],
  ['twistedD2', twistedD2Provider],
]);

const reeFamilyFactories: ReadonlyMap<string, (frobenius: ReeFrobenius) => Family> = new Map([
  ['F', (frobenius) => new ReeF4UnipotentFamily(frobenius)],
]);

/** Select the class capability before requesting any Green or ICC matrices. */
export function classProvider(
  group: RootDatum,
  input: RootDatum | RootDatumCoset | ReeFrobenius | RootDatumProduct,
  characteristic: number,
): Family {
  let coset: RootDatumCoset | undefined;
  let registry = splitFamilyFactories;
  if (input instanceof RootDatumCoset) {
    coset = input;
    registry = cosetFamilyFactories;
  }

  const create = registry.get(unipotentFamilyType(group, coset));
  if (create === undefined) {
    throw new RangeError(
      'Class metadata supports split A, B/C, D, F4, G2, unitary A, supported D twists and tori',
    );
  }

  if (input instanceof RootDatumProduct) {
    return new ProductUnipotentFamily(group, characteristic, undefined, explicitFactors(input));
  }
  if (input instanceof ReeFrobenius) {
    const exceptional = reeFamilyFactories.get(group.components[0].type);
    if (exceptional === undefined) {
      throw new RangeError('Ree class metadata requires a supported exceptional isogeny');
    }
    return exceptional(input);
  }

  try {
    return create(group, characteristic, coset);
  } catch (error) {
    if (
      !(error instanceof IntegralFactorizationError) ||
      group.rank <= group.semisimpleRank ||
      group.rootLattice.quotient.torsion.length !== 0
    ) {
      throw error;
    }
    return new CentralTorusClassFamily(group, characteristic, coset);
  }
}

/** One selected family per immutable class record, shared by metadata, ICC and value boundaries. */
export const providers = new WeakMap<UnipotentClasses, Family>();

/**
 * Request a pure family-certified forward action on field-aware rational labels.
 * rootPermutation is the pullback on this datum's positive simple base.
 * Providers certify nontrivial geometric actions and actions on split rational
 * labels. A root-fixing action fixes geometric supports; field metadata with
 * exactly one rational label on each support then certifies its full action.
 * Multiple labels still require the provider's diagonal-action certificate.
 */
export function familyRationalClassPermutation(
  uc: UnipotentClasses,
  rootPermutation: readonly number[],
  field: FiniteField,
  ambient: RootDatum,
): readonly number[] | undefined {
  finiteField(field.q, uc.characteristic);
  const rank = uc.group.semisimpleRank;
  if (
    rootPermutation.length !== rank ||
    new Set(rootPermutation).size !== rank ||
    rootPermutation.some((image) => !Number.isSafeInteger(image) || image < 0 || image >= rank)
  ) {
    throw new RangeError('A class action requires a permutation of the connected simple roots');
  }
  const family = providers.get(uc)!;
  const permutation = family.rationalClassPermutation?.(rootPermutation, field, ambient);
  if (permutation !== undefined) {
    return permutation;
  }
  if (rootPermutation.some((image, i) => image !== i)) {
    return undefined;
  }
  const columns = family.classMetadataAt?.(field).rationalClasses;
  if (
    columns === undefined ||
    new Set(columns.map(([support]) => support)).size !== columns.length
  ) {
    return undefined;
  }
  // Root-fixing diagonal conjugation is inner geometrically. A unique rational
  // class on each stable support leaves no further descent choice to move.
  return Object.freeze(columns.map((_, i) => i));
}

/** Return pure family metadata, using the field-specific capability when implemented. */
export function familyClassMetadata(
  uc: UnipotentClasses,
  field?: FiniteField,
): UnipotentClassMetadata | undefined {
  const family = providers.get(uc)!;

  if (field !== undefined) {
    finiteField(field.q, uc.characteristic);

    if (family.classMetadataAt !== undefined) {
      return family.classMetadataAt(field);
    }

    const characteristic = family.specializationCharacteristic?.(field);

    if (characteristic !== undefined && characteristic !== uc.characteristic) {
      throw new RangeError(
        'Product field metadata requires compatible characteristic-specific factor records',
      );
    }
  }

  return family.classMetadata;
}

/** Delegate ICC to the selected family without evaluating Green or unipotent rows. */
export function familyICCProvider(
  uc: UnipotentClasses,
  index: number,
  options: ICCTableOptions,
): ICCSeriesData {
  const family = providers.get(uc)!;

  if (family.iccSeries === undefined) {
    throw new RangeError('ICC series are not available for this family');
  }

  let field: FiniteField | undefined;

  if (options.fieldSize !== undefined) {
    field = finiteField(options.fieldSize, uc.characteristic);
  }

  return family.iccSeries(index, field);
}

/**
 * Request a family's exact ICC factors independently of either value-row transform.
 * Returns undefined to let the ICC boundary request the family's rational factors.
 */
export function familyExactICCProvider(
  uc: UnipotentClasses,
  index: number,
  options: ICCTableOptions,
): ExactICCSeriesData | undefined {
  const family = providers.get(uc)!;

  if (family.exactICCSeries === undefined) {
    return undefined;
  }

  let field: FiniteField | undefined;

  if (options.fieldSize !== undefined) {
    field = finiteField(options.fieldSize, uc.characteristic);
  }

  return family.exactICCSeries(index, field);
}

/** Request the table capability only at a value entry point, never during class enumeration. */
export function familyValueProvider(
  uc: UnipotentClasses,
  fieldSize?: number | bigint,
): UnipotentValueProvider<ScalarPolynomial> {
  if (fieldSize === undefined) {
    return providers.get(uc)!.valueProvider();
  }

  return providers.get(uc)!.valueProvider(finiteField(fieldSize, uc.characteristic));
}

function ordinaryGreenProvider(uc: UnipotentClasses, word: readonly number[]): Family {
  if (word.some((i) => !Number.isSafeInteger(i) || i < 0 || i >= uc.group.semisimpleRank)) {
    throw new RangeError('An ordinary Green word must use the connected datum’s simple roots');
  }
  return providers.get(uc)!;
}

/** Resolve an ordinary Green row through the selected family, retaining the caller's root frame. */
export function familyOrdinaryGreenRow(
  uc: UnipotentClasses,
  word: readonly number[],
  field: FiniteField,
): number {
  const family = ordinaryGreenProvider(uc, word);
  if (family.ordinaryGreenRow === undefined) {
    throw new RangeError('Ordinary Green row lookup is unavailable for this family');
  }
  return family.ordinaryGreenRow(word, field);
}

/**
 * Resolve a torus word without selecting a numerical field. Available only for
 * providers certifying a field-independent ordinary row basis in their fixed
 * characteristic branch. The caller's paired-root indices are retained.
 * @throws RangeError for an invalid word or an unavailable symbolic lookup.
 */
export function familySymbolicOrdinaryGreenRow(
  uc: UnipotentClasses,
  word: readonly number[],
): number {
  const family = ordinaryGreenProvider(uc, word);
  if (family.symbolicOrdinaryGreenRow === undefined) {
    throw new RangeError('Symbolic ordinary Green row lookup is unavailable for this family');
  }
  return family.symbolicOrdinaryGreenRow(word);
}
