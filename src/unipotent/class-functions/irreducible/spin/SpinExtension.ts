import { integerKernel, IntegerLattice } from '../../../../algebra/IntegerLattice.js';
import {
  equalMatrices,
  fractions,
  freezeMatrix,
  identity,
  integerInverse,
  inverse,
  multiply,
  rationalMultiply,
  toNumbers,
  transpose,
  type Matrix,
} from '../../../../algebra/Matrix.js';
import { safeNumber } from '../../../../algebra/Rational.js';
import { cartanmat } from '../../../../coxeter/CartanFamilies.js';
import { RootDatum } from '../../../../rootdata/RootDatum.js';
import { spets, type RootDatumCoset } from '../../../../rootdata/RootDatumCoset.js';
import { rootdatum } from '../../../../rootdata/RootDatumConstructors.js';

/** A paired integral identification with the named model in its marked B or D order. */
export interface SpinExtensionPresentation {
  /** Use rootdatum(model, dimension) for the split paired lattice. */
  readonly model: 'gpin' | 'gspin';
  readonly dimension: number;
  readonly form: 'split' | 'nonsplit';
  /** Cocharacter rows in the supplied Y, in scalar then second-centre order. */
  readonly centralBasis: Matrix;
  /** Multiply a model character row on the right by this matrix to obtain the input coordinates. */
  readonly characterMap: Matrix;
  /** Inverse character map. Multiply a model point column on the left by this matrix. */
  readonly inverse: Matrix;
}

/** Recognize the based diagram separately from its central action. */
export function spinDiagram(ambient: RootDatumCoset): { even: boolean; graph: boolean } {
  const { W, phi } = ambient;
  const rank = W.semisimpleRank;
  const even = rank >= 2 && equalMatrices(W.cartan, cartanmat('D', rank));
  if (rank === 0 || (!even && !equalMatrices(W.cartan, cartanmat('B', rank)))) {
    throw new RangeError('Expected the marked B chain or D fork of a Spin group');
  }
  const graph = even && phi[0] === 1;
  const diagram = Array.from({ length: rank }, (_, i) => i);
  if (graph) {
    [diagram[0], diagram[1]] = [1, 0];
  }
  if (diagram.some((target, i) => phi[i] !== target)) {
    throw new RangeError('Only the orthogonal graph involution is supported');
  }
  return { even, graph };
}

// The quotient of Y by the central and simple coroot rows has order
// four in the two-centre model. Integrality of a lift therefore depends
// only on the basis modulo four. Elementary shear, exchange and sign
// generate GL(2,Z/4), with a unimodular representative for every word.
function* splitBases(basis: Matrix): Generator<Matrix, void, undefined> {
  const moves = [
    [
      [0, 1],
      [1, 0],
    ],
    [
      [1, 1],
      [0, 1],
    ],
    [
      [-1, 0],
      [0, 1],
    ],
  ];
  const queue: Matrix[] = [identity(2)];
  const seen = new Set<string>();
  for (const m of queue) {
    const key = m
      .flat()
      .map((x) => ((x % 4) + 4) % 4)
      .join('');
    if (seen.has(key)) {
      continue;
    }
    seen.add(key);
    yield multiply(m, basis);
    for (const move of moves) {
      queue.push(multiply(move, m));
    }
  }
}

function eigenline(ambient: RootDatumCoset, sign: 1 | -1): readonly number[] {
  const action = ambient.F.map((r, i) => r.map((x, j) => x - sign * Number(i === j)));
  const kernel = integerKernel([...ambient.W.simpleroots, ...action]);
  if (kernel.rank !== 1) {
    throw new RangeError('Expected two central eigenlines of the GSpin Frobenius');
  }
  return kernel.basis[0];
}

// F fixes the model scalar a and negates b=a+2t. These are primitive,
// so their two signs exhaust all equivariant central identifications.
function* twistedBases(ambient: RootDatumCoset): Generator<Matrix, void, undefined> {
  const a = eigenline(ambient, 1);
  const b = eigenline(ambient, -1);
  for (const s of [1, -1]) {
    for (const t of [1, -1]) {
      const first = a.map((x) => s * x);
      const twice = b.map((x, i) => BigInt(t * x) - BigInt(first[i]));
      if (twice.every((x) => x % 2n === 0n)) {
        yield [first, twice.map((x) => safeNumber(x / 2n))];
      }
    }
  }
}

function* bases(
  ambient: RootDatumCoset,
  graph: boolean,
  chosen?: Matrix,
): Generator<Matrix, void, undefined> {
  const { W } = ambient;
  const center = W.centralCocharacters;
  if (chosen !== undefined) {
    if (
      chosen.length !== center.rank ||
      !equalMatrices(new IntegerLattice(chosen, W.rank).basis, center.basis)
    ) {
      throw new RangeError('Supply a basis of the saturated central cocharacter lattice');
    }
    yield chosen;
  } else if (center.rank === 1) {
    yield center.basis;
  } else if (graph) {
    yield* twistedBases(ambient);
  } else {
    yield* splitBases(center.basis);
  }
}

/**
 * Identify a one-centre GSpin or two-centre regular embedding in any paired
 * integral basis with the B chain or D fork in model order. The default
 * starts with the positive Hermite basis in the split case and primitive
 * central eigenvectors in the twisted case. Supply centralBasis to fix the
 * exact correspondence with given scalar and second-centre coordinates.
 * @throws RangeError for incompatible lattices, ordered bases or Frobenius actions.
 */
export function spinExtensionPresentation(
  input: RootDatum | RootDatumCoset,
  centralBasis?: Matrix,
): SpinExtensionPresentation {
  let ambient: RootDatumCoset;
  if (input instanceof RootDatum) {
    ambient = spets(input);
  } else {
    ambient = input;
  }
  const { W } = ambient;
  const { even, graph } = spinDiagram(ambient);
  const center = W.rank - W.semisimpleRank;
  if (center !== 1 && !(even && center === 2)) {
    throw new RangeError('Expected a one-centre or even two-centre Spin extension');
  }
  const dimension = W.semisimpleRank * 2 + Number(!even);
  let model: SpinExtensionPresentation['model'] = 'gpin';
  if (even && center === 1) {
    model = 'gspin';
  }
  const standard = rootdatum(model, dimension);
  let form: SpinExtensionPresentation['form'] = 'split';
  let action: Matrix = identity(W.rank);
  if (graph) {
    form = 'nonsplit';
    action = rootdatum(`${model}-` as const, dimension).F;
  }
  const basis = [...standard.centralCocharacters.basis, ...standard.simplecoroots];
  const solve = inverse(fractions(basis));
  for (const rows of bases(ambient, graph, centralBasis)) {
    // B₀ L⁻ᵀ = B gives the only possible extension of these coroots
    // and central rows. Require the map on the entire Y to be invertible.
    const map = rationalMultiply(solve, fractions([...rows, ...W.simplecoroots]));
    if (map.some((r) => r.some((x) => x.denominator !== 1n))) {
      continue;
    }
    const back = transpose(toNumbers(map.map((r) => r.map((x) => x.numerator))));
    if (new IntegerLattice(back).quotient.torsion.length !== 0) {
      continue;
    }
    const l = integerInverse(back);
    if (!equalMatrices(multiply(standard.simpleroots, l), W.simpleroots)) {
      continue;
    }
    if (!equalMatrices(multiply(action, l), multiply(l, ambient.F))) {
      throw new RangeError('The full Frobenius action must match the GSpin extension');
    }
    return Object.freeze({
      model,
      dimension,
      form,
      centralBasis: freezeMatrix(rows),
      characterMap: freezeMatrix(l),
      inverse: freezeMatrix(back),
    });
  }
  throw new RangeError(
    'The paired lattice has no compatible GSpin extension with this central basis',
  );
}
