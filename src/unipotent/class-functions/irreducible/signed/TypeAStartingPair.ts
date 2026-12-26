import { Rational } from '../../../../algebra/Rational.js';
import type { RootDatum } from '../../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../../rootdata/RootDatumCoset.js';
import { rootdatum } from '../../../../rootdata/RootDatumConstructors.js';
import { determinantOneJordanClass } from '../../catalogs/DeterminantClassLabels.js';
import { symbolicConstant, symbolicElement } from '../../symbolic/SymbolicElements.js';
import type { GeneralLinearJordanCharacter } from '../type-a/LinearCharacterTypes.js';
import {
  specialLinearCharacterExpression,
  type SpecialLinearCharacterExpression,
} from '../type-a/LinearCharacterDescent.js';
import {
  specialUnitaryCharacterExpression,
  type SpecialUnitaryCharacterExpression,
} from '../type-a/UnitaryCharacterDescent.js';
import { checkedSign } from './SignedSpinDomain.js';
import type { Sign } from './SignedSpinTypes.js';
import {
  startingValue,
  type SignedSpinStart,
  type SignedSpinStartingPoint,
  type StartingModel,
} from './StartingPairTypes.js';

type LinearStart = Exclude<SignedSpinStart, { dimension: 5 }>;

interface LinearPair {
  readonly order: 2 | 4;
  readonly character: GeneralLinearJordanCharacter;
  readonly residues: readonly bigint[];
  readonly permutation: readonly number[];
  readonly unitary: boolean;
}

// In both principal series the slot order is increasing translation by 1/h.
function principal(order: 2 | 4, modulus: bigint, unitary: boolean): LinearPair {
  const slots = Array.from({ length: order }, (_, i) => i);
  return {
    order,
    unitary,
    character: { factors: slots.map((i) => ({ degree: 1, partition: [1], character: 'b' + i })) },
    residues: slots.map((i) => (modulus * BigInt(i)) / BigInt(order)),
    permutation: slots.map((i) => (i + 1) % order),
  };
}

function labels(q: bigint, start: LinearStart): LinearPair {
  if (start.dimension !== 6) {
    let delta: Sign = 1;
    if (q % 4n === 3n) {
      delta = -1;
    }
    if (start.coveringSign === delta) {
      return principal(2, q - 1n, false);
    }
    return {
      order: 2,
      unitary: false,
      character: { factors: [{ degree: 2, partition: [1], character: 'b' }] },
      residues: [(q + 1n) / 2n],
      permutation: [1, 0],
    };
  }

  const unitary = q % 4n === 3n;
  let step = 1n;
  if (unitary) {
    step = -1n;
  }
  const b = q - step;
  if (start.coveringSign === 1) {
    return principal(4, b, unitary);
  }

  // Signed Frobenius carries β=1/(4b) to β+step/4. In GU the
  // degree-four residue has an additional minus in the phase convention.
  const increment = Number(step);
  return {
    order: 4,
    unitary,
    character: { factors: [{ degree: 4, partition: [1], character: 'b' }] },
    residues: [(step * (q ** 4n - 1n)) / (4n * b)],
    permutation: [0, 1, 2, 3].map((i) => (i + increment + 4) % 4),
  };
}

function regularPoint(pair: LinearPair, phase: Rational, mark: number): SignedSpinStartingPoint {
  let group: RootDatum | RootDatumCoset;
  let element = symbolicElement('x', { fieldDegree: 1 });
  let kind: 'special-linear' | 'special-unitary' = 'special-linear';
  if (pair.unitary) {
    element = symbolicElement('x', { fieldDegree: 2, norm: symbolicConstant(1) });
    kind = 'special-unitary';
    group = rootdatum('su', 4);
  } else {
    group = rootdatum('sl', pair.order);
  }

  const primary = [{ degree: 1, partition: [pair.order], element }];
  return {
    kind: 'type-a',
    parameter: determinantOneJordanClass(group, { kind, primary }, mark),
    originPower: 0,
    eigenvalues: { x: phase },
  };
}

function forkReference(
  pair: LinearPair,
  start: Extract<LinearStart, { dimension: 4 }>,
): StartingModel['reference'] {
  const scale = checkedSign(start.determinantScale ?? 1, 'Scale of the determinant form');
  if (start.factor !== 0 && start.factor !== 1) {
    throw new RangeError('Select rooted SL2 factor zero or one');
  }
  return (primary, orientation) => {
    // At a very-even point the even orientation is (I,t₁). On a free
    // pair the same assignment follows from weights (s/t,st).
    if (
      (orientation === 'even' && start.factor === 0) ||
      (orientation === 'odd' && start.factor === 1)
    ) {
      return undefined;
    }
    const [block] = primary;
    let mark = 0,
      phase = new Rational(0);
    if ('eigenvalue' in block) {
      // Use (σt₁,t_c) on (3,1), and put the scalar on A on both rulings.
      if (start.factor === 0 && block.eigenvalue === -1) {
        phase = new Rational(1, 2);
      }
      if (start.factor === 1 && orientation === 'unique' && block.signs[0] !== scale) {
        mark = 1;
      }
    }
    return regularPoint(pair, phase, mark);
  };
}

function reference(pair: LinearPair, start: LinearStart): StartingModel['reference'] {
  if (start.dimension === 3) {
    return () => regularPoint(pair, new Rational(0), 0);
  }
  if (start.dimension === 4) {
    return forkReference(pair, start);
  }
  checkedSign(start.cutZeroSign, 'Primitive sign at cut zero');
  if (!Number.isSafeInteger(start.index) || start.index < 0 || start.index >= 4) {
    throw new RangeError('The first determinant index must be in 0 through 3');
  }
  return (primary) => {
    // Subtraction of rows j and j+2 cancels orders one and two.
    // A nonzero quartic term requires one scalar times a regular block.
    const [block] = primary;
    if (primary.length !== 1 || !('eigenvalue' in block) || block.partition[0] !== 5) {
      return undefined;
    }
    let phase = new Rational(0);
    if (block.eigenvalue === -1) {
      phase = new Rational(1, 4);
    }
    const mark = Number(block.signs[0] !== start.cutZeroSign);
    return regularPoint(pair, phase, mark);
  };
}

/** The A₁, A₁ × A₁ and A₃ starting pairs in the fixed lower-dimensional models. */
export function typeAStartingModel(q: bigint, start: LinearStart): StartingModel {
  const pair = labels(q, start);
  const scale = checkedSign(start.additiveCharacterSquareClass ?? 1, 'Additive character scale');
  let first = 0;
  if (start.dimension === 6) {
    first = start.index;
  }

  const at: StartingModel['at'] = (point) => {
    if (point.kind !== 'type-a' || point.parameter.dimension !== pair.order) {
      throw new RangeError('Supply the marked determinant-one class of the active type A factor');
    }
    const parameter = point.parameter;
    let source: SpecialLinearCharacterExpression | SpecialUnitaryCharacterExpression;
    if (pair.unitary) {
      source = specialUnitaryCharacterExpression(parameter.coset, pair.character, parameter);
    } else {
      source = specialLinearCharacterExpression(parameter.coset, pair.character, parameter);
    }

    const selection = {
      order: pair.order,
      determinantPermutation: pair.permutation,
      originPower: point.originPower,
      additiveCharacterSquareClass: scale,
    };
    const options = { fieldSize: q, eigenvalues: point.eigenvalues, character: pair.residues };
    const left = source.orderedConstituent({ ...selection, index: first });
    const index = (first + pair.order / 2) % pair.order;
    const right = source.orderedConstituent({ ...selection, index });
    return startingValue(
      left.degree,
      left.polynomialValue(options),
      right.polynomialValue(options),
    );
  };
  return { at, reference: reference(pair, start) };
}
