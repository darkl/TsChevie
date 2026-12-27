import type { CyclotomicHalfPolynomial as Poly } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import { fourier } from './Fourier.js';
import { Rational } from '../../../../algebra/Rational.js';
import { half, one, sqrt3Q, zero, type ReeG2Torus, type ReeG2TorusName } from './Tori.js';

/** Ward's seven unipotent classes. Y, YT and YT⁻¹ denote Y₀, Y₁ and Y₂. */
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

export interface TorusExpansion {
  readonly label: ReeG2CharacterLabel;
  readonly domain?: ReeG2Torus;
  readonly character: 'trivial' | 'quadratic' | 'regular';
  readonly summands: readonly Summand[];
}

export type Expansion =
  | TorusExpansion
  | {
      readonly label: ReeG2CharacterLabel;
      readonly character: 'family';
      readonly index: number;
      readonly domain?: undefined;
    };

const sixth = new Rational(1, 6);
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

  for (const [index, label] of fourier.characters.entries()) {
    result.push({ character: 'family', index, label });
  }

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
