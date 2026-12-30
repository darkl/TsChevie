import type { Field } from './Field.js';
import { matrices, table, type Matrix } from './Matrix.js';
import { standardForm, transport } from './Forms.js';

/** In B_(r,d) the two middle entries are the anisotropic plane 1,-d. */
export function evenForm(b: Field, r: number, nonsplit: boolean) {
  const G = standardForm(b, 2 * r, false);
  if (nonsplit) {
    G[r - 1][r - 1] = 1;
    G[r][r] = b.neg(b.generator);
    G[r][r - 1] = G[r - 1][r] = 0;
  }
  return G;
}

/** Evaluate a power basis at the successive conjugates, with the forward
 * half of each negative return preceding all reciprocal conjugates. */
export function unitaryEvaluation(E: Field, q: number, d: number, r: number) {
  return table(2 * r, (i, j) => {
    if (Math.floor((i % r) / d) !== Math.floor(j / (2 * d))) {
      return 0;
    }
    const sigma = (i % d) + d * Number(i >= r);
    return E.pow(q ** (j % (2 * d)), q ** sigma);
  });
}

function reversalSign(b: Field, n: number) {
  if (n % 4 >= 2) {
    return b.neg(1);
  }
  return 1;
}

/** The determinant of [X,Y] for a Witt basis ordered as in w_2r
 * changes sign under one fork reversal. A nonsplit block has determinant
 * in F_(q^2), normalized here by multiplying by sqrt(generator). */
export function orientation(b: Field) {
  const q = b.size;
  let product = 1,
    twists = 0;
  function accumulate(E: Field, det: number, nonsplit: boolean) {
    if (nonsplit) {
      const root = E.pow(E.generator, (E.size - 1) / (2 * (q - 1)));
      det = E.mul(det, root);
      twists++;
    }
    if (det >= q) {
      throw new Error('The normalized frame volume must descend');
    }
    product = b.mul(product, det);
  }
  return {
    /** Pull back the standard Witt basis on a fixed even space. */
    orthogonal(p: Matrix, minus: boolean) {
      let det = b.inverse(matrices(b).solve(p).determinant);
      if (minus) {
        det = b.neg(det);
        twists++;
      }
      product = b.mul(product, det);
    },
    linear(r: number) {
      accumulate(b, reversalSign(b, r), false);
    },
    /** For a hyperbolic pair of equal even chains, passing from the
     * first chain to the positive half of both chains reverses d/2
     * hyperbolic pairs. A negative weighted diagram reverses one more. */
    veryEven(rank: number, negative: boolean) {
      if ((rank / 2 + Number(negative)) % 2 === 1) {
        product = b.neg(product);
      }
    },
    /** Order the embeddings of a negative return with x,...,x^(q^(d-1))
     * on the marked side. Reverse and normalize the dual columns. */
    unitary(E: Field, d: number, H: Matrix) {
      const a = matrices(E),
        r = H.length / 2;
      const evaluation = unitaryEvaluation(E, q, d, r);
      const { inverse: P, determinant } = a.solve(evaluation);
      const gram = a.times(a.star(P), a.times(H, P));
      const cross = table(r, (i, j) => gram[i][j + r]);
      const det = E.mul(determinant, a.solve(cross).determinant);
      accumulate(E, E.mul(reversalSign(E, r), E.inverse(det)), (r / d) % 2 !== 0);
    },
    /** The two conjugate Witt bases are interleaved in the power basis.
     * In the nonsplit middle plane the determinant -1/sqrt(z) contributes
     * 1/sqrt(N(z)) after multiplying the two forward conjugates. */
    exchanged(E: Field, H: Matrix, nonsplit: boolean) {
      const n = H.length,
        a = matrices(E);
      const p = transport(E, H, evenForm(E, n / 2, nonsplit), false);
      const delta = E.add(E.pow(E.generator, q), E.neg(E.generator));
      const norm = E.pow(a.solve(p).determinant, q + 1);
      const v = E.mul(reversalSign(E, n), E.inverse(E.mul(norm, E.pow(delta, n))));
      accumulate(E, v, false);
      if (nonsplit) {
        twists++;
      }
    },
    /** Normalize the volume against the target Witt basis. On the
     * anisotropic plane take (1,1/sqrt(d)) as the forward vector. */
    adjust(p: Matrix, nonsplit: boolean, odd: boolean): Matrix {
      if ((twists % 2 === 1) !== nonsplit) {
        throw new Error('Wrong frame discriminant');
      }
      let det = b.mul(matrices(b).solve(p).determinant, product);
      det = b.mul(det, b.inverse(b.pow(b.generator, Math.floor(twists / 2))));
      if (nonsplit) {
        det = b.neg(det);
      }
      if (det !== 1 && det !== b.neg(1)) {
        throw new Error('Wrong normalized Witt volume');
      }
      if ((det !== 1) === odd) {
        return p;
      }
      const rows = p.slice();
      const last = p.length - 1;
      [rows[0], rows[last]] = [rows[last], rows[0]];
      return rows;
    },
  };
}
