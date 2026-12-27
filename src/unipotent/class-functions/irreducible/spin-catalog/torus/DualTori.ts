import { Rational } from '../../../../../algebra/Rational.js';
import { ClassicalSymbol } from '../../../../classical/characters/ClassicalSymbols.js';
import { symbolBipartition } from '../../../../levi/shared/ClassicalLeviCharacters.js';
import { forkFrames } from '../../half-spin-forks/HalfSpinForkTori.js';
import { orthogonalInductionSign } from '../../orthogonal/OrthogonalCharacterTori.js';
import { quadraticSigns, spinPartitionSize } from '../../signed/SignedSpinDomain.js';
import type { Sign } from '../../signed/SignedSpinTypes.js';
import { visitReturnTori, type ReturnFactor } from '../../spin/SpinPairCentralizer.js';
import type { SpinCharacterFamily } from '../rows/SpinCharacterCatalog.js';
import type { HalfSpinLogarithm } from './ExpressionTypes.js';

type Partition = readonly number[];

/** Physical dual logarithm and return arrows, prior to straightening unitary pairs. */
export function dualFrame(family: SpinCharacterFamily, quotient: 0 | 1) {
  const { source, coordinates, coveringSign, residue } = family;
  if (source.kind === 'vector') {
    throw new Error('Vector extensions use scalar descent');
  }
  let label;
  if (source.kind === 'paired') {
    label = source.label;
  } else {
    label = source.rows[0];
  }
  const symbol = new ClassicalSymbol(label.symbol);
  const { rank: r } = symbol;
  const x: HalfSpinLogarithm[] = [];
  const factors: ReturnFactor[] = [];
  function append(value: HalfSpinLogarithm, size: number): number[] {
    return Array.from({ length: size }, () => x.push(value));
  }
  append(new Rational(0), r);
  append(new Rational(1, 2), r);
  let exceptional: Partition = [];
  if (source.kind === 'paired') {
    exceptional = source.label.exceptional ?? [];
  } else if (source.weights.length > 0 && source.weights[0].coordinate === undefined) {
    exceptional = source.rows[0].factors[0].partition;
  }
  const a = spinPartitionSize(exceptional);
  if (a > 0) {
    const slots = [append(new Rational(1, 4), a)];
    const sign = (coveringSign * quadraticSigns(BigInt(residue)).minus) as Sign;
    factors.push({ slots, sign, partition: exceptional });
  }
  const base = x.length;
  for (const [coordinate, c] of coordinates.entries()) {
    const { degree, sign, exchanged, first, second } = c;
    function side(negative: boolean, partition: Partition, length: number): number[][] {
      const m = spinPartitionSize(partition);
      return Array.from({ length }, (_, power) =>
        append({ kind: 'orbit', coordinate, negative, power }, m),
      );
    }
    if (source.kind === 'faithful' && exchanged) {
      factors.push({ slots: side(false, first, 2 * degree), sign: 1, partition: first });
      continue;
    }
    const slots = side(false, first, degree);
    const opposite = side(true, second, degree);
    if (exchanged) {
      // Joined unitary returns invert the entire second side. Apply
      // this to the slots, retaining the original reduced logarithms.
      slots.push(...opposite.map((list) => list.map((index) => sign * index)));
      factors.push({ slots, sign: 1, partition: first });
    } else {
      if (first.length > 0) {
        factors.push({ slots, sign, partition: first });
      }
      if (second.length > 0) {
        factors.push({ slots: opposite, sign, partition: second });
      }
    }
  }
  let odd = label.orientation === -1;
  if (source.kind === 'paired' && r > 0) {
    odd = (quotient + (x.length - base) / 2) % 2 === 1;
  }
  const rankSign = orthogonalInductionSign({ rank: x.length, form: family.form }, factors);
  return { symbol, r, odd, x, rankSign, factors, coveringSign };
}

function* fixedFrames({ r, symbol, coveringSign }: ReturnType<typeof dualFrame>) {
  if (r === 0) {
    yield { image: [] as number[], trace: 1n, order: 1n };
    return;
  }
  const partition = symbolBipartition(symbol)[0];
  yield* forkFrames({ r, partition, coveringSign, fork: 1 });
}

/** Visit the same connected normalizer classes as the rational lattice calculation.
 * The orbit sum uses the first connected multiplicity on every torus. */
export function visitDualTori(
  frame: ReturnType<typeof dualFrame>,
  emit: (image: readonly number[], coefficient: Rational) => void,
): void {
  for (const { image, order, trace } of fixedFrames(frame)) {
    if (trace === 0n) {
      continue;
    }
    visitReturnTori(frame.factors, image, (z, m) => {
      if (m !== 0n) {
        emit(image, new Rational(BigInt(frame.rankSign) * trace * m, order * z));
      }
    });
  }
}
