// Extended-alcove conventions follow MIT Chevie.jl Semisimple.jl and Rootdata.jl.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import { identity } from '../../../algebra/Matrix.js';
import type { Word } from '../../../coxeter/Coxeter.js';
import { RootDatum } from '../../RootDatum.js';
import { toAlcove } from './SemisimpleAlcove.js';
import { SemisimpleElement } from './SemisimpleElement.js';
import { fundamentalGroupCandidates } from './SemisimpleFundamentalGroup.js';
import { reducedWord, wordPermutation } from './SemisimpleWeyl.js';

const adjointData = new WeakMap<RootDatum, RootDatum>();

/**
 * Find a transporter through closed affine alcoves and the adjoint alcove stabilizer.
 * The full P^vee/Q^vee candidates are needed here: a central-torus lattice can
 * couple an integral central translation to a fractional semisimple coweight.
 * Equality is checked in the original cocharacter coordinates modulo integral Y, retaining isogenies.
 */
export function alcoveTransporter(
  W: RootDatum,
  source: SemisimpleElement,
  target: SemisimpleElement,
  maximum: number,
): Word | undefined {
  if (source.equals(target)) {
    return Object.freeze([]);
  }

  const sourceAlcove = toAlcove(W, source.coordinates);
  const targetAlcove = toAlcove(W, target.coordinates);
  const s = new SemisimpleElement(W, sourceAlcove.coordinates);
  const t = new SemisimpleElement(W, targetAlcove.coordinates);
  let adjoint = adjointData.get(W);

  if (adjoint === undefined) {
    adjoint = new RootDatum(identity(W.semisimpleRank), W.cartan);
    adjointData.set(W, adjoint);
  }

  for (const candidate of fundamentalGroupCandidates(adjoint, maximum)) {
    const middle = reducedWord(W, candidate);

    if (s.act(middle).equals(t)) {
      // Each alcove word sends its reduced point BACK to the supplied point.
      // Pullbacks compose in written matrix order, with the rightmost first.
      const word = [...targetAlcove.word, ...middle, ...[...sourceAlcove.word].reverse()];
      const result = reducedWord(W, wordPermutation(W, word));

      if (!source.act(result).equals(target)) {
        throw new Error('Alcove transport lost the original integral torus point');
      }

      return result;
    }
  }

  return undefined;
}
