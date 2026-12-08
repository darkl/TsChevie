import { multiply } from '../algebra/Matrix.js';
import { inversePermutation } from '../coxeter/WeylEnumeration.js';
import { descendComponents } from '../rootdata/semisimple/rational/ComponentDescent.js';
import type { RationalSemisimpleClasses } from '../rootdata/semisimple/rational/RationalSemisimpleClasses.js';
import type { RationalSemisimpleClass } from '../rootdata/semisimple/rational/RationalSemisimpleTypes.js';
import type { SemisimpleComponent } from '../rootdata/semisimple/geometric/SemisimpleTypes.js';
import type { TypeAClassParameter } from '../unipotent/UnipotentFamily.js';
import type { UnipotentClasses } from '../unipotent/green/UnipotentClasses.js';
import type { MixedComponentAction, MixedUnipotentClass } from './MixedClassTypes.js';

function parameterKey(parameters: readonly TypeAClassParameter[]): string {
  const blocks = parameters.map((parameter) => [
    [...parameter.rootIndices].sort((a, b) => a - b),
    parameter.partition,
  ]);
  blocks.sort((a, b) => JSON.stringify(a).localeCompare(JSON.stringify(b)));
  return JSON.stringify(blocks);
}

function rootedAction(
  uc: UnipotentClasses,
  rows: readonly MixedUnipotentClass[],
  component: SemisimpleComponent,
): readonly number[] {
  const parameters = uc.typeAClassParameters;
  if (parameters === undefined) {
    throw new RangeError(
      'The rational unipotent component action requires certified rooted class parameters',
    );
  }

  const bySupport = new Map<number, number>();
  for (const row of rows) {
    if (bySupport.has(row.geometricIndex)) {
      throw new RangeError(
        'The component action on multiple rational unipotent classes is not certified',
      );
    }
    bySupport.set(row.geometricIndex, row.index);
  }

  const positions = new Map(uc.group.simpleroots.map((root, i) => [root.join(','), i]));
  const rootAction = multiply(uc.group.simpleroots, component.matrix).map((root) => {
    const index = positions.get(root.join(','));
    if (index === undefined) {
      throw new Error('A semisimple component must preserve the connected positive base');
    }
    return index;
  });
  // Character rows use pullback: alpha_i*a=alpha_sigma(i). Under the left
  // action on classes, a rooted Jordan factor moves by sigma^-1. The complete
  // embedded tuple, rather than its flattened partition or name, identifies it.
  const inverse = inversePermutation(rootAction);
  const byParameter = new Map(parameters.map((tuple, i) => [parameterKey(tuple), i]));
  if (byParameter.size !== parameters.length) {
    throw new Error('Rooted class parameters must distinguish every geometric support');
  }

  return Object.freeze(
    rows.map((row) => {
      const moved = parameters[row.geometricIndex].map((parameter) => ({
        rootIndices: parameter.rootIndices.map((i) => inverse[i]),
        partition: parameter.partition,
      }));
      const support = byParameter.get(parameterKey(moved));
      const image = bySupport.get(support ?? -1);
      if (image === undefined) {
        throw new Error('A rational semisimple component must preserve stable unipotent supports');
      }
      return image;
    }),
  );
}

/** Enumerate A(s)^F and certify its action on connected rational unipotent labels. */
export function mixedComponentActions(
  owner: RationalSemisimpleClasses,
  selected: RationalSemisimpleClass,
  uc: UnipotentClasses,
  rows: readonly MixedUnipotentClass[],
): readonly MixedComponentAction[] {
  const descent = descendComponents(owner.centralizer, selected.connectedFrobenius);
  if (descent.fixedOrder !== selected.componentCentralizerOrder) {
    throw new Error('The rational component order changed under its abelian cocycle twist');
  }
  const fixed = descent.action.flatMap((image, i) => {
    if (image === i) {
      return [i];
    }
    return [];
  });
  return Object.freeze(
    fixed.map((componentIndex) => {
      const representative = owner.centralizer.componentRepresentatives[componentIndex];
      let permutation: readonly number[];
      if (fixed.length === 1 || rows.length <= 1) {
        permutation = Object.freeze(rows.map((row) => row.index));
      } else {
        permutation = rootedAction(uc, rows, representative);
      }
      if (new Set(permutation).size !== rows.length) {
        throw new Error('A component action must permute all connected rational classes');
      }
      return Object.freeze({ componentIndex, representative, permutation });
    }),
  );
}
