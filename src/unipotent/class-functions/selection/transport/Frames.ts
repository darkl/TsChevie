import { bigIdentity, transpose, type BigMatrix } from '../../../../algebra/Matrix.js';
import { quadraticSigns } from '../../irreducible/signed/SignedSpinDomain.js';
import { markedField, type SpinFieldSpace } from './Field.js';
import {
  kernel,
  multiply,
  read,
  reduce,
  scale,
  sign,
  zero,
  type Sign,
  type SpinMatrix,
} from './Forms.js';

/** An ordered maximal isotropic frame in a pinned split space. Give
 * one row per vector over F_q, in restricted prime-field coordinates.
 * By default the first vector of each of the first m power bases
 * (indices 0,f,…,(m−1)f) specifies the origin. */
export interface SpinFlagSpace extends SpinFieldSpace {
  readonly origin?: SpinMatrix;
}

/** The family is +1 in odd dimension. In even dimension the opposite
 * family uses the image of the origin under a square-line reflection. */
export interface SpinFlagMark {
  readonly family: Sign;
  readonly spinor: Sign;
}

type Field = ReturnType<typeof markedField>;

function ordered(s: Field, vectors: BigMatrix): BigMatrix {
  const { p, rank, gram, line } = s;
  const rows = vectors.flatMap(line);
  if (
    vectors.length !== Math.floor(rank / 2) ||
    reduce(rows, p).pivot.length !== rows.length ||
    (rows.length > 0 && !zero(multiply(multiply(rows, gram, p), transpose(rows), p)))
  ) {
    throw new RangeError('Supply an ordered maximal isotropic frame over the marked field');
  }
  return rows;
}

// Use identical coordinates on the intersection, then extend each side
// by standard unit vectors. Arbitrary prime-field choices on the common
// space contribute a square to the product of basis determinants.
function align(common: BigMatrix, basis: BigMatrix, p: bigint) {
  const { pivot } = reduce(common, p);
  const last = bigIdentity(basis.length).filter((_, i) => !pivot.includes(i));
  const orientation = sign([...common, ...last], p, 1);
  return { orientation, complement: multiply(last, basis, p) };
}

/** Compare frames without constructing hyperbolic partners. */
export function frameComparison(
  s: Field,
  origin?: SpinMatrix,
): (vectors: BigMatrix) => SpinFlagMark {
  const { n, f, p, gram, rank } = s;
  const m = Math.floor(rank / 2);
  const { minus, two } = quadraticSigns(p ** BigInt(f));
  let source = bigIdentity(n).filter((_, i) => i % f === 0 && i < m * f);
  if (origin !== undefined) {
    source = read(origin, n, p);
  }
  const U = ordered(s, source);
  return (vectors) => {
    const V = ordered(s, vectors);
    if (m === 0) {
      return { family: 1, spinor: 1 };
    }
    const common = kernel(transpose([...U, ...scale(V, p - 1n, p)]), p);
    const a = align(
      common.map((r) => r.slice(0, U.length)),
      U,
      p,
    );
    const b = align(
      common.map((r) => r.slice(U.length)),
      V,
      p,
    );
    const k = a.complement.length / f;
    let value = a.orientation * b.orientation;
    let family: Sign = 1;
    if (k > 0) {
      // Swapping a hyperbolic pair has reflection norm −2G(u,v).
      // The pairing accounts for the linear change to dual bases.
      const C = multiply(multiply(a.complement, gram, p), transpose(b.complement), p);
      value *= sign(C, p, f);
      if (k % 2 !== 0) {
        value *= minus * two;
        if (rank % 2 !== 0) {
          // Restore properness by reflecting the residual line.
          value *= sign(gram, p, f) * minus ** m;
        } else {
          family = -1;
        }
      }
    }
    return { family, spinor: value as Sign };
  };
}

/** Spinor and family of the isometry taking the ordered origin to the
 * image. Completing either maximal frame changes the map by a unipotent.
 * @throws RangeError unless both frames are maximal and totally isotropic. */
export function spinFlagCompletion(
  input: SpinFlagSpace & { readonly image: SpinMatrix },
): SpinFlagMark {
  const s = markedField(input);
  return frameComparison(s, input.origin)(read(input.image, s.n, s.p));
}
