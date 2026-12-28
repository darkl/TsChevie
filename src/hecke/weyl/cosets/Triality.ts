import type { LocalAxes } from './tables/Axes.js';
// Rational triality extensions via W(F4), as in MIT Chevie.jl
// Cosets.jl and tbl/weyl3d4.jl. Copyright (c) 2025 Jean Michel
// and contributors. See LICENSES/Chevie.jl.txt.
import { Coxeter, type Word } from '../../../coxeter/Coxeter.js';
import { fractions, inverse, rationalMultiply, multiply } from '../../../algebra/Matrix.js';
import { safeNumber } from '../../../algebra/Rational.js';
import { HeckeAlgebra } from '../../HeckeAlgebra.js';
import { weylCharacterTable } from '../WeylCharacterTable.js';
import { rootSubsystem } from '../../../rootdata/RootSubsystem.js';
import { fusionEmbedding } from '../fusion/Embedding.js';
import { EmbeddedFusion } from '../fusion/ClassFusion.js';
import { columnMap } from './BaseLocal.js';
import type { CosetFactor, LocalProvider, LocalExtension, LocalModel } from './Context.js';

/** Realize the whole based triality, not just its character on one anchor.
 * A rational irreducible extension over C3 is unique: the other two extensions
 * differ by primitive cube roots of unity and have nonrational character.
 * Equal-degree multiplicity-one restrictions of rational F4 models supply it. */
export async function trialityLocal(factor: CosetFactor, theta: Word): Promise<LocalProvider> {
  const source = factor.table,
    frame = source.group.cartantype[0][1];
  if (
    source.family !== 'D' ||
    frame.length !== 4 ||
    theta[frame[2]] !== frame[2] ||
    theta.every((s, i) => s === i) ||
    theta.some((s, i) => theta[theta[s]] !== i)
  ) {
    throw new RangeError('A triality provider requires a based D4 action of order three');
  }
  const target = await weylCharacterTable(new Coxeter('F', 4)),
    G = target.group;
  // Generate one root-length orbit; either D4 subsystem gives the same unique rational extension.
  const roots = [0],
    seen = new Set(roots);
  for (let k = 0; k < roots.length; k++) {
    for (const p of G.permgens) {
      const r = p[roots[k]];
      if (!seen.has(r)) {
        seen.add(r);
        roots.push(r);
      }
    }
  }
  const subsystem = rootSubsystem(G.datum, roots);
  const sf = subsystem.W.components[0].indices,
    images = Array<number>(4);
  frame.forEach((s, j) => {
    images[s] = subsystem.simpleRootIndices[sf[j]];
  });
  const fusion = new EmbeddedFusion(source, target, fusionEmbedding(source, target, images));
  // Solve B M = theta(B) in the faithful reflection space; certify M in W(F4).
  const basis = images.map((r) => G.roots[r]);
  const transform = rationalMultiply(
    inverse(fractions(basis)),
    fractions(theta.map((s) => basis[s])),
  ).map((row) => row.map((x) => safeNumber(x.toBigInt())));
  const positions = new Map(G.roots.map((r, i) => [r.join(','), i]));
  const permutation = multiply(G.roots, transform).map((r) => {
    const p = positions.get(r.join(','));
    if (p === undefined) {
      throw new Error('Triality must preserve the ambient F4 roots');
    }
    return p;
  });
  const phi = G.permtoword(permutation);
  if (permutation.some((s, i) => permutation[permutation[s]] !== i)) {
    throw new Error('The ambient triality lift must have order three');
  }
  const algebra = new HeckeAlgebra(G, 1),
    cache = new Map<bigint, LocalExtension>();
  let axes: Promise<LocalAxes> | undefined;
  return {
    axes(): Promise<LocalAxes> {
      return (axes ??= import('./tables/Triality.js').then((m) => m.trialityAxes(factor, theta)));
    },
    extension(index: bigint): LocalExtension {
      const previous = cache.get(index);
      if (previous !== undefined) {
        return previous;
      }
      const row = source.row(index);
      let ambient: bigint | undefined;
      for (const candidate of target.rows()) {
        if (
          candidate.degree === row.degree &&
          fusion.inductionCoefficient(index, candidate.index) === 1n
        ) {
          ambient = candidate.index;
          break;
        }
      }
      if (ambient === undefined) {
        throw new Error('A stable D4 row requires an irreducible rational F4 extension');
      }
      const selected = ambient;
      let model: Promise<LocalModel> | undefined;
      const result: LocalExtension = {
        family: '3D4',
        label: row.label,
        degree: row.degree,
        trace(word: Word): bigint {
          return target.value(selected, target.classOf([...fusion.imageWord(word), ...phi]));
        },
        model(): Promise<LocalModel> {
          return (model ??= (async () => {
            const { heckeRepresentation } = await import('../../representation/Dispatcher.js');
            const ordinary = await heckeRepresentation(algebra, selected);
            return {
              dimension: ordinary.dimension,
              generator: (s: number, j: number) =>
                columnMap(ordinary.column(fusion.generatorImages[s], j)),
              phi: (j: number) => columnMap(ordinary.column(phi, j)),
            };
          })());
        },
      };
      cache.set(index, result);
      return result;
    },
  };
}
