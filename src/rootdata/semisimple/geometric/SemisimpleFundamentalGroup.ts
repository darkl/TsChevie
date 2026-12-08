// Fundamental-group candidates follow MIT Chevie.jl src/Rootdata.jl.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import { smithNormalForm } from '../../../algebra/IntegerLattice.js';
import { bigInverse } from '../../../algebra/Matrix.js';
import { Rational } from '../../../algebra/Rational.js';
import type { Permutation } from '../../../coxeter/Coxeter.js';
import { composePermutation } from '../../../coxeter/WeylEnumeration.js';
import type { RootDatum } from '../../RootDatum.js';
import { toAlcove } from './SemisimpleAlcove.js';
import { identityPermutation, parabolicLongestWord, wordPermutation } from './SemisimpleWeyl.js';
import { pairing } from './TorsionCoordinates.js';

const candidates = new WeakMap<RootDatum, readonly Permutation[]>();

function generatorPermutation(W: RootDatum, cocharacter: readonly bigint[]): Permutation {
  const vertex = toAlcove(
    W,
    cocharacter.map((x) => new Rational(x)),
  ).coordinates;
  let permutation = identityPermutation(W);

  // An integral point of the closed alcove has at most one minuscule vertex
  // per component. Its finite Weyl action is w0(component)*w0(component-i).
  for (const component of W.components) {
    const support = component.indices.filter((i) => !pairing(W.simpleroots[i], vertex).equals(0));

    if (support.length === 0) {
      continue;
    }

    if (support.length !== 1 || !pairing(W.simpleroots[support[0]], vertex).equals(1)) {
      throw new Error('An integral fundamental-group vertex is not minuscule');
    }

    const word = [
      ...parabolicLongestWord(W, component.indices),
      ...parabolicLongestWord(
        W,
        component.indices.filter((i) => i !== support[0]),
      ),
    ];
    permutation = composePermutation(permutation, wordPermutation(W, word));
  }

  return permutation;
}

/**
 * Realize (P^vee intersect Y)/Q^vee by extended-alcove diagram automorphisms.
 * Smith generators retain coupled central quotients. Enumerate this small
 * fundamental group, never the full Weyl group or a product of all vertices.
 */
export function fundamentalGroupCandidates(W: RootDatum, maximum: number): readonly Permutation[] {
  const order = W.corootLattice.quotient.torsion.reduce((n, d) => n * d, 1n);

  if (order > BigInt(maximum)) {
    throw new RangeError('Semisimple fundamental group exceeds the component enumeration limit');
  }

  const cached = candidates.get(W);

  if (cached !== undefined) {
    return cached;
  }

  const identity = Object.freeze(identityPermutation(W));
  const elements: Permutation[] = [identity];

  if (order > 1n) {
    // U*B*V=D for the coroot rows B. Nonunit diagonal entries give torsion
    // generators e_i*V^-1 in the ORIGINAL ambient cocharacter lattice.
    const smith = smithNormalForm(W.simplecoroots, W.rank);
    const originalBasis = bigInverse(smith.right);
    const generators: Permutation[] = [];

    for (let i = 0; i < smith.rank; i++) {
      if (smith.diagonal[i][i] > 1n) {
        generators.push(generatorPermutation(W, originalBasis[i]));
      }
    }

    const seen = new Set([identity.join(',')]);

    for (const element of elements) {
      for (const generator of generators) {
        const next = composePermutation(element, generator);
        const key = next.join(',');

        if (!seen.has(key)) {
          if (BigInt(elements.length) >= order) {
            throw new Error('Fundamental-group representatives exceed the lattice quotient');
          }

          seen.add(key);
          elements.push(Object.freeze(next));
        }
      }
    }
  }

  if (BigInt(elements.length) !== order) {
    throw new Error('Fundamental-group representatives lost a lattice generator');
  }

  const result = Object.freeze(elements);
  candidates.set(W, result);
  return result;
}
