import { q, ZERO } from '../../../../../algebra/LaurentPolynomial.js';
import { integer } from '../../../../../algebra/Rational.js';
import {
  freezePolynomialMatrix,
  torusEvaluation,
  type TorusEvaluation,
} from '../../../symbolic/TorusPhase.js';
import { chartRow, weightCharts } from '../../e6/Parameters.js';
import { pairing } from '../../e6/Values.js';
import { ambient } from '../Reflection.js';
import type { EvenE7Chart } from '../Domains.js';
import type { EvenE7Term } from '../Values.js';
import type { OddE7Form } from './Catalog.js';
import type { OddE7Domain } from './Domains.js';

// The inverse Cartan form on weight coordinates has denominator two.
// Preserve that denominator until both contributions belong to the
// same regular-embedding pairing. Neither summand alone descends.
const lift = weightCharts(2, () => ambient.cartan);
const modulus = q.sub(1).mul(2);

/** Lift projected charts to the pairing of §2, including the b·m/(2N) term. */
export function centralPairing(x: EvenE7Chart, y: EvenE7Chart): ReturnType<typeof pairing> {
  const derived = pairing(lift(x), y);
  return (D, A) => scalarPair(derived(D, A));
}

function scalarPair(t: EvenE7Term['theta']): EvenE7Term['theta'] {
  const a = t.numerator.map((r) => [
    r[0].mul(modulus),
    ZERO,
    ...r.slice(1).map((p) => p.mul(modulus)),
  ]);
  a.splice(
    1,
    0,
    a[0].map((_, i) => [ZERO, t.denominator][Number(i === 1)]),
  );
  return Object.freeze({
    numerator: freezePolynomialMatrix(a),
    denominator: t.denominator.mul(modulus),
  });
}

/** Pair the remaining D₆ centre lines. The two signs correspond to the
 * two orientations of the rational line, keeping the scalar twist fixed. */
export function linePairing(
  x: EvenE7Chart,
  y: EvenE7Chart,
  source: readonly number[],
  target: readonly number[],
  delta: 1 | -1,
): (orientation: 1 | -1) => EvenE7Term['theta'] {
  const a = chartRow(x, source);
  const b = chartRow(y, target);
  const denominator = x.denominator.mul(y.denominator).mul(2);
  return (orientation) => {
    const factor = q.mul(delta).sub(1).mul(orientation);
    return scalarPair({ numerator: a.map((t) => b.map((u) => t.mul(u).mul(factor))), denominator });
  };
}
type Data = readonly (number | bigint)[];
function affine(v: Data) {
  if (v.length === 0) {
    return [1n, 0n];
  }
  return [1n, ...v.map(integer)];
}
function validate(
  d: OddE7Domain,
  form: OddE7Form,
  size: number | bigint,
  values: Data,
  chart: number,
) {
  if (
    (values.length === 0 && d.dimension !== 0) ||
    (values.length !== 0 && values.length !== 1 + d.dimension)
  ) {
    throw new RangeError('Prepend the scalar exponent to the free E₇ coordinates');
  }
  const b = integer(values[0] ?? 0);
  const bit = d.defect(size, values.slice(1), chart);
  if ((b & 1n) !== BigInt(bit)) {
    throw new RangeError('The scalar exponent must have the lift defect of its projected point');
  }
  const derived = form === 'simply-connected' || form === 'simple';
  const central = form === 'adjoint' || form === 'simple';
  const n = integer(size) - 1n;
  if (d.side === 'class' && derived && b % n !== 0n) {
    throw new RangeError('A simply connected class requires trivial similitude');
  }
  if (d.side === 'character') {
    if (form === 'adjoint' && b % n !== 0n) {
      throw new RangeError('An adjoint row requires trivial central character');
    }
    if (central && bit !== 0) {
      throw new RangeError('This row does not descend through the centre');
    }
  }
}
/** Specialize on actual lifts with both parity checks and the requested central quotient. */
export function evaluation(
  terms: Iterable<EvenE7Term, void, void>,
  form: OddE7Form,
  x: OddE7Domain,
  y: OddE7Domain,
  i: number,
  j: number,
): TorusEvaluation {
  return torusEvaluation(
    terms,
    (size, b, m) => {
      validate(x, form, size, b, i);
      validate(y, form, size, m, j);
    },
    affine,
  );
}
