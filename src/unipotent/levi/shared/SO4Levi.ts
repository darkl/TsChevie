import type { LaurentPolynomial } from '../../../algebra/LaurentPolynomial.js';
import type { RootDatum } from '../../../rootdata/RootDatum.js';
import type { RootDatumCoset } from '../../../rootdata/RootDatumCoset.js';
import { rootdatum } from '../../../rootdata/RootDatumConstructors.js';
import { splitSO4CharacterProvider } from '../../type-d/so4/SO4Characters.js';
import { typeAHarishChandraData } from '../harish-chandra/TypeAHarishChandra.js';
import type { HarishChandraData } from '../harish-chandra/HarishChandraTypes.js';
import { typeALusztigData } from '../lusztig/TypeALusztig.js';
import type { LusztigData } from '../lusztig/LusztigTypes.js';
import { tensorLeviData, type LeviFactorData, type LeviTensorData } from './LeviTensor.js';

/**
 * SO4 has the ordinary A1 x A1 unipotent-character tensor basis, while its
 * diagonal central quotient couples the integral lattices. Use the shared
 * rank-general type-A maps as character models only. The SO4 catalog fixes
 * native ambient order; the tensor assembler cuts paired Levi rows and full
 * wF from the original input, including any central torus action.
 */
function so4LeviData<T extends LeviFactorData>(
  group: RootDatum,
  roots: readonly number[],
  word: readonly number[],
  coset: RootDatumCoset | undefined,
  create: (model: RootDatum, selected: readonly number[], word: readonly number[]) => T,
  index: (data: T) => LaurentPolynomial,
): LeviTensorData {
  const catalog = splitSO4CharacterProvider(group, coset);
  const parts = group.components.map((component) => {
    const root = component.indices[0];
    const selected: number[] = [];

    if (roots.includes(root)) {
      selected.push(0);
    }

    const twist = word.filter((r) => r === root).map(() => 0);
    const data = create(rootdatum('sl', 2), selected, twist);
    return { rootIndices: component.indices, data, degreeIndex: index(data) };
  });
  const data = tensorLeviData(group, roots, word, parts, coset);
  return Object.freeze({ ...data, groupCharacters: catalog.characters });
}

/** Standard SO4 Levi maps in the native character basis and the caller's coupled lattice. */
export function so4HarishChandraData(
  group: RootDatum,
  roots: readonly number[],
  coset?: RootDatumCoset,
): HarishChandraData {
  const data = so4LeviData(
    group,
    roots,
    [],
    coset,
    (model, selected) => typeAHarishChandraData(model, selected),
    (factor) => factor.parabolicIndex,
  );
  return Object.freeze({ ...data, parabolicIndex: data.degreeIndex });
}

/** Rational SO4 Levi maps, with the full integral normalized wF retained on the actual Levi. */
export function so4LusztigData(
  group: RootDatum,
  roots: readonly number[],
  word: readonly number[],
  coset?: RootDatumCoset,
): LusztigData {
  return so4LeviData(group, roots, word, coset, typeALusztigData, (factor) => factor.degreeIndex);
}
