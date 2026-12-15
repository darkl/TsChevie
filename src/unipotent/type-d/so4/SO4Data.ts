// D2 symbols and Springer conventions follow MIT Chevie.jl Symbols.jl and weyld.jl.
// (C) Jean Michel, Frank Luebeck, Goetz Pfeiffer 1994-2001.
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import type { ClassicalFamilyData } from '../../classical/ClassicalFamily.js';
import type { ClassicalSpringerData } from '../../classical/springer/ClassicalSpringer.js';
import { productIndices, productName } from '../../products/ProductCombinatorics.js';
import { typeDFamilyData } from '../TypeDData.js';
import { typeDSpringerData } from '../TypeDSpringer.js';

/** Native A1 x A1 root-component tuples; these assert no lattice decomposition. */
export const so4RootTuples = productIndices([2, 2]);
const a1Names = ['11', '2'];
export const so4ClassNames: readonly string[] = Object.freeze(
  so4RootTuples.map((p) => p.map((i) => a1Names[i]).join(',')),
);
export const so4CharacterNames: readonly string[] = Object.freeze(
  so4RootTuples.map((p) => productName(p.map((i) => a1Names[i]))),
);

// In the D2 frame, s0 is the negative two-cycle and s1 the positive two-cycle.
// Native Weyl classes are 1,s1,s0,s0*s1. Their character axes are sign,
// the two periodic constituents (positive on s1 and s0), and trivial.
/** Native geometric supports mapped to the canonical D2 Springer list. */
export const so4ClassAxis = Object.freeze([0, 2, 3, 1]);

/** The pure coordinate swap is (identity, reflection) on the native pair of A1 axes. */
export const so4PositiveSwapRow =
  so4ClassAxis[so4RootTuples.findIndex(([a, b]) => a === 0 && b === 1)];
export const so4CharacterAxis: readonly number[] = Object.freeze([2, 0, 1, 3]);
const springerCache = new Map<boolean, ClassicalSpringerData>();
const valueCache = new WeakMap<ClassicalSpringerData, ClassicalFamilyData>();

/**
 * Transport rank-general D2 Springer data to native root-component class/character order.
 * Odd SO4 retains the regular C2 local system with central signs (-1,-1);
 * characteristic two removes that component and its nonprincipal series.
 * Jordan partitions and epsilon data remain the orthogonal vector-module parameters.
 */
export function splitSO4SpringerData(characteristic: number): ClassicalSpringerData {
  const even = characteristic === 2;
  const prior = springerCache.get(even);

  if (prior !== undefined) {
    return prior;
  }

  const raw = typeDSpringerData(2, characteristic, false);
  const inverse = Array<number>(so4ClassAxis.length);

  for (const [native, original] of so4ClassAxis.entries()) {
    inverse[original] = native;
  }

  const result: ClassicalSpringerData = Object.freeze({
    ...raw,
    classes: Object.freeze(
      so4ClassAxis.map((i, native) =>
        Object.freeze({ ...raw.classes[i], name: so4ClassNames[native] }),
      ),
    ),
    series: Object.freeze(
      raw.series.map((s) => {
        let order = s.localSystems.map((_, i) => i);

        if (s.defect === 0) {
          order = [...so4CharacterAxis];
        }

        return Object.freeze({
          ...s,
          localSystems: Object.freeze(
            order.map((i) => {
              const [c, a] = s.localSystems[i];
              return Object.freeze([inverse[c], a] as const);
            }),
          ),
        });
      }),
    ),
  });
  springerCache.set(even, result);
  return result;
}

/**
 * Native D2 inputs for the shared Green and ICC kernel, with no new factorization.
 * Character and class permutations act on their respective Weyl matrix axes;
 * gradedRegular is a class function and follows the class permutation.
 * The two-dimensional cuspidal Levi supplies the common q shift through the kernel.
 */
export function splitSO4ValueData(
  characteristic: number,
  springer: ClassicalSpringerData,
): ClassicalFamilyData {
  const prior = valueCache.get(springer);

  if (prior !== undefined) {
    return prior;
  }

  const raw = typeDFamilyData(
    2,
    characteristic,
    typeDSpringerData(2, characteristic, false),
    false,
  );
  const result: ClassicalFamilyData = Object.freeze({
    ...raw,
    springer,
    symbols: Object.freeze(so4CharacterAxis.map((i) => raw.symbols[i])),
    series: Object.freeze(
      raw.series.map((s, i) => {
        if (i !== 0) {
          return Object.freeze({ ...s, rowNames: Object.freeze(['cuspidal']) });
        }

        return Object.freeze({
          ...s,
          almostCharacterRows: Object.freeze(so4CharacterAxis.map((_, j) => j)),
          weyl: Object.freeze({
            order: s.weyl.order,
            classSizes: Object.freeze(so4ClassAxis.map((j) => s.weyl.classSizes[j])),
            gradedRegular: Object.freeze(so4ClassAxis.map((j) => s.weyl.gradedRegular[j])),
            characters: Object.freeze(
              so4CharacterAxis.map((j) =>
                Object.freeze(so4ClassAxis.map((k) => s.weyl.characters[j][k])),
              ),
            ),
          }),
          rowNames: so4ClassNames,
          rowBipartitions: Object.freeze(so4ClassAxis.map((j) => s.rowBipartitions[j])),
          rowDegeneracies: Object.freeze(so4ClassAxis.map((j) => s.rowDegeneracies?.[j] ?? null)),
        });
      }),
    ),
  });
  valueCache.set(springer, result);
  return result;
}
