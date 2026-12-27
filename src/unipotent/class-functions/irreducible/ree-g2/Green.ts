import type { CyclotomicHalfPolynomial as Poly } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import { CyclotomicNumber } from '../../../../algebra/CyclotomicNumber.js';
import { Rational } from '../../../../algebra/Rational.js';
import { half, one, sqrt3Q, t, zero, type ReeG2Torus, type ReeG2TorusName } from './Tori.js';

/** Ward's seven unipotent classes. Y, YT and YT⁻¹ are the three regular marks. */
export type ReeG2UnipotentLabel = '1' | 'X' | 'T' | 'T^-1' | 'Y' | 'YT' | 'YT^-1';
/** The involution and its two mixed classes use the same T orientation as the unipotent classes. */
export type InvolutionLabel = 'J' | 'JT' | 'JT^-1';
/** Ordinary characters in Ward's notation, with η indexed by its rational torus. */
export type ReeG2CharacterLabel =
  | `xi${1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10}`
  | `eta${ReeG2TorusName}`;

export interface Series {
  readonly torus: ReeG2Torus;
  readonly sign: 1 | -1;
  /** Prime-to-three group order divided by the torus order. */
  readonly degree: Poly;
}

interface Summand {
  readonly series: Series;
  readonly factor: Rational;
}

interface Pair {
  /** Normalized value on regular S, and sign of the mixed correction. */
  readonly d: 0 | 1 | -1;
  /** Choice of conjugate, with positive sign denoting positive imaginary part at T. */
  readonly e: 1 | -1;
}

export interface Expansion {
  readonly label: ReeG2CharacterLabel;
  readonly domain?: ReeG2Torus;
  readonly character: 'trivial' | 'quadratic' | 'regular';
  readonly summands: readonly Summand[];
  readonly pair?: Pair;
}

const sixth = new Rational(1, 6);
const z = CyclotomicNumber.rootOfUnity(3);
const imaginary = z.sub(z.conjugate());
const Q = one.shift(1);

/** Rational maximal tori with their Deligne–Lusztig degree signs. */
export function torusSeries(
  tori: Readonly<Record<ReeG2TorusName, ReeG2Torus>>,
): Readonly<Record<ReeG2TorusName, Series>> {
  function series(torus: ReeG2Torus): Series {
    const degree = Object.values(tori).reduce(
      (p, other) => (other === torus ? p : p.mul(other.order)),
      one,
    );
    let sign: 1 | -1 = -1;
    if (torus.name === 'R') {
      sign = 1;
    }
    return { torus, degree, sign };
  }
  return { R: series(tori.R), V: series(tori.V), S: series(tori.S), W: series(tori.W) };
}

/** Ward's principal Green functions with the Deligne–Lusztig degree sign. */
export function green(series: Series, label: ReeG2UnipotentLabel): Poly {
  const { torus, degree, sign } = series;
  switch (label) {
    case '1':
      return degree.scale(sign);
    case 'Y':
    case 'YT':
    case 'YT^-1':
      return one;
    case 'T':
    case 'T^-1':
    case 'X': {
      let extra = zero;
      if (label === 'X') {
        extra = Q;
      }

      switch (torus.name) {
        case 'V':
          return one.add(extra).add(sqrt3Q);
        case 'W':
          return one.add(extra).add(sqrt3Q.scale(-1));
        case 'S':
          return one.add(extra.scale(-2));
        case 'R':
          return one;
      }
    }
    default:
      throw new RangeError('Expected a rational unipotent class of ²G₂');
  }
}

/** Unnormalized rank-one Green factor in the centralizer of J. */
export function localGreen({ torus, sign }: Series, label: InvolutionLabel): Poly {
  if (torus.name !== 'R' && torus.name !== 'S') {
    return zero;
  }
  if (label !== 'J') {
    return one;
  }
  return one.add(Q.scale(sign));
}

// The two rank-one tori also carry the exceptional quadratic system.
// Each conjugate cuspidal pair has a common projection, with the remaining
// three contrasts given below, independently of the Weyl generators.
function summand(series: Series, factor: Rational): Summand {
  return { series, factor };
}

/** Expand the ten isolated labels and the regular series in rational tori. */
export function expansions(sources: Readonly<Record<ReeG2TorusName, Series>>): Expansion[] {
  const { R, V, S, W } = sources;
  const series = Object.values(sources);
  const result: Expansion[] = [];
  for (const [sign, principal, quadratic] of [
    [1, 'xi1', 'xi2'],
    [-1, 'xi3', 'xi4'],
  ] as const) {
    result.push(
      {
        label: principal,
        character: 'trivial',
        summands: series.map((x) => summand(x, x === R ? half : sixth.mul(sign))),
      },
      {
        label: quadratic,
        character: 'quadratic',
        summands: [summand(R, half), summand(S, half.mul(sign))],
      },
    );
  }

  // The difference of two torus characters projects each conjugate
  // pair. Keep Ward's order even when their degrees coincide.
  function pair(
    label: ReeG2CharacterLabel,
    d: Pair['d'],
    e: Pair['e'],
    positive: Series,
    negative: Series,
  ): Expansion {
    return {
      label,
      character: 'trivial',
      summands: [summand(positive, sixth), summand(negative, sixth.neg())],
      pair: { d, e },
    };
  }

  result.push(
    pair('xi5', 1, 1, S, V),
    pair('xi6', -1, 1, W, S),
    pair('xi7', 1, -1, S, V),
    pair('xi8', -1, -1, W, S),
    pair('xi9', 0, 1, W, V),
    pair('xi10', 0, -1, W, V),
  );

  for (const x of series) {
    result.push({
      label: `eta${x.torus.name}`,
      character: 'regular',
      domain: x.torus,
      summands: [summand(x, new Rational(x.sign))],
    });
  }
  return result;
}

/** Nonuniform part of Ward's three conjugate pairs, in the T, JT, YT conventions. */
export function contrast({ d, e }: Pair, label: ReeG2UnipotentLabel | InvolutionLabel): Poly {
  let sign: number = e;
  if (label === 'T^-1' || label === 'JT^-1') {
    sign = -e;
  }

  switch (label) {
    case 'T':
    case 'T^-1':
      return t.mul(t).scale(imaginary.mul(half.mul(sign * (2 - d * d))));
    case 'JT':
    case 'JT^-1':
      return t.scale(imaginary.mul(half.mul(-sign * d)));
    case 'Y':
    case 'YT':
    case 'YT^-1': {
      let mark = 0;
      if (label === 'YT') {
        mark = 1;
      } else if (label === 'YT^-1') {
        mark = -1;
      }
      return t.scale(z.pow(-e * mark).mul(2 * d * d - 1));
    }
    default:
      return zero;
  }
}
