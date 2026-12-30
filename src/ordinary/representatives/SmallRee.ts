import type { OrdinaryFamily, OrdinaryFamilyPoint } from '../index.js';
import { ReeG2Frobenius } from '../../rootdata/ReeFrobenius.js';
import { reeTori } from '../../unipotent/class-functions/irreducible/ree-g2/Tori.js';
import { fields, type Field } from './Field.js';
import { models } from './Exceptional.js';
import { g2Root, traceDigit } from './G2.js';
import { identity, equal, matrices, table } from './Matrix.js';
import { naturalStrings } from './NaturalStrings.js';
import { checkSpectrum, spectralData } from './Spectrum.js';
import type { OrdinaryG2Root, OrdinaryMatrixRepresentative } from './Types.js';

/** Pinned A(t) B(u) Z(v) of papers/exceptional/ree-g2/ree.tex.
 * In the divided-power string the root map for mu has sign -1. */
export function reeSylow(b: Field, t: number, u: number, v: number) {
  const d = Math.sqrt(b.size / 3),
    a = matrices(b);
  function x(root: OrdinaryG2Root['root'], parameter: number) {
    return g2Root(models.g2, b, { root, parameter });
  }
  return [
    x('alpha', b.pow(t, d)),
    x('beta', t),
    x('gamma1', b.neg(b.pow(t, d + 1))),
    x('gamma2', b.pow(t, 2 * d + 1)),
    x('gamma1', b.neg(b.pow(u, d))),
    x('gamma3', u),
    x('gamma2', b.pow(v, d)),
    x('theta', v),
  ].reduce(a.times, identity(7));
}

/** In the natural seven-space the longest representative is the
 * alternating antidiagonal. The trace of J^j Z(v) w equals
 * (-1)^j v^(2d) - 1, and -1 is nonsquare in every Ree field. */
export function smallReeRepresentative(
  f: OrdinaryFamily,
  q: number,
  point: OrdinaryFamilyPoint,
): OrdinaryMatrixRepresentative {
  const tower = fields(q, false),
    b = tower.base,
    a = matrices(b),
    model = models.g2;
  const d = Math.sqrt(q / 3),
    I = identity(7);
  const J = table(7, (i, j) => Number(i === j) * (2 - (i % 2)));
  let t = 0,
    u = 0,
    v = 0,
    j = f.label.startsWith('J'),
    longest = false;
  let semisimple = I,
    unipotent = I;
  const { label } = f;
  if (label === 'R' || label === 'V' || label === 'S' || label === 'W') {
    const torus = reeTori(new ReeG2Frobenius(), undefined)[label];
    const y = torus.point(q, point.parameters.values.map(BigInt));
    const { e } = spectralData(model, y, tower);
    const c = b.add(e[1], 1);
    const x = b.pow(c, BigInt(q + 1) / 4n);
    j = b.mul(x, x) !== c;
    v = b.pow(x, 3 * d);
    longest = true;
    const w = table(7, (i, k) => Number(i + k === 6) * (1 + (i % 2)));
    semisimple = a.times(reeSylow(b, 0, 0, v), w);
    if (j) {
      semisimple = a.times(J, semisimple);
    }
    checkSpectrum(b, semisimple, e);
  } else {
    if (j) {
      semisimple = J;
    }
    if (label === 'X') {
      v = 1;
    }
    for (const m of f.marks) {
      if (m.kind === 'T' || m.kind === 'JT') {
        u = 1;
        if (m.sign === -1) {
          u = b.neg(1);
        }
      }
      if (m.kind === 'Y') {
        let degree = 1;
        while (3 ** degree < q) {
          degree++;
        }
        t = 1;
        u = traceDigit(b, (m.exponent + degree) % 3);
      }
    }
    unipotent = reeSylow(b, t, u, v);
  }
  const matrix = a.times(semisimple, unipotent),
    gram = naturalStrings(model, b).adapt(I).gram!;
  const determinant = a.solve(matrix).determinant;
  if (determinant !== 1 || !equal(matrix, a.times(unipotent, semisimple))) {
    throw new Error('Invalid Ree Jordan factors');
  }
  a.checkForm(matrix, gram);
  return {
    kind: 'matrix',
    matrix,
    semisimple,
    unipotent,
    determinant,
    gram,
    point,
    field: b.data,
    primary: [],
    natural: {
      model: 'G2',
      weights: model.weights,
      word: [],
      ree: { involution: j, t, u, v, longest },
    },
  };
}
