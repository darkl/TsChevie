import type { ExactICCSeriesData, ICCSeriesData, ICCTableOptions } from './ICCTypes.js';
import { RootDatumProduct } from '../../rootdata/RootDatumProduct.js';
import { productProvider, ProductUnipotentFamily } from '../products/ProductFamily.js';
import { explicitFactors } from '../../rootdata/DirectFactors.js';
import { torusProvider } from './TorusProvider.js';
import {
  CyclotomicHalfPolynomial,
  type CyclotomicRadicalValue,
} from '../../algebra/CyclotomicHalfPolynomial.js';
import { unitaryProvider } from '../type-a/UnitaryProvider.js';
import { Coxeter } from '../../coxeter/Coxeter.js';
import { RootDatumCoset } from '../../rootdata/RootDatumCoset.js';
import { RootDatum } from '../../rootdata/RootDatum.js';
import { freezeMatrix, type Matrix } from '../../algebra/Matrix.js';
import type { ValuePolynomial } from '../../algebra/RationalLaurentPolynomial.js';
import { SquareRootLaurentPolynomial } from '../../algebra/SquareRootLaurentPolynomial.js';
import type { QuadraticNumber } from '../../algebra/QuadraticNumber.js';
import type { Cyclotomic3 } from '../../algebra/Cyclotomic3.js';
import { CyclotomicLaurentPolynomial } from '../../algebra/CyclotomicLaurentPolynomial.js';
import { finiteField, validateCharacteristic, type FiniteField } from '../FiniteField.js';
import { classicalBCProvider } from '../classical/ClassicalBCProvider.js';
import { typeDProvider } from '../type-d/TypeDProvider.js';
import { typeAProvider } from '../type-a/TypeAProvider.js';
import { G2UnipotentFamily } from '../exceptional/G2Provider.js';
import { F4UnipotentFamily } from '../exceptional/F4Provider.js';
import { ReeF4UnipotentFamily } from '../exceptional/ReeF4Provider.js';
import { ReeFrobenius } from '../../rootdata/ReeFrobenius.js';
import { G2Characteristic2UnipotentFamily } from '../exceptional/G2Characteristic2Provider.js';
import { G2Characteristic3UnipotentFamily } from '../exceptional/G2Characteristic3Provider.js';
import type {
  UnipotentFamily,
  UnipotentValueProvider,
  UnipotentClass,
  UnipotentClassMetadata,
  SpringerSeries,
  ValueRowParameters,
} from '../UnipotentFamily.js';
export type {
  UnipotentClass,
  SpringerSeries,
  CentralCharacterValue,
  ComponentFrobenius,
} from '../UnipotentFamily.js';

type ScalarPolynomial = ValuePolynomial | CyclotomicLaurentPolynomial;
type Family = UnipotentFamily<ScalarPolynomial>;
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
  ['D', typeDProvider],
]);

const reeFamilyFactories: ReadonlyMap<string, (frobenius: ReeFrobenius) => Family> = new Map([
  ['F', (frobenius) => new ReeF4UnipotentFamily(frobenius)],
]);

const providers = new WeakMap<UnipotentClasses, Family>();

/**
 * Unipotent classes for one supported root datum and a fixed characteristic.
 * A torus has the single identity class with empty partition and dimension zero.
 * Split and unitary A expose Springer, closure and field-aware rational-class metadata across isogenies.
 * B/C/D expose Springer, closure and rational-class
 * metadata for their supported forms, including every isogeny in characteristic two.
 * In odd characteristic, C includes Sp/PSp/CSp, B includes connected-center forms,
 * and D includes connected-center forms and SO. Semisimple Spin and half-spin also
 * expose Springer series, geometric records, component centers, closures and field-aware rational labels.
 * Type D central torus extensions use their connected central quotient for these capabilities;
 * the full input datum and ambient Frobenius remain on this class record.
 * Order-two and triality D twists retain stable geometric classes and include
 * characteristic-two Springer data. Each getter documents its available metadata.
 * Ree F4 supplies ten stable geometric classes, nineteen rational classes and seven stable Springer series through a separate integral isogeny.
 * Split F4 supplies characteristic-specific named classes, component groups, closures
 * and all generalized Springer series, including relative B2 in characteristic two.
 * Certified direct products take Cartesian geometric classes, tensor component indices
 * and factorwise Frobenius descent. Coupled central quotients and factor permutations
 * require separate providers and are rejected by this product path.
 * Use unipotentClasses to reuse cached records; class queries use the family
 * correspondence independently of value-table construction.
 */
export class UnipotentClasses {
  /**
   * The full root datum, including its character lattice and central torus.
   */
  readonly group: RootDatum;
  /** Original explicit factor-preserving product, including any exceptional isogenies. */
  readonly productFrobenius?: RootDatumProduct;
  /** Original normalized Frobenius coset when class metadata was requested for a supported twist. */
  readonly coset?: RootDatumCoset;
  /** Original exceptional Ree isogeny; its full integral pullback is separate from ordinary cosets. */
  readonly frobeniusIsogeny?: ReeFrobenius;
  /**
   * The defining prime p in q=p^f, or 0 for generic-characteristic data.
   */
  readonly characteristic: number;
  /**
   * Geometric classes in CHEVIE order; table columns may split a class into several rational classes.
   */
  readonly classes: readonly UnipotentClass[];

  /**
   * Select geometric classes of a split datum or a supported unitary/type-D coset.
   * characteristic is a prime, or 0 for the generic characteristic of the family.
   * In G2, specify 2 or 3 to select the corresponding bad-characteristic classes.
   * F4 uses generic good data at 0 and characteristic-specific classes and components at p=2,3.
   * A Ree isogeny selects characteristic two automatically and retains its F-twisted components.
   * Type A component groups use the prime-to-characteristic part of the center.
   * @throws RangeError for unsupported families, isogeny forms, or characteristics.
   */
  constructor(
    input: RootDatum | RootDatumCoset | ReeFrobenius | RootDatumProduct,
    characteristic: number = 0,
  ) {
    let coset: RootDatumCoset | undefined;
    let ree: ReeFrobenius | undefined;
    let product: RootDatumProduct | undefined;
    let group = input;

    if (input instanceof RootDatumProduct) {
      product = input;
      group = input.W;

      if (input.factors.some((f) => f instanceof ReeFrobenius)) {
        if (characteristic !== 0 && characteristic !== 2) {
          throw new RangeError('A product with a Ree factor requires characteristic two');
        }
        characteristic = 2;
      }
    } else if (input instanceof RootDatumCoset) {
      coset = input;
      group = input.W;
    } else if (input instanceof ReeFrobenius) {
      if (characteristic !== 0 && characteristic !== 2) {
        throw new RangeError('Ree F4 requires characteristic two');
      }

      characteristic = 2;
      ree = input;
      group = input.W;
    }

    if (!(group instanceof RootDatum)) {
      throw new RangeError(
        'Class metadata requires a root datum, supported Frobenius coset or Ree isogeny',
      );
    }

    validateCharacteristic(characteristic);

    let registry = splitFamilyFactories;

    if (coset) {
      registry = cosetFamilyFactories;
    }

    const component = group.components[0];
    let familyKey: string = component?.type ?? 'torus';

    if (group.components.length > 1) {
      familyKey = 'product';
    }

    const createFamily = registry.get(familyKey);

    if (createFamily === undefined) {
      throw new RangeError(
        'Class metadata supports split A, B/C, D, F4, G2, unitary A, supported D twists and tori',
      );
    }

    let provider: Family;

    if (product !== undefined) {
      provider = new ProductUnipotentFamily(
        group,
        characteristic,
        undefined,
        explicitFactors(product),
      );
      this.productFrobenius = product;
    } else if (ree !== undefined) {
      const create = reeFamilyFactories.get(component.type);
      if (create === undefined) {
        throw new RangeError('Ree class metadata requires a supported exceptional isogeny');
      }

      provider = create(ree);
      this.frobeniusIsogeny = ree;
    } else {
      provider = createFamily(group, characteristic, coset);
    }

    providers.set(this, provider);
    this.group = group;

    if (coset) {
      this.coset = coset;
    }

    this.characteristic = characteristic;
    this.classes = provider.geometricClasses;
    Object.freeze(this);
  }

  private fieldMetadata(size: number | bigint): UnipotentClassMetadata {
    const field = finiteField(size, this.characteristic);
    const provider = providers.get(this)!;

    if (provider.classMetadataAt === undefined) {
      throw new RangeError('Field-dependent class metadata is unavailable for this family');
    }

    return provider.classMetadataAt(field);
  }

  /**
   * Frobenius-stable generalized Springer series over a compatible finite field.
   * Supports split/unitary A, odd-characteristic Spin/half-spin, triality and split/Ree F4.
   * The full geometric record and component-character indices are retained;
   * a central character of order d survives when d divides q-1 (split) or q+1 (unitary).
   * q is a prime power compatible with this record's defining characteristic.
   * Spin B fixes its central C2 over every odd field. Spin D combines q with the
   * diagram action on its center: primitive C4 characters survive at q=1 mod 4
   * in split odd rank and q=3 mod 4 for the order-two twist. Supported half-spin
   * twists preserve the chosen central kernel. Triality keeps its declared
   * component basis and recorded odd/characteristic-two branch.
   * Split F4 keeps a fixed component basis within each recorded defining characteristic;
   * its generic record uses good data and its p=2,3 records include the extra Springer series.
   * Ree F4 retains all seven stable series and takes the field size Q=2^(2m+1),
   * rather than CHEVIE's square-root parameter, for this method's q argument.
   * Construction uses the family correspondence independently of Green and ICC matrices.
   * @throws RangeError for invalid fields or a family without field-aware metadata.
   * @example unipotentClasses(rootdatum("sl", 4), 3).springerSeriesAt(3).length; // 2
   * @example unipotentClasses(rootdatum("su", 6), 5).springerSeriesAt(25).length; // 2
   * @example unipotentClasses(rootdatum("spin-", 10), 3).springerSeriesAt(3).filter(s => s.relativeRank === 0).length; // 2
   */
  springerSeriesAt(q: number | bigint): readonly SpringerSeries[] {
    const series = this.fieldMetadata(q).springerSeries;

    if (series === undefined) {
      throw new RangeError('Field-dependent Springer metadata is unavailable for this family');
    }

    return series;
  }

  /**
   * Rational classes over F_q as [geometric class, component representative].
   * Split/unitary A uses generator powers; odd-characteristic Spin/half-spin uses full
   * ordinary Clifford component-class indices. Spin D uses F-twisted
   * representatives in the same full geometric list when its center action is outer.
   * For C_a use d=gcd(a,q-1) in split A and d=gcd(a,q+1) in unitary A.
   * Powers 0 through d-1 represent the Frobenius quotient; stable character
   * exponents are multiples of a/d. The geometric groups stay unchanged on classes.
   * Split F4 uses the full ordinary component-class indices. Ree F4 uses its
   * declared F-twisted component indices, distinct from full geometric character indices.
   * q is a prime power compatible with the recorded characteristic; Ree F4 takes Q=2^(2m+1).
   * @throws RangeError for invalid fields or a family without field-aware metadata.
   * @example unipotentClasses(rootdatum("sl", 4), 3).rationalClassesAt(3).slice(-2); // [[4,0],[4,1]]
   * @example unipotentClasses(rootdatum("su", 4), 5).rationalClassesAt(5).slice(-2); // [[4,0],[4,1]]
   */
  rationalClassesAt(
    q: number | bigint,
  ): readonly (readonly [geometricClass: number, componentRepresentative: number])[] {
    const classes = this.fieldMetadata(q).rationalClasses;

    if (classes === undefined) {
      throw new RangeError(
        'Field-dependent rational-class metadata is unavailable for this family',
      );
    }

    return classes;
  }

  /**
   * Rational-class labels over F_q, parallel to rationalClassesAt(q).
   * Supports split/unitary A, odd-characteristic Spin/half-spin, triality and split/Ree F4.
   * Type-A suffixes label the effective cyclic Frobenius quotient; geometric
   * componentClassNames continue to label the full C_a. For an effective C2,
   * (11) labels the identity coset and (2) its nonidentity coset.
   * Spin and half-spin use normalized Clifford labels 1,z and lift(...);
   * Spin D also records omega,z*omega. For an outer C4 action the retained
   * representatives 1,omega have full class indices 0,2.
   * F4 leaves the first component representative unsuffixed and appends _(...)
   * for the other declared ordinary or Ree-twisted component labels.
   * q is a prime power compatible with the recorded characteristic; Ree F4 takes Q=2^(2m+1).
   * @throws RangeError for invalid fields or a family without field-aware metadata.
   * @example unipotentClasses(rootdatum("spin", 5), 3).rationalClassNamesAt(9).slice(-2); // ["5(1)","5(z)"]
   * @example unipotentClasses(rootdatum("sl", 3), 7).rationalClassNamesAt(7).slice(-3); // ["3(1)","3(E3)","3(E3^2)"]
   */
  rationalClassNamesAt(q: number | bigint): readonly string[] {
    const names = this.fieldMetadata(q).rationalClassNames;

    if (names === undefined) {
      throw new RangeError(
        'Field-dependent rational-class metadata is unavailable for this family',
      );
    }

    return names;
  }

  /**
   * Generalized Springer catalog for split/unitary A, supported B/C/D forms, D twists and split/Ree F4.
   * Each series lists its relative Cartan matrix, cuspidal Levi, central character and
   * local systems in relative Weyl-character order (preferred extensions for twisted D).
   * relativeFrobenius records the forward permutation on relative simple roots. All indices are zero based.
   * Split A includes all reduced geometric central characters. Unitary A uses the formal
   * q=1 graph-fixed catalog. springerSeriesAt(q) selects finite-field stable characters.
   * F4 supplies explicit Alvis-Carter characterNames. In good characteristic and p=3,
   * 2_1 selects the nontrivial C2 system on F4(a2), and 2_3 the one on F4(a1).
   * Characteristic two has its own principal assignments and relative B2 series;
   * the F4(a3) sign singleton is retained when its component changes from S4 to S3.
   * Ree F4 retains seven Frobenius-stable series, with integral relative Cartan frames,
   * separate exceptional pullbacks, comparison signs and full geometric component indices.
   * Computed directly from the family's local-system correspondence.
   * @throws RangeError for G2 or other forms whose Springer metadata is unavailable.
   * @example unipotentClasses(rootdatum("sp", 4), 2).springerSeries.length; // 2
   * @example unipotentClasses(rootdatum("F4"), 5).springerSeries.map(s => s.localSystems.length); // [25,1]
   * @example unipotentClasses(rootdatum("F4"), 2).springerSeries.map(s => s.localSystems.length); // [25,1,5,1,1,1,1]
   */
  get springerSeries(): readonly SpringerSeries[] {
    const metadata = providers.get(this)!.classMetadata;

    if (!metadata?.springerSeries) {
      throw new RangeError('Springer metadata is not yet available for this family');
    }

    return metadata.springerSeries;
  }

  /**
   * Immediate closure inclusions: closureCovers[i] lists classes whose closures
   * immediately contain class i. Indices refer to classes, and each row is sorted.
   * Characteristic-two epsilon parameters and distinct very-even classes are retained.
   * Available for split/unitary A and supported B/C/D forms, including odd Spin and half-spin,
   * and for split/Ree F4. Ree covers are induced on Frobenius-stable geometric classes.
   * The order is on geometric classes.
   * @throws RangeError for G2 or other forms whose closure metadata is unavailable.
   * @example unipotentClasses(rootdatum("sp", 4), 2).closureCovers.length; // 5
   */
  get closureCovers(): readonly (readonly number[])[] {
    const metadata = providers.get(this)!.classMetadata;

    if (!metadata) {
      throw new RangeError('Closure metadata is not yet available for this family');
    }

    return metadata.closureCovers;
  }

  /**
   * Rational class indices [geometric class, component representative] for split/unitary A, supported B/C/D and split/Ree F4.
   * Type A uses formal q=1; rationalClassesAt(q) selects a finite-field quotient.
   * Unitary representatives are powers in C_a/2C_a, retaining the full geometric C_a.
   * Twisted inputs retain Frobenius-stable geometric supports. When Frobenius acts
   * nontrivially on a component group, as in odd simply connected triality, the
   * second index selects a representative of an F-twisted component class.
   * Spin/half-spin providers retain full geometric Clifford component indices at every odd field.
   * B/C/D indices address classes and their ordinary componentClassNames; type-A quotient
   * labels are supplied by rationalClassNames. Split F4 retains its declared ordinary component labels.
   * Ree F4(a2) indices enumerate componentFrobenius.twistedClassNames while its geometric
   * componentClassNames retains all five D8 classes. The first rational column is unsuffixed.
   * @throws RangeError for G2 or other forms whose rational-class
   * metadata is unavailable.
   */
  get rationalClasses(): readonly (readonly [
    geometricClass: number,
    componentRepresentative: number,
  ])[] {
    const provider = providers.get(this)!;

    if (!provider.classMetadata?.rationalClasses) {
      throw new RangeError('Rational-class metadata is not yet available for this family');
    }

    return provider.classMetadata.rationalClasses;
  }

  /**
   * Number of rational unipotent classes over F_q in each geometric class.
   * Available for split/unitary type A, triality and odd-characteristic Spin/half-spin, including order-two
   * Spin twists, and split/Ree F4. The result is parallel to classes and counts F-twisted
   * conjugacy classes in the full geometric component groups.
   * q is a prime power within the safe integer range, compatible with the recorded
   * characteristic. Spin/half-spin requires odd q; triality retains its selected
   * odd- or characteristic-two branch. Generic triality records use odd characteristic.
   * @throws RangeError for invalid fields or a provider without this capability.
   * @example
   * const uc = unipotentClasses(rootdatum("spin", 10), 3);
   * uc.rationalClassCounts(3)[uc.classes.findIndex(c => c.dimBu === 0)]; // 2
   */
  rationalClassCounts(q: number | bigint): readonly number[] {
    const field = finiteField(q, this.characteristic);
    const provider = providers.get(this)!;

    if (!provider.rationalClassCounts) {
      throw new RangeError('Field-dependent rational-class counts are unavailable for this family');
    }

    return provider.rationalClassCounts(field);
  }

  /**
   * Labels parallel to rationalClasses, with component suffixes distinguishing the retained rational classes.
   * These labels follow the same component and class order as the checked CHEVIE metadata.
   * Split/unitary A uses formal q=1; rationalClassNamesAt(q) selects finite-field quotient labels.
   * Ree F4 uses preferred F-coset class names on D8; componentFrobenius retains the geometric indices.
   * Available for the same forms as rationalClasses.
   * @throws RangeError when this family lacks checked rational-class metadata.
   */
  get rationalClassNames(): readonly string[] {
    const provider = providers.get(this)!;

    if (!provider.classMetadata?.rationalClassNames) {
      throw new RangeError('Rational-class metadata is not yet available for this family');
    }

    return provider.classMetadata.rationalClassNames;
  }
}

/**
 * A root datum, supported Frobenius coset or Ree isogeny, Coxeter group datum, or fixed-characteristic classes.
 */
export type ValueInput =
  | RootDatum
  | RootDatumCoset
  | ReeFrobenius
  | RootDatumProduct
  | Coxeter
  | UnipotentClasses;
const classCache = new WeakMap<
  RootDatum | RootDatumCoset | ReeFrobenius | RootDatumProduct,
  Map<number, UnipotentClasses>
>();

/**
 * Return cached classes for supported split, unitary, type D and Ree F4 inputs or a torus.
 * A Coxeter input uses its adjoint root datum. characteristic is a prime or 0 for generic data.
 * Component-group orders depend on the full isogeny form and, in type A, on characteristic.
 * A twisted input retains Frobenius-stable geometric classes and preserves its full coset.
 * Pass the defining prime p for a field of size q=p^f. Ree F4 fixes p=2 and uses field sizes Q=2^(2m+1).
 * The result is immutable and cached by input object identity and characteristic.
 * Each metadata getter documents its supported forms and characteristics.
 * Class queries obtain metadata independently of Green and unipotent table construction.
 * @throws RangeError for unsupported families, isogeny forms, or characteristics.
 * @example unipotentClasses(rootdatum("G2"), 3).classes.length; // 6
 * @example unipotentClasses(rootdatum("F4"), 5).rationalClassNames.length; // 26
 * @example unipotentClasses(rootdatum("F4"), 3).rationalClassNames.length; // 28
 * @example unipotentClasses(rootdatum("F4"), 2).rationalClassNamesAt(4).length; // 35
 * @example unipotentClasses(rootdatum("2F4")).rationalClassNamesAt(8).length; // 19
 * @example unipotentClasses(rootdatum("spin", 14), 3).classes.find(c => c.dimBu === 0)?.componentGroupInvariantFactors; // [4]
 * @example unipotentClasses(rootdatum("sl", 6), 2).classes.at(-1)?.componentGroupOrder; // 3
 */
export function unipotentClasses(
  group: RootDatum | RootDatumCoset | ReeFrobenius | RootDatumProduct | Coxeter,
  characteristic: number = 0,
): UnipotentClasses {
  let datum: RootDatum | RootDatumCoset | ReeFrobenius | RootDatumProduct;

  if (group instanceof Coxeter) {
    datum = group.datum;
  } else {
    datum = group;
  }

  if (
    characteristic === 0 &&
    (datum instanceof ReeFrobenius ||
      (datum instanceof RootDatumProduct && datum.factors.some((f) => f instanceof ReeFrobenius)))
  ) {
    characteristic = 2;
  }

  let records = classCache.get(datum);

  if (!records) {
    records = new Map<number, UnipotentClasses>();
    classCache.set(datum, records);
  }

  let result = records.get(characteristic);

  if (!result) {
    result = new UnipotentClasses(datum, characteristic);
    records.set(characteristic, result);
  }

  return result;
}

/**
 * Options for a symbolic table; select central-character branches and G2 residues before specialization.
 */
export interface ValueTableOptions {
  /**
   * Representative prime power Q selecting a split/unitary type A or odd Spin D central-character branch.
   * The variable q stays formal; omission uses the generic Q=1 branch.
   */
  readonly fieldSize?: number | bigint;
  /** Retain the existing rational scalar contract; exact:true selects cyclotomic half-powers. */
  readonly exact?: false;
  /** Retain the rational polynomial and bigint scalar types of the default entry points. */
  readonly squareRoots?: false;
  /** Fix the symbolic G2 field-size residue in characteristic 2 or p > 3; the default is 1. */
  readonly qMod3?: 1 | 2;
}

/** Request exact half-integral q powers for generalized Green tables, including odd-characteristic Sp. */
export interface SquareRootValueTableOptions {
  /** Representative prime power selecting the central-character branch while q stays formal; omission uses generic Q=1. */
  readonly fieldSize?: number | bigint;
  /** Use exact:true instead when coefficients require a cyclotomic field. */
  readonly exact?: false;
  /** Store values as polynomials in v=sqrt(q), with exact quadratic specialization. */
  readonly squareRoots: true;
  /** Select a symbolic G2 residue branch when lifting rational G2 tables. */
  readonly qMod3?: 1 | 2;
}

/** Request arbitrary cyclotomic coefficients and half-integral q powers for Green or actual-value tables. */
export interface ExactValueTableOptions {
  /** Retain exact roots of unity and sqrt(q) terms. */
  readonly exact: true;
  /** This scalar mode includes square roots; use one scalar option at a time. */
  readonly squareRoots?: false;
  /** Representative prime power selecting a split/unitary type A or odd Spin D central-character branch; q remains formal and omission uses generic Q=1. */
  readonly fieldSize?: number | bigint;
  /** Select a G2 residue branch when lifting existing G2 tables. */
  readonly qMod3?: 1 | 2;
}

/**
 * Shared row and column metadata, in the same order as the scalar matrix.
 */
interface ValueTableLabels extends ValueRowParameters {
  /** Representative prime power selecting a symbolic central-character branch; specialization must preserve that branch. */
  readonly fieldBranch?: bigint;
  readonly kind: 'green' | 'unipotent';
  /** The selected G2 residue branch in characteristic 2 or p > 3; absent otherwise. */
  readonly qMod3?: 1 | 2;
  /** Geometric class record, preserving the input isogeny; field-selected columns are listed in classes. */
  readonly uc: UnipotentClasses;
  /**
   * Green: Weyl-class labels, followed by nonprincipal Springer rows where present.
   * Unipotent values: unipotent-character labels.
   */
  readonly rowNames: readonly string[];
  /**
   * Rational unipotent-class labels, including component-group class or split-constituent suffixes.
   */
  readonly columnNames: readonly string[];
  /**
   * Partition parameters for type A rows; empty when symbols or signed cycles are used instead.
   */
  readonly rowPartitions: Matrix;
  /**
   * Jordan partition of each rational class in classical types; empty for named exceptional classes.
   */
  readonly columnPartitions: Matrix;
  /**
   * Zero-based [geometric class, component representative] pairs; twisted forms use F-twisted classes.
   * Ree component indices enumerate the coset classes in componentFrobenius.twistedClassNames.
   * Spin D retains indices in the full geometric component, so a field branch can select 0 and 2.
   */
  readonly classes: readonly (readonly [geometricClass: number, componentRepresentative: number])[];
}

/**
 * An exact integer matrix at q=p^f, together with rational class sizes and labels.
 * scalar[row][column] and cardClass[column] use the displayed row and column orders.
 * Input field sizes are safe integer prime powers, including bigint inputs;
 * output values and class sizes have unrestricted bigint precision.
 */
export interface NumericValueTable extends ValueTableLabels {
  readonly scalar: readonly (readonly bigint[])[];
  readonly cardClass: readonly bigint[];
  /**
   * The prime power q used for specialization, stored exactly as bigint.
   */
  readonly fieldSize: bigint;
  readonly characteristic: number;
  /**
   * The exponent f in q=p^f; this does not denote a diagram twist.
   */
  readonly frobeniusPower: number;
}

/**
 * A matrix of exact rational Laurent polynomials in the formal field size q.
 * Integer-coefficient entries retain LaurentPolynomial; denominators use RationalLaurentPolynomial.
 */
export interface SymbolicValueTable extends ValueTableLabels {
  readonly scalar: readonly (readonly ValuePolynomial[])[];
  readonly cardClass: readonly ValuePolynomial[];
  /**
   * Evaluate every entry and rational class size at the prime power q=p^f.
   * Return bigint values and retain the row/column labels of this symbolic table.
   * @throws RangeError for a non-prime-power or unsafe field size, incompatible characteristic,
   * or a central-character/G2 residue branch incompatible with this table.
   */
  specialize(fieldSize: number | bigint): NumericValueTable;
}

/** Exact values a+b*sqrt(d) at q=p^f, with squarefree d and integer class sizes. */
export interface SquareRootNumericValueTable extends Omit<NumericValueTable, 'scalar'> {
  readonly scalar: readonly (readonly QuadraticNumber[])[];
}

/** A table over Q[q^(1/2),q^(-1/2)], retaining half-integral Springer normalizations. */
export interface SquareRootSymbolicValueTable
  extends Omit<SymbolicValueTable, 'scalar' | 'specialize'> {
  readonly scalar: readonly (readonly SquareRootLaurentPolynomial[])[];
  /**
   * Specialize at q=p^f using the positive real square root, retaining exact quadratic coordinates.
   * @throws RangeError for an unsafe/non-prime-power field, incompatible characteristic,
   * or a central-character/residue branch incompatible with this table.
   */
  specialize(fieldSize: number | bigint): SquareRootNumericValueTable;
}

/** Green or actual values with cyclotomic coefficients and exact positive real radicals. */
export interface ExactNumericValueTable extends Omit<NumericValueTable, 'scalar'> {
  readonly scalar: readonly (readonly CyclotomicRadicalValue[])[];
}

/** Exact cyclotomic Laurent polynomials in sqrt(q), with rational class-size polynomials. */
export interface ExactSymbolicValueTable extends Omit<SymbolicValueTable, 'scalar' | 'specialize'> {
  readonly scalar: readonly (readonly CyclotomicHalfPolynomial[])[];
  /**
   * Evaluate every entry and class size at a safe integer prime power, preserving labels.
   * Cyclotomic coefficients remain exact and radicals use the positive real square root.
   * @throws RangeError for an invalid field, incompatible characteristic or central-character branch.
   */
  specialize(fieldSize: number | bigint): ExactNumericValueTable;
}

/** Exact values over Q(zeta3); class cardinalities remain integers. */
export interface CyclotomicNumericValueTable extends Omit<NumericValueTable, 'scalar'> {
  readonly scalar: readonly (readonly Cyclotomic3[])[];
}

/**
 * A symbolic value matrix over Q(zeta3)[q,q^-1], with rational class-size polynomials.
 * Each coefficient is exact in the basis (1, zeta3), where zeta3^2+zeta3+1=0.
 */
export interface CyclotomicSymbolicValueTable
  extends Omit<SymbolicValueTable, 'scalar' | 'specialize'> {
  readonly scalar: readonly (readonly CyclotomicLaurentPolynomial[])[];
  /**
   * Evaluate the table at q=p^f, retaining exact Cyclotomic3 scalars and bigint class sizes.
   * @throws RangeError for a non-prime-power or unsafe field size, incompatible characteristic,
   * or an incompatible G2 residue branch.
   */
  specialize(fieldSize: number | bigint): CyclotomicNumericValueTable;
}

function freezeRows<T>(rows: readonly (readonly T[])[]): readonly (readonly T[])[] {
  return Object.freeze(rows.map((row) => Object.freeze([...row])));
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

type RowParameterFields = {
  -readonly [K in keyof ValueRowParameters]: ValueRowParameters[K];
};

function branchLabels(fieldBranch?: bigint): Pick<ValueTableLabels, 'fieldBranch'> {
  if (fieldBranch === undefined) {
    return {};
  }

  return { fieldBranch };
}

function numericLabels(
  table: ValueTableLabels & { readonly cardClass: readonly ValuePolynomial[] },
  field: FiniteField,
): Omit<NumericValueTable, 'scalar'> {
  familyValueProvider(table.uc, table.fieldBranch).validateField(field, table.qMod3);

  let residueLabels: Pick<ValueTableLabels, 'qMod3'> = {};

  if (table.qMod3 !== undefined) {
    residueLabels = { qMod3: table.qMod3 };
  }

  const rowParameters: RowParameterFields = {};

  if (table.factorRows !== undefined) {
    rowParameters.factorRows = table.factorRows;
  }

  if (table.rowWords !== undefined) {
    rowParameters.rowWords = table.rowWords;
  }

  if (table.rowSeries !== undefined) {
    rowParameters.rowSeries = table.rowSeries;
  }

  if (table.rowSymbols) {
    rowParameters.rowSymbols = table.rowSymbols;
  }

  if (table.rowBipartitions) {
    rowParameters.rowBipartitions = table.rowBipartitions;
  }

  if (table.rowDegeneracies) {
    rowParameters.rowDegeneracies = table.rowDegeneracies;
  }

  return {
    kind: table.kind,
    ...residueLabels,
    uc: table.uc,
    ...branchLabels(table.fieldBranch),
    ...rowParameters,
    rowNames: table.rowNames,
    columnNames: table.columnNames,
    rowPartitions: table.rowPartitions,
    columnPartitions: table.columnPartitions,
    classes: table.classes,
    cardClass: Object.freeze(table.cardClass.map((x) => x.evaluate(field.q).toBigInt())),
    fieldSize: field.q,
    characteristic: field.characteristic,
    frobeniusPower: field.exponent,
  };
}

function specialize(table: SymbolicValueTable, field: FiniteField): NumericValueTable {
  return Object.freeze({
    ...numericLabels(table, field),
    scalar: freezeRows(table.scalar.map((row) => row.map((x) => x.evaluate(field.q).toBigInt()))),
  });
}

function specializeCyclotomic(
  table: CyclotomicSymbolicValueTable,
  field: FiniteField,
): CyclotomicNumericValueTable {
  return Object.freeze({
    ...numericLabels(table, field),
    scalar: freezeRows(table.scalar.map((row) => row.map((x) => x.evaluate(field.q)))),
  });
}

function labels(
  uc: UnipotentClasses,
  f: UnipotentValueProvider<ScalarPolynomial>,
  kind: 'green' | 'unipotent',
  requested?: 1 | 2,
): ValueTableLabels {
  if (requested !== undefined && requested !== 1 && requested !== 2) {
    throw new RangeError('qMod3 must be 1 or 2');
  }

  if (requested !== undefined && f.residue() === undefined) {
    throw new RangeError(
      'Symbolic qMod3 residue branches are only supported for G2 in characteristic 2 or p > 3',
    );
  }

  const residue = requested ?? f.residue();
  const rowParameters = f.rowParameters?.(kind);
  let residueLabels: Pick<ValueTableLabels, 'qMod3'> = {};

  if (residue !== undefined) {
    residueLabels = { qMod3: residue };
  }

  let rowNames: readonly string[];

  if (kind === 'green') {
    rowNames = Object.freeze([...f.greenRowNames]);
  } else {
    rowNames = Object.freeze([...f.unipotentRowNames]);
  }

  const columnNames = Object.freeze([...f.columnNames]);
  let rowPartitions: Matrix;

  if (kind === 'green') {
    rowPartitions = freezeMatrix(f.torusPartitions);
  } else {
    rowPartitions = freezeMatrix(f.characterPartitions);
  }

  return {
    kind,
    ...rowParameters,
    ...residueLabels,
    ...branchLabels(f.fieldBranch),
    uc,
    rowNames,
    columnNames,
    rowPartitions,
    columnPartitions: freezeMatrix(f.classPartitions),
    classes: Object.freeze(
      f.rationalClasses.map((pair) => Object.freeze([...pair] as [number, number])),
    ),
  };
}

function symbolic(
  uc: UnipotentClasses,
  kind: 'green' | 'unipotent',
  requested?: 1 | 2,
  fieldSize?: number | bigint,
): SymbolicValueTable {
  const provider = familyValueProvider(uc, fieldSize),
    f = provider.rationalValues();
  const metadata = labels(uc, provider, kind, requested);
  const table: SymbolicValueTable = {
    ...metadata,
    scalar: freezeRows(f.table(kind, metadata.qMod3)),
    cardClass: Object.freeze([...provider.classSizes]),

    specialize: (size) => specialize(table, finiteField(size, uc.characteristic)),
  };

  return Object.freeze(table);
}

function specializeSquareRoot(
  table: SquareRootSymbolicValueTable,
  field: FiniteField,
): SquareRootNumericValueTable {
  return Object.freeze({
    ...numericLabels(table, field),
    scalar: freezeRows(table.scalar.map((row) => row.map((p) => p.evaluate(field.q)))),
  });
}

function symbolicSquareRoot(
  uc: UnipotentClasses,
  requested?: 1 | 2,
  fieldSize?: number | bigint,
): SquareRootSymbolicValueTable {
  const provider = familyValueProvider(uc, fieldSize);
  const metadata = labels(uc, provider, 'green', requested);
  let scalar: readonly (readonly SquareRootLaurentPolynomial[])[];

  if (provider.squareRootTable) {
    scalar = provider.squareRootTable('green', metadata.qMod3);
  } else {
    scalar = provider
      .rationalValues()
      .table('green', metadata.qMod3)
      .map((row) => row.map(SquareRootLaurentPolynomial.of));
  }

  const table: SquareRootSymbolicValueTable = {
    ...metadata,
    scalar: freezeRows(scalar),
    cardClass: Object.freeze([...provider.classSizes]),
    specialize: (size: number | bigint): SquareRootNumericValueTable =>
      specializeSquareRoot(table, finiteField(size, uc.characteristic)),
  };

  return Object.freeze(table);
}

function squareRootGreenTable(
  input: ValueInput,
  parameter?: number | bigint | SquareRootValueTableOptions,
): SquareRootSymbolicValueTable | SquareRootNumericValueTable {
  if (parameter === undefined || typeof parameter === 'object') {
    return symbolicSquareRoot(classRecord(input), parameter?.qMod3, parameter?.fieldSize);
  }

  const field = inputField(input, parameter);
  const uc = numericClassRecord(input, field);

  return specializeSquareRoot(
    symbolicSquareRoot(uc, familyValueProvider(uc, field.q).residue(field), field.q),
    field,
  );
}

function symbolicCyclotomic(
  uc: UnipotentClasses,
  kind: 'green' | 'unipotent',
  requested?: 1 | 2,
  fieldSize?: number | bigint,
): CyclotomicSymbolicValueTable {
  const f = familyValueProvider(uc, fieldSize),
    metadata = labels(uc, f, kind, requested);
  let scalar: readonly (readonly CyclotomicLaurentPolynomial[])[];

  if (f.cyclotomicTable !== undefined) {
    scalar = f.cyclotomicTable(kind, metadata.qMod3);
  } else {
    scalar = f.table(kind, metadata.qMod3).map((row) => row.map(CyclotomicLaurentPolynomial.of));
  }

  const table: CyclotomicSymbolicValueTable = {
    ...metadata,
    scalar: freezeRows(scalar),
    cardClass: Object.freeze([...f.classSizes]),

    specialize: (size) => specializeCyclotomic(table, finiteField(size, uc.characteristic)),
  };

  return Object.freeze(table);
}

/** Reuse a supplied class record or select the datum's characteristic-specific records. */
function classRecord(input: ValueInput, characteristic: number = 0): UnipotentClasses {
  if (input instanceof UnipotentClasses) {
    return input;
  } else {
    return unipotentClasses(input, characteristic);
  }
}

/** Resolve the field before choosing a provider; an explicit class record keeps its branch. */
function inputField(input: ValueInput, size: number | bigint): FiniteField {
  let characteristic = 0;

  if (input instanceof UnipotentClasses) {
    characteristic = input.characteristic;
  }

  return finiteField(size, characteristic);
}

/** Ask a characteristic-specific provider for its numeric branch before requesting values. */
function numericClassRecord(input: ValueInput, field: FiniteField): UnipotentClasses {
  if (input instanceof UnipotentClasses) {
    return input;
  }

  let candidateCharacteristic = 0;

  if (field.characteristic === 2) {
    candidateCharacteristic = 2;
  }

  // This candidate avoids constructing odd-characteristic Spin metadata for a
  // characteristic-two request. Providers retain generic records when their
  // values are characteristic-independent, preserving the existing type-A API.
  const candidate = classRecord(input, candidateCharacteristic);
  const characteristic = providers.get(candidate)!.specializationCharacteristic?.(field) ?? 0;

  return classRecord(input, characteristic);
}

function valueTable(
  input: ValueInput,
  kind: 'green' | 'unipotent',
  parameter?: number | bigint | ValueTableOptions,
): SymbolicValueTable | NumericValueTable {
  if (parameter === undefined || typeof parameter === 'object') {
    return symbolic(classRecord(input), kind, parameter?.qMod3, parameter?.fieldSize);
  }

  const field = inputField(input, parameter);
  const uc = numericClassRecord(input, field);

  return specialize(
    symbolic(uc, kind, familyValueProvider(uc, field.q).residue(field), field.q),
    field,
  );
}

function cyclotomicValueTable(
  input: ValueInput,
  kind: 'green' | 'unipotent',
  parameter?: number | bigint | ValueTableOptions,
): CyclotomicSymbolicValueTable | CyclotomicNumericValueTable {
  if (parameter === undefined || typeof parameter === 'object') {
    const uc = classRecord(input);

    return symbolicCyclotomic(uc, kind, parameter?.qMod3, parameter?.fieldSize);
  }

  const field = inputField(input, parameter);
  const uc = classRecord(input, field.characteristic);

  return specializeCyclotomic(
    symbolicCyclotomic(uc, kind, familyValueProvider(uc, field.q).residue(field), field.q),
    field,
  );
}

function specializeExact(
  table: ExactSymbolicValueTable,
  field: FiniteField,
): ExactNumericValueTable {
  return Object.freeze({
    ...numericLabels(table, field),
    scalar: freezeRows(table.scalar.map((row) => row.map((p) => p.evaluate(field.q)))),
  });
}

function symbolicExact(
  uc: UnipotentClasses,
  kind: 'green' | 'unipotent',
  options: ExactValueTableOptions,
): ExactSymbolicValueTable {
  const provider = familyValueProvider(uc, options.fieldSize);
  const metadata = labels(uc, provider, kind, options.qMod3);
  let scalar: readonly (readonly CyclotomicHalfPolynomial[])[];

  if (provider.exactTable) {
    scalar = provider.exactTable(kind, metadata.qMod3);
  } else {
    scalar = provider
      .table(kind, metadata.qMod3)
      .map((row) => row.map(CyclotomicHalfPolynomial.of));
  }

  const table: ExactSymbolicValueTable = {
    ...metadata,
    scalar: freezeRows(scalar),
    cardClass: Object.freeze([...provider.classSizes]),
    specialize: (size: number | bigint): ExactNumericValueTable =>
      specializeExact(table, finiteField(size, uc.characteristic)),
  };

  return Object.freeze(table);
}

function exactValueTable(
  input: ValueInput,
  kind: 'green' | 'unipotent',
  parameter: number | bigint | ExactValueTableOptions,
): ExactSymbolicValueTable | ExactNumericValueTable {
  if (typeof parameter === 'object') {
    return symbolicExact(classRecord(input), kind, parameter);
  }

  const field = inputField(input, parameter);
  const uc = numericClassRecord(input, field);
  const options: ExactValueTableOptions = { exact: true, fieldSize: field.q };
  const residue = familyValueProvider(uc, field.q).residue(field);

  if (residue !== undefined) {
    return specializeExact(symbolicExact(uc, kind, { ...options, qMod3: residue }), field);
  }

  return specializeExact(symbolicExact(uc, kind, options), field);
}

/**
 * Compute generalized Green functions as exact Laurent polynomials in the field-size variable.
 * The default overload has rational coefficients and integral q powers; squareRoots:true
 * retains half-powers and exact:true also retains cyclotomic coefficients.
 * A root datum selects the isogeny; a coset also selects Frobenius. A Coxeter input
 * uses its adjoint datum. An explicit UnipotentClasses record fixes the characteristic.
 * Use unipotentClasses(G, 2)
 * for symbolic characteristic-two classical tables; generic records use good characteristic.
 * Rows concatenate relative Weyl conjugacy classes over the generalized Springer series.
 * Direct products tensor factor rows within each Cartesian series tuple; rational
 * columns group by geometric class and then component tuple. factorRows preserves
 * the exact factor row indices, and rowSeries identifies each product Green block.
 * Odd-characteristic split SO in type D retains its component-group columns and
 * nonprincipal series; its unipotent values inflate along the adjoint class fusion.
 * Good-characteristic split F4 has 25 ordinary rows and the F4(a3) S4 sign
 * row, which is q^6 times that component character. Its ICC factors are shared.
 * Characteristic2/3 F4 Green tables use exact:true to retain C4/C3 component phases.
 * Ree F4 returns nineteen rows from all seven stable blocks with exact:true,
 * retaining Phi8 half-powers at field size Q=2^(2m+1). The first eleven are ordinary;
 * rowSeries identifies blocks and rowWords distinguishes repeated relative class names.
 * Columns are rational unipotent classes; rowNames, columnNames and classes identify both axes.
 * options.fieldSize selects a type A/Spin central-character branch without substituting q.
 * Type-D central-torus extensions use the connected-central quotient for table values
 * and class sizes; uc retains the original root datum and full Frobenius coset.
 * Odd-characteristic half-spin values inflate from PSO, retaining the quotient
 * rational-class splitting and any kernel-preserving D4 diagram action.
 * G2 options.qMod3 selects residue 1 (default) or 2 in characteristic 2 or p>3.
 * @throws RangeError for half-integral Sp/SL2 entries (request squareRoots:true),
 * nonrational type A/Spin Green entries (request exact:true), unsupported input,
 * or characteristic-3 G2 (use cyclotomicGreenTable).
 * @example greenTable(rootdatum("gl", 2)).scalar[0][0].toString(); // "q + 1"
 * @example greenTable(rootdatum("so", 8)).columnNames.length; // 18
 * @example greenTable(rootdatum("F4")).scalar.length; // 26
 */
export function greenTable(input: ValueInput, options?: ValueTableOptions): SymbolicValueTable;

/**
 * Compute a supported rational Green table at the prime power fieldSize=p^f, returning bigint entries.
 * A group input selects its characteristic from fieldSize; a UnipotentClasses input retains
 * its recorded characteristic. Row and rational-class column conventions match the symbolic table.
 * Field sizes are safe integer prime powers, including bigint inputs.
 * @throws RangeError for an invalid field size, incompatible characteristic, unsupported form,
 * or characteristic-3 G2 (use cyclotomicGreenTable).
 */
export function greenTable(input: ValueInput, fieldSize: number | bigint): NumericValueTable;

/**
 * Compute generalized Green functions in exact half-integral powers of q.
 * Includes split Sp in odd characteristic, including Sp2=SL2, and lifts rational tables.
 * Nonprincipal Springer rows retain q^(Levi rank/2); columns are rational unipotent classes.
 * @throws RangeError for unsupported forms or characteristics, including characteristic-3 G2.
 * @example greenTable(rootdatum("sp", 4), {squareRoots:true}).scalar[5][5].toJSON(); // {coefficients:["1"], valuation:1, exponentDenominator:2}
 * @example greenTable(rootdatum("sl", 2), {squareRoots:true}).rowNames; // ["11", "2", "cuspidal"]
 */
export function greenTable(
  input: ValueInput,
  options: SquareRootValueTableOptions,
): SquareRootSymbolicValueTable;

/**
 * Evaluate generalized Green functions at q=p^f as exact a+b*sqrt(d), using the positive square root.
 * Pass squareRoots:true to retain genuine radicals; even Frobenius powers reduce to rational values.
 * Class sizes remain bigint. Field validation and labels follow the symbolic half-power table.
 * @throws RangeError for an invalid field, incompatible characteristic, or unsupported form.
 */
export function greenTable(
  input: ValueInput,
  fieldSize: number | bigint,
  options: SquareRootValueTableOptions,
): SquareRootNumericValueTable;

/**
 * Compute generalized Green functions with arbitrary cyclotomic coefficients and half-integral q powers.
 * For split/unitary type A isogenies and odd-characteristic split/order-two Spin D, fieldSize selects
 * the central-character branch while leaving q formal. Spin coefficients use Q(i);
 * regular columns reflect the full integral center and its q times diagram action.
 * Split type A selects the prime-to-characteristic center fixed by q; unitary A uses -q.
 * A primitive character of order d uses a relative A_(n/d-1) block and its exact cuspidal shift.
 * Split odd-dimensional Spin has a fixed C2 center over every odd field; its faithful
 * Green rows retain real half-powers and its unipotent values descend from SO.
 * Odd-characteristic half-spin in even D rank uses the actual central quotient, with real half-powers
 * and unipotent values inflated from PSO. D4 also accepts the involution preserving
 * its half-spin kernel; the spin-node interchange must preserve the integral lattice.
 * Split F4 uses the defining-characteristic record: C3 regular phases in p=3
 * and C4 phases with the additional relative B2 series in p=2.
 * Ree F4 returns nineteen generalized rows on nineteen rational classes; fieldSize
 * and specialize take Q=2^(2m+1), while coefficients use v=sqrt(Q) in Phi_8.
 * rowSeries identifies the seven blocks; principal rowWords use caller-root indices
 * and nonprincipal words use their relative generators, distinguishing repeated names.
 * Each scalar's toCanonical(order) returns sparse integer exponents in v=sqrt(q),
 * with rational coordinates in the chosen Phi_order power basis. The order must
 * be a multiple of every represented coefficient order.
 * @throws RangeError for unsupported forms, invalid fields or incompatible characteristic.
 * @example greenTable(unipotentClasses(rootdatum("F4"),2),{exact:true}).scalar.length; // 35
 * @example greenTable(unipotentClasses(rootdatum("F4"),3),{exact:true}).columnNames.length; // 28
 * @example greenTable(rootdatum("sl", 3), {exact:true, fieldSize:7}).columnNames.length; // 5
 * @example greenTable(rootdatum("su", 6), {exact:true, fieldSize:5}).columnNames.length; // 20
 * @example greenTable(rootdatum("spin-", 10), {exact:true, fieldSize:3}).columnNames.length; // 34
 * @example greenTable(rootdatum("spin", 9), {exact:true}).columnNames.length; // 26
 * @example greenTable(rootdatum("halfspin", 8), {exact:true}).columnNames.length; // 18
 * @example greenTable(rootdatum("2F4"), {exact:true}).specialize(8).scalar[0][0].toBigInt(); // 78671025225n
 */
export function greenTable(
  input: ValueInput,
  options: ExactValueTableOptions,
): ExactSymbolicValueTable;

/**
 * Evaluate generalized Green functions at the prime power fieldSize=p^f as exact
 * cyclotomic a+b*sqrt(d), with the positive real square root and bigint class sizes.
 * A group input selects its characteristic from the field; a supplied class record
 * retains its characteristic. Row, rational-class and branch labels are preserved.
 * @throws RangeError for an invalid field, incompatible characteristic or unsupported form.
 */
export function greenTable(
  input: ValueInput,
  fieldSize: number | bigint,
  options: ExactValueTableOptions,
): ExactNumericValueTable;

export function greenTable(
  input: ValueInput,
  parameter?:
    | number
    | bigint
    | ValueTableOptions
    | SquareRootValueTableOptions
    | ExactValueTableOptions,
  options?: SquareRootValueTableOptions | ExactValueTableOptions,
):
  | SymbolicValueTable
  | NumericValueTable
  | SquareRootSymbolicValueTable
  | SquareRootNumericValueTable
  | ExactSymbolicValueTable
  | ExactNumericValueTable {
  if (typeof parameter === 'object' && parameter.exact === true) {
    return exactValueTable(input, 'green', parameter);
  }

  if (options?.exact === true && (typeof parameter === 'number' || typeof parameter === 'bigint')) {
    return exactValueTable(input, 'green', parameter);
  }

  if (typeof parameter === 'object' && parameter.squareRoots === true) {
    return squareRootGreenTable(input, parameter);
  }

  if (
    options?.squareRoots === true &&
    (typeof parameter === 'number' || typeof parameter === 'bigint')
  ) {
    return squareRootGreenTable(input, parameter);
  }

  return valueTable(input, 'green', parameter);
}

/**
 * Compute unipotent-character values as exact rational Laurent polynomials in q.
 * Rows are unipotent characters; columns and class sizes use the same rational classes as greenTable.
 * A root datum retains its isogeny, a coset retains Frobenius, and UnipotentClasses fixes
 * the characteristic. A Coxeter input uses its adjoint datum. Select rows by rowNames
 * or the supplied partition/symbol parameters. Supported characteristic-two classical and
 * triality tables retain their nonprincipal Springer contributions. Unipotent values have
 * integral q exponents even when the corresponding Green table requires half-powers.
 * For split/unitary type A and odd Spin D inputs, options.fieldSize selects a central-character branch
 * while q stays formal; specialization preserves that branch.
 * Split SO in odd characteristic retains all of its component-group columns;
 * its unipotent values inflate from PSO along the labeled adjoint class fusion.
 * Odd-characteristic half-spin values inflate from PSO, retaining the quotient
 * rational-class splitting and any kernel-preserving D4 diagram action.
 * Type-D central-torus extensions inherit the connected-central quotient's table,
 * retaining the caller's root datum and ambient Frobenius in uc.
 * Split type A unipotent rows repeat the principal values on each rational constituent;
 * nonprincipal cyclic Springer blocks have hc=0 and contribute zero to these restrictions.
 * Split F4 in good characteristic has 37 character rows and 26 rational columns.
 * Its nonuniform S4 sign on F4(a3) survives the transpose Fourier transform;
 * select those named rows by rowNames or use standalone character parameters.
 * G2 options.qMod3 selects residue 1 (default) or 2 in characteristic 2 or p>3.
 * @throws RangeError for unsupported input, characteristic-two order-two D above rank eight,
 * or characteristic-3 G2 (use cyclotomicUnipotentValues).
 * @example unipotentValues(rootdatum("F4")).scalar.length; // 37
 * @example unipotentValues(rootdatum("pso-", 8), 2).scalar.length; // 10
 * @example unipotentValues(rootdatum("so", 8)).columnNames.length; // 18
 * @example unipotentValues(rootdatum("pso-", 12), 2).scalar.length; // 36
 * @example unipotentValues(rootdatum("pso-", 14), 2).scalar.length; // 65
 * @example unipotentValues(rootdatum("pso-", 16), 2).scalar.length; // 110
 */
export function unipotentValues(input: ValueInput, options?: ValueTableOptions): SymbolicValueTable;

/**
 * Evaluate supported unipotent-character values at the prime power fieldSize=p^f, as bigint entries.
 * A group input selects its characteristic from fieldSize; an explicit class record keeps its
 * selected characteristic. Labels follow the symbolic table, including nonuniform characters.
 * Field sizes are safe integer prime powers, including bigint inputs.
 * @throws RangeError for an invalid field size, incompatible characteristic, unsupported form,
 * or characteristic-3 G2 (use cyclotomicUnipotentValues).
 */
export function unipotentValues(input: ValueInput, fieldSize: number | bigint): NumericValueTable;

/**
 * Compute actual unipotent-character values with arbitrary exact cyclotomic coefficients.
 * Rows retain character names and columns retain the rational-class/component labels.
 * F4 uses Q(i) in characteristic 2 and Q(zeta3) in characteristic 3; specify the
 * defining prime on unipotentClasses for a symbolic bad-characteristic record.
 * Ree F4 supplies all 21 actual-character rows on nineteen rational classes,
 * using the standalone catalog and cached generalized Springer factors. It retains
 * sqrt(Q), sqrt(2) and order-four component phases exactly; pass field size Q=2^(2m+1).
 * Each scalar is a CyclotomicHalfPolynomial; toCanonical(order) uses integer
 * exponents of v=sqrt(q); Ree actual values can have odd v exponents.
 * The default overload retains its rational scalar contract.
 * @throws RangeError for unsupported forms, incompatible fields or field-selected branches.
 * @example unipotentValues(rootdatum("2F4"),{exact:true}).scalar.length; // 21
 * @example unipotentValues(unipotentClasses(rootdatum("F4"),2),{exact:true}).columnNames.length; // 35
 * @example unipotentValues(unipotentClasses(rootdatum("F4"),3),{exact:true}).scalar.length; // 37
 */
export function unipotentValues(
  input: ValueInput,
  options: ExactValueTableOptions,
): ExactSymbolicValueTable;

/**
 * Evaluate actual unipotent-character values at fieldSize=p^f with exact cyclotomic scalars.
 * Each entry is a CyclotomicRadicalValue; F4 values have b=0 and radicand 1,
 * with the exact cyclotomic coefficient in a. A group input selects its defining
 * characteristic automatically; an explicit class record keeps its characteristic.
 * Labels, class sizes and field branches follow the corresponding symbolic table.
 * @throws RangeError for an invalid field, incompatible branch or unsupported form.
 */
export function unipotentValues(
  input: ValueInput,
  fieldSize: number | bigint,
  options: ExactValueTableOptions,
): ExactNumericValueTable;

export function unipotentValues(
  input: ValueInput,
  parameter?: number | bigint | ValueTableOptions | ExactValueTableOptions,
  options?: ExactValueTableOptions,
): SymbolicValueTable | NumericValueTable | ExactSymbolicValueTable | ExactNumericValueTable {
  if (typeof parameter === 'object' && parameter.exact === true) {
    return exactValueTable(input, 'unipotent', parameter);
  }

  if (options?.exact === true && (typeof parameter === 'number' || typeof parameter === 'bigint')) {
    return exactValueTable(input, 'unipotent', parameter);
  }

  return valueTable(input, 'unipotent', parameter);
}

/**
 * Compute the symbolic Green table with exact Q(zeta3) Laurent coefficients.
 * Use unipotentClasses(group, 3) for characteristic-3 G2; rational families are lifted exactly.
 * Rows and rational-class columns follow greenTable. The basis is (1,zeta3), zeta3^2=-1-zeta3.
 * @throws RangeError for unsupported groups, characteristics, or residue options.
 */
export function cyclotomicGreenTable(
  input: ValueInput,
  options?: ValueTableOptions,
): CyclotomicSymbolicValueTable;

/**
 * Evaluate the Green table at a prime power, retaining exact Cyclotomic3 entries.
 * A group input selects the field characteristic automatically, including characteristic-3 G2.
 * Class sizes remain bigint; row and column orders match the corresponding symbolic table.
 * @throws RangeError for an invalid field size or incompatible group or characteristic.
 */
export function cyclotomicGreenTable(
  input: ValueInput,
  fieldSize: number | bigint,
): CyclotomicNumericValueTable;

export function cyclotomicGreenTable(
  input: ValueInput,
  parameter?: number | bigint | ValueTableOptions,
): CyclotomicSymbolicValueTable | CyclotomicNumericValueTable {
  return cyclotomicValueTable(input, 'green', parameter);
}

/**
 * Compute unipotent-character values with exact Q(zeta3) Laurent coefficients.
 * Use unipotentClasses(group, 3) for characteristic-three G2 or F4; rational families are lifted exactly.
 * Characteristic-two F4 requires unipotentValues with exact:true for Q(i).
 * Rows are unipotent characters; columns and coefficient basis match cyclotomicGreenTable.
 * @throws RangeError for unsupported groups, characteristics, or residue options.
 */
export function cyclotomicUnipotentValues(
  input: ValueInput,
  options?: ValueTableOptions,
): CyclotomicSymbolicValueTable;

/**
 * Evaluate unipotent-character values at a prime power, as exact Cyclotomic3 entries.
 * A group input selects the field characteristic automatically; class sizes remain bigint.
 * @throws RangeError for an invalid field size or incompatible group or characteristic.
 * @example cyclotomicUnipotentValues(rootdatum("G2"), 3).scalar[8][6].toJSON(); // {a:"-2", b:"-3"}
 */
export function cyclotomicUnipotentValues(
  input: ValueInput,
  fieldSize: number | bigint,
): CyclotomicNumericValueTable;

export function cyclotomicUnipotentValues(
  input: ValueInput,
  parameter?: number | bigint | ValueTableOptions,
): CyclotomicSymbolicValueTable | CyclotomicNumericValueTable {
  return cyclotomicValueTable(input, 'unipotent', parameter);
}

/**
 * CHEVIE-style alias for greenTable, with the same symbolic and prime-power overloads.
 */
export const greentable = greenTable;
/**
 * CHEVIE-style alias for unipotentValues, with the same symbolic and prime-power overloads.
 */
export const unipotentvalues = unipotentValues;
/**
 * CHEVIE-style alias for unipotentClasses; characteristic 0 selects generic family data.
 */
export const unipotentclasses = unipotentClasses;
