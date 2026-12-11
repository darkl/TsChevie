// D principal-row conventions follow MIT Chevie.jl tbl/weyld.jl and weyl2d.jl.
// (C) Jean Michel, Frank Luebeck, Goetz Pfeiffer 1994-2001.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import type { RootDatum } from '../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../rootdata/RootDatumCoset.js';
import { bipartitions, evenSignedParameters } from '../classical/characters/ClassicalSymbols.js';
import { signedImageCycles } from '../classical/characters/SignedWords.js';
import { classicalDGraphFrames } from './TypeDClassFrames.js';
import { evenSignedImageClass, evenSignedWordImage } from './EvenSignedWords.js';

/**
 * Classify an ordinary D torus word in the existing principal Green row basis.
 * Split classes retain both all-even constituents. For a graph involution,
 * normalize its actual fork and append its negative first-coordinate action;
 * odd signed-cycle partitions then index the preferred-extension rows. This
 * depends on the paired roots and full root Frobenius, not the lattice isogeny,
 * field size, or printed partition labels. No Green matrix is constructed.
 * @throws RangeError for another family or an unsupported graph action.
 */
export function typeDOrdinaryGreenRow(
  group: RootDatum,
  word: readonly number[],
  coset?: RootDatumCoset,
): number {
  if (group.components.length !== 1 || group.components[0].type !== 'D') {
    throw new RangeError('Ordinary D Green row lookup requires one D component');
  }
  let frame = group.components[0].indices;
  const rank = frame.length;
  if (coset !== undefined && coset.order !== 1) {
    const found = classicalDGraphFrames(group).find(
      (order) =>
        coset.phi[order[0]] === order[1] &&
        coset.phi[order[1]] === order[0] &&
        order.slice(2).every((root) => coset.phi[root] === root),
    );
    if (found === undefined) {
      throw new RangeError('Ordinary D Green rows require split or order-two Frobenius');
    }
    frame = found;
    const image = evenSignedWordImage(
      rank,
      word.map((root) => frame.indexOf(root)),
    ).map((value) => {
      if (Math.abs(value) === 1) {
        return -value;
      }
      return value;
    });
    const pair = signedImageCycles(image).partitions;
    const key = JSON.stringify(pair);
    const row = bipartitions(rank)
      .filter((candidate) => candidate[1].length % 2 !== 0)
      .findIndex((parameter) => JSON.stringify(parameter) === key);
    if (row < 0) {
      throw new Error('An odd signed word must index a preferred D Green row');
    }
    return row;
  }
  const parameter = evenSignedImageClass(
    evenSignedWordImage(
      rank,
      word.map((root) => frame.indexOf(root)),
    ),
  );
  const key = JSON.stringify(parameter);
  const row = evenSignedParameters(rank).classes.findIndex(
    (candidate) => JSON.stringify(candidate) === key,
  );
  if (row < 0) {
    throw new Error('An even signed word must index an ordinary D Green row');
  }
  return row;
}
