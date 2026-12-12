import { ONE, type LaurentPolynomial } from '../../../algebra/LaurentPolynomial.js';
import type { Matrix } from '../../../algebra/Matrix.js';
import type { RationalLaurentPolynomial } from '../../../algebra/RationalLaurentPolynomial.js';
import type { RootDatum } from '../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../rootdata/RootDatumCoset.js';
import { finiteField } from '../../FiniteField.js';
import { linearCentralizerOrder } from '../GeneralLinearClasses.js';
import type { OddOrthogonalJordanParameter } from '../symbolic/ConstrainedExpressionTypes.js';
import { deligneLusztigExpression } from '../symbolic/DeligneLusztigExpression.js';
import { symbolicConstant } from '../symbolic/SymbolicElements.js';
import { oddOrthogonalDomain } from '../symbolic/orthogonal/OddOrthogonalCycles.js';
import {
  orthogonalBlockChoices,
  orthogonalParameters,
  orthogonalSelections,
  type OrthogonalBlockChoice,
} from '../symbolic/orthogonal/OrthogonalBlockClasses.js';
import { orthogonalUnipotentOrder } from '../symbolic/orthogonal/OrthogonalBlockGreen.js';
import { symbolicCycleElement } from '../symbolic/signed-cycles/SignedCycleData.js';
import { normalizedPrimary, primaryProfiles, primaryRank } from './PrimaryProfiles.js';
import { traceOrbitCount } from './TraceOrbitCounts.js';
import {
  traceOrbitKeys,
  traceOrbitMultiplicity,
  type DecoratedTraceOrbit,
  type TraceOrbitKey,
} from './TraceOrbits.js';
import type {
  NumericOddOrthogonalJordanInfo,
  OddOrthogonalJordanExpression,
  OddOrthogonalJordanInfo,
  OddOrthogonalJordanProfile,
} from './OddOrthogonalJordanTypes.js';

type Scope = 'semisimple' | 'all';

/** Validate a field for the regular, semisimple and mixed odd SO catalogs. */
export function oddOrthogonalFieldSize(fieldSize: number | bigint): bigint {
  const field = finiteField(fieldSize, 0);
  if (field.characteristic === 2) {
    throw new RangeError('The odd orthogonal catalog requires odd characteristic');
  }
  return field.q;
}

function parameterFor(profile: OddOrthogonalJordanProfile): OddOrthogonalJordanParameter {
  const unit = symbolicConstant(1);
  const { primary, ...orthogonal } = profile;
  const cycles = primary.map(({ degree, sign, partition }, i) =>
    Object.freeze({
      length: degree,
      sign,
      element: symbolicCycleElement('x' + String(i + 1), degree, sign, unit),
      multiplicity: partition.reduce((m, k) => m + k, 0),
      unipotentPartition: partition,
    }),
  );
  return Object.freeze({
    kind: 'odd-orthogonal',
    stratum: 'semisimple-cycles',
    cycles: Object.freeze(cycles),
    ...orthogonal,
  });
}

// A GL pair is hyperbolic. Each copy of a unitary orbit contributes one
// nonsplit plane modulo hyperbolic summands. The remaining line is then
// determined by the discriminant of the ambient odd-dimensional space.
function lineSign(primary: readonly DecoratedTraceOrbit[], minus?: OrthogonalBlockChoice): 1 | -1 {
  let parity = 0;
  if (minus?.form === 'nonsplit') {
    parity++;
  }
  for (const p of primary) {
    if (p.sign === -1) {
      parity += p.partition.reduce((s, x) => s + x, 0);
    }
  }
  if (parity % 2 === 0) {
    return 1;
  }
  return -1;
}

function orderOfElement(
  primary: readonly DecoratedTraceOrbit[],
  plus: OrthogonalBlockChoice,
  minus: OrthogonalBlockChoice | undefined,
  stabilizer: bigint,
  semisimple: boolean,
): LaurentPolynomial {
  let order = ONE.mul(stabilizer);
  for (const block of [plus, minus]) {
    if (block === undefined) {
      continue;
    }
    if (semisimple) {
      order = order.mul(block.order);
    } else {
      order = order.mul(orthogonalUnipotentOrder(block));
    }
  }
  for (const p of primary) {
    let partition = p.partition;
    if (semisimple) {
      partition = Array<number>(p.partition.reduce((s, k) => s + k, 0)).fill(1);
    }
    order = order.mul(linearCentralizerOrder({ degree: p.degree, partition }, p.sign));
  }
  return order;
}

function record(
  primary: readonly DecoratedTraceOrbit[],
  plus: OrthogonalBlockChoice,
  minus: OrthogonalBlockChoice | undefined,
): OddOrthogonalJordanInfo {
  const canonical = Object.freeze({ primary, ...orthogonalParameters(plus, minus) });
  let componentGroupOrder: 1n | 2n = 1n;
  let componentStabilizerOrder: 1n | 2n = 1n;
  let extra: Pick<OddOrthogonalJordanInfo, 'minusOne'> = {};
  if (minus !== undefined && minus.form !== undefined) {
    componentGroupOrder = 2n;
    if (minus.orbit.labels.length === 1) {
      componentStabilizerOrder = 2n;
    }
    extra = { minusOne: Object.freeze({ ...minus.orbit, form: minus.form }) };
  }
  const isSemisimple =
    plus.identity &&
    (minus === undefined || minus.identity) &&
    primary.every((b) => b.partition[0] === 1);
  const supply = traceOrbitMultiplicity(primary, (degree, sign) =>
    traceOrbitCount(degree, sign, 'square'),
  );
  let parameter: OddOrthogonalJordanParameter | undefined;
  let keys: readonly TraceOrbitKey[] | undefined;
  let connected: LaurentPolynomial | undefined;
  let full: LaurentPolynomial | undefined;
  return Object.freeze({
    name: JSON.stringify(canonical),
    profile: canonical,
    isSemisimple,
    plusOne: Object.freeze({ ...plus.orbit, discriminantSign: lineSign(primary, minus) }),
    ...extra,
    componentGroupOrder,
    componentStabilizerOrder,
    classMultiplicity: supply.multiplicity,
    conditions: Object.freeze([
      Object.freeze({ kind: 'characteristic-not' as const, prime: 2 as const }),
      ...supply.conditions,
    ]),
    get parameter(): OddOrthogonalJordanParameter {
      return (parameter ??= parameterFor(canonical));
    },
    get traceOrbits(): readonly TraceOrbitKey[] {
      return (keys ??= traceOrbitKeys(this.parameter.cycles, symbolicConstant(1)));
    },
    get connectedOrderPolynomial(): LaurentPolynomial {
      return (connected ??= orderOfElement(primary, plus, minus, 1n, true));
    },
    get centralizerOrderPolynomial(): LaurentPolynomial {
      if (isSemisimple) {
        return (full ??= this.connectedOrderPolynomial.mul(componentGroupOrder));
      }
      return (full ??= orderOfElement(primary, plus, minus, componentStabilizerOrder, false));
    },
  });
}

/**
 * Lazy signed trace and orthogonal Jordan profiles in split SO(2n+1) at odd q.
 * The scope 'semisimple' fixes identity unipotence. 'all' includes every
 * rational unipotent orbit in the full semisimple centralizer.
 */
export class OddOrthogonalJordanCatalog {
  /** The input group in its original paired-root basis. */
  readonly group: RootDatum;
  /** Identity Frobenius coset when supplied. */
  readonly coset?: RootDatumCoset;
  /** Number of reciprocal pairs, excluding the forced +1 line. */
  readonly rank: number;
  /** Certified integral defining weights, starting at the short root. */
  readonly weightFrame: Matrix;
  /** The class families selected for iteration and direct lookup. */
  readonly scope: Scope;

  /**
   * Validate the vector lattice and select a symbolic Jordan catalog.
   * @throws RangeError for another lattice, Frobenius or scope.
   */
  constructor(input: RootDatum | RootDatumCoset, scope: Scope) {
    const { group, coset, frame } = oddOrthogonalDomain(input);
    if (scope !== 'semisimple' && scope !== 'all') {
      throw new RangeError('Select a semisimple or all-class catalog');
    }
    this.scope = scope;
    this.group = group;
    if (coset !== undefined) {
      this.coset = coset;
    }
    this.rank = group.semisimpleRank;
    this.weightFrame = frame.weights;
    Object.freeze(this);
  }

  /** Count available degree-d traces away from ±2 with the chosen Frobenius sign. */
  orbitCount(degree: number, sign: 1 | -1): RationalLaurentPolynomial {
    return traceOrbitCount(degree, sign, 'square');
  }

  /**
   * Look up one family in any primary order. Omitted orthogonal labels mean identity.
   * @throws RangeError for a wrong rank, an invalid label or a profile outside this scope.
   */
  classInfo(input: OddOrthogonalJordanProfile): OddOrthogonalJordanInfo {
    const primary = normalizedPrimary(input.primary);
    const { positive, negative } = orthogonalSelections(this.rank, input.plusOne, input.minusOne);
    const rank =
      primary.reduce((s, p) => s + primaryRank(p), 0) +
      positive.orbit.rank +
      (negative?.orbit.rank ?? 0);
    if (rank !== this.rank) {
      throw new RangeError('Jordan blocks must fill the defining rank');
    }
    const info = record(primary, positive, negative);
    if (this.scope === 'semisimple' && !info.isSemisimple) {
      throw new RangeError('The semisimple scope requires identity unipotence');
    }
    return info;
  }

  /**
   * Compute the symbolic Deligne–Lusztig sum for a Jordan profile in this
   * catalog's original lattice. Pass a zero-based Weyl word for the torus
   * and a profile accepted by classInfo, including any entry's profile.
   * The result keeps the class data alongside the formal Green coefficients
   * and theta arguments. An empty sum means that the torus misses the class.
   * @throws RangeError for an invalid word, a profile outside the catalog
   * scope or more than maximumTerms distinct points (default 100,000).
   * @example
   * const catalog = oddOrthogonalClassTypes(rootdatum('so',5),{scope:'all'});
   * const formula = catalog.expression([0],{primary:[{degree:1,sign:1,partition:[1]}], plusOne:{rank:1,unipotentLabel:'2'}});
   * formula.terms.length; // 2
   */
  expression(
    word: readonly number[],
    profile: OddOrthogonalJordanProfile,
    maximumTerms?: number,
  ): OddOrthogonalJordanExpression {
    const classInfo = this.classInfo(profile);
    const formula = deligneLusztigExpression(
      this.coset ?? this.group,
      word,
      classInfo.parameter,
      maximumTerms,
    );
    return Object.freeze({
      ...formula,
      classInfo,
      classExists(fieldSize: number | bigint): boolean {
        const q = oddOrthogonalFieldSize(fieldSize);
        return classInfo.classMultiplicity.evaluate(q).toBigInt() > 0n;
      },
    });
  }

  /** A fresh lazy iterator over the symbolic families, before small-field restrictions. */
  get classTypes(): Iterable<OddOrthogonalJordanInfo, void, undefined> {
    return this.#entries();
  }

  *#entries(): Generator<OddOrthogonalJordanInfo, void, undefined> {
    const identity = this.scope === 'semisimple';
    for (let plus = 0; plus <= this.rank; plus++) {
      for (const positive of orthogonalBlockChoices(plus, undefined, identity)) {
        for (let minus = 0; minus + plus <= this.rank; minus++) {
          const remaining = this.rank - plus - minus;
          for (const negative of negativeChoices(minus, identity)) {
            for (const primary of primaryProfiles(remaining, this.scope)) {
              yield record(primary, positive, negative);
            }
          }
        }
      }
    }
  }

  /**
   * Iterate the realizable families at an odd prime power, with exact multiplicities.
   * Eigenvalues and class conditions stay symbolic. Class sizes and Green factors stay lazy.
   * @throws RangeError for an even or invalid field size.
   */
  specialize(
    fieldSize: number | bigint,
  ): Iterable<NumericOddOrthogonalJordanInfo, void, undefined> {
    return this.#numericEntries(oddOrthogonalFieldSize(fieldSize));
  }

  *#numericEntries(fieldSize: bigint): Generator<NumericOddOrthogonalJordanInfo, void, undefined> {
    for (const info of this.classTypes) {
      const count = info.classMultiplicity.evaluate(fieldSize).toBigInt();
      if (count === 0n) {
        continue;
      }
      if (count < 0n) {
        throw new Error('Class multiplicities must be nonnegative');
      }
      let extra: Pick<OddOrthogonalJordanInfo, 'minusOne'> = {};
      if (info.minusOne !== undefined) {
        extra = { minusOne: info.minusOne };
      }
      yield Object.freeze({
        name: info.name,
        profile: info.profile,
        isSemisimple: info.isSemisimple,
        plusOne: info.plusOne,
        ...extra,
        fieldSize,
        classMultiplicity: count,
        conditions: info.conditions,
        componentGroupOrder: info.componentGroupOrder,
        componentStabilizerOrder: info.componentStabilizerOrder,
        get parameter(): OddOrthogonalJordanParameter {
          return info.parameter;
        },
        get traceOrbits(): readonly TraceOrbitKey[] {
          return info.traceOrbits;
        },
        get connectedOrderPolynomial(): LaurentPolynomial {
          return info.connectedOrderPolynomial;
        },
        get centralizerOrderPolynomial(): LaurentPolynomial {
          return info.centralizerOrderPolynomial;
        },
      });
    }
  }

  /** Sum exact multiplicities over the selected scope at one odd prime power. */
  classCount(fieldSize: number | bigint): bigint {
    let total = 0n;
    for (const info of this.specialize(fieldSize)) {
      total += info.classMultiplicity;
    }
    return total;
  }
}

function* negativeChoices(
  rank: number,
  identity: boolean,
): Generator<OrthogonalBlockChoice | undefined, void, undefined> {
  if (rank === 0) {
    yield undefined;
    return;
  }
  for (const form of ['split', 'nonsplit'] as const) {
    yield* orthogonalBlockChoices(rank, form, identity);
  }
}
