// Affine-alcove reduction follows MIT Chevie.jl src/Semisimple.jl.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import { fractions, inverse, type RationalMatrix } from '../../../algebra/Matrix.js';
import { Rational } from '../../../algebra/Rational.js';
import type { Word } from '../../../coxeter/Coxeter.js';
import type { RootDatum } from '../../RootDatum.js';
import { reflectionWord } from './SemisimpleWeyl.js';
import { pairing, reflectLift } from './TorsionCoordinates.js';

interface AlcoveData {
  readonly inverseCartan: RationalMatrix;
  readonly highestRoots: readonly number[];
}

const data = new WeakMap<RootDatum, AlcoveData>();

function alcoveData(W: RootDatum): AlcoveData {
  const cached = data.get(W);

  if (cached !== undefined) {
    return cached;
  }

  const highestRoots = W.components.map((component) => {
    const indices = new Set(component.indices);
    let highest = component.indices[0];
    let height = 0;

    for (let i = 0; i < W.N; i++) {
      const root = W.rootdec[i];
      const h = root.reduce((sum, x) => sum + x, 0);

      if (h > height && root.every((x, j) => x === 0 || indices.has(j))) {
        highest = i;
        height = h;
      }
    }

    return highest;
  });
  const result = { inverseCartan: inverse(fractions(W.cartan)), highestRoots };
  data.set(W, result);
  return result;
}

function floor(value: Rational): bigint {
  let result = value.numerator / value.denominator;

  if (value.numerator % value.denominator < 0n) {
    result -= 1n;
  }

  return result;
}

/**
 * Reduce a rational lift to the closed affine alcove. The returned word sends
 * the resulting torus point back to the input point, by the pullback action.
 * Integral coroot translations are invisible in Y tensor Q/Z.
 */
export function toAlcove(
  W: RootDatum,
  lift: readonly Rational[],
): { coordinates: readonly Rational[]; word: Word } {
  const { inverseCartan, highestRoots } = alcoveData(W);
  const phases = W.simpleroots.map((root) => pairing(root, lift));
  let coordinates = [...lift];
  const word: number[] = [];

  // First remove integral coroot coefficients. This bounds wall crossings in
  // terms of the root system rather than the size of a sheared integral basis.
  for (let i = 0; i < W.semisimpleRank; i++) {
    const coefficient = phases.reduce(
      (sum, p, j) => sum.add(p.mul(inverseCartan[j][i])),
      new Rational(0),
    );
    const shift = floor(coefficient);
    coordinates = coordinates.map((x, j) => x.sub(new Rational(shift).mul(W.simplecoroots[i][j])));
  }

  // Ordinary walls preserve the norm; crossing the highest-root affine wall
  // decreases it. The affine Weyl action therefore reaches the closed alcove.
  while (true) {
    const highest = highestRoots.find((i) => {
      const p = pairing(W.roots[i], coordinates);
      return p.numerator > p.denominator;
    });

    if (highest !== undefined) {
      const phase = pairing(W.roots[highest], coordinates).sub(1);
      coordinates = reflectLift(coordinates, W.coroots[highest], phase);
      word.push(...reflectionWord(W, highest));
      continue;
    }

    const simple = W.simpleroots.findIndex((root) => pairing(root, coordinates).numerator < 0n);

    if (simple < 0) {
      return { coordinates, word: Object.freeze(word) };
    }

    coordinates = reflectLift(
      coordinates,
      W.simplecoroots[simple],
      pairing(W.simpleroots[simple], coordinates),
    );
    word.push(simple);
  }
}
