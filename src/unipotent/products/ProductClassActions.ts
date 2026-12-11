import type { RootDatum } from '../../rootdata/RootDatum.js';
import {
  directFactorFrame,
  IntegralFactorizationError,
  type DirectFactor,
} from '../../rootdata/DirectFactors.js';
import type { DirectFactorOrbit } from '../../rootdata/DirectFactorOrbits.js';
import type { RootDatumCoset } from '../../rootdata/RootDatumCoset.js';
import { isCoupledSO4 } from '../type-d/so4/SO4Datum.js';
import { orthogonalVectorNode } from '../type-d/TypeDClassFrames.js';
import type { FiniteField } from '../FiniteField.js';
import { familyRationalClassPermutation } from '../green/ClassProviders.js';
import type { UnipotentClasses } from '../green/UnipotentClasses.js';
import { factorOrbitField } from './FactorOrbitSubstitution.js';
import { productColumns } from './ProductColumns.js';

/**
 * If sigma(B) = phi^k(B) in a d-cycle, the fixed tuple can be read back
 * on B by composing with F^(d-k). Commutation determines the other copies.
 * A full extra turn is return Frobenius, which fixes the rational tuple.
 * An intermediate field power preserves Jordan sizes and, for odd-field
 * isometries, each square class of the forms on odd Jordan multiplicities.
 * Only the graph part can interchange the two very-even orientations.
 */
export function returnClassAction(
  orbits: readonly DirectFactorOrbit[],
  factors: readonly UnipotentClasses[],
  coset: RootDatumCoset,
  permutation: readonly number[],
  field: FiniteField,
): readonly number[] | undefined {
  const phi = coset.phi;
  if (permutation.some((image, i) => permutation[phi[i]] !== phi[image])) {
    return undefined;
  }
  const adjusted = [...permutation];
  for (const [i, orbit] of orbits.entries()) {
    const roots = orbit.rootIndices;
    if (roots.length === 0) {
      continue;
    }
    const k = orbit.rootCycle.findIndex((copy) => copy.includes(permutation[roots[0]]));
    if (k < 0 || roots.some((r) => !orbit.rootCycle[k].includes(permutation[r]))) {
      return undefined;
    }
    if (k === 0) {
      continue;
    }
    const group = factors[i].group;
    const partitions =
      group.components.length === 1 &&
      group.components[0].type === 'A' &&
      group.rootLattice.quotient.torsion.length === 0;
    const vector =
      field.characteristic !== 2 &&
      (isCoupledSO4(group) || orthogonalVectorNode(group) !== undefined);
    if (!partitions && !vector) {
      return undefined;
    }
    // frobeniusRoot uses inverse powers of the pullback phi.
    for (const copy of orbit.rootCycle) {
      for (const root of copy) {
        adjusted[root] = coset.frobeniusRoot(permutation[root], k - orbit.extensionDegree);
      }
    }
  }
  return adjusted;
}

// An isometry certificate belongs to the ambient factor containing these
// paired roots. A second, projective factor supplies no such certificate.
function ambientFactor(group: RootDatum, roots: readonly number[], ambient: RootDatum): RootDatum {
  if (ambient.components.length === 1 || group.rank !== ambient.rank || roots.length === 0) {
    return ambient;
  }
  const images = roots.map((r) =>
    ambient.roots.findIndex(
      (root, j) =>
        root.every((x, k) => x === group.simpleroots[r][k]) &&
        ambient.coroots[j].every((x, k) => x === group.simplecoroots[r][k]),
    ),
  );
  if (images.includes(-1)) {
    return ambient;
  }
  try {
    const frame = directFactorFrame(ambient);
    return (
      frame.factors.find((f) =>
        images.every((i) =>
          ambient.rootdec[i].every(
            (coefficient, j) => coefficient === 0 || f.rootIndices.includes(j),
          ),
        ),
      )?.input ?? ambient
    );
  } catch (error) {
    if (error instanceof IntegralFactorizationError) {
      return ambient;
    }
    throw error;
  }
}

/**
 * Compose one supplied component action on certified independent factors.
 * Restrict the same action to every representative and use each return
 * field q^d for both its permutation and its rational columns. Each image
 * must lie in the original embedded factor after transport along its orbit.
 */
export function productClassPermutation(
  group: RootDatum,
  factors: readonly UnipotentClasses[],
  embeddings: readonly DirectFactor[],
  degrees: readonly number[],
  rootPermutation: readonly number[],
  field: FiniteField,
  ambient: RootDatum,
): readonly number[] | undefined {
  const fields = factors.map((_, i) => factorOrbitField(field, degrees[i] ?? 1));
  const permutations: (readonly number[])[] = [];
  for (const [i, factor] of factors.entries()) {
    const roots = embeddings[i].rootIndices;
    const local = roots.map((root) => roots.indexOf(rootPermutation[root]));
    if (local.some((image) => image < 0)) {
      return undefined;
    }
    const permutation = familyRationalClassPermutation(
      factor,
      local,
      fields[i],
      ambientFactor(group, roots, ambient),
    );
    if (permutation === undefined) {
      return undefined;
    }
    permutations.push(permutation);
  }

  const columns = productColumns(
    factors,
    factors.map((factor, i) => factor.rationalClassesAt(fields[i].q)),
  );
  const byTuple = new Map(columns.map((column, i) => [JSON.stringify(column.factors), i]));
  return Object.freeze(
    columns.map((column) => {
      const tuple = column.factors.map((row, i) => permutations[i][row]);
      const image = byTuple.get(JSON.stringify(tuple));
      if (image === undefined) {
        throw new Error('A product component must preserve its rational class columns');
      }
      return image;
    }),
  );
}
