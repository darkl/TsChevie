import { Rational } from '../../algebra/Rational.js';
import { moduloOne } from '../../rootdata/semisimple/geometric/TorsionCoordinates.js';
import { turn } from '../../unipotent/class-functions/selection/Exact.js';
import type { OrdinaryFamily, OrdinaryFamilyPoint } from '../index.js';
import { apply, reflections, volume } from './Clifford.js';
import { fields, type Fields } from './Field.js';
import { transport } from './Forms.js';
import { evenForm, orientation } from './Frame.js';
import { equal, direct, matrices, identity, type Matrix } from './Matrix.js';
import { negativeScalar, exchangedFrame } from './NegativeFrame.js';
import { free, type Block } from './Reciprocal.js';
import type { SpinTarget } from './Spin.js';
import type { OrdinaryMatrixRepresentative, OrdinaryPrimaryBlock } from './Types.js';

function affine(
  rule: { readonly offset: number; readonly weights: readonly number[] },
  digits: readonly (number | string)[],
) {
  return rule.weights.reduce((s, v, i) => s + BigInt(v) * BigInt(digits[i]), BigInt(rule.offset));
}

/** For X in the twisted projection check F(X) = c V_0 X in
 * the Clifford group, including the central sign. The vector
 * projection fixes the quotient, so the ratio is a scalar. */
function frobenius(
  tower: Fields,
  minus: boolean,
  J: Matrix,
  vectors: Matrix,
  coefficient: number,
  norm: number,
  c: number,
) {
  const q = tower.base.size,
    K = tower.over(2);
  const z = volume(tower, J.length, minus);
  const v = [...vectors].reverse().concat(
    [...z.vectors].reverse(),
    vectors.map((r) => r.map((x) => K.pow(x, q))),
  );
  const p = reflections(K, J, minus).scalarPart(v);
  const ratio = K.mul(K.pow(coefficient, q + 1), K.mul(z.scalar, p));
  if (ratio !== K.mul(norm, c)) {
    throw new Error('Incorrect Frobenius volume in the Clifford group');
  }
}

/** Outer regular Spin and the nonlifting half-spin coset. Multiply
 * the vector projection by sqrt(generator) to obtain a rational
 * proper similitude, retaining the normalized lift over F_(q²). */
export function negativeSpin(
  group: SpinTarget,
  f: OrdinaryFamily,
  q: number,
  point: OrdinaryFamilyPoint,
): OrdinaryMatrixRepresentative {
  const d = f.domain;
  if (d.kind !== 'four-sets') {
    throw new RangeError('Missing negative return');
  }
  const n = group.dimension,
    r = n / 2,
    minus = group.form === 'nonsplit';
  const tower = fields(q, false),
    b = tower.base,
    K = tower.over(2);
  const a = matrices(b),
    k = matrices(K);
  const J = evenForm(b, r, minus),
    frame = orientation(b);
  const digits = point.point.classCoordinates!;
  const rootTurn = new Rational(1, 2n * BigInt(q - 1)),
    root = K.at(rootTurn);
  const volumeIndex = d.kernel?.volumeIndex;
  let odd = false,
    oddScale = 1,
    expected = 1,
    coefficient = 1,
    spinor = 1;
  let lambda = turn(0);
  const profile = d.nonlifting;
  if (profile !== undefined && volumeIndex !== undefined) {
    odd = affine(profile.orientation, digits) % 2n !== 0n;
    spinor = profile.marks.spinor;
    if (profile.marks.lift === -1) {
      coefficient = K.neg(1);
    }
    if (volumeIndex === 1) {
      expected = K.neg(1);
    }
  } else if (d.regularSpin?.kind === 'outer') {
    const data = d.regularSpin;
    odd = data.orientation === 'odd';
    const P = affine(data.volume, digits) + BigInt(odd);
    const j = BigInt(digits.at(-2)!);
    const t = new Rational(
      2n * BigInt(digits.at(-1)!) + 1n,
      2n * BigInt(q - 1 + 2 * Number(minus)),
    );
    lambda = t
      .mul(q * Number(minus))
      .add(new Rational(r, 4))
      .add(new Rational(P, 2))
      .add(j)
      .div(q - 1);
    oddScale = K.at(t.neg());
    expected = K.at(new Rational(r, 4));
    if (minus) {
      expected = K.neg(K.mul(expected, oddScale));
    }
  } else {
    throw new RangeError('Missing negative Frobenius mark');
  }
  const data = d.nonlifting ?? d.regularSpin;
  if (data === undefined || !('returns' in data)) {
    throw new Error('Missing twisted primaries');
  }
  const blocks: Block[] = [],
    primary: OrdinaryPrimaryBlock[] = [],
    regular: Matrix[] = [];
  const local: number[][] = [];
  let shift = lambda;
  if (data.fixed !== undefined) {
    const w = exchangedFrame(tower, data.fixed, root);
    frame.exchanged(K, w.h, w.minus);
    blocks.push(w.block);
    regular.push(identity(w.block.h.length));
    primary.push({ degree: 2, turn: String(rootTurn), partition: data.fixed.partition });
    for (const v of w.vectors) {
      local.push(v.concat(Array<number>(n - v.length).fill(0)));
    }
    coefficient = K.mul(coefficient, w.scalar);
    shift = shift.add(w.shift);
  }
  for (const { degree, partition, sign, index, negative } of data.returns) {
    let y = turn('1/4');
    if (index !== null) {
      y = turn(point.expanded!.turns[index]);
    }
    if (negative) {
      y = moduloOne(y.add(turn('1/2')));
    }
    const cycle = negativeScalar(tower, { degree, partition, sign, turn: String(y) });
    shift = shift.add(cycle.shift);
    coefficient = K.mul(coefficient, cycle.scalar);
    const item = { degree, partition, sign, turn: String(moduloOne(y.add(rootTurn))) };
    primary.push(item);
    for (const x of free(tower, item, false, b.generator)) {
      if (sign === 1) {
        frame.linear(x.h.length / 2);
      } else {
        frame.unitary(tower.over(2 * degree), degree, x.h);
      }
      blocks.push(x);
      regular.push(x.s.map((row) => row.map((t) => K.mul(t, K.inverse(root)))));
    }
  }
  const H = direct(blocks.map((x) => x.h));
  if (H.length !== n) {
    throw new Error('Incorrect twisted dimension');
  }
  let p = frame.adjust(transport(b, H, J, false), minus, odd);
  if (spinor === -1) {
    const w = p.map((row) => [...row]);
    w[0] = w[0].map((t) => b.mul(t, b.generator));
    w[n - 1] = w[n - 1].map((t) => b.mul(t, b.inverse(b.generator)));
    p = w;
  }
  const semisimple = a.conjugate(p, direct(blocks.map((x) => x.s)));
  const unipotent = a.conjugate(p, direct(blocks.map((x) => x.u)));
  const matrix = a.times(semisimple, unipotent);
  const cliff = reflections(K, J, minus);
  const tail = cliff.decompose(k.times(k.conjugate(p, direct(regular)), unipotent));
  const vectors = local.map((v) => apply(K, p, v)).concat(tail.vectors);
  coefficient = K.mul(coefficient, K.mul(K.at(shift), K.inverse(tail.scalar)));
  const actual = cliff.project(vectors, coefficient);
  const image = actual.image.map((row) => row.map((t) => K.mul(root, t)));
  a.checkForm(semisimple, J, b.generator);
  a.checkForm(unipotent, J);
  const determinant = a.solve(matrix).determinant;
  const norm = K.at(lambda.mul(2));
  if (
    !equal(image, matrix) ||
    !equal(matrix, a.times(unipotent, semisimple)) ||
    determinant !== b.pow(b.generator, r) ||
    actual.norm !== norm
  ) {
    throw new Error('Invalid twisted lift or vector projection');
  }
  frobenius(tower, minus, J, vectors, coefficient, norm, expected);
  const clifford = {
    target: group.kind,
    scalar: coefficient,
    vectors,
    norm,
    nonsplit: minus,
    descent: { field: K.data, projectionScale: root, oddScale },
    ...(volumeIndex !== undefined && { volumeIndex }),
  };
  return {
    kind: 'matrix',
    point,
    field: b.data,
    gram: J,
    matrix,
    semisimple,
    unipotent,
    determinant,
    primary,
    multiplier: b.generator,
    clifford,
  };
}
