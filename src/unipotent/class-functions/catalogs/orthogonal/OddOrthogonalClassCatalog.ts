import type { LaurentPolynomial } from '../../../../algebra/LaurentPolynomial.js';
import type { Matrix } from '../../../../algebra/Matrix.js';
import type { RationalLaurentPolynomial } from '../../../../algebra/RationalLaurentPolynomial.js';
import type { RootDatum } from '../../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../../rootdata/RootDatumCoset.js';
import type {
  MinusOnePlane,
  OddOrthogonalRegularCycleParameter,
} from '../../symbolic/ConstrainedExpressionTypes.js';
import {
  oddOrthogonalComponents,
  oddOrthogonalDomain,
} from '../../symbolic/orthogonal/OddOrthogonalCycles.js';
import { OddOrthogonalJordanCatalog } from './OddOrthogonalJordanCatalog.js';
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

/** Regular semisimple data in split odd SO. The +1 eigenspace is always a line. */
export interface OddOrthogonalClassProfile {
  /** One block per distinct irreducible trace polynomial away from y = ±2. */
  readonly primary: readonly SignedTraceOrbit[];
  /** The −1 eigenspace is absent or a single hyperbolic or anisotropic plane. */
  readonly minusOne: MinusOnePlane;
}

/** Field restriction and distinct-polynomial requirements for a regular odd SO class. */
export type OddOrthogonalClassExistenceCondition =
  | { readonly kind: 'characteristic-not'; readonly prime: 2 }
  | TraceOrbitCapacity;

/** A family of rational regular semisimple classes with one signed trace profile. */
export interface OddOrthogonalClassInfo {
  /** Stable profile key including the rational type of the −1 plane. */
  readonly name: string;
  /** Primary data in canonical degree and sign order. */
  readonly profile: OddOrthogonalClassProfile;
  /** Number of rational classes in this profile, as an exact polynomial in q. */
  readonly classMultiplicity: RationalLaurentPolynomial;
  /** Conditions for a field to admit this many distinct trace polynomials. */
  readonly conditions: readonly OddOrthogonalClassExistenceCondition[];
  /** Formal class input for deligneLusztigExpression, created on first access. */
  readonly parameter: OddOrthogonalRegularCycleParameter;
  /** One key x + 1/x for each non-self-dual orbit, parallel to parameter.cycles. */
  readonly traceOrbits: readonly TraceOrbitKey[];
  /** Order of the connected centralizer's rational torus, including the plane if present. */
  readonly connectedOrderPolynomial: LaurentPolynomial;
  /** Two if the −1 plane is present, one otherwise. All components are rational. */
  readonly componentGroupOrder: 1n | 2n;
  /** Order of the full rational centralizer, including the component group. */
  readonly centralizerOrderPolynomial: LaurentPolynomial;
}

/** A realizable odd SO profile at a specified odd prime power, still with symbolic parameters. */
export interface NumericOddOrthogonalClassInfo
  extends Omit<OddOrthogonalClassInfo, 'classMultiplicity'> {
  /** Prime power used to count rational classes. */
  readonly fieldSize: bigint;
  /** Exact positive number of rational classes at fieldSize. */
  readonly classMultiplicity: bigint;
}

/**
 * Lazy regular semisimple families for SO(2n+1) in odd characteristic.
 * By Fulman–Guralnick §5.1, a single −1 plane contributes two rational
 * forms with the same trace data. Its signs describe different classes,
 * while the group of components contributes to each centralizer order.
 */
export class OddOrthogonalClassCatalog {
  /** Original split vector datum, including its integral paired-root frame. */
  readonly group: RootDatum;
  /** Original identity Frobenius coset when supplied. */
  readonly coset?: RootDatumCoset;
  /** Number of reciprocal pairs in the defining representation. */
  readonly rank: number;
  /** Ordered defining weights in the caller's character lattice, starting at the short tip. */
  readonly weightFrame: Matrix;

  /**
   * Certify the split odd orthogonal vector lattice without choosing a field.
   * @throws RangeError for another isogeny, a nonidentity Frobenius or an unsupported datum.
   */
  constructor(input: RootDatum | RootDatumCoset) {
    const { group, coset, frame } = oddOrthogonalDomain(input);
    this.group = group;
    if (coset !== undefined) {
      this.coset = coset;
    }
    this.rank = group.semisimpleRank;
    this.weightFrame = frame.weights;
    Object.freeze(this);
  }

  /** Iterate profiles lazily. Use specialize(q) to omit those unavailable over a small field. */
  get classTypes(): Iterable<OddOrthogonalClassInfo, void, undefined> {
    return this.#entries();
  }

  *#entries(): Generator<OddOrthogonalClassInfo, void, undefined> {
    for (const minusOne of ['absent', 'split', 'nonsplit'] as const) {
      let remaining = this.rank;
      if (minusOne !== 'absent') {
        remaining--;
      }
      for (const primary of primaryProfiles(remaining, 'regular')) {
        yield this.#record(primary, minusOne);
      }
    }
  }

  /**
   * Count degree-d irreducible traces y away from ±2. Sign +1 means that
   * x²−yx+1 splits over the trace field, and −1 means that it stays irreducible.
   * @throws RangeError for a nonpositive or unsafe degree or an invalid sign.
   */
  orbitCount(degree: number, sign: 1 | -1): RationalLaurentPolynomial {
    return traceOrbitCount(degree, sign, 'square');
  }

  /**
   * Normalize one regular profile. Identical degree/sign entries select
   * distinct trace orbits, with permutations of the entries counted once.
   * @throws RangeError for malformed cycles, repeated eigenvalue blocks,
   * an invalid plane type or a total rank different from the catalog's.
   */
  classInfo(input: OddOrthogonalClassProfile): OddOrthogonalClassInfo {
    return this.#record(regularPrimary(input.primary), input.minusOne);
  }

  #record(blocks: readonly DecoratedTraceOrbit[], minusOne: MinusOnePlane): OddOrthogonalClassInfo {
    return Object.freeze(
      regularOrthogonalRecord(
        this.rank,
        blocks,
        { minusOne },
        oddOrthogonalComponents(minusOne),
        (cycles): OddOrthogonalRegularCycleParameter =>
          Object.freeze({
            kind: 'odd-orthogonal',
            stratum: 'regular-cycles',
            cycles,
            minusOne,
          }),
      ),
    );
  }

  /**
   * Iterate the profiles with enough trace orbits at an odd prime power.
   * The formal eigenvalues remain available for character evaluation.
   * @throws RangeError for a non-prime-power or a field of characteristic two.
   */
  specialize(fieldSize: number | bigint): Iterable<NumericOddOrthogonalClassInfo, void, undefined> {
    return this.#numericEntries(orthogonalFieldSize(fieldSize));
  }

  *#numericEntries(fieldSize: bigint): Generator<NumericOddOrthogonalClassInfo, void, undefined> {
    for (const [info, count] of realizableProfiles(this.classTypes, fieldSize)) {
      const numeric = numericRegularRecord(info, fieldSize, count);
      yield Object.freeze(numeric);
    }
  }

  /**
   * Count all rational regular semisimple classes at an odd prime power.
   * @throws RangeError for an invalid field or even characteristic.
   */
  classCount(fieldSize: number | bigint): bigint {
    return totalMultiplicity(this.specialize(fieldSize));
  }
}

/**
 * Construct the regular semisimple catalog of a split odd special orthogonal group.
 * Use classInfo for a single profile or classTypes to stream the families.
 * The parameter of each record feeds deligneLusztigExpression directly.
 * @throws RangeError for an unsupported lattice or Frobenius action.
 * @example oddOrthogonalClassTypes(rootdatum('so',7)).classCount(3); // 17n
 */
export function oddOrthogonalClassTypes(
  input: RootDatum | RootDatumCoset,
  options?: { readonly scope: 'regular' },
): OddOrthogonalClassCatalog;

/**
 * Include repeated eigenvalues and arbitrary orthogonal eigenspaces in odd characteristic.
 * Use scope 'semisimple' for identity unipotence and 'all' for every rational
 * mixed class. Pass an entry's profile to catalog.expression(word, profile)
 * to retain its canonical class information alongside the symbolic formula.
 * @throws RangeError for another isogeny, nonidentity Frobenius or invalid scope.
 * @example oddOrthogonalClassTypes(rootdatum('so',5),{scope:'all'}).classCount(3); // 25n
 */
export function oddOrthogonalClassTypes(
  input: RootDatum | RootDatumCoset,
  options: { readonly scope: 'semisimple' | 'all' },
): OddOrthogonalJordanCatalog;

export function oddOrthogonalClassTypes(
  input: RootDatum | RootDatumCoset,
  options?: { readonly scope: 'regular' | 'semisimple' | 'all' },
): OddOrthogonalClassCatalog | OddOrthogonalJordanCatalog {
  if (options !== undefined && options.scope !== 'regular') {
    return new OddOrthogonalJordanCatalog(input, options.scope);
  }
  return new OddOrthogonalClassCatalog(input);
}
