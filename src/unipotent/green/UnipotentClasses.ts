import { unipotentFamilyType } from '../FamilyType.js';
import { Coxeter } from '../../coxeter/Coxeter.js';
import { explicitFactors, IntegralFactorizationError } from '../../rootdata/DirectFactors.js';
import { ReeFrobenius } from '../../rootdata/ReeFrobenius.js';
import { RootDatum } from '../../rootdata/RootDatum.js';
import { RootDatumCoset } from '../../rootdata/RootDatumCoset.js';
import { RootDatumProduct } from '../../rootdata/RootDatumProduct.js';
import { finiteField, validateCharacteristic } from '../FiniteField.js';
import { ProductUnipotentFamily } from '../products/ProductFamily.js';
import { CentralTorusClassFamily } from '../products/CentralTorusClasses.js';
import type {
  RootedTypeAClassParameters,
  SpringerSeries,
  UnipotentClass,
  UnipotentClassMetadata,
} from '../UnipotentFamily.js';
import {
  cosetFamilyFactories,
  providers,
  reeFamilyFactories,
  splitFamilyFactories,
  type Family,
} from './ClassProviders.js';

/**
 * Geometric unipotent classes and generalized Springer metadata for a root datum.
 * Select a defining characteristic once, then use the field-aware getters to
 * descend rational classes and stable local systems at compatible prime powers.
 * Geometric component indices remain fixed when a finite field fuses classes.
 * Certified independent factor cycles retain the full geometric product and
 * use norm-component rational columns from the return provider over q^d.
 * The established twisted-D2 provider keeps its stable-support indexing.
 * The original paired lattices and full ambient Frobenius stay on the record.
 * Certified products compose factor metadata in Cartesian order; supported graph
 * twists, central isogenies and exceptional isogenies use their family providers.
 * Use unipotentClasses for cached records. Class and Springer queries read pure
 * family correspondences independently of Green, ICC and actual-value matrices.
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
   * Select geometric classes for supported ordinary or exceptional Frobenius data.
   * Certified products compose factor metadata in Cartesian order.
   * characteristic is a prime, or 0 for the generic characteristic of the family.
   * In G2, specify 2 or 3 to select the corresponding bad-characteristic classes.
   * F4 uses generic good data at 0 and characteristic-specific classes and components at p=2,3.
   * A Ree isogeny selects characteristic two automatically and retains its F-twisted components.
   * Type A component groups use the prime-to-characteristic part of the center.
   * @throws RangeError for unsupported families, isogeny forms, characteristics or uncertified product factors.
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
    const familyKey = unipotentFamilyType(group, coset);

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
      try {
        provider = createFamily(group, characteristic, coset);
      } catch (error) {
        if (
          !(error instanceof IntegralFactorizationError) ||
          group.rank <= group.semisimpleRank ||
          group.rootLattice.quotient.torsion.length !== 0
        ) {
          throw error;
        }
        provider = new CentralTorusClassFamily(group, characteristic, coset);
      }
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

  /**
   * Rooted type-A Jordan tuples parallel to classes, when the provider certifies
   * them. Each root index refers to group.simpleroots, including product and
   * Frobenius-cycle embeddings. Tori have an empty tuple. Available for split/
   * unitary A, their supported products, coupled split SO4 and odd twisted D2; other families
   * return undefined. The tuple separates factors sharing the same partition.
   */
  get typeAClassParameters(): RootedTypeAClassParameters | undefined {
    return providers.get(this)!.typeAClassParameters;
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
   * Supports tori, split/unitary A, ordinary split B/C/D, odd order-two D, Spin/half-spin, triality and split/Ree F4.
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
   * Ordinary classical records keep their recorded odd/even characteristic branch;
   * use unipotentClasses(G,2) for fields of characteristic two. Metadata queries
   * share the existing frozen correspondence independently of Green and ICC matrices.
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
   * Ordinary split B/C/D and odd order-two D retain their geometric component indices.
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
   * Supports tori, split/unitary A, ordinary split B/C/D, odd order-two D, Spin/half-spin, triality and split/Ree F4.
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
   * Available for tori, split/unitary type A, ordinary split B/C/D, odd order-two D, triality and odd-characteristic Spin/half-spin, including order-two
   * Spin twists, and split/Ree F4. The result is parallel to classes and counts F-twisted
   * conjugacy classes in the full geometric component groups.
   * q is a prime power within the safe integer range, compatible with the recorded
   * characteristic. Odd Spin/half-spin uses its Clifford correspondence; characteristic-two
   * records use ordinary B/C/D metadata. Triality retains its selected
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
 * CHEVIE-style alias for unipotentClasses; characteristic 0 selects generic family data.
 */
export const unipotentclasses = unipotentClasses;
