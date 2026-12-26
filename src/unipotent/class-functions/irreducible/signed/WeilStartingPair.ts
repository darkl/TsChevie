import { rootdatum } from '../../../../rootdata/RootDatumConstructors.js';
import type {
  SymplecticSelfDualBlock,
  SymplecticSemisimpleCycleParameter,
} from '../../symbolic/ConstrainedExpressionTypes.js';
import { symbolicConstant, symbolicElement } from '../../symbolic/SymbolicElements.js';
import { symplecticWeilExpression } from '../odd-symplectic/IndividualWeil.js';
import { checkedSign } from './SignedSpinDomain.js';
import type { Sign, SignedSpinPrimary } from './SignedSpinTypes.js';
import {
  startingValue,
  type SignedSpinStart,
  type SignedSpinStartingPoint,
  type StartingModel,
} from './StartingPairTypes.js';

function block(eigenvalue: Sign, rank: number, label: string): SymplecticSelfDualBlock {
  return {
    rank,
    element: symbolicConstant(eigenvalue),
    unipotentClass: { characteristic: 0, label },
  };
}

function reference(primary: readonly SignedSpinPrimary[]): SignedSpinStartingPoint {
  const positive = primary.find((x) => 'eigenvalue' in x && x.eigenvalue === 1);
  if (!positive || !('eigenvalue' in positive)) {
    throw new RangeError('A five-dimensional vector class must have a positive line');
  }
  const free = primary.find((x) => 'degree' in x);
  const negative = primary.find((x) => 'eigenvalue' in x && x.eigenvalue === -1);
  const parameter: SymplecticSemisimpleCycleParameter = {
    kind: 'symplectic',
    stratum: 'semisimple-cycles',
    cycles: [],
  };

  // On U ⊥ U' the vector module is a line plus U ⊗ U'.
  // The first plane carries the split transvection. The second
  // carries the marked torus, −I, or a negative transvection.
  const first = block(1, 1, '2(11)');
  if (free) {
    let element = symbolicElement('a', { fieldDegree: 1 });
    if (free.sign === -1) {
      element = symbolicElement('a', { fieldDegree: 2, norm: symbolicConstant(1) });
    }
    return {
      kind: 'weil',
      eigenvalues: { a: free.phase },
      parameter: {
        ...parameter,
        cycles: [{ length: 1, sign: free.sign, multiplicity: 1, element }],
        selfDualBlocks: [first],
      },
    };
  }
  let selfDualBlocks: readonly SymplecticSelfDualBlock[];
  if (negative && 'eigenvalue' in negative) {
    let label = '11';
    if (negative.partition[0] === 3) {
      label = '2(11)';
      if (positive.signs[0] !== negative.signs[0]) {
        label = '2(2)';
      }
    }
    selfDualBlocks = [first, block(-1, 1, label)];
  } else {
    let label = '4(11)';
    if (positive.partition[0] === 2) {
      label = '211(11)';
    }
    selfDualBlocks = [block(1, 2, label)];
  }
  return { kind: 'weil', parameter: { ...parameter, selfDualBlocks }, eigenvalues: {} };
}

/** Project the oscillator pair on Sp₄ to the prescribed action of −I. */
export function weilStartingModel(
  q: bigint,
  start: Extract<SignedSpinStart, { dimension: 5 }>,
): StartingModel {
  const group = rootdatum('sp', 4);
  let parity: 'even' | 'odd' = 'even';
  if (start.coveringSign === -1) {
    parity = 'odd';
  }
  const phase = checkedSign(start.phase ?? 1, 'First oscillator phase');
  let opposite: Sign = -1;
  if (phase === -1) {
    opposite = 1;
  }
  const at: StartingModel['at'] = (point) => {
    if (point.kind !== 'weil') {
      throw new RangeError('Supply the marked Sp4 Jordan class');
    }
    const left = symplecticWeilExpression(group, { phase, parity }, point.parameter);
    const right = symplecticWeilExpression(group, { phase: opposite, parity }, point.parameter);
    const options = { fieldSize: q, eigenvalues: point.eigenvalues };
    return startingValue(
      left.degree,
      left.polynomialValue(options),
      right.polynomialValue(options),
    );
  };
  return { at, reference };
}
