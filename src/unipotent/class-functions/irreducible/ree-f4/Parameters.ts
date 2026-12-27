import type { CyclotomicHalfPolynomial as Value } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import { ZERO, ONE, q } from '../../../../algebra/LaurentPolynomial.js';
import { freezeMatrix, transpose, type Matrix } from '../../../../algebra/Matrix.js';
import { integer, type Rational } from '../../../../algebra/Rational.js';
import { fieldParameter } from '../../../../rootdata/ReeFrobenius.js';
import {
  moduloOne,
  pairing,
} from '../../../../rootdata/semisimple/geometric/TorsionCoordinates.js';
import { torusCoordinates } from '../../symbolic/TorusPhase.js';
import type { ReeF4Type, ReeF4Factor, Stratum } from './Strata.js';
import { group, inField, type ReeF4Chart } from './Tori.js';

type Residues = readonly (number | bigint)[];

/** A rational semisimple family in paired integral root coordinates. */
export interface ReeF4Domain {
  readonly side: 'character' | 'class';
  readonly type: ReeF4Type;
  readonly factor: ReeF4Factor;
  /** Parity of m in Q=2^(2m+1). */
  readonly mParity: 0 | 1;
  /** Number of orbits. The family occurs exactly when this is positive. */
  readonly multiplicity: Value;
  /** Each cyclic digit lies in [0,modulus), in powers of √Q. Fixed labels use []. */
  readonly moduli: readonly Value[];
  /** Each root (coroot on characters) must pair nonintegrally in the first chart. */
  readonly exclusions: Matrix;
  /** One transport per rational torus of the centralizer. */
  readonly charts: readonly ReeF4Chart[];
  /** Check field, digit ranges and exclusions, and return the first chart point modulo integers. */
  coordinates(fieldSize: number | bigint, residues?: Residues): readonly Rational[];
  /** Equivalent points in the same chart. The two fixed families return their chosen representative. */
  orbit(fieldSize: number | bigint, residues?: Residues): readonly (readonly Rational[])[];
}

function exclusions(chart: ReeF4Chart, dual: boolean) {
  let roots = group.W.roots;
  if (dual) {
    roots = group.W.coroots;
  }
  const columns = transpose(chart.numerator);
  // Moving numerators have strictly smaller degree than the denominator.
  // A fixed chart instead tests the constant pairing modulo 1 or 3.
  return freezeMatrix(
    roots.slice(0, group.W.N).filter((r) =>
      columns.some((c) => {
        const n = c.reduce((sum, x, i) => sum.add(x.mul(r[i])), ZERO);
        if (chart.denominator.degree === 0) {
          return n.coefficient(0) % chart.denominator.coefficient(0) !== 0n;
        }
        return !n.isZero;
      }),
    ),
  );
}

/** Relative actions on the first chart in turns. Scalar powers use the
 * field size Q, whereas the chart itself uses t with Q=2t². */
export function reeOrbitActions({
  type,
  factor,
  side,
  charts,
}: Pick<ReeF4Domain, 'type' | 'factor' | 'side' | 'charts'>) {
  if (charts[0].denominator.degree === 0) {
    return { powers: [ONE] };
  }
  if (factor === 'torus') {
    const { actions } = charts[0].torus;
    if (side === 'character') {
      return { matrices: actions.map((a) => transpose(a)) };
    }
    return { matrices: actions };
  }
  const powers = [ONE, ONE.mul(-1)];
  if (type === 8 || type === 10) {
    powers.push(q, q.mul(-1));
  }
  return { powers };
}

/** Attach the common validity and orbit tests to either side of a rational family. */
export function parameterDomain(
  s: Stratum,
  mParity: 0 | 1,
  side: ReeF4Domain['side'],
): ReeF4Domain {
  const dual = side === 'character';
  let charts = Object.freeze(s.classes);
  if (dual) {
    charts = Object.freeze(s.characters);
  }
  const first = charts[0];
  const excluded = exclusions(first, dual);
  const fixed = first.denominator.degree === 0;
  const moduli: Value[] = [];
  if (!fixed) {
    moduli.push(...first.numerator[0].map(() => inField(first.denominator)));
  }
  Object.freeze(moduli);

  function coordinates(size: number | bigint, residues: Residues = []) {
    const { t, m } = fieldParameter(size, 2);
    if (m % 2 !== mParity) {
      throw new RangeError('Ree F4 parameter conflicts with the parity of m');
    }
    const k = residues.map(integer);
    const bound = first.denominator.evaluate(t).toBigInt();
    if (k.length !== moduli.length || k.some((d) => d < 0n || d >= bound)) {
      throw new RangeError('Expected one Ree F4 residue in range for each cyclic modulus');
    }
    if (fixed) {
      k.push(1n);
    }
    const point = torusCoordinates(first, t, k).map(moduloOne);
    if (excluded.some((r) => pairing(r, point).denominator === 1n)) {
      throw new RangeError('The parameter has a larger connected centralizer');
    }
    return Object.freeze(point);
  }

  function orbit(size: number | bigint, k: Residues = []) {
    const point = coordinates(size, k);
    const actions = reeOrbitActions({ type: s.type, factor: s.factor, side, charts });
    if (actions.matrices !== undefined) {
      return Object.freeze(
        actions.matrices.map((a) => Object.freeze(a.map((r) => moduloOne(pairing(r, point))))),
      );
    }
    return Object.freeze(
      actions.powers.map((power) => {
        const scalar = power.evaluate(size).toBigInt();
        return Object.freeze(point.map((x) => moduloOne(x.mul(scalar))));
      }),
    );
  }

  return Object.freeze({
    side,
    type: s.type,
    factor: s.factor,
    mParity,
    multiplicity: s.multiplicity,
    charts,
    moduli,
    exclusions: excluded,
    coordinates,
    orbit,
  });
}
