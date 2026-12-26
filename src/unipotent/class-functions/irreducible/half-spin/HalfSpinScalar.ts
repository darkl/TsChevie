import { CyclotomicNumber } from '../../../../algebra/CyclotomicNumber.js';
import { Rational, safeNumber } from '../../../../algebra/Rational.js';
import { moduloOne } from '../../../../rootdata/semisimple/geometric/TorsionCoordinates.js';
import type { DominoSpinCycle } from '../domino/DominoSpinTypes.js';
import type { PairedSpectrum } from '../paired/PairedSpectrum.js';
import type { Sign } from '../signed/SignedSpinTypes.js';
import type { HalfSpinScalar } from './HalfSpinTypes.js';

const half = new Rational(1, 2);

// Use the two actual logarithms on each selected block. Reducing
// their sum mod one first would discard the value on the other coset.
type WeightedCycle = Pick<DominoSpinCycle, 'block' | 'sign' | 'degree'>;
function pairedWeights(domain: PairedSpectrum, cycle: WeightedCycle): Rational[] {
  const { block, degree } = cycle;
  if (block === null) {
    return [];
  }
  const orbit = domain.returns[block];
  const result: Rational[] = [];
  let phase = orbit.phase;
  for (let i = 0; i < degree; i++) {
    if (i % orbit.degree === 0) {
      phase = orbit.phase;
    }
    const y = moduloOne(phase.sub(domain.multiplier.div(2)));
    const orientation = orbit.sign ** Math.floor(i / orbit.degree);
    result.push(y.add(moduloOne(y.add(half))).mul(orientation));
    phase = moduloOne(phase.mul(domain.field.q));
  }
  return result;
}

/** Pair (qE−1)b with the covering position, advancing the primal coordinates backwards. */
export function freeScalarCharacter(
  domain: PairedSpectrum,
  cycles: readonly WeightedCycle[],
  dualLift: Sign,
): (scalars: readonly HalfSpinScalar[]) => CyclotomicNumber {
  const q = domain.field.q;
  const weights = cycles.map((cycle) => {
    const b = pairedWeights(domain, cycle);
    return b.map((x, i) => {
      if (i === 0) {
        return b[b.length - 1].mul(q * BigInt(cycle.sign)).sub(x);
      }
      return b[i - 1].mul(q).sub(x);
    });
  });
  return (scalars) => {
    let phase = new Rational(0);
    for (const [i, list] of weights.entries()) {
      if (list.length === 0) {
        continue;
      }
      let a = scalars[i].phase;
      phase = phase.add(list[0].mul(a));
      for (let j = list.length - 1; j > 0; j--) {
        a = a.mul(q).sub(half);
        if (j === list.length - 1) {
          a = a.mul(cycles[i].sign);
        }
        a = moduloOne(a);
        phase = phase.add(list[j].mul(a));
      }
    }
    phase = moduloOne(phase);
    return CyclotomicNumber.rootOfUnity(
      safeNumber(phase.denominator),
      safeNumber(phase.numerator),
    ).mul(dualLift);
  };
}
