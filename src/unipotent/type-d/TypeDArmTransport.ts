// Half-spin correspondence: MIT Chevie.jl tbl/weyld.jl and Ucl.jl.
// (C) Jean Michel, Frank Luebeck, Goetz Pfeiffer 1994-2001.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import type { ClassicalSpringerData } from '../classical/springer/ClassicalSpringer.js';
import { typeDWeightedDynkin } from './TypeDClassFrames.js';
import { typeDSpringerData } from './TypeDSpringer.js';

interface TransportedSpringer {
  readonly springer: ClassicalSpringerData;
  readonly geometricClasses: ClassicalSpringerData['classes'];
}

const transported = new Map<string, TransportedSpringer>();

// Springer correspondence commutes with a based diagram isomorphism.
// In D4 every class in characteristic two occurs on the principal
// axis. Identify its support with the characteristic-zero support of
// the *same* Weyl character. Several characters over the same support
// must agree. Only the latter support is assigned a weighted diagram.
function supportDiagrams(data: ClassicalSpringerData, twisted: boolean) {
  const ordinary = typeDSpringerData(4, 0, false, twisted);
  const labels = data.series[0].localSystems;
  const target = ordinary.series[0].localSystems;
  return data.classes.map((_, i) => {
    const cells = new Set(labels.flatMap(([c], j) => (c === i ? [target[j][0]] : [])));
    if (cells.size !== 1) {
      throw new Error('Ambiguous D4 principal Springer support');
    }
    const [index] = cells;
    const c = ordinary.classes[index];
    return typeDWeightedDynkin(c.partition, c.name.endsWith('-'));
  });
}

/** Transport canonical ²D₄ by a permutation of its arms. The relative
 * axes stay in preferred order. Geometric supports use the input order,
 * retaining epsilon degeneracy in characteristic two. */
export function transportedD4(
  permutation: readonly number[],
  adjoint: boolean,
  characteristic: 0 | 2,
): TransportedSpringer {
  const key = [...permutation, Number(adjoint), characteristic].join();
  const prior = transported.get(key);
  if (prior !== undefined) {
    return prior;
  }
  const split = typeDSpringerData(4, characteristic, false);
  const original = split.classes;
  const source = typeDSpringerData(4, characteristic, adjoint, true);
  const diagrams = supportDiagrams(split, false);
  const toOriginal = supportDiagrams(source, true).map((diagram) => {
    const target = permutation.map((_, i) => diagram[permutation.indexOf(i)]);
    const index = diagrams.findIndex((d) => d.every((value, i) => value === target[i]));
    if (index < 0) {
      throw new Error('Missing D4 arm transport');
    }
    return index;
  });
  const targetToSource = source.classes
    .map((_, i) => i)
    .sort((a, b) => toOriginal[a] - toOriginal[b]);
  const sourceToTarget = Array<number>(targetToSource.length);
  for (const [target, index] of targetToSource.entries()) {
    sourceToTarget[index] = target;
  }
  const geometricClasses = Object.freeze(targetToSource.map((i) => original[toOriginal[i]]));
  const springer: ClassicalSpringerData = Object.freeze({
    classes: Object.freeze(
      targetToSource.map((index, i) =>
        Object.freeze({
          ...source.classes[index],
          partition: geometricClasses[i].partition,
          name: geometricClasses[i].name,
          ...(characteristic === 2 && { epsilonZeroParts: geometricClasses[i].epsilonZeroParts! }),
        }),
      ),
    ),
    series: Object.freeze(
      source.series.map((ss) =>
        Object.freeze({
          ...ss,
          localSystems: Object.freeze(
            ss.localSystems.map(([c, chi]) => Object.freeze([sourceToTarget[c], chi] as const)),
          ),
        }),
      ),
    ),
  });
  const result = Object.freeze({ springer, geometricClasses });
  transported.set(key, result);
  return result;
}
