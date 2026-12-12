// Tensor products and Springer normalizations follow Chevie.jl src/Ucl.jl (MIT).
// Copyright (c) 2025 Jean Michel and contributors; see LICENSES/Chevie.jl.txt.
import { IntegerLattice } from '../../../algebra/IntegerLattice.js';
import { safeNumber } from '../../../algebra/Rational.js';
import type { ComponentFrobenius, UnipotentClass } from '../../UnipotentFamily.js';
import { productIndex, productIndices, productName } from '../ProductCombinatorics.js';

function invariants(values: readonly number[]): readonly number[] {
  if (values.length === 0) {
    return Object.freeze([] as number[]);
  }

  const relation = values.map((v, i) => values.map((_, j) => (i === j ? v : 0)));
  return Object.freeze(new IntegerLattice(relation).quotient.torsion.map(safeNumber));
}

/** Width of the full geometric character basis, even when only some rows descend. */
export function componentCharacterCount(c: UnipotentClass): number {
  const count = c.componentCharacterNames?.length;

  if (count === undefined) {
    throw new RangeError(
      'Product local-system metadata requires factor component-character indices',
    );
  }

  return count;
}

/**
 * Width in the rational component basis. A zero width marks a geometric support
 * outside the fixed locus. A missing basis may still be inferred from columns.
 */
export function componentBasisSize(c: UnipotentClass): number | undefined {
  return (
    c.rationalComponentBasisSize ??
    c.componentFrobenius?.twistedClassNames.length ??
    c.componentClassNames?.length
  );
}

function tensorLabels(
  bases: readonly (readonly string[])[],
  indices: readonly (readonly number[])[] = productIndices(bases.map((basis) => basis.length)),
): readonly string[] {
  return Object.freeze(
    indices.map((tuple) => productName(tuple.map((index, i) => bases[i][index]))),
  );
}

// Fixed characters enumerate a subset of the rows. Their indices must still
// refer to the full geometric tensor basis, just like the two permutations.
function tensorIndices(
  bases: readonly number[],
  maps: readonly (readonly number[] | undefined)[],
): readonly number[] {
  const lengths = bases.map((width, i) => maps[i]?.length ?? width);
  return Object.freeze(
    productIndices(lengths).map((tuple) =>
      productIndex(
        tuple.map((index, i) => maps[i]?.[index] ?? index),
        bases,
      ),
    ),
  );
}

function componentAction(classes: readonly UnipotentClass[]): ComponentFrobenius | undefined {
  if (!classes.some((c) => c.componentFrobenius !== undefined)) {
    return undefined;
  }

  // A missing action certifies a fixed factor only for a trivial component group.
  if (
    !classes.every(
      (c) =>
        c.componentClassNames !== undefined &&
        c.componentCharacterNames !== undefined &&
        (c.componentFrobenius !== undefined || c.componentGroupOrder === 1),
    )
  ) {
    return undefined;
  }

  const classLengths = classes.map((c) => c.componentClassNames!.length);
  const charLengths = classes.map(componentCharacterCount);
  const sizes = classes.map((c) => c.componentFrobenius?.twistedClassSizes);
  if (
    sizes.some(
      (size, i) => size === undefined && classes[i].componentGroupOrder !== classLengths[i],
    )
  ) {
    return undefined;
  }

  const twisted = classes.map(
    (c) => c.componentFrobenius?.twistedClassNames ?? c.componentClassNames!,
  );
  const rows = productIndices(twisted.map((t) => t.length));
  return Object.freeze({
    classPermutation: tensorIndices(
      classLengths,
      classes.map((c) => c.componentFrobenius?.classPermutation),
    ),
    characterPermutation: tensorIndices(
      charLengths,
      classes.map((c) => c.componentFrobenius?.characterPermutation),
    ),
    stableCharacterIndices: tensorIndices(
      charLengths,
      classes.map((c) => c.componentFrobenius?.stableCharacterIndices),
    ),
    twistedClassNames: tensorLabels(twisted, rows),
    twistedClassSizes: Object.freeze(
      rows.map((a) => a.reduce((n, v, i) => n * (sizes[i]?.[v] ?? 1), 1)),
    ),
  });
}

/** Assemble one geometric support from the selected factor records without consulting value tables. */
export function productGeometricClass(
  tuple: readonly number[],
  classes: readonly UnipotentClass[],
): UnipotentClass {
  const order = classes.reduce((n, c) => n * c.componentGroupOrder, 1);

  if (!Number.isSafeInteger(order)) {
    throw new RangeError('Product component-group order exceeds safe integer precision');
  }

  let record: UnipotentClass = {
    name: classes.map((c) => c.name).join(','),
    partition: Object.freeze([] as number[]),
    factorClassIndices: tuple,
    dimension: classes.reduce((n, c) => n + c.dimension, 0),
    dimBu: classes.reduce((n, c) => n + c.dimBu, 0),
    componentGroupOrder: order,
  };

  if (classes.some((c) => c.rationalComponentBasisSize !== undefined)) {
    const width = classes.reduce((n, c) => {
      const size = componentBasisSize(c);
      if (size === undefined) {
        throw new RangeError('Product norm-component columns require component basis sizes');
      }
      return n * size;
    }, 1);
    record = { ...record, rationalComponentBasisSize: width };
  }

  if (classes.every((c) => c.componentClassNames !== undefined)) {
    record = {
      ...record,
      componentClassNames: tensorLabels(classes.map((c) => c.componentClassNames!)),
    };
  }

  if (classes.every((c) => c.componentCharacterNames !== undefined)) {
    record = {
      ...record,
      componentCharacterNames: tensorLabels(classes.map((c) => c.componentCharacterNames!)),
    };
  }

  if (classes.every((c) => c.componentGroupIsAbelian !== undefined)) {
    record = {
      ...record,
      componentGroupIsAbelian: classes.every((c) => c.componentGroupIsAbelian === true),
    };
  }

  if (classes.every((c) => c.componentGroupInvariantFactors !== undefined)) {
    record = {
      ...record,
      componentGroupInvariantFactors: invariants(
        classes.flatMap((c) => [...c.componentGroupInvariantFactors!]),
      ),
    };
  }

  if (classes.every((c) => c.componentGroupCenterInvariantFactors !== undefined)) {
    record = {
      ...record,
      componentGroupCenterInvariantFactors: invariants(
        classes.flatMap((c) => [...c.componentGroupCenterInvariantFactors!]),
      ),
    };
  }

  const componentFrobenius = componentAction(classes);
  if (componentFrobenius !== undefined) {
    record = { ...record, componentFrobenius };
  }

  return Object.freeze(record);
}
