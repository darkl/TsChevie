import { CyclotomicHalfPolynomial as Polynomial } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import { bigIdentity, transpose, type BigMatrix } from '../../../../algebra/Matrix.js';
import { twoBlockFlags } from '../../irreducible/elliptic/SpinGreenFlags.js';
import { quadraticSigns, supported } from '../../irreducible/signed/SignedSpinDomain.js';
import type {
  SignedSpinColumn,
  SignedSpinFixed,
} from '../../irreducible/signed/SignedSpinTypes.js';
import { integer } from '../Exact.js';
import { markedField } from './Field.js';
import { chainFlagModel, planeBoundary, type SpinChainFlagInput } from './ChainFlags.js';
import { frameComparison, type SpinFlagMark, type SpinFlagSpace } from './Frames.js';
import { standardChains } from './Jordan.js';
import {
  apply,
  inverse,
  kernel,
  multiply,
  operator,
  reduce,
  scale,
  sign,
  spinCayleyClass,
  subtract,
  type Sign,
  type SpinJordanOperator,
} from './Forms.js';

/** One actual primary in the ordered inducing frame. As for spinCayleyClass,
 * cayley denotes (u−1)/(u+1). The regular plane shift is twice this map. */
export type SpinSplitFlagInput = SpinFlagSpace & SpinJordanOperator;

type Field = ReturnType<typeof markedField>;

interface Quotient {
  readonly L: BigMatrix;
  readonly excluded: BigMatrix;
  readonly partition: readonly number[];
}

// Pick any duals to the next plane in the previous quotient. The
// orthogonal complement of the resulting four-space realizes U^⊥/U.
// Projection lifts each later vector up to additions from earlier planes.
function removePlane(
  s: Field,
  current: Quotient,
  plane: BigMatrix,
  partition: readonly number[],
): Quotient {
  const { p, n, line, gram } = s;
  const U = plane.flatMap(line);
  const rows = U.slice();
  const boundary = multiply(U, gram, p);
  let basis = bigIdentity(n);
  if (current.excluded.length > 0) {
    basis = kernel(multiply(current.excluded, gram, p), p);
  }
  for (const v of basis) {
    const next = [...rows, ...line(v)];
    if (reduce(multiply(boundary, transpose(next), p), p).pivot.length > rows.length - U.length) {
      rows.push(...line(v));
    }
    if (rows.length === 2 * U.length) {
      break;
    }
  }
  const dual = multiply(rows, gram, p);
  const coordinates = multiply(inverse(multiply(dual, transpose(rows), p), p), dual, p);
  const P = subtract(bigIdentity(n), multiply(transpose(rows), coordinates, p), p);
  return {
    L: multiply(P, multiply(current.L, P, p), p),
    excluded: [...current.excluded, ...rows],
    partition,
  };
}

// Use the graded representatives of "The flag sum for a single
// plane". All graph counts and the nonisotropic cancellation are
// already included in signedQuotients. Here we need one frame only.
function selectPlane(
  s: Field,
  chains: ReturnType<typeof standardChains>,
  column: SignedSpinColumn,
): BigMatrix {
  const { p, f } = s;
  const boundary = planeBoundary(column);
  const { r } = boundary;
  const chain = chains.get(r)!;
  const x = chain.first[(r - 1) * f];
  let y = chain.first[(r - 2) * f];
  if (boundary.direction !== 0) {
    // The two length r−2 lines now have opposite primitive forms.
    const other = chains.get(r - 2)!.first[(r - 3) * f];
    y = subtract([y], scale([other], -BigInt(boundary.direction), p), p)[0];
  }
  if (boundary.diagonal !== 0) {
    // At t=r−1 the shortened pair has primitive norm −2 z M
    // on a+z Lb, where M=G(L^(r−1)a,b). Its bottom is the
    // second vector of the frame, modulo the first.
    let other = chain.second![(r - 1) * f];
    if (sign(scale(chain.pairing, -2n, p), p, f) !== boundary.diagonal) {
      other = apply(s.nonsquareScalar(), other, p);
    }
    y = subtract([y], scale([other], -1n, p), p)[0];
  }
  return [x, y];
}

interface Stage {
  readonly frame: BigMatrix;
  readonly quotient: Quotient;
  chains?: ReturnType<typeof standardChains>;
  readonly next: Map<string, Stage>;
}

/** Reuse common prefixes across flags and across twists of one primary. */
export function splitFlagModel(input: SpinSplitFlagInput) {
  const s = markedField(input);
  const { p, n, rank } = s;
  if (rank % 4 > 1) {
    throw new RangeError('Use dimension 4r or 4r+1 for a maximal two-plane flag');
  }
  const block: SignedSpinFixed = { eigenvalue: 1, ...spinCayleyClass(input) };
  if (!supported([block], -1)) {
    throw new RangeError('Repeated odd lengths or unequal primitive signs cancel the flag sum');
  }
  const L = scale(operator(input, n, p), 2n, p);
  s.linear(L);
  const compare = frameComparison(s, input.origin);
  const root: Stage = {
    frame: [],
    quotient: { L, excluded: [], partition: block.partition },
    next: new Map<string, Stage>(),
  };
  function complete(columns: readonly SignedSpinColumn[]): SpinFlagMark {
    let stage = root;
    for (const column of columns) {
      const key = JSON.stringify([column.first, column.second]);
      let child = stage.next.get(key);
      if (child === undefined) {
        const here = stage.quotient;
        stage.chains ??= standardChains(s, here.L, here.partition, here.excluded);
        const plane = selectPlane(s, stage.chains, column);
        const frame = [...stage.frame, ...plane];
        let quotient = here;
        if (2 * frame.length + 1 < rank) {
          quotient = removePlane(s, here, plane, column.quotient!.partition);
        }
        child = { frame, quotient, next: new Map<string, Stage>() };
        stage.next.set(key, child);
      }
      stage = child;
    }
    return compare(stage.frame);
  }
  const field = quadraticSigns(integer(input.fieldSize));
  return { block, complete, rank: Math.floor(rank / 4), field };
}

/** Exact split flag polynomial in the ordered symbolic chain frame
 * or on the given rational representative.
 * In dimension 4r the two maximal families are separated. In dimension
 * 4r+1 positive holds the entire signed sum and negative is zero.
 * @throws RangeError outside the single-odd-length multiplicity domain. */
export function spinSplitFlagValues(input: SpinSplitFlagInput | SpinChainFlagInput): {
  readonly partition: readonly number[];
  readonly signs: readonly Sign[];
  readonly positive: Polynomial;
  readonly negative: Polynomial;
} {
  if ('qMod8' in input && 'gram' in input) {
    throw new RangeError('Choose either the chain frame or a marked matrix');
  }
  let model: ReturnType<typeof splitFlagModel>;
  if ('qMod8' in input) {
    model = chainFlagModel(input);
  } else {
    model = splitFlagModel(input);
  }
  const { block, complete, rank, field } = model;
  const zero = new Polynomial([]);
  function value(end: Sign): Polynomial {
    return twoBlockFlags(field, 0, block, rank, (columns) => {
      const mark = complete(columns);
      if (mark.family !== end) {
        return zero;
      }
      return new Polynomial([mark.spinor]);
    });
  }
  let negative = zero;
  if (block.partition.reduce((total, j) => total + j, 0) % 2 === 0) {
    negative = value(-1);
  }
  return { partition: block.partition, signs: block.signs, positive: value(1), negative };
}
