import type { LaurentPolynomial } from '../../../algebra/LaurentPolynomial.js';
import type { Matrix } from '../../../algebra/Matrix.js';
import type { RationalLaurentPolynomial } from '../../../algebra/RationalLaurentPolynomial.js';
import type { RootDatum } from '../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../rootdata/RootDatumCoset.js';
import { symbolicConstant } from '../symbolic/SymbolicElements.js';
import { evenOrthogonalDomain } from '../symbolic/orthogonal/EvenOrthogonalCycles.js';
import {
  evenJordanForm,
  evenJordanLabels,
  evenJordanLinearRank,
  evenJordanSelection,
  orientations,
  type EvenBlock,
} from '../symbolic/orthogonal/EvenOrthogonalJordanLabels.js';
import { deligneLusztigExpression } from '../symbolic/DeligneLusztigExpression.js';
import { realizableProfiles, totalMultiplicity } from './PrimaryCounting.js';
import { normalizedPrimary, primaryRank } from './PrimaryProfiles.js';
import { orthogonalFieldSize } from './RegularOrthogonalClasses.js';
import {
  evenBlockChoices,
  orthogonalJordanBlocks,
  orthogonalJordanRecord,
  withOrthogonalClass,
} from './OrthogonalJordanData.js';
import { traceOrbitCount } from './TraceOrbitCounts.js';
import { jordanCycles, type DecoratedTraceOrbit, type TraceOrbitKey } from './TraceOrbits.js';
import type {
  CanonicalEvenOrthogonalJordanProfile,
  EvenOrthogonalBlockOrbit,
  EvenOrthogonalJordanExpression,
  EvenOrthogonalJordanInfo,
  EvenOrthogonalJordanParameter,
  EvenOrthogonalJordanProfile,
  NumericEvenOrthogonalJordanInfo,
} from './EvenOrthogonalJordanTypes.js';

type Scope = 'semisimple' | 'all';
type Orientation = CanonicalEvenOrthogonalJordanProfile['orientation'];

function record(
  primary: readonly DecoratedTraceOrbit[],
  plus: EvenBlock,
  minus: EvenBlock,
  orientation: Orientation,
): EvenOrthogonalJordanInfo {
  const { orbits, connectedLabels, chosen, orthogonal } = evenJordanLabels(
    plus,
    minus,
    orientation,
  );
  let componentGroupOrder: 1n | 2n = 1n;
  let componentStabilizerOrder: 1n | 2n = 1n;
  if (plus !== undefined && minus !== undefined) {
    componentGroupOrder = 2n;
    if (connectedLabels.length === 1) {
      componentStabilizerOrder = 2n;
    }
  }

  const profile = Object.freeze({ primary, ...chosen, orientation });
  const orthogonalName = JSON.stringify({ primary, ...orthogonal });
  return orthogonalJordanRecord(
    {
      name: JSON.stringify(profile),
      orthogonalName,
      profile,
      ...orbits,
      connectedLabels,
      componentGroupOrder,
      componentStabilizerOrder,
    },
    plus,
    minus,
    (): EvenOrthogonalJordanParameter =>
      Object.freeze({
        kind: 'even-orthogonal',
        stratum: 'semisimple-cycles',
        cycles: jordanCycles(primary, symbolicConstant(1)),
        ...chosen,
        orientation,
      }),
  );
}

/** Symbolic semisimple and mixed Jordan families of both even SO vector forms at odd q. */
export class EvenOrthogonalJordanCatalog {
  /** Integral vector datum in the caller's root frame. */
  readonly group: RootDatum;
  /** Full supplied Frobenius, including the order-two action in the nonsplit form. */
  readonly coset?: RootDatumCoset;
  /** Half the dimension of the natural module. */
  readonly rank: number;
  /** Witt type determined by the normalized action on defining weights. */
  readonly form: 'split' | 'nonsplit';
  /** Ordered basis fixing the orientation of the marked spectrum. */
  readonly weightFrame: Matrix;
  /** Semisimple families only, or all Jordan families. */
  readonly scope: Scope;

  /**
   * Certify the vector frame before enumerating any classes.
   * @throws RangeError for another isogeny, Frobenius or scope.
   */
  constructor(input: RootDatum | RootDatumCoset, scope: Scope) {
    const { group, coset, form, frame } = evenOrthogonalDomain(input);
    if (scope !== 'all' && scope !== 'semisimple') {
      throw new RangeError('Select a semisimple or all-class catalog');
    }
    this.group = group;
    if (coset !== undefined) {
      this.coset = coset;
    }
    this.rank = frame.weights.length;
    this.weightFrame = frame.weights;
    this.form = form;
    this.scope = scope;
    Object.freeze(this);
  }

  /** Iterate the rational SO families lazily, retaining both orientations of each split O orbit. */
  get classTypes(): Iterable<EvenOrthogonalJordanInfo, void, undefined> {
    return this.#entries();
  }

  *#entries(): Generator<EvenOrthogonalJordanInfo, void, undefined> {
    const candidates = orthogonalJordanBlocks(this.rank, this.scope, evenBlockChoices);
    for (const { primary, plus, minus } of candidates) {
      if (evenJordanForm(primary, plus, minus) !== this.form) {
        continue;
      }
      for (const orientation of orientations(plus, minus)) {
        yield record(primary, plus, minus, orientation);
      }
    }
  }

  /** Count primitive degree-d traces outside ±2 by the splitting sign of x²−yx+1. */
  orbitCount(degree: number, sign: 1 | -1): RationalLaurentPolynomial {
    return traceOrbitCount(degree, sign, 'square');
  }

  /**
   * Normalize one decorated profile. Supply an SO orientation when both
   * fixed spaces are absent. Otherwise use native connected labels on the
   * occupied spaces. Simultaneously reversed tuples give the same record.
   * @throws RangeError for incompatible rank, Witt form, labels, orientation or scope.
   */
  classInfo(input: EvenOrthogonalJordanProfile): EvenOrthogonalJordanInfo {
    const primary = normalizedPrimary(input.primary);
    const remaining = evenJordanLinearRank(this.rank, input);
    if (primary.reduce((sum, block) => sum + primaryRank(block), 0) !== remaining) {
      throw new RangeError('The primary and orthogonal blocks must fill the defining rank');
    }
    const { plus, minus, orientation } = evenJordanSelection(input, primary, this.form);
    const info = record(primary, plus, minus, orientation);
    if (this.scope === 'semisimple' && !info.isSemisimple) {
      throw new RangeError('The semisimple scope requires identity unipotence');
    }
    return info;
  }

  /**
   * Compute the signed Deligne–Lusztig sum on a catalog profile in the
   * original vector frame. Supply a zero-based torus word. Each distinct
   * point carries the sum over its determinant-one transports. Use
   * classExists(q) to check the profile independently of the torus.
   * @throws RangeError for an invalid word or profile, or more than
   * maximumTerms distinct points (default 100,000).
   * @example
   * const catalog = evenOrthogonalClassTypes(rootdatum('so', 8), { scope: 'all' });
   * const block = Object.freeze({ rank: 2, form: 'split', unipotentLabel: '11,2' });
   * const formula = catalog.expression([1,3], { primary: [], plusOne: block, minusOne: block });
   * formula.terms[0].coefficient.toString(); // "2q^2 + 2"
   */
  expression(
    word: readonly number[],
    profile: EvenOrthogonalJordanProfile,
    maximumTerms?: number,
  ): EvenOrthogonalJordanExpression {
    const info = this.classInfo(profile);
    const formula = deligneLusztigExpression(
      this.coset ?? this.group,
      word,
      info.parameter,
      maximumTerms,
    );
    return withOrthogonalClass(formula, info);
  }

  /**
   * Stream profiles of positive multiplicity at q, retaining the symbolic eigenvalues.
   * @throws RangeError unless q is an odd prime power.
   */
  specialize(
    fieldSize: number | bigint,
  ): Iterable<NumericEvenOrthogonalJordanInfo, void, undefined> {
    return this.#numericEntries(orthogonalFieldSize(fieldSize));
  }

  *#numericEntries(fieldSize: bigint): Generator<NumericEvenOrthogonalJordanInfo, void, undefined> {
    for (const [info, count] of realizableProfiles(this.classTypes, fieldSize)) {
      const orbits: { plusOne?: EvenOrthogonalBlockOrbit; minusOne?: EvenOrthogonalBlockOrbit } =
        {};
      if (info.plusOne !== undefined) {
        orbits.plusOne = info.plusOne;
      }
      if (info.minusOne !== undefined) {
        orbits.minusOne = info.minusOne;
      }

      yield Object.freeze({
        name: info.name,
        orthogonalName: info.orthogonalName,
        profile: info.profile,
        isSemisimple: info.isSemisimple,
        ...orbits,
        connectedLabels: info.connectedLabels,
        componentGroupOrder: info.componentGroupOrder,
        componentStabilizerOrder: info.componentStabilizerOrder,
        fieldSize,
        classMultiplicity: count,
        conditions: info.conditions,
        get parameter(): EvenOrthogonalJordanParameter {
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

  /** Sum the multiplicities of all selected SO families at an odd prime power. */
  classCount(fieldSize: number | bigint): bigint {
    return totalMultiplicity(this.specialize(fieldSize));
  }
}
