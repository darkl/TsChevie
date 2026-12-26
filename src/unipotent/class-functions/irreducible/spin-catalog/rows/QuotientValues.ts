import type { CyclotomicHalfPolynomial as Polynomial } from '../../../../../algebra/CyclotomicHalfPolynomial.js';
import { ClassicalSymbol } from '../../../../classical/characters/ClassicalSymbols.js';
import { symbolBipartition } from '../../../../levi/shared/ClassicalLeviCharacters.js';
import type { SpinPacketParameter } from '../../assembly/SpinPacket.js';
import { halfSpinCharacter } from '../../half-spin/HalfSpinCharacter.js';
import { halfSpinFrame } from '../../half-spin/HalfSpinSeries.js';
import { halfSpinForkCharacter } from '../../half-spin-forks/HalfSpinForkCharacter.js';
import { individualFork } from '../../half-spin-forks/HalfSpinForkTori.js';
import { orthogonalSpinReturn } from '../../orthogonal-return/OrthogonalReturn.js';
import { oppositeSlot } from '../../paired/PairedSpectrum.js';
import type { Sign } from '../../signed/SignedSpinTypes.js';
import { spinFibre, type FaithfulSpinCharacter } from '../../spin/FaithfulSpinCharacter.js';
import { negativeLogarithm } from '../half-spin/NegativeFrobenius.js';
import type { HalfSpinNonliftingClass } from '../half-spin/ClassTypes.js';
import type { HalfSpinCharacterRow, HalfSpinRowMarks } from './HalfSpinRowTypes.js';
import { quotientGreen } from './QuotientGreen.js';

function individual(
  row: HalfSpinCharacterRow,
  p: Extract<SpinPacketParameter, { kind: 'faithful' }>,
  lift: Sign,
): FaithfulSpinCharacter {
  const symbol = new ClassicalSymbol(p.symbol);
  const { rank: r } = symbol;
  const {
    fieldSize: q,
    family: { quotient },
  } = row;
  const c = p.multiplier.div(2);
  const free = p.factors.map((f) => ({ ...f, phase: f.phase.sub(c) }));
  const y = negativeLogarithm(q, r, free);
  const partitions = free.map((f) => f.partition);
  if (p.orientation === -1) {
    y[0] = y[0].neg();
  }
  const { frame, logarithm } = halfSpinFrame(q, y, quotient, lift, -1);
  if (r === 0) {
    return spinFibre(frame, { logarithm, partitions });
  }
  return individualFork(
    frame,
    symbolBipartition(symbol)[0],
    partitions,
    Number(p.orientation === -1) as 0 | 1,
  );
}

function stablePair(
  row: HalfSpinCharacterRow,
  p: Extract<SpinPacketParameter, { kind: 'paired' }>,
  dualLift: Sign,
  marks: HalfSpinRowMarks,
) {
  const {
    fieldSize: q,
    family: { dimension, quotient, volumeIndex },
  } = row;
  const { multiplier, blocks = [], exceptional = [] } = p;
  const symbol = new ClassicalSymbol(p.symbol);
  if (symbol.rank === 0) {
    const pair = halfSpinCharacter(q, {
      dimension,
      quotient,
      dualLift,
      end: p.orientation ?? 1,
      multiplier,
      blocks,
      ...(exceptional.length > 0 && { exceptional: oppositeSlot(multiplier, exceptional) }),
    });
    if (pair.kind === 'individual') {
      throw new Error('A stable signed pair requires a surviving quotient component');
    }
    return pair;
  }
  if (row.image.family.coveringSign === 1) {
    return halfSpinForkCharacter(q, {
      partition: symbolBipartition(symbol)[0],
      quotient,
      dualLift,
      blocks,
      ...(exceptional.length > 0 && { exceptional }),
      ...(marks.calibrationPoint && { calibrationPoint: marks.calibrationPoint }),
    });
  }
  const series = orthogonalSpinReturn(q, { ...p, volume: volumeIndex });
  if (series.kind !== 'fork') {
    throw new Error('A stable nonsquare return requires matching forks');
  }
  return series.halfSpin({ dualLift });
}

/** Apply the surviving dual lift to the actual half-spin torus, retaining
 * both the rational class transport and the row-specific Levi comparisons. */
export function quotientValue(
  row: HalfSpinCharacterRow,
  column: HalfSpinNonliftingClass,
  marks: HalfSpinRowMarks,
  dualLift: Sign,
): Polynomial {
  const {
    image: { parameter, index },
  } = row;
  if (parameter.kind === 'faithful') {
    const ordinary = individual(row, parameter, dualLift);
    if (ordinary.kind !== 'individual') {
      throw new Error('The quotient torus did not select an individual extension');
    }
    return quotientGreen(ordinary, column, marks.intersections);
  }
  if (parameter.kind !== 'paired') {
    throw new Error('A vector extension uses scalar descent');
  }
  const pair = stablePair(row, parameter, dualLift, marks);
  const trace = pair.nonlifting({ ...marks.nonlifting, ...column.point });
  const sum = quotientGreen(pair.ordinary, column, marks.intersections);
  return trace.constituents(sum)[index % 2];
}
