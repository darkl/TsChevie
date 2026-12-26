import { Rational } from '../../../../../algebra/Rational.js';
import { q, ONE, type LaurentPolynomial } from '../../../../../algebra/LaurentPolynomial.js';
import { spinFrameEntry } from '../../spin/SpinReturnTori.js';
import type { ExchangeSpectrum } from '../../spin-exchange/ExchangeSpectrum.js';
import type { ExchangedSpinStart } from '../../spin-packets/PacketAssignments.js';
import type { negativeReturns } from '../half-spin/NegativeFrobenius.js';
import type {
  HalfSpinLogarithm,
  HalfSpinTorusPairing,
  HalfSpinTorusPosition,
} from './ExpressionTypes.js';
import { classLog } from './Positions.js';

type Free = ReturnType<typeof negativeReturns>;
type Scalar = HalfSpinTorusPosition['scalars'][number];
type Cycle = NonNullable<HalfSpinTorusPosition['twist']>['cycles'][number];
const half = new Rational(1, 2);

function scalarAt(free: Free, start: Scalar, h: number) {
  const { primary, power, inverse } = start;
  if (primary === null || primary === free.length) {
    return { point: new Rational((power + h) % 2, 2), direction: 1 };
  }
  const block = free[primary];
  const { index, direction } = spinFrameEntry(
    block.degree,
    block.sign,
    2 * power + Number(inverse),
    h,
  );
  return { point: classLog(block, index), direction };
}

/** The positive selection contributes (q−1)/2 on each chosen scalar. */
export function selectionPairing(
  free: Free,
  cycles: readonly number[],
  starts: readonly Scalar[],
): HalfSpinTorusPairing[] {
  const result: HalfSpinTorusPairing[] = [];
  for (const [i, d] of cycles.entries()) {
    for (let h = 0; h < d; h++) {
      const { point, direction } = scalarAt(free, starts[i], h);
      result.push({ dual: half, point, factor: q.sub(1).mul(direction) });
    }
  }
  return result;
}

// The scalar weight of a two-block uses the sum of the two reduced
// logarithms. It is integral, so the inverse primal lift needs no
// further correction. For γ, expand F^{-h}(d) as q^h d − h/2 modulo 1.
function pairBlock(
  result: HalfSpinTorusPairing[],
  spectrum: ExchangeSpectrum,
  cycle: Cycle,
  start: (h: number) => { point: HalfSpinLogarithm; direction: number },
  shift: boolean,
): void {
  const { degree, sign, block } = cycle;
  if (block === null) {
    return;
  }
  const row = spectrum.rows[block];
  const coordinate = block;
  function weight(index: number, point: HalfSpinLogarithm, factor: LaurentPolynomial) {
    const power = index % row.degree;
    const scale = row.sign ** Math.floor(index / row.degree);
    for (const negative of [false, true]) {
      const dual = { kind: 'orbit' as const, coordinate, negative, power };
      result.push({ dual, point, factor: factor.mul(scale) });
    }
  }
  for (let h = 0; h < degree; h++) {
    const { point, direction } = start(h);
    const j = (degree - h) % degree;
    const prior = (degree + j - 1) % degree;
    const edge = 1 + (sign - 1) * Number(j === 0);
    const reverse = direction * (1 + (sign - 1) * Number(h !== 0));
    let factor = ONE.mul(reverse);
    if (shift) {
      factor = factor.mul(q.pow(h));
    }
    weight(prior, point, factor.mul(q).mul(edge));
    weight(j, point, factor.neg());
    if (shift && h % 2 !== 0) {
      weight(prior, half, q.mul(-edge * reverse));
      weight(j, half, ONE.mul(reverse));
    }
  }
}

/** Character of the marked scalar tuple in the fixed Weyl formula. */
export function dominoPairing(
  free: Free,
  spectrum: ExchangeSpectrum,
  cycles: readonly Cycle[],
  starts: readonly Scalar[],
): HalfSpinTorusPairing[] {
  const result: HalfSpinTorusPairing[] = [];
  for (const [i, c] of cycles.entries()) {
    pairBlock(result, spectrum, c, (h) => scalarAt(free, starts[i], h), false);
  }
  return result;
}

function shift(block: { degree: number; sign: 1 | -1 }): HalfSpinLogarithm {
  return { kind: 'shift', degree: block.degree, sign: block.sign };
}

/** Equation (34.2) on the supported even multiplicities. Each compressed
 * determinant contributes twice its exponent, hence the independent kernel
 * obstruction is zero after subtracting d. Keep γ at the original lift. */
export function leviPairing(
  free: Free,
  spectrum: ExchangeSpectrum,
  primaries: readonly ExchangedSpinStart[],
): HalfSpinTorusPairing[] {
  const result: HalfSpinTorusPairing[] = [];
  for (const [block, row] of spectrum.rows.entries()) {
    if (row.degree % 2 === 0) {
      continue;
    }
    const first = result.length;
    pairBlock(
      result,
      spectrum,
      { block, degree: row.degree, sign: row.sign },
      () => ({ point: shift(row), direction: 1 }),
      true,
    );
    for (let i = first; i < result.length; i++) {
      result[i] = { ...result[i], factor: result[i].factor.mul(row.size) };
    }
  }
  for (const start of primaries) {
    const { block, degree, size } = start;
    const row = spectrum.rows[block];
    const step = row.fieldOrder.mul(row.sign);
    const norm = step.pow(degree).sub(1).divExact(step.sub(1)).mul(size);
    const { point, direction } = scalarAt(free, start, 0);
    function determinant(a: HalfSpinLogarithm, factor: LaurentPolynomial) {
      result.push({ dual: half, point: a, factor: factor.mul(row.twiceOffset) });
      result.push({
        dual: { kind: 'residue', coordinate: block },
        point: a,
        factor: factor.mul(2 * row.sign),
      });
    }
    determinant(point, norm.mul(direction));
    if (row.degree % 2 !== 0) {
      determinant(shift(row), norm.neg());
    }
  }
  return result;
}
