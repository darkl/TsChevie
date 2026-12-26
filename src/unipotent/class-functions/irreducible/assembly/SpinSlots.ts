import { Rational } from '../../../../algebra/Rational.js';
import { moduloOne } from '../../../../rootdata/semisimple/geometric/TorsionCoordinates.js';
import { ClassicalSymbol } from '../../../classical/characters/ClassicalSymbols.js';
import type { OrthogonalJordanCharacter } from '../orthogonal/OrthogonalCharacterTypes.js';
import { markedSymbol } from '../orthogonal/OrthogonalPairedExpansion.js';
import type { PairedSpinBlock } from '../paired/PairedSpinTypes.js';
import { checkedSign, spinPartition } from '../signed/SignedSpinDomain.js';
import type { Sign } from '../signed/SignedSpinTypes.js';

const half = new Rational(1, 2);

/** An ordinary linear or unitary dual return, before identification under negation. */
export type GeneralSpinFactor = Pick<PairedSpinBlock, 'degree' | 'sign' | 'phase' | 'partition'>;

/** Retain the full rational orbits. Only the splitting test identifies negated labels. */
export function spinSlots(q: bigint, multiplier: Rational, input: readonly GeneralSpinFactor[]) {
  const seen = new Map<string, GeneralSpinFactor>();
  const freeFactors: GeneralSpinFactor[] = [];
  let rank = 0,
    a = 0;
  let sign: Sign = 1;
  for (const factor of input) {
    const { degree } = factor;
    checkedSign(factor.sign, 'Return sign');
    const { partition, size } = spinPartition(factor.partition);
    rank += size * degree;
    if (!Number.isSafeInteger(degree) || degree < 1 || !Number.isSafeInteger(rank)) {
      throw new RangeError('Use positive return degrees and a safely indexed vector rank');
    }
    const phase = moduloOne(factor.phase);
    const slot = Object.freeze({ degree, partition, phase, sign: factor.sign });
    let current = phase;
    for (let j = 0; j < degree; j++) {
      const inverse = moduloOne(multiplier.sub(current));
      if (current.equals(inverse) || seen.has(String(current))) {
        throw new RangeError('Use disjoint full reciprocal orbits away from the c spaces');
      }
      seen.set(String(current), slot);
      seen.set(String(inverse), slot);
      current = moduloOne(current.mul(q));
    }
    let end = phase;
    if (factor.sign === -1) {
      end = moduloOne(multiplier.sub(phase));
      if (size % 2 !== 0) {
        sign = -sign as Sign;
      }
    }
    if (!current.equals(end)) {
      throw new RangeError('The degree and return sign must give the rational dual orbit');
    }
    if (moduloOne(phase.mul(2).sub(multiplier)).equals(half)) {
      a = size;
    }
    freeFactors.push(slot);
  }
  const matched = freeFactors.every(
    (f) => seen.get(String(moduloOne(f.phase.add(half))))?.partition.join() === f.partition.join(),
  );
  return { freeFactors: Object.freeze(freeFactors), matched, rank, sign, a };
}

/** Negation on a vector label, including the frame interchange at simultaneous D forks. */
export function vectorSelfTwist(
  q: bigint,
  odd: boolean,
  row: OrthogonalJordanCharacter,
  character: readonly bigint[],
): boolean {
  const { residual, negative, factors } = row;
  if (factors.length !== character.length) {
    throw new RangeError('Supply one residue per vector type A factor');
  }
  if (
    row.negativePlane !== undefined ||
    residual?.rank !== negative?.rank ||
    (residual?.form ?? 'split') !== (negative?.form ?? 'split')
  ) {
    return false;
  }
  const slots = spinSlots(
    q,
    new Rational(0),
    factors.map((f, i) => ({
      ...f,
      phase: new Rational(character[i], q ** BigInt(f.degree) - BigInt(f.sign)),
    })),
  );
  if (!slots.matched) {
    return false;
  }
  if (odd) {
    return residual?.characterIndex === negative?.characterIndex;
  }
  const left = markedSymbol(residual),
    right = markedSymbol(negative);
  if (!new ClassicalSymbol(left.rows).equals(new ClassicalSymbol(right.rows))) {
    return false;
  }
  return !left.degenerate || slots.a % 2 === 0;
}
