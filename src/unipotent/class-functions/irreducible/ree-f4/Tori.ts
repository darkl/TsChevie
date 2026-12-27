import { determinantOneMinusVariable as determinant } from '../../../../algebra/CharacteristicPolynomial.js';
import type { CyclotomicHalfPolynomial as Value } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import { LaurentPolynomial as P, ZERO, q as t } from '../../../../algebra/LaurentPolynomial.js';
import {
  equalMatrices,
  freezeMatrix,
  identity,
  multiply,
  transpose,
  type Matrix,
} from '../../../../algebra/Matrix.js';
import { enumerateWeylGroup } from '../../../../coxeter/WeylEnumeration.js';
import { rootdatum } from '../../../../rootdata/RootDatumConstructors.js';
import { wordMatrix } from '../../../../rootdata/semisimple/geometric/SemisimpleWeyl.js';
import { reeF4CharacterData } from '../../../exceptional/ReeF4Characters.js';
import { reeF4FieldPolynomial as inField } from '../../../exceptional/ReeF4Green.js';
import { freezePolynomialMatrix } from '../../symbolic/TorusPhase.js';

/** A maximal torus in the long-first integral Ree frame, indexed in Green row order. */
export interface ReeF4Torus {
  readonly index: number;
  /** Simple reflections of the Weyl twist w, numbered from zero. */
  readonly word: readonly number[];
  /** M=wJ. The actual pullback on character rows is tM, t=2^m. */
  readonly returnMatrix: Matrix;
  /** Order in the integral lattice variable t. */
  readonly latticeOrder: P;
  /** Sign of the regular Deligne–Lusztig induction. */
  readonly inductionSign: 1 | -1;
  /** Order in powers of √Q. */
  readonly order: Value;
  /** Rational Weyl centralizer acting on cocharacter columns. */
  readonly actions: readonly Matrix[];
}

/** A rational subtorus or a fixed point in an ambient torus. Both chart polynomials use t=2^m. */
export interface ReeF4Chart {
  readonly torus: ReeF4Torus;
  /** Order of the rational Weyl group in the connected centralizer. */
  readonly localOrder: number;
  /** Apply to the cyclic digits (to [1] for a fixed label) and divide by denominator, modulo one. */
  readonly numerator: readonly (readonly P[])[];
  readonly denominator: P;
}

export { inField, t };
export const field = t.pow(2).mul(2);
export const split = field.sub(1);
export const minus = field.sub(t.mul(2)).add(1);
export const plus = field.add(t.mul(2)).add(1);
export const unitary = field.add(1);
export const group = rootdatum('2F4');

function geometry() {
  const W = group.W;
  const weyl = enumerateWeylGroup(W).elements.map(({ permutation }) =>
    freezeMatrix(permutation.slice(0, 4).map((i) => W.roots[i])),
  );
  const data = reeF4CharacterData();
  const tori = data.classWords.map((word, index) => {
    const M = freezeMatrix(multiply(wordMatrix(W, word), group.J));
    const actions = weyl.filter((B) => equalMatrices(multiply(M, B), multiply(B, M)));
    const d = data.torusDeterminants[index];
    let inductionSign: 1 | -1 = 1;
    if (d.coefficient(4) < 0n) {
      inductionSign = -1;
    }
    const latticeOrder = d.mul(inductionSign);
    return Object.freeze({
      index,
      word,
      returnMatrix: M,
      actions: Object.freeze(actions),
      inductionSign,
      latticeOrder,
      order: inField(latticeOrder),
    });
  });
  return { weyl, tori: Object.freeze(tori) };
}

let cache: ReturnType<typeof geometry> | undefined;
/** Compute the eleven rational Weyl groups once in the native integral basis. */
export function reeGeometry(): ReturnType<typeof geometry> {
  return (cache ??= geometry());
}

// In coker(I−tA), t is a unit and A acts as t⁻¹. A set of vectors
// whose A-translates span with 2-power index therefore generates the
// odd finite group for every t. For a square order d², d kills each
// generator by the quadratic relation, giving two independent digits.
function generators(A: Matrix, square: boolean) {
  const n = A.length;
  const axes = identity(n);
  const candidates = axes.concat(
    axes.flatMap((u, i) => axes.slice(i + 1).map((v) => u.map((x, j) => x - v[j]))),
  );
  function generates(rows: Matrix) {
    const basis = rows.slice();
    while (basis.length < n) {
      basis.push(...multiply(basis.slice(-rows.length), transpose(A)));
    }
    const d = determinant(basis).coefficient(n);
    let abs = d;
    if (d < 0n) {
      abs = -d;
    }
    return abs !== 0n && (abs & (abs - 1n)) === 0n;
  }
  for (const [i, u] of candidates.entries()) {
    if (!square && generates([u])) {
      return transpose([u]);
    }
    if (square) {
      for (const v of candidates.slice(i + 1)) {
        if (generates([u, v])) {
          return transpose([u, v]);
        }
      }
    }
  }
  throw new Error('No integral generators for the Ree return');
}

/** Compute adj(I−tA) on cyclic generators by the characteristic recurrence.
 * Cancel one factor of the order when the torus is a square.
 */
export function cyclicLifts(A: Matrix, modulus: P): ReeF4Chart['numerator'] {
  const det = determinant(A);
  const divisor = det.divExact(modulus);
  const B = generators(A, divisor.degree > 0);
  let part = B;
  const blocks = [B];
  for (let i = 1; i < A.length; i++) {
    const c = Number(det.coefficient(i));
    part = multiply(A, part).map((row, j) => row.map((v, k) => v + c * B[j][k]));
    blocks.push(part);
  }
  return freezePolynomialMatrix(
    B.map((row, j) => row.map((_, k) => new P(blocks.map((m) => m[j][k])).divExact(divisor))),
  );
}

/** Restrict a chart to the supplied integral embedding of a connected centre. */
export function embed(B: Matrix, N: ReeF4Chart['numerator']): ReeF4Chart['numerator'] {
  return freezePolynomialMatrix(
    B.map((r) => transpose(N).map((c) => c.reduce((s, x, i) => s.add(x.mul(r[i])), ZERO))),
  );
}
