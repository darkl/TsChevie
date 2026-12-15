import { EvenOrthogonalCharacteristicTwoCatalog } from './CharacteristicTwoCatalog.js';
import type { LaurentPolynomial } from '../../../../algebra/LaurentPolynomial.js';
import type { Matrix } from '../../../../algebra/Matrix.js';
import type { RationalLaurentPolynomial } from '../../../../algebra/RationalLaurentPolynomial.js';
import type { RootDatum } from '../../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../../rootdata/RootDatumCoset.js';
import type {
  EvenOrthogonalLabel,
  EvenOrthogonalRegularCycleParameter,
} from '../../symbolic/ConstrainedExpressionTypes.js';
import {
  evenOrthogonalComponents,
  evenOrthogonalDomain,
  evenOrthogonalForm,
  evenOrthogonalLabels,
} from '../../symbolic/orthogonal/EvenOrthogonalCycles.js';
import { EvenOrthogonalJordanCatalog } from './EvenOrthogonalJordanCatalog.js';
import { realizableProfiles, totalMultiplicity } from '../PrimaryCounting.js';
import { primaryProfiles } from '../PrimaryProfiles.js';
import {
  numericRegularRecord,
  orthogonalFieldSize,
  regularOrthogonalRecord,
  regularPrimary,
} from './RegularOrthogonalClasses.js';
import { traceOrbitCount } from '../TraceOrbitCounts.js';
import type {
  DecoratedTraceOrbit,
  SignedTraceOrbit,
  TraceOrbitCapacity,
  TraceOrbitKey,
} from '../TraceOrbits.js';

/** A rational regular semisimple family in even SO, including its two possible ±1 planes. */
export interface EvenOrthogonalClassProfile extends EvenOrthogonalLabel {
  /** One signed degree per distinct irreducible trace polynomial away from ±2. */
  readonly primary: readonly SignedTraceOrbit[];
}

/** Odd characteristic and the number of distinct traces needed from each finite pool. */
export type EvenOrthogonalClassExistenceCondition =
  | { readonly kind: 'characteristic-not'; readonly prime: 2 }
  | TraceOrbitCapacity;

/** A single SO family. Opposite orientations share an O family and trace multiplicity. */
export interface EvenOrthogonalClassInfo {
  /** Canonical SO family key. Use orthogonalName to group orientations under O. */
  readonly name: string;
  /** Family key after fusion in the full orthogonal group, retaining both Witt signs. */
  readonly orthogonalName: string;
  /** Canonical signed degrees, plane types and orientation. */
  readonly profile: EvenOrthogonalClassProfile;
  /** Number of SO classes per profile as an exact polynomial in q. */
  readonly classMultiplicity: RationalLaurentPolynomial;
  /** Availability of this family over a field, independently of a torus or character. */
  readonly conditions: readonly EvenOrthogonalClassExistenceCondition[];
  /** Marked eigenvalues and rational label accepted by deligneLusztigExpression. */
  readonly parameter: EvenOrthogonalRegularCycleParameter;
  /** Unoriented additive keys x + 1/x, parallel to the marked cycles. */
  readonly traceOrbits: readonly TraceOrbitKey[];
  /** Order of the rational points of the connected centralizer torus. */
  readonly connectedOrderPolynomial: LaurentPolynomial;
  /** Two precisely when both ±1 planes occur. */
  readonly componentGroupOrder: 1n | 2n;
  /** Order of the full SO centralizer including rational components. */
  readonly centralizerOrderPolynomial: LaurentPolynomial;
}

/** A nonempty SO family at an odd prime power, with the marked eigenvalues still formal. */
export interface NumericEvenOrthogonalClassInfo
  extends Omit<EvenOrthogonalClassInfo, 'classMultiplicity'> {
  /** Prime power used for the multiplicity. */
  readonly fieldSize: bigint;
  /** Exact positive integer number of SO classes in the family. */
  readonly classMultiplicity: bigint;
}

const planes = ['absent', 'split', 'nonsplit'] as const;

/**
 * Lazy regular semisimple families for both even SO vector forms at odd q.
 * The signed primary degrees and ±1 planes determine the full orthogonal
 * family. In the absence of both planes each trace selection yields two
 * SO classes (Fulman–Guralnick, §5.1, Lemmas 5.2 and 5.3).
 */
export class EvenOrthogonalClassCatalog {
  /** Integral vector datum supplied by the caller. */
  readonly group: RootDatum;
  /** Original Frobenius action, if given. */
  readonly coset?: RootDatumCoset;
  /** Half the dimension of the natural representation. */
  readonly rank: number;
  /** Rational Witt form certified by the action on the defining weights. */
  readonly form: 'split' | 'nonsplit';
  /** Ordered defining weights in the caller's character lattice, fixing the orientation convention. */
  readonly weightFrame: Matrix;

  /**
   * Recover the vector lattice and Witt form before choosing any finite field.
   * @throws RangeError for an incompatible isogeny or Frobenius action.
   */
  constructor(input: RootDatum | RootDatumCoset) {
    const { group, coset, frame, form } = evenOrthogonalDomain(input);
    this.group = group;
    if (coset !== undefined) {
      this.coset = coset;
    }
    this.weightFrame = frame.weights;
    this.rank = frame.weights.length;
    this.form = form;
    Object.freeze(this);
  }

  /**
   * Stream both SO orientations when the class splits in SO. For torus matching
   * pass the original group or coset and the entry's parameter to deligneLusztigExpression.
   */
  get classTypes(): Iterable<EvenOrthogonalClassInfo, void, undefined> {
    return this.#entries();
  }

  *#entries(): Generator<EvenOrthogonalClassInfo, void, undefined> {
    for (const plusOne of planes) {
      for (const minusOne of planes) {
        const remaining = this.rank - Number(plusOne !== 'absent') - Number(minusOne !== 'absent');
        if (remaining < 0) {
          continue;
        }
        const labels = evenOrthogonalLabels(plusOne, minusOne);
        for (const blocks of primaryProfiles(remaining, 'regular')) {
          if (evenOrthogonalForm(blocks, plusOne, minusOne) !== this.form) {
            continue;
          }
          for (const orientation of labels.orientations) {
            yield this.#record(
              blocks,
              { plusOne, minusOne, orientation },
              labels.componentGroupOrder,
            );
          }
        }
      }
    }
  }

  /**
   * Count primitive degree-d trace orbits by splitting sign, excluding ±2.
   * @throws RangeError unless degree is a positive safe integer and sign is ±1.
   */
  orbitCount(degree: number, sign: 1 | -1): RationalLaurentPolynomial {
    return traceOrbitCount(degree, sign, 'square');
  }

  /**
   * Normalize a single profile. Use even or odd orientation with no ±1 plane
   * and unique with either plane. The Witt signs must give the ambient form.
   * @throws RangeError for malformed primary data, wrong rank, Witt type or orientation.
   */
  classInfo(input: EvenOrthogonalClassProfile): EvenOrthogonalClassInfo {
    const blocks = regularPrimary(input.primary);
    const { plusOne, minusOne, orientation } = input;
    const label = { plusOne, minusOne, orientation };
    const components = evenOrthogonalComponents(this.form, blocks, label);
    return this.#record(blocks, label, components);
  }

  #record(
    blocks: readonly DecoratedTraceOrbit[],
    label: EvenOrthogonalLabel,
    componentGroupOrder: 1n | 2n,
  ): EvenOrthogonalClassInfo {
    const info = regularOrthogonalRecord(
      this.rank,
      blocks,
      label,
      componentGroupOrder,
      (cycles): EvenOrthogonalRegularCycleParameter =>
        Object.freeze({
          kind: 'even-orthogonal',
          stratum: 'regular-cycles',
          cycles,
          ...label,
        }),
    );
    const { primary, plusOne, minusOne } = info.profile;
    const orthogonalName = JSON.stringify({ primary, plusOne, minusOne });
    return Object.freeze(Object.assign(info, { orthogonalName }));
  }

  /**
   * Stream the profiles with enough distinct trace orbits at the given odd prime power.
   * @throws RangeError for an invalid field size or characteristic two.
   */
  specialize(
    fieldSize: number | bigint,
  ): Iterable<NumericEvenOrthogonalClassInfo, void, undefined> {
    return this.#numericEntries(orthogonalFieldSize(fieldSize));
  }

  *#numericEntries(fieldSize: bigint): Generator<NumericEvenOrthogonalClassInfo, void, undefined> {
    for (const [info, count] of realizableProfiles(this.classTypes, fieldSize)) {
      const numeric = numericRegularRecord(info, fieldSize, count);
      yield Object.freeze(Object.assign(numeric, { orthogonalName: info.orthogonalName }));
    }
  }

  /**
   * Count individual regular semisimple SO classes at an odd prime power.
   * @throws RangeError for an invalid field size or characteristic two.
   */
  classCount(fieldSize: number | bigint): bigint {
    return totalMultiplicity(this.specialize(fieldSize));
  }
}

/**
 * Construct the regular semisimple catalog of a split or nonsplit even special
 * orthogonal group. Use rootdatum('so',2*n) or rootdatum('so-',2*n) for n ≥ 2.
 * The rank-one forms are the split and norm-one tori GL₁ and U₁.
 * To test a torus word, pass the original input and classInfo(profile).parameter
 * to deligneLusztigExpression. The coset retains the nonsplit Frobenius.
 * @throws RangeError unless the input carries the required integral vector frame.
 * @example evenOrthogonalClassTypes(rootdatum('so-',4)).classCount(3); // 8n
 */
export function evenOrthogonalClassTypes(
  input: RootDatum | RootDatumCoset,
  options?: { readonly scope: 'regular' },
): EvenOrthogonalClassCatalog;

/**
 * Include repeated eigenvalues and orthogonal Jordan labels for either Witt form.
 * Select 'semisimple' for identity unipotence or 'all' for every Jordan type.
 * Each record groups connected label tuples under the simultaneous component action.
 * @throws RangeError for an unsupported vector datum, Frobenius or scope.
 * @example evenOrthogonalClassTypes(rootdatum('so', 8), { scope: 'all' }).classCount(3); // 250n
 */
export function evenOrthogonalClassTypes(
  input: RootDatum | RootDatumCoset,
  options: { readonly scope: 'semisimple' | 'all' },
): EvenOrthogonalJordanCatalog;

/**
 * Construct connected even SO Jordan families in characteristic two.
 * The native local label retains each orientation of a split full-isometry class.
 * @throws RangeError for an unsupported vector datum, Frobenius or scope.
 */
export function evenOrthogonalClassTypes(
  input: RootDatum | RootDatumCoset,
  options: { readonly characteristic: 2; readonly scope?: 'all' | 'semisimple' },
): EvenOrthogonalCharacteristicTwoCatalog;
export function evenOrthogonalClassTypes(
  input: RootDatum | RootDatumCoset,
  options?: { readonly characteristic?: 2; readonly scope?: 'regular' | 'semisimple' | 'all' },
):
  | EvenOrthogonalClassCatalog
  | EvenOrthogonalJordanCatalog
  | EvenOrthogonalCharacteristicTwoCatalog {
  if (options?.characteristic === 2) {
    if (options.scope === 'regular') {
      throw new RangeError('Select all or semisimple characteristic-two SO profiles');
    }
    return new EvenOrthogonalCharacteristicTwoCatalog(input, options.scope);
  }
  if (options?.scope !== undefined && options.scope !== 'regular') {
    return new EvenOrthogonalJordanCatalog(input, options.scope);
  }
  return new EvenOrthogonalClassCatalog(input);
}
