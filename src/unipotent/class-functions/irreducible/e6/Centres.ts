import { characteristicPolynomial } from '../../../../algebra/CharacteristicPolynomial.js';
import { smithNormalForm } from '../../../../algebra/IntegerLattice.js';
import { type LaurentPolynomial as Poly } from '../../../../algebra/LaurentPolynomial.js';
import {
  freezeMatrix,
  integerInverse,
  multiply,
  toNumbers,
  type Matrix,
} from '../../../../algebra/Matrix.js';
import { e6Weyl, preserves, type E6Flat, type E6Return } from './Weyl.js';

/** Smith coordinates of a fixed centre. The constrained coordinates precede the free ones. */
export interface E6Centre {
  readonly basis: Matrix;
  readonly inverse: Matrix;
  readonly rank: number;
  readonly torsion: readonly { index: number; divisor: number }[];
}
const residues = [1, 2, 3, 4, 5];
const centres = new WeakMap<E6Flat, Map<number, E6Centre>>();

// For a cyclic stabilizer impose (B-I)y integral, in addition to the
// vanishing roots. Work in the given lattice even at the isolated vertex.
function centre(flat: E6Flat, selector: number) {
  let bucket = centres.get(flat);
  if (bucket === undefined) {
    bucket = new Map<number, E6Centre>();
    centres.set(flat, bucket);
  }
  const existing = bucket.get(selector);
  if (existing !== undefined) {
    return existing;
  }
  const { group, matrix } = e6Weyl();
  let roots = group.roots;
  if (selector < 0) {
    roots = group.coroots;
  }
  const equations = flat.base.map((i) => roots[i]);
  if (selector > 0 || selector < -1) {
    // Negative selectors below -1 pull the adjoint fixed locus back
    // along the Cartan isogeny. A translating Weyl element may move
    // the lift by a central point, so impose (g-I)K, not g_sc-I.
    let action: Matrix;
    if (selector < -1) {
      action = matrix(-selector - 1);
    } else {
      action = matrix(selector);
    }
    const extra = action.map((row, i) => row.map((a, j) => a - Number(i === j)));
    if (selector < -1) {
      equations.push(...multiply(extra, group.cartan));
    } else {
      equations.push(...extra);
    }
  }
  const result = smithCentre(equations, 6);
  bucket.set(selector, result);
  return result;
}

/** Smith frame for a fixed centre with component exponent dividing twelve. */
export function smithCentre(equations: Matrix, dimension: number): E6Centre {
  const { right, rank, diagonal } = smithNormalForm(equations, dimension);
  const basis = freezeMatrix(toNumbers(right));
  const torsion: { index: number; divisor: number }[] = [];
  for (let i = 0; i < rank; i++) {
    const divisor = Number(diagonal[i][i]);
    if (12 % divisor !== 0) {
      throw new Error('Unexpected fixed centre Smith divisor ' + divisor);
    }
    if (divisor > 1) {
      torsion.push({ index: i, divisor });
    }
  }
  return { rank, basis, inverse: freezeMatrix(integerInverse(basis)), torsion };
}

/** Restrict a finite return to all Smith coordinates, retaining its translation on free directions. */
export function centreAction(c: E6Centre, F: Matrix): Matrix {
  return multiply(multiply(c.inverse, F), c.basis);
}

/** Constrained coordinates fixed modulo integers by qF, in units of 1/modulus. */
export function centreMarks(
  c: E6Centre,
  action: Matrix,
  residue: number,
  modulus: number = 6,
): number[][] {
  const result: number[][] = [];
  const count = c.torsion.reduce((n, t) => n * t.divisor, 1);
  for (let code = 0; code < count; code++) {
    const mark = Array<number>(c.rank).fill(0);
    let k = code;
    for (const { index, divisor } of c.torsion) {
      mark[index] = (k % divisor) * (modulus / divisor);
      k = Math.floor(k / divisor);
    }
    if (
      mark.every(
        (a, i) => (residue * mark.reduce((s, b, j) => s + b * action[i][j], 0) - a) % modulus === 0,
      )
    ) {
      result.push(mark);
    }
  }
  return result;
}

const polynomials = new Map<string, Poly>();
function order(free: Matrix) {
  const key = free.join(';');
  let result = polynomials.get(key);
  if (result === undefined) {
    result = characteristicPolynomial(free);
    polynomials.set(key, result);
  }
  return result;
}

// A graph twist negates the free action and the residue on torsion.
// The fixed equation automatically removes the p-primary part.
function open(face: E6Return, stable: readonly E6Flat[], selector: number) {
  const { matrix } = e6Weyl();
  const F = matrix(face.index, selector < 0);
  const exact: Poly[][] = [];
  for (const [i, flat] of stable.entries()) {
    const c = centre(flat, selector);
    const a = centreAction(c, F);
    const torus = order(a.slice(c.rank).map((row) => row.slice(c.rank)));
    const opposite = order(a.slice(c.rank).map((row) => row.slice(c.rank).map((x) => -x)));
    const torsion = residues.map((b) => centreMarks(c, a, b).length);
    const values = [
      ...torsion.map((m) => torus.mul(m)),
      ...torsion.reverse().map((m) => opposite.mul(m)),
    ];
    for (let j = 0; j < i; j++) {
      if ((stable[j].mask & flat.mask) === flat.mask) {
        for (let k = 0; k < values.length; k++) {
          values[k] = values[k].sub(exact[j][k]);
        }
      }
    }
    exact.push(values);
  }
  return { counts: exact[exact.length - 1], centre: centre(face.face, selector) };
}

function stratify(face: E6Return) {
  const { elements, flats, cyclicStabilizers } = e6Weyl();
  const stable = flats.filter(
    (f) =>
      (f.mask & face.face.mask) === face.face.mask &&
      preserves(f, elements[face.index].permutation),
  );
  const row = open(face, stable, -1);
  const column = open(face, stable, 0);
  // A nontrivial adjoint stabilizer embeds in the kernel of the
  // simply connected cover. Its order is three and it is unique at
  // each point. Distinct fixed loci on the open stratum are disjoint.
  const exceptional = cyclicStabilizers(face.rational).flatMap((group) => {
    const p = elements[group.generator].permutation;
    const invariant = stable.filter((f) => preserves(f, p));
    const fixed = open(face, invariant, group.generator);
    if (fixed.counts.every((p) => p.isZero)) {
      return [];
    }
    const pulled = open(face, invariant, -1 - group.generator);
    return [{ ...group, ...fixed, lifted: pulled.counts }];
  });
  const generic = (i: number) =>
    exceptional.reduce((s, f) => s.sub(f.counts[i].mul(f.conjugates.length)), column.counts[i]);
  const lifted = row.counts.map((p, i) =>
    exceptional.reduce((s, f) => s.sub(f.lifted[i].mul(f.conjugates.length)), p),
  );
  return {
    face,
    row,
    column: {
      ...column,
      lifted,
      counts: column.counts.map((_, i) => generic(i)),
    },
    exceptional,
  };
}

let cache: readonly ReturnType<typeof stratify>[] | undefined;
/** Weyl orbits of connected centralizers and their fixed-centre refinements. */
export function e6Strata(): readonly ReturnType<typeof stratify>[] {
  cache ??= e6Weyl().returns.map(stratify);
  return cache;
}
