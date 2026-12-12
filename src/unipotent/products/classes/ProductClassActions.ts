import { rowHermite } from '../../../algebra/IntegerLattice.js';
import { equalMatrices, transpose } from '../../../algebra/Matrix.js';
import type { RootDatum } from '../../../rootdata/RootDatum.js';
import {
  directFactorFrame,
  IntegralFactorizationError,
  type DirectFactor,
} from '../../../rootdata/DirectFactors.js';
import type { DirectFactorOrbit } from '../../../rootdata/DirectFactorOrbits.js';
import type { RootDatumCoset } from '../../../rootdata/RootDatumCoset.js';
import { ordinaryOrthogonalAmbient } from '../../type-d/OrthogonalClassActions.js';
import { isCoupledSO4 } from '../../type-d/so4/SO4Datum.js';
import { orthogonalVectorNode } from '../../type-d/TypeDClassFrames.js';
import type { FiniteField } from '../../FiniteField.js';
import { familyRationalClassPermutation } from '../../green/ClassProviders.js';
import type { UnipotentClasses } from '../../green/UnipotentClasses.js';
import { factorOrbitField } from '../FactorOrbitSubstitution.js';
import { productColumns } from './ProductColumns.js';

// Field powers preserve Jordan partitions in connected-center type A.
// In an odd-field vector SO they preserve square classes of the forms on
// odd Jordan multiplicities. The graph action still acts on orientations.
function labelModel(group: RootDatum, field: FiniteField) {
  if (
    group.components.length === 1 &&
    group.components[0].type === 'A' &&
    group.rootLattice.quotient.torsion.length === 0
  ) {
    return 'partition';
  }
  if (
    field.characteristic !== 2 &&
    (isCoupledSO4(group) || orthogonalVectorNode(group) !== undefined)
  ) {
    return 'vector';
  }
  return undefined;
}

/**
 * A root pullback sigma sends an output representative B to phi^k(C)
 * on a possibly different input cycle. Read that input back on C through
 * the remaining d-k steps. Commutation determines all other copies.
 * One more turn is the input return Frobenius, fixing its rational tuple.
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

  const copies = new Map<number, { orbit: number; step: number }>();
  for (const [orbit, entry] of orbits.entries()) {
    for (const [step, copy] of entry.rootCycle.entries()) {
      for (const root of copy) {
        copies.set(root, { orbit, step });
      }
    }
  }

  const adjusted = [...permutation];
  for (const orbit of orbits) {
    const roots = orbit.rootIndices;
    if (roots.length === 0) {
      continue;
    }

    const image = copies.get(permutation[roots[0]]);
    if (image === undefined) {
      return undefined;
    }

    const source = orbits[image.orbit];
    const copy = source.rootCycle[image.step];
    if (
      source.extensionDegree !== orbit.extensionDegree ||
      copy.length !== roots.length ||
      roots.some((r) => !copy.includes(permutation[r]))
    ) {
      return undefined;
    }
    if (image.step === 0) {
      continue;
    }
    if (labelModel(factors[image.orbit].group, field) === undefined) {
      return undefined;
    }

    // frobeniusRoot uses inverse powers of the pullback phi.
    for (const block of orbit.rootCycle) {
      for (const root of block) {
        adjusted[root] = coset.frobeniusRoot(
          permutation[root],
          image.step - source.extensionDegree,
        );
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

// Simple-coroot pairings give the image of X in the weight lattice.
// Compare that lattice in the provider's canonical diagram order. This
// removes the ambient basis but still distinguishes D4's three arm choices.
function vectorFrame(classes: UnipotentClasses) {
  const group = classes.group;
  const roots = group.components.flatMap((component) => component.indices);
  const weights = rowHermite(transpose(roots.map((r) => group.simplecoroots[r])), roots.length);
  const action = roots.map((r) => roots.indexOf(classes.coset?.phi[r] ?? r));
  return { roots, weights, action };
}

/**
 * Send source columns to target columns using the pullback on their simple
 * bases. An isomorphism of return diagrams must preserve the pairings and
 * intertwine the full return action, even for equal ranks and column counts.
 */
function exchangedColumns(
  source: UnipotentClasses,
  target: UnipotentClasses,
  pullback: readonly number[],
  field: FiniteField,
  ambient: RootDatum,
): readonly number[] | undefined {
  const model = labelModel(source.group, field);
  if (model === undefined || model !== labelModel(target.group, field)) {
    return undefined;
  }
  for (const [i, image] of pullback.entries()) {
    const returned = target.coset?.phi[i] ?? i;
    if (
      pullback[returned] !== (source.coset?.phi[image] ?? image) ||
      pullback.some((r, j) => source.group.cartan[image][r] !== target.group.cartan[i][j])
    ) {
      return undefined;
    }
  }

  if (model === 'partition') {
    // Inversion, duality and field powers all preserve Jordan sizes. Use
    // the actual rational column order on each side, including unitary forms.
    const columns = target.rationalClassesAt(field.q);
    const byPartition = new Map(
      columns.map(([c], i) => [target.classes[c].partition.join(','), i]),
    );
    const indices: number[] = [];
    for (const [c] of source.rationalClassesAt(field.q)) {
      const index = byPartition.get(source.classes[c].partition.join(','));
      if (index === undefined) {
        return undefined;
      }
      indices.push(index);
    }
    return indices;
  }

  // Identifying the two canonical vector frames aligns the rational
  // labels. Apply the residual graph action in the target's actual basis.
  if (!ordinaryOrthogonalAmbient(ambient)) {
    return undefined;
  }
  const input = vectorFrame(source);
  const output = vectorFrame(target);
  if (
    !equalMatrices(input.weights, output.weights) ||
    input.action.some((r, i) => r !== output.action[i])
  ) {
    return undefined;
  }

  const graph = pullback.map((r) => output.roots[input.roots.indexOf(r)]);
  return familyRationalClassPermutation(target, graph, field, ambient);
}

interface FactorPullback {
  readonly source: number;
  readonly columns: readonly number[];
}

/**
 * Compose one supplied component action on certified independent factors.
 * Each output reads its input factor via the root pullback, then transports
 * that input's rational column forward. Keep the geometric/component ordering
 * used by the Green table, even when several labels share a support.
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
  const actions: FactorPullback[] = [];
  for (const [i, factor] of factors.entries()) {
    const roots = embeddings[i].rootIndices;
    let source = i;
    if (roots.length !== 0) {
      source = embeddings.findIndex((e) => e.rootIndices.includes(rootPermutation[roots[0]]));
    }
    if (source < 0 || fields[source].q !== fields[i].q) {
      return undefined;
    }

    const inputs = embeddings[source].rootIndices;
    const local = roots.map((root) => inputs.indexOf(rootPermutation[root]));
    if (inputs.length !== roots.length || local.some((image) => image < 0)) {
      return undefined;
    }

    let permutation: readonly number[] | undefined;
    if (source === i) {
      permutation = familyRationalClassPermutation(
        factor,
        local,
        fields[i],
        ambientFactor(group, roots, ambient),
      );
    } else {
      permutation = exchangedColumns(factors[source], factor, local, fields[i], ambient);
    }

    if (permutation === undefined) {
      return undefined;
    }
    actions.push({ source, columns: permutation });
  }

  const columns = productColumns(
    factors,
    factors.map((factor, i) => factor.rationalClassesAt(fields[i].q)),
  );
  const byTuple = new Map(columns.map((column, i) => [JSON.stringify(column.factors), i]));
  return Object.freeze(
    columns.map((column) => {
      const tuple = actions.map((action) => action.columns[column.factors[action.source]]);
      const image = byTuple.get(JSON.stringify(tuple));
      if (image === undefined) {
        throw new Error('A product component must preserve its rational class columns');
      }
      return image;
    }),
  );
}
