import { CyclotomicHalfPolynomial as Polynomial } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import type { Bipartition } from '../../../classical/characters/ClassicalSymbols.js';
import { orbits } from '../elliptic/SpinCycleExpansion.js';
import { triangularCorrection, type LocalTwist } from '../elliptic/SpinGreenSeries.js';
import { matchesReference, seed, triangularTargets } from '../elliptic/TriangularTargets.js';
import {
  semisimpleAssignments,
  transportedCycles,
  twoBlockAssignment,
} from '../paired/PairedIntersection.js';
import { pairedSources } from '../paired/PairedSpinCharacter.js';
import { targetProduct } from '../paired/PairedSpinGreen.js';
import type { PairedSpinCut } from '../paired/PairedSpinTypes.js';
import { checkedSign } from '../signed/SignedSpinDomain.js';
import type { Sign } from '../signed/SignedSpinTypes.js';
import { spinTermCounter, type SpinLift } from '../spin/SpinEvaluation.js';
import type { StaircaseOrder } from './StaircaseOrder.js';
import type { StaircaseSpinPoint, StaircaseSpinTuple } from './StaircaseSpinCharacter.js';

const one = new Polynomial([1]);
const zero = new Polynomial([]);
const singleton = Object.freeze([1]);

interface Pattern {
  readonly primitive: Sign;
  readonly diagonal: Sign;
  readonly targets: readonly LocalTwist[];
}

// In B a simultaneous rescaling fixes the square-determinant convention.
// In D there are two terminal classes. The frame at the second one is
// transported by the cocycle h, independently of the sign of the lift.
function patterns(
  order: StaircaseOrder,
  point: StaircaseSpinPoint,
  vector: SpinLift,
  sigma: Sign,
  count: () => void,
): Pattern[] {
  const { first, second, volumeSign, domain } = order;
  let signs: readonly Sign[] = [sigma];
  if (volumeSign !== undefined) {
    signs = [1, -1];
  }
  const result: Pattern[] = [];
  for (const primitive of signs) {
    function at(index: number, side: Sign) {
      if (side === 1) {
        return seed(index, side, primitive);
      }
      return seed(index, side, (domain.coveringSign * primitive) as Sign);
    }
    const initial = at(first.index, first.space.eigenvalue);
    const other = at(second.index, second.space.eigenvalue);
    const complete = point.complete?.bind(point);
    const local = triangularTargets(vector, initial, other, complete, count);
    if (local !== undefined) {
      let diagonal: Sign = 1;
      if (primitive === -1 && volumeSign !== undefined) {
        diagonal = volumeSign;
      }
      result.push({ primitive, diagonal, targets: local.targets });
    }
  }
  return result;
}

function transportedSign(point: StaircaseSpinPoint, tuple: StaircaseSpinTuple): Sign {
  if (point.transportTuple !== undefined) {
    return checkedSign(point.transportTuple(Object.freeze(tuple)), 'Tuple transport');
  }
  if (point.transport === undefined) {
    throw new RangeError('Supply the transport sign of each surviving staircase tuple');
  }
  return checkedSign(point.transport, 'Staircase transport');
}

/** Evaluate the marked ratio (25.3) with the additional Levi factors of (24.12). */
export function staircaseRatios(
  order: StaircaseOrder,
  vector: SpinLift,
  point: StaircaseSpinPoint,
): ((cycles: Bipartition) => Polynomial) | undefined {
  const { domain, first, second, reference, volumeSign, relativeRank } = order;
  const { primary } = vector;
  const { field, dimension, blocks, maximumTerms } = domain;
  const plus = primary.find((block) => 'eigenvalue' in block && block.eigenvalue === 1);
  if (plus === undefined || !('eigenvalue' in plus) || plus.signs.length === 0) {
    return;
  }
  const sigma = plus.signs[0];
  if (blocks.length === 0 && matchesReference(primary, reference)) {
    if (volumeSign !== undefined && sigma === -1) {
      return () => one.scale(volumeSign);
    }
    return () => one;
  }
  const count = spinTermCounter(
    maximumTerms,
    'Staircase flags and Levi assignments exceed maximumTerms',
  );
  const local = patterns(order, point, vector, sigma, count);
  if (local.length === 0) {
    return;
  }
  let positive = first.size,
    negative = second.size;
  if (first.space.eigenvalue === -1) {
    positive = second.size;
    negative = first.size;
  }
  function cut(tuple: PairedSpinCut): Sign {
    if (point.cut === undefined) {
      throw new RangeError('Supply the determinant cut for each additional exchanged return');
    }
    return point.cut(tuple);
  }

  return (cycles) => {
    const scalar = twoBlockAssignment(field, dimension, orbits(cycles), positive, negative);
    const assignment = { ...scalar, blocks: [...blocks, ...scalar.blocks] };
    // All selected multiplicities are even, so their doubled determinants
    // give a rational lift. The residual pair has one semisimple position.
    // Its connected block scalars have trivial character even on dual cycles.
    const correction = triangularCorrection(first.index, relativeRank, cycles);
    let value = zero;
    for (const primaries of semisimpleAssignments(assignment, primary, count)) {
      const exchanged = primaries.filter((f) => f.block < blocks.length);
      for (const source of pairedSources(domain, cut, exchanged)) {
        if (blocks.length > 0) {
          count();
        }
        let next = 0;
        const sourceCycles = Object.freeze(
          primaries.map((f) => {
            if (f.block < blocks.length) {
              return source.cycles[next++];
            }
            return singleton;
          }),
        );
        const returns = transportedCycles(assignment, primary, primaries, sourceCycles);
        for (const { targets, primitive, diagonal } of local) {
          const product = targetProduct(targets, returns, undefined);
          if (product.isZero) {
            continue;
          }
          const sign = transportedSign(point, { cycles, primaries, sourceCycles, primitive });
          value = value.add(source.coefficient.mul(product).scale(sign * diagonal * correction));
        }
      }
    }
    return value;
  };
}
