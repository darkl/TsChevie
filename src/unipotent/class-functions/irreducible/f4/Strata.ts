import { characteristicPolynomial } from '../../../../algebra/CharacteristicPolynomial.js';
import { smithNormalForm } from '../../../../algebra/IntegerLattice.js';
import type { LaurentPolynomial } from '../../../../algebra/LaurentPolynomial.js';
import {
  freezeMatrix,
  integerInverse,
  multiply,
  rowTimes,
  toNumbers,
  type Matrix,
} from '../../../../algebra/Matrix.js';
import { RationalLaurentPolynomial } from '../../../../algebra/RationalLaurentPolynomial.js';
import {
  enumerateWeylGroup,
  inversePermutation,
  type EnumeratedWeylElement,
} from '../../../../coxeter/WeylEnumeration.js';
import type { RootDatum } from '../../../../rootdata/RootDatum.js';
import { rootdatum } from '../../../../rootdata/RootDatumConstructors.js';
import { subspets, type RootDatumSubcoset } from '../../../../rootdata/RootDatumSubcoset.js';
import { rootSubsystem } from '../../../../rootdata/RootSubsystem.js';
import { embeddedTwistings } from '../../../../rootdata/Twistings.js';
import { wordPermutation } from '../../../../rootdata/semisimple/geometric/SemisimpleWeyl.js';
import { connectedOrderPolynomial } from '../../../../rootdata/semisimple/rational/ReductiveOrder.js';

interface Flat {
  readonly mask: number;
  readonly base: readonly number[];
  readonly basis: Matrix;
  readonly inverse: Matrix;
  readonly torsion: number;
}

interface CentreReturn {
  readonly free: Matrix;
  readonly shift: readonly number[];
  readonly scalar: number;
  readonly torsion: number;
  readonly order: LaurentPolynomial;
}

interface ClosedCount {
  readonly action: CentreReturn;
  readonly supersets: readonly number[];
}

/** The same alcove face in the ordinary or reversed dual pinning. */
export interface F4Embedding {
  /** Embedded base and rational twist word. Unique within this side of the catalog. */
  readonly id: string;
  /** Geometric root type. A tilde indicates a short-root component of type A. */
  readonly type: string;
  /** Simple-root lengths in centralizer.simpleRootIndices order on this side. */
  readonly lengths: readonly ('long' | 'short')[];
  /** Embedded connected centralizer with its full unscaled return F and diagram action phi. */
  readonly centralizer: RootDatumSubcoset;
  /** Normalizer modulo the local Weyl group, acting on ambient columns. Frobenius acts by conjugation by F. */
  readonly relativeWeyl: readonly Matrix[];
  /** Permutation of relativeWeyl induced by F w F⁻¹ on point columns. */
  readonly relativeFrobenius: readonly number[];
  /** Elements of relativeWeyl commuting with F. Identify their images modulo integral translations. */
  readonly actions: readonly Matrix[];
  /** Each of these positive ambient roots must pair nonintegrally with the chart point. */
  readonly exclusions: Matrix;
  /** Smith basis of the vanishing equations. Its final free columns span the connected centre. */
  readonly basis: Matrix;
}

/** A rational type before removal of components absent in the chosen characteristic. */
export interface F4Stratum {
  readonly column: F4Embedding;
  readonly row: F4Embedding;
  readonly action: CentreReturn;
  readonly centralizerOrder: LaurentPolynomial;
  readonly counts: readonly ClosedCount[];
}

function flat(mask: number, base: readonly number[], roots: Matrix): Flat {
  const smith = smithNormalForm(
    base.map((i) => roots[i]),
    roots[0].length,
  );
  const basis = toNumbers(smith.right);
  const rank = base.length;
  let torsion = 1;
  if (rank > 0) {
    torsion = Number(smith.diagonal[rank - 1][rank - 1]);
  }
  if (smith.diagonal.slice(0, rank - 1).some((r, i) => r[i] !== 1n) || 12 % torsion !== 0) {
    throw new Error('Unexpected component group of a split F4 root subsystem');
  }
  return { mask, base, basis, inverse: integerInverse(basis), torsion };
}

// The root permutation lists positive roots followed by their negatives.
// Encode each unoriented root pair by the same bit in both calculations.
function rootBit(permutation: readonly number[], index: number) {
  const positiveCount = permutation.length / 2;
  return 1 << permutation[index] % positiveCount;
}

// All possible vanishing sets are Weyl translates of faces of the closed fundamental alcove.
function alcove(group: RootDatum, elements: readonly EnumeratedWeylElement[]) {
  const heights = group.rootdec.slice(0, group.N).map((r) => r.reduce((s, x) => s + x, 0));
  const nodes = [0, 1, 2, 3, heights.indexOf(Math.max(...heights))];
  const flats = new Map<number, Flat>();
  const representatives: Flat[] = [];
  for (let face = 0; face < (1 << nodes.length) - 1; face++) {
    const subsystem = rootSubsystem(
      group,
      nodes.filter((_, i) => (face & (1 << i)) !== 0),
    );
    const mask = (permutation: readonly number[]) =>
      subsystem.rootInclusion.reduce((s, i) => s | rootBit(permutation, i), 0);
    const key = mask(elements[0].permutation);
    if (flats.has(key)) {
      continue;
    }
    for (const { permutation } of elements) {
      const image = mask(permutation);
      if (!flats.has(image)) {
        const base = subsystem.simpleRootIndices.map((i) => permutation[i]);
        flats.set(image, flat(image, base, group.roots));
      }
    }
    representatives.push(flats.get(key)!);
  }
  // Strict supersets have strictly larger masks.
  return { representatives, flats: [...flats.values()].sort((a, b) => b.mask - a.mask) };
}

// In Smith coordinates F has lower blocks B,D. The last constrained
// coordinate generates the cyclic component group, even when B is nonzero.
function restrict(f: Flat, F: Matrix): CentreReturn {
  const r = f.base.length;
  const action = multiply(multiply(f.inverse, F), f.basis);
  const free = freezeMatrix(action.slice(r).map((row) => row.slice(r)));
  const shift = Object.freeze(action.slice(r).map((row) => row[r - 1] ?? 0));
  return {
    free,
    shift,
    scalar: action[r - 1]?.[r - 1] ?? 1,
    torsion: f.torsion,
    order: characteristicPolynomial(free),
  };
}

function inclusionCounts(base: Flat, flats: readonly Flat[], F: Matrix, p: readonly number[]) {
  const stable = flats.filter(
    (f) =>
      (f.mask & base.mask) === base.mask && f.base.every((i) => (f.mask & rootBit(p, i)) !== 0),
  );
  return stable.map((f, i) => ({
    action: restrict(f, F),
    supersets: stable.slice(0, i).flatMap((h, j) => ((h.mask & f.mask) === f.mask ? [j] : [])),
  }));
}

/** Components fixed by qF, in Smith order, including the identity component. */
export function fixedMarks(action: CentreReturn, residue: number): number[] {
  const marks: number[] = [];
  for (let j = 0; j < action.torsion; j++) {
    if (((residue * action.scalar - 1) * j) % action.torsion === 0) {
      marks.push(j);
    }
  }
  return marks;
}

/** Remove the larger stable root systems, then take free rational Weyl orbits. */
export function multiplicity(stratum: F4Stratum, residue: number): RationalLaurentPolynomial {
  const exact: LaurentPolynomial[] = [];
  for (const { action, supersets } of stratum.counts) {
    const closed = action.order.mul(fixedMarks(action, residue).length);
    exact.push(supersets.reduce((count, i) => count.sub(exact[i]), closed));
  }
  return new RationalLaurentPolynomial(exact[exact.length - 1], stratum.column.actions.length);
}

// The two pinnings have different indices for the same long-root orbit.
// Compute the length and exclusion data once, independently of the field branch.
function describe(centralizer: RootDatumSubcoset, longRoots: ReadonlySet<number>) {
  const ambient = centralizer.parent.W;
  const roots = ambient.roots.slice(0, ambient.N);
  const exclusions = freezeMatrix(roots.filter((_, i) => !centralizer.rootInclusion.includes(i)));
  const lengths = Object.freeze(
    centralizer.simpleRootIndices.map((i) => (longRoots.has(i) ? 'long' : 'short')),
  );
  const components = centralizer.W.components.map((c) => {
    let prefix = '';
    if (c.type === 'A' && lengths[c.indices[0]] === 'short') {
      prefix = '~';
    }
    return prefix + c.type + c.indices.length;
  });
  const type = components.join('+') || 'T';
  const base = centralizer.simpleRootIndices.join('.') || 'T';
  const word = centralizer.twistWord.map((i) => 's' + i).join('');
  const id = base + ':' + (word || '1');
  return { centralizer, id, type, lengths, exclusions };
}

function build() {
  const group = rootdatum('F4'),
    dual = group.dual();
  const order = connectedOrderPolynomial(subspets(group, [0, 1, 2, 3]));
  const elements = enumerateWeylGroup(group).elements;
  const { representatives, flats } = alcove(group, elements);

  // Duality reverses the diagram. S is integral unimodular since det(C)=1.
  // The two outputs stay in paired ambient bases, including central directions.
  const S = [...dual.simpleroots].reverse(),
    inverse = integerInverse(S);
  const dualIndex = group.roots.map((r) => {
    const v = rowTimes(r, S);
    return dual.roots.findIndex((x) => x.every((a, j) => a === v[j]));
  });
  const longRoots = new Set(elements.map(({ permutation }) => permutation[0]));
  const dualLongRoots = new Set([...longRoots].map((i) => dualIndex[i]));
  const matrices = elements.map(({ permutation }) =>
    freezeMatrix(permutation.slice(0, group.rank).map((i) => group.roots[i])),
  );
  const dualMatrices = matrices.map((m) => freezeMatrix(multiply(multiply(inverse, m), S)));

  const strata: F4Stratum[] = [];
  for (const face of representatives) {
    const complement = elements.flatMap(({ permutation }, j) =>
      face.base.every((i) => face.base.includes(permutation[i])) ? [j] : [],
    );
    const position = new Map(complement.map((j, i) => [elements[j].permutation.join(), i]));
    const relativeWeyl = Object.freeze(complement.map((i) => matrices[i]));
    const dualWeyl = Object.freeze(complement.map((i) => dualMatrices[i]));
    const dualBase = face.base.map((i) => dualIndex[i]);
    const dualBasis = freezeMatrix(multiply(inverse, face.basis));
    const basis = freezeMatrix(face.basis);

    for (const centralizer of embeddedTwistings(group, face.base)) {
      const p = wordPermutation(group, centralizer.twistWord);
      const back = inversePermutation(p);
      // Character permutations act on rows. Reading from left to right
      // gives F w F^-1 on the ambient point columns.
      const relativeFrobenius = Object.freeze(
        complement.map((j) => {
          const w = elements[j].permutation;
          return position.get(p.map((i) => back[w[i]]).join())!;
        }),
      );
      const rational = complement.filter((_, i) => relativeFrobenius[i] === i);
      const other = subspets(
        dual,
        dualBase,
        centralizer.twistWord.map((i) => group.rank - 1 - i),
      );
      const counts = inclusionCounts(face, flats, centralizer.F, p);
      strata.push({
        column: {
          ...describe(centralizer, longRoots),
          basis,
          relativeWeyl,
          relativeFrobenius,
          actions: Object.freeze(rational.map((i) => matrices[i])),
        },
        row: {
          ...describe(other, dualLongRoots),
          basis: dualBasis,
          relativeWeyl: dualWeyl,
          relativeFrobenius,
          actions: Object.freeze(rational.map((i) => dualMatrices[i])),
        },
        action: counts[counts.length - 1].action,
        centralizerOrder: connectedOrderPolynomial(centralizer),
        counts,
      });
    }
  }
  return { group, dual, order, strata, elements, matrices };
}

let cached: ReturnType<typeof build> | undefined;

/** Lazily share the field-independent embedded root systems and rational actions. */
export function splitF4Geometry(): ReturnType<typeof build> {
  cached ??= build();
  return cached;
}
