import type { DirectFactorOrbit } from '../../../rootdata/DirectFactorOrbits.js';
import type { RootDatum } from '../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../rootdata/RootDatumCoset.js';
import type { LaurentPolynomial } from '../../../algebra/LaurentPolynomial.js';
import type {
  UnipotentCharacter,
  UnipotentCharacterParameter,
} from '../../UnipotentCharacterTypes.js';
import { integralLeviPolynomialPower, rationalLeviPolynomialPower } from './LeviCharacters.js';
import type { LeviFactorData, LeviTensorPart } from './LeviTensor.js';

function charactersOverExtension<Parameter extends UnipotentCharacterParameter>(
  characters: readonly UnipotentCharacter<Parameter>[],
  degree: number,
): readonly UnipotentCharacter<Parameter>[] {
  return Object.freeze(
    characters.map((c) =>
      Object.freeze({
        ...c,
        degree: rationalLeviPolynomialPower(c.degree, degree),
        fakeDegree: rationalLeviPolynomialPower(c.fakeDegree, degree),
        a: degree * c.a,
        A: degree * c.A,
      }),
    ),
  );
}

/**
 * Reduce one factor orbit using (wF)^d F^-d = w(FwF^-1)... . Character rows
 * use right actions, so the k-th word is transported by phi^-k. Multiplication
 * order is retained even when the returned reflections do not commute.
 * Character-model blocks use the representative; the complete caller-root chain,
 * full lattice and Frobenius are supplied separately to the common tensor assembly.
 */
export function leviFactorOrbitPart<T extends LeviFactorData>(
  orbit: DirectFactorOrbit,
  roots: readonly number[],
  word: readonly number[],
  coset: RootDatumCoset | undefined,
  create: (
    input: RootDatum | RootDatumCoset,
    roots: readonly number[],
    word: readonly number[],
  ) => T,
  index: (data: T) => LaurentPolynomial,
): LeviTensorPart {
  const selected = roots
    .filter((r) => orbit.rootIndices.includes(r))
    .map((r) => orbit.rootIndices.indexOf(r));
  const returned: number[] = [];
  for (let k = 0; k < orbit.extensionDegree; k++) {
    for (const root of word) {
      let transported = root;
      if (coset !== undefined) {
        transported = coset.frobeniusRoot(root, k);
      }
      const local = orbit.rootIndices.indexOf(transported);
      if (local >= 0) {
        returned.push(local);
      }
    }
  }
  const data = create(orbit.input, selected, returned);
  const degreeIndex = index(data);
  if (orbit.extensionDegree === 1) {
    return { rootIndices: orbit.rootIndices, data, degreeIndex };
  }

  const degree = orbit.extensionDegree;
  const factors =
    data.factors ?? data.blockSizes.map((size, i) => ({ blocks: [i], size, extensionDegree: 1 }));
  const scaled: LeviFactorData = Object.freeze({
    ...data,
    groupCharacters: charactersOverExtension(data.groupCharacters, degree),
    leviCharacters: charactersOverExtension(data.leviCharacters, degree),
    factors: Object.freeze(
      factors.map((f) => Object.freeze({ ...f, extensionDegree: degree * f.extensionDegree })),
    ),
  });
  const ambientChain: number[] = [];
  for (let k = 0; k < degree; k++) {
    for (const local of data.chain) {
      let root = orbit.rootIndices[local];
      for (let step = 0; step < k; step++) {
        if (coset !== undefined) {
          root = coset.phi[root];
        }
      }
      ambientChain.push(root);
    }
  }
  return {
    rootIndices: orbit.rootIndices,
    data: scaled,
    degreeIndex: integralLeviPolynomialPower(degreeIndex, degree),
    ambientChain: Object.freeze(ambientChain),
  };
}
