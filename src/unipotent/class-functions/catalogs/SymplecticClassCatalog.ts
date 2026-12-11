import { RootDatumCoset } from '../../../rootdata/RootDatumCoset.js';
import type { RootDatum } from '../../../rootdata/RootDatum.js';
import type { Matrix } from '../../../algebra/Matrix.js';
import type { RationalLaurentPolynomial } from '../../../algebra/RationalLaurentPolynomial.js';
import { finiteField } from '../../FiniteField.js';
import type { SymbolicElement } from '../symbolic/SymbolicElementTypes.js';
import type { SymplecticSemisimpleCycleParameter } from '../symbolic/ConstrainedExpressionTypes.js';
import { symbolicElement, symbolicConstant } from '../symbolic/SymbolicElements.js';
import { cycleMultiplier } from '../symbolic/symplectic/SymplecticCycleData.js';
import { symplecticFrame } from '../symbolic/symplectic/SymplecticFrame.js';
import { primaryMultiplicity } from './PrimaryCounting.js';
import { normalizedPrimary, primaryProfiles, primaryRank } from './SymplecticPrimaryProfiles.js';
import { normalizedSelfDual, selfDualProfiles } from './SymplecticSelfDualProfiles.js';
import { symplecticOrbitCount } from './SymplecticOrbitCounts.js';
import { symplecticClassParameters } from './SymplecticClassParameters.js';
import type { SymplecticParameterData } from './SymplecticClassParameters.js';
import type {
  MultiplierSquareClass,
  NumericSymplecticClassInfo,
  SymplecticCatalogDomain,
  SymplecticClassCatalogOptions,
  SymplecticClassExistenceCondition,
  SymplecticClassInfo,
  SymplecticClassProfile,
  SymplecticPrimaryType,
  SymplecticTraceOrbitKey,
} from './SymplecticClassTypes.js';

/**
 * Lazy rational primary profiles in split Sp_(2n) or GSp_(2n).
 * Multiplicities count classes at one fixed multiplier. GL/unitary blocks are
 * indexed by irreducible trace polynomials in y=x+mu/x. Self-dual blocks retain
 * the existing exact Sp labels, modulo one common GSp similitude. Profiles,
 * formal parameters and finite-field realization are separate operations. The
 * characteristic-two branch has one self-dual eigenvalue and trivial similitude fusion.
 */
export class SymplecticClassCatalog {
  /** Original paired root datum, including its full character and cocharacter lattices. */
  readonly group: RootDatum;
  /** Original explicit identity Frobenius coset, when supplied. */
  readonly coset?: RootDatumCoset;
  /** Characteristic branch: 0 for odd characteristic, or 2. */
  readonly characteristic: 0 | 2;
  /** Half the defining dimension; excludes the central torus dimension in GSp. */
  readonly rank: number;
  /** Defining-weight basis in the caller's lattice, followed by the GSp multiplier. */
  readonly weightFrame: Matrix;
  /** One fixed base-field multiplier, formal in GSp by default. */
  readonly multiplier: SymbolicElement;
  /** Selected branch; Sp always has square multiplier one. */
  readonly multiplierSquareClass: MultiplierSquareClass;
  /** Chosen once for every profile: a^2=mu; unique in F_q in characteristic two. */
  readonly squareRoot: SymbolicElement;
  readonly #domain: SymplecticCatalogDomain;

  /**
   * Certify a split Sp/GSp defining lattice, retaining an explicit identity coset.
   * Default square-root orientation is shared by the whole catalog; changing it
   * permutes odd-characteristic plus/minus profiles without changing class counts.
   * In characteristic two the square root is unique and lies in the base field.
   * @throws RangeError for another lattice, nonidentity Frobenius, invalid branch,
   * a non-base-field multiplier, or a nonsquare Sp multiplier.
   */
  constructor(input: RootDatum | RootDatumCoset, options: SymplecticClassCatalogOptions = {}) {
    let group: RootDatum;
    let extra: Pick<SymplecticCatalogDomain, 'coset'> = {};
    if (input instanceof RootDatumCoset) {
      group = input.W;
      this.coset = input;
      extra = { coset: input };
    } else {
      group = input;
    }
    const frame = symplecticFrame(group, this.coset);
    const characteristic = options.characteristic ?? 0;
    if (characteristic !== 0 && characteristic !== 2) {
      throw new RangeError('Select characteristic branch 0 (odd) or 2');
    }
    const branch = options.multiplierSquareClass ?? 'square';
    if (branch !== 'square' && branch !== 'nonsquare') {
      throw new RangeError('Select multiplier square class square or nonsquare');
    }
    if (characteristic === 2 && branch !== 'square') {
      throw new RangeError('Every multiplier is square in characteristic two');
    }
    if (!frame.similitude && branch !== 'square') {
      throw new RangeError('Sp has multiplier one');
    }
    let supplied = options.multiplier;
    if (supplied === undefined && frame.similitude) {
      supplied = symbolicElement('mu', { fieldDegree: 1 });
    }
    const multiplier = cycleMultiplier(frame, supplied);
    if (
      characteristic === 2 &&
      multiplier.constraints.some(
        (constraint) => constraint.kind === 'characteristic-not' && constraint.prime === 2,
      )
    ) {
      throw new RangeError('The multiplier constraints exclude characteristic two');
    }
    const unit = multiplier.expression.kind === 'constant' && multiplier.expression.value === 1;
    if (unit && branch === 'nonsquare') {
      throw new RangeError('Multiplier one is square');
    }
    let squareRoot = symbolicConstant(1);
    if (!unit) {
      let name = 'rho';
      while (multiplier.variables.some((variable) => variable.name === name)) {
        name += '_root';
      }
      let degree = 1;
      if (branch === 'nonsquare') {
        degree = 2;
      }
      squareRoot = symbolicElement(name, { fieldDegree: degree });
    }
    this.group = group;
    this.characteristic = characteristic;
    this.rank = group.semisimpleRank;
    this.weightFrame = frame.weights;
    this.multiplier = multiplier;
    this.multiplierSquareClass = branch;
    this.squareRoot = squareRoot;
    this.#domain = Object.freeze({
      ...extra,
      group,
      characteristic,
      rank: this.rank,
      weightFrame: frame.weights,
      similitude: frame.similitude,
      multiplier,
      squareRoot,
      multiplierSquareClass: branch,
    });
    Object.freeze(this);
  }

  /**
   * Reiterable lazy catalog, including profiles whose small-field multiplicity is
   * zero. Requesting a prefix constructs only the visited profiles. Formal
   * parameter getters construct no Green, ICC, character or class-value tables.
   */
  get classTypes(): Iterable<SymplecticClassInfo, void, undefined> {
    return this.#entries();
  }

  *#entries(): Generator<SymplecticClassInfo, void, undefined> {
    for (const selfDual of selfDualProfiles(this.#domain)) {
      const weight = selfDual.reduce((sum, block) => {
        let degree = 1;
        if (block.root === 'exchanged') {
          degree = 2;
        }
        return sum + degree * block.rank;
      }, 0);
      for (const primary of primaryProfiles(this.rank - weight)) {
        yield this.classInfo({ primary, selfDual });
      }
    }
  }

  /**
   * Exact primitive trace-orbit supply by degree and splitting sign. The result
   * lies in Q[q] and takes nonnegative integer values at compatible finite fields.
   * @throws RangeError for a nonpositive/unsafe degree or sign other than +1/-1.
   */
  orbitCount(degree: number, sign: 1 | -1): RationalLaurentPolynomial {
    return symplecticOrbitCount(degree, sign, this.multiplierSquareClass, this.characteristic);
  }

  /**
   * Normalize one profile, snapshot its partitions and rooted rational labels,
   * and compute its exact falling-factorial multiplicity and existence domain.
   * Equal primary entries denote distinct polynomials. GSp labels are normalized
   * by their simultaneous orbit, retaining distinct relative-sign classes.
   * @throws RangeError for malformed blocks, unknown labels, incompatible roots
   * or a total rank different from the catalog's defining rank.
   */
  classInfo(input: SymplecticClassProfile): SymplecticClassInfo {
    const primary = normalizedPrimary(input.primary);
    const selfDual = normalizedSelfDual(input.selfDual, this.#domain);
    const profile = Object.freeze({ primary, selfDual: selfDual.blocks });
    const rank =
      primary.reduce((sum, block) => sum + primaryRank(block), 0) +
      selfDual.blocks.reduce((sum, block) => {
        let degree = 1;
        if (block.root === 'exchanged') {
          degree = 2;
        }
        return sum + degree * block.rank;
      }, 0);
    if (!Number.isSafeInteger(rank) || rank !== this.rank) {
      throw new RangeError('A primary profile must have the defining symplectic rank');
    }
    const pools = new Map<string, SymplecticPrimaryType[]>();
    for (const block of primary) {
      const key = `${block.degree}:${block.sign}`;
      const pool = pools.get(key) ?? [];
      pool.push(block);
      pools.set(key, pool);
    }
    let characteristicKind: 'characteristic-not' | 'characteristic-is' = 'characteristic-not';
    if (this.characteristic === 2) {
      characteristicKind = 'characteristic-is';
    }
    const conditions: SymplecticClassExistenceCondition[] = [
      Object.freeze({ kind: characteristicKind, prime: 2 }),
      Object.freeze({
        kind: 'multiplier-square-class',
        squareClass: this.multiplierSquareClass,
        multiplier: this.multiplier,
        squareRoot: this.squareRoot,
      }),
    ];
    const choices = [...pools.values()].map((blocks) => {
      const first = blocks[0];
      const count = this.orbitCount(first.degree, first.sign);
      conditions.push(
        Object.freeze({
          kind: 'orbit-capacity',
          degree: first.degree,
          sign: first.sign,
          required: blocks.length,
          available: count,
        }),
      );
      return { count, decorations: blocks.map((block) => block.partition.join(',')) };
    });
    let parameters: SymplecticParameterData | undefined;
    const domain = this.#domain;
    const expressions = (): SymplecticParameterData => {
      parameters ??= symplecticClassParameters(profile, domain);
      return parameters;
    };
    let extra: Pick<SymplecticClassInfo, 'selfDualUnipotentOrbit'> = {};
    if (selfDual.orbit !== undefined) {
      extra = { selfDualUnipotentOrbit: selfDual.orbit };
    }
    return Object.freeze({
      ...extra,
      name: this.multiplierSquareClass + '|' + JSON.stringify(profile),
      profile,
      selfDualClasses: selfDual.classes,
      classMultiplicity: primaryMultiplicity(choices),
      conditions: Object.freeze(conditions),
      get parameter(): SymplecticSemisimpleCycleParameter {
        return expressions().parameter;
      },
      get traceOrbits(): readonly SymplecticTraceOrbitKey[] {
        return expressions().traceOrbits;
      },
    });
  }

  /**
   * Lazily retain every realizable profile at one compatible prime-power field size.
   * Multiplicities are bigint; eigenvalues remain formal. Counts use the
   * selected characteristic and multiplier branch; odd constant -1 uses q mod 4.
   * @throws RangeError for a non-prime-power, a different characteristic branch, or an incompatible constant multiplier.
   */
  specialize(fieldSize: number | bigint): Iterable<NumericSymplecticClassInfo, void, undefined> {
    const field = finiteField(fieldSize, this.characteristic);
    if (this.characteristic === 0 && field.characteristic === 2) {
      throw new RangeError('The symplectic class catalog requires odd characteristic');
    }
    if (this.multiplier.expression.kind === 'constant' && this.multiplier.expression.value === -1) {
      const square = field.q % 4n === 1n;
      if (square !== (this.multiplierSquareClass === 'square')) {
        throw new RangeError('The constant multiplier has a different square class at this field');
      }
    }
    return this.#numericEntries(field.q);
  }

  *#numericEntries(q: bigint): Generator<NumericSymplecticClassInfo, void, undefined> {
    for (const info of this.classTypes) {
      const count = info.classMultiplicity.evaluate(q).toBigInt();
      if (count === 0n) {
        continue;
      }
      if (count < 0n) {
        throw new Error('A primary class multiplicity must be nonnegative');
      }
      let extra: Pick<SymplecticClassInfo, 'selfDualUnipotentOrbit'> = {};
      if (info.selfDualUnipotentOrbit !== undefined) {
        extra = { selfDualUnipotentOrbit: info.selfDualUnipotentOrbit };
      }
      yield Object.freeze({
        ...extra,
        name: info.name,
        profile: info.profile,
        selfDualClasses: info.selfDualClasses,
        conditions: info.conditions,
        fieldSize: q,
        classMultiplicity: count,
        get parameter(): SymplecticSemisimpleCycleParameter {
          return info.parameter;
        },
        get traceOrbits(): readonly SymplecticTraceOrbitKey[] {
          return info.traceOrbits;
        },
      });
    }
  }

  /**
   * Sum the exact multiplicities of all realizable profiles at one fixed multiplier.
   * This visits the catalog without evaluating its parameter getters or any class function.
   * @throws RangeError for an unsupported field or incompatible constant multiplier.
   */
  classCount(fieldSize: number | bigint): bigint {
    let result = 0n;
    for (const info of this.specialize(fieldSize)) {
      result += info.classMultiplicity;
    }
    return result;
  }
}

/**
 * Construct the q-free split Sp/GSp class-side catalog in characteristic two or odd characteristic.
 * Use classTypes for lazy primary profiles, classInfo(profile) for one type,
 * and specialize(q) for finite-field multiplicities. Each info.parameter feeds
 * deligneLusztigExpression directly; class existence stays in info.conditions.
 * @throws RangeError for an uncertified lattice, Frobenius or multiplier branch.
 * @example symplecticClassTypes(rootdatum('csp',6),{multiplierSquareClass:'nonsquare'}).classCount(3); // 45n
 */
export function symplecticClassTypes(
  input: RootDatum | RootDatumCoset,
  options: SymplecticClassCatalogOptions = {},
): SymplecticClassCatalog {
  return new SymplecticClassCatalog(input, options);
}
