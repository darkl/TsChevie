import type { LaurentPolynomial } from '../../../algebra/LaurentPolynomial.js';
import type { Matrix } from '../../../algebra/Matrix.js';
import type { RationalLaurentPolynomial } from '../../../algebra/RationalLaurentPolynomial.js';
import type { RootDatum } from '../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../rootdata/RootDatumCoset.js';
import { symbolicConstant } from '../symbolic/SymbolicElements.js';
import { evenOrthogonalDomain } from '../symbolic/orthogonal/EvenOrthogonalCycles.js';
import {
  selectOrthogonalBlock,
  type OrthogonalBlockChoice,
} from '../symbolic/orthogonal/OrthogonalBlockClasses.js';
import { realizableProfiles, totalMultiplicity } from './PrimaryCounting.js';
import { normalizedPrimary, primaryRank } from './PrimaryProfiles.js';
import { orthogonalFieldSize } from './RegularOrthogonalClasses.js';
import {
  evenBlockChoices,
  orthogonalJordanBlocks,
  orthogonalJordanRecord,
  orthogonalWittSign,
} from './OrthogonalJordanData.js';
import { traceOrbitCount } from './TraceOrbitCounts.js';
import { jordanCycles, type DecoratedTraceOrbit, type TraceOrbitKey } from './TraceOrbits.js';
import type {
  CanonicalEvenOrthogonalJordanProfile,
  EvenOrthogonalBlockOrbit,
  EvenOrthogonalConnectedLabels,
  EvenOrthogonalJordanBlock,
  EvenOrthogonalJordanInfo,
  EvenOrthogonalJordanParameter,
  EvenOrthogonalJordanProfile,
  NumericEvenOrthogonalJordanInfo,
} from './EvenOrthogonalJordanTypes.js';

type Scope = 'semisimple' | 'all';
type Orientation = CanonicalEvenOrthogonalJordanProfile['orientation'];
type Block = OrthogonalBlockChoice | undefined;

function checkBlock(block: EvenOrthogonalJordanBlock | undefined): number {
  if (block === undefined) {
    return 0;
  }
  if (
    !Number.isSafeInteger(block?.rank) ||
    block.rank < 1 ||
    (block.form !== 'split' && block.form !== 'nonsplit')
  ) {
    throw new RangeError('An occupied ±1 eigenspace requires positive rank and a Witt form');
  }
  return block.rank;
}

function select(block?: EvenOrthogonalJordanBlock): Block {
  if (block !== undefined) {
    return selectOrthogonalBlock(block.rank, block.unipotentLabel, block.form);
  }
  return undefined;
}

function fullOrbit(block: OrthogonalBlockChoice): EvenOrthogonalBlockOrbit {
  if (block.form === undefined) {
    throw new Error('Expected an even-dimensional orthogonal factor');
  }
  return Object.freeze({ ...block.orbit, form: block.form });
}

// Fulman–Guralnick, Lemma 3.15. A determinant −1 isometry centralizing
// the element exists precisely when either fixed space has an odd part.
// An absent space contributes the empty partition.
function orientations(plus: Block, minus: Block): readonly Orientation[] {
  for (const block of [plus, minus]) {
    if (block?.orbit.partition.some((part) => part % 2 !== 0)) {
      return ['unique'];
    }
  }
  return ['even', 'odd'];
}

function blockParameter(block: EvenOrthogonalBlockOrbit, label: string): EvenOrthogonalJordanBlock {
  return Object.freeze({ rank: block.rank, form: block.form, unipotentLabel: label });
}

interface FixedOrbits {
  plusOne?: EvenOrthogonalBlockOrbit;
  minusOne?: EvenOrthogonalBlockOrbit;
}

function markedBlocks(orbits: FixedOrbits, labels: EvenOrthogonalConnectedLabels) {
  const result: { plusOne?: EvenOrthogonalJordanBlock; minusOne?: EvenOrthogonalJordanBlock } = {};
  if (orbits.plusOne !== undefined && labels.plusOne !== undefined) {
    result.plusOne = blockParameter(orbits.plusOne, labels.plusOne);
  }
  if (orbits.minusOne !== undefined && labels.minusOne !== undefined) {
    result.minusOne = blockParameter(orbits.minusOne, labels.minusOne);
  }
  return result;
}

function tuple(orbits: FixedOrbits, first: number, second: number): EvenOrthogonalConnectedLabels {
  const result: { plusOne?: string; minusOne?: string } = {};
  if (orbits.plusOne !== undefined) {
    result.plusOne = orbits.plusOne.labels[first];
  }
  if (orbits.minusOne !== undefined) {
    result.minusOne = orbits.minusOne.labels[second];
  }
  return Object.freeze(result);
}

/**
 * A rational component outside the identity component reverses both
 * occupied spaces. Local indices are 0,1 on a very-even pair and 0 on a
 * fixed label. Odd parity reverses the last occupied pair of a split orbit.
 */
function connectedTuples(
  orbits: FixedOrbits,
  orientation: Orientation,
): readonly EvenOrthogonalConnectedLabels[] {
  const { plusOne, minusOne } = orbits;
  let first = 0;
  let second = 0;
  if (orientation === 'odd') {
    if (minusOne !== undefined) {
      second = 1;
    } else if (plusOne !== undefined) {
      first = 1;
    }
  }

  const result = [tuple(orbits, first, second)];
  if (
    plusOne !== undefined &&
    minusOne !== undefined &&
    (plusOne.labels.length === 2 || minusOne.labels.length === 2)
  ) {
    result.push(
      tuple(orbits, plusOne.labels.length - 1 - first, minusOne.labels.length - 1 - second),
    );
  }
  return Object.freeze(result);
}

function record(
  primary: readonly DecoratedTraceOrbit[],
  plus: Block,
  minus: Block,
  orientation: Orientation,
): EvenOrthogonalJordanInfo {
  const orbits: FixedOrbits = {};
  if (plus !== undefined) {
    orbits.plusOne = fullOrbit(plus);
  }
  if (minus !== undefined) {
    orbits.minusOne = fullOrbit(minus);
  }

  const connectedLabels = connectedTuples(orbits, orientation);
  let componentGroupOrder: 1n | 2n = 1n;
  let componentStabilizerOrder: 1n | 2n = 1n;
  if (plus !== undefined && minus !== undefined) {
    componentGroupOrder = 2n;
    if (connectedLabels.length === 1) {
      componentStabilizerOrder = 2n;
    }
  }

  const chosen = markedBlocks(orbits, connectedLabels[0]);
  const profile = Object.freeze({ primary, ...chosen, orientation });
  const orthogonalName = JSON.stringify({ primary, ...markedBlocks(orbits, tuple(orbits, 0, 0)) });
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
      if (!this.#matchesForm(primary, plus, minus)) {
        continue;
      }
      for (const orientation of orientations(plus, minus)) {
        yield record(primary, plus, minus, orientation);
      }
    }
  }

  #matchesForm(primary: readonly DecoratedTraceOrbit[], plus: Block, minus: Block): boolean {
    const sign = orthogonalWittSign(primary, plus, minus);
    if (this.form === 'split') {
      return sign === 1;
    }
    return sign === -1;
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
    const rank =
      primary.reduce((sum, block) => sum + primaryRank(block), 0) +
      checkBlock(input.plusOne) +
      checkBlock(input.minusOne);
    if (rank !== this.rank) {
      throw new RangeError('The primary and orthogonal blocks must fill the defining rank');
    }

    const plus = select(input.plusOne);
    const minus = select(input.minusOne);
    if (!this.#matchesForm(primary, plus, minus)) {
      throw new RangeError('The Witt signs must multiply to the ambient SO form');
    }

    if (plus === undefined && minus === undefined && input.orientation === undefined) {
      throw new RangeError('Choose even or odd orientation for a spectrum without ±1');
    }
    for (const orientation of orientations(plus, minus)) {
      if (input.orientation !== undefined && input.orientation !== orientation) {
        continue;
      }

      const info = record(primary, plus, minus, orientation);
      if (this.scope === 'semisimple' && !info.isSemisimple) {
        throw new RangeError('The semisimple scope requires identity unipotence');
      }
      if (
        info.connectedLabels.some(
          (pair) =>
            pair.plusOne === (input.plusOne?.unipotentLabel ?? plus?.orbit.unipotentLabel) &&
            pair.minusOne === (input.minusOne?.unipotentLabel ?? minus?.orbit.unipotentLabel),
        )
      ) {
        return info;
      }
    }
    throw new RangeError('The SO orientation must agree with the connected labels');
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
      const orbits: FixedOrbits = {};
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
