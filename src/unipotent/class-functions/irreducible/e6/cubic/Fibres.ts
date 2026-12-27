import { q, ZERO } from '../../../../../algebra/LaurentPolynomial.js';
import { rowTimes } from '../../../../../algebra/Matrix.js';
import { integer } from '../../../../../algebra/Rational.js';
import { RationalLaurentPolynomial as Count } from '../../../../../algebra/RationalLaurentPolynomial.js';
import { imageCount, type E6ClassFamily } from '../Catalog.js';
import type { E6ParameterDomain, AdjointE6Field } from '../Parameters.js';

/** Finite group obtained from the regular embedding or its derived subgroup. */
export type CubicE6Group = 'regular' | 'simply-connected' | 'simple';
/** A cubic character, lift or translation, in additive order. */
export type E6Third = 0 | 1 | 2;
export const thirds = Object.freeze([0, 1, 2] as const);
export const v = [1, 0, -1, 0, 1, -1];

/** Reduce an exponent modulo three. */
export function third(n: number): E6Third {
  return thirds[((n % 3) + 3) % 3];
}

/** Sign of the action on the quotient torus. */
export function sign(field: AdjointE6Field): 1 | -1 {
  if (field.form === 'twisted') {
    return -1;
  }
  return 1;
}

/** Semisimple coordinates and the central congruence in one fibre. */
export interface CubicE6Parameter {
  /** Adjoint point, or the original paired chart for a trivial rational centre. */
  readonly domain: E6ParameterDomain;
  /** vᵗ(qF−I)x mod 3. On dual points this is the exponent on z. */
  readonly residue: E6Third;
  /** For each chart the affine row on (1,k) that must equal residue modulo three. */
  readonly congruences: readonly (readonly E6Third[])[];
  /** First chart compatible with the central congruence. */
  readonly defaultChart: number;
  /** Number of consecutive representatives of the final integer coordinate for the regular embedding. */
  readonly centralLength: Count | undefined;
  /** Number of marked parameters after orbit and stabilizer reduction. */
  readonly multiplicity: Count;
  /** Check field, chart, open centre and cubic congruence. */
  validate(size: number | bigint, coordinates?: readonly (number | bigint)[], chart?: number): void;
}

// Since 3K⁻¹ ≡ vvᵗ mod 3, rational lifting requires vᵗ(qF−I)x ≡ 0.
// Verify that q → q+3 preserves every coefficient, including the translation.
function congruences(domain: E6ParameterDomain, cubic: boolean) {
  const w = rowTimes(v, domain.centralizer.F);
  const delta = sign(domain.field);
  return Object.freeze(
    domain.charts.map(({ numerator, denominator }) => {
      const scale = denominator.coefficient(denominator.degree);
      const cancel = denominator.divExact(scale);
      return Object.freeze(
        numerator[0].map((_, j) => {
          if (!cubic) {
            return 0;
          }
          const p = numerator
            .reduce((s, r, i) => s.add(r[j].mul(q.mul(w[i]).sub(v[i]))), ZERO)
            .divExact(cancel);
          const a = p.evaluate(delta).toBigInt();
          const slope = p.sub(a).divExact(q.sub(delta));
          if (a % scale !== 0n || slope.evaluate(delta).toBigInt() % scale !== 0n) {
            throw new Error('E6 obstruction needs a finer residue');
          }
          return third(Number((a / scale) % 3n));
        }),
      );
    }),
  );
}

function parameter(
  domain: E6ParameterDomain,
  residue: E6Third,
  rows: readonly (readonly E6Third[])[],
  multiplicity: Count,
  length?: Count,
): CubicE6Parameter {
  const defaultChart = rows.findIndex((r) => r[0] === residue || r.slice(1).some((x) => x !== 0));
  if (defaultChart < 0) {
    throw new Error('Inconsistent E6 lifting multiplicity');
  }
  const central = length !== undefined;
  let count = multiplicity;
  if (length !== undefined) {
    count = new Count(
      multiplicity.numerator.mul(length.numerator),
      multiplicity.denominator * length.denominator,
    );
  }
  return Object.freeze({
    domain,
    residue,
    congruences: rows,
    defaultChart,
    multiplicity: count,
    centralLength: length,
    validate(
      size: number | bigint,
      k: readonly (number | bigint)[] = [],
      chart: number = defaultChart,
    ): void {
      if (k.length !== domain.dimension + Number(central)) {
        throw new RangeError('Wrong number of E6 coordinates including the central torus');
      }
      domain.point(size, k.slice(0, domain.dimension), chart);
      const values = [1n, ...k.map(integer)];
      if (
        rows[chart].reduce((s, x, i) => s + BigInt(x) * values[i], -BigInt(residue)) % 3n !==
        0n
      ) {
        throw new RangeError('E6 parameter is in a different central sector');
      }
    },
  });
}

/** With trivial rational kernel the central coordinate is independent of the adjoint parameter. */
export function directParameter(d: E6ParameterDomain, group: CubicE6Group): CubicE6Parameter {
  let period: Count | undefined;
  if (group === 'regular') {
    period = new Count(q.sub(sign(d.field)));
  }
  return parameter(d, 0, congruences(d, false), d.multiplicity, period);
}

/** Partition the three fibres. Inversion interchanges the two nonzero obstructions. */
export function fibres(d: E6ClassFamily, group: CubicE6Group): CubicE6Parameter[] {
  const zero = imageCount(d),
    total = d.multiplicity;
  const other = new Count(
    total.numerator.mul(zero.denominator).sub(zero.numerator.mul(total.denominator)),
    2n * zero.denominator * total.denominator,
  );
  let period: Count | undefined;
  if (group === 'regular') {
    period = new Count(q.sub(sign(d.field)), d.componentOrder);
  }
  const rows = congruences(d, true);
  return thirds.flatMap((e) => {
    if (group === 'simple' && e !== 0) {
      return [];
    }
    const count = [zero, other, other][e];
    if (count.isZero) {
      return [];
    }
    return [parameter(d, e, rows, count, period)];
  });
}
