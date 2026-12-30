import { Rational } from '../../algebra/Rational.js';
import { moduloOne } from '../../rootdata/semisimple/geometric/TorsionCoordinates.js';
import { turn } from '../../unipotent/class-functions/selection/Exact.js';
import { eigenvaluePhase } from '../../unipotent/class-functions/symbolic/EigenvalueSpecialization.js';
import type { OrdinaryFamily, OrdinaryFamilyPoint } from '../index.js';
import { negativeSpin } from './NegativeSpin.js';
import { apply, reflections, volume } from './Clifford.js';
import { fields } from './Field.js';
import { standardForm, transport } from './Forms.js';
import { evenForm, orientation } from './Frame.js';
import { direct, equal, identity, matrices, type Matrix } from './Matrix.js';
import { free, type Block } from './Reciprocal.js';
import { cycleScalar, spinFixed } from './SpinFrame.js';
import type {
  OrdinaryCliffordLift,
  OrdinaryMatrixRepresentative,
  OrdinaryPrimaryBlock,
} from './Types.js';

export interface SpinTarget {
  readonly kind: OrdinaryCliffordLift['target'];
  readonly dimension: number;
  readonly form: 'split' | 'nonsplit';
}

/** Assemble side zero in a fixed vector frame. Transport a negative
 * spinor mark by the proper diagonal of nonsquare spinor norm, and
 * use the actual volume V0 to cross to side one. */
export function spinRepresentative(
  group: SpinTarget,
  f: OrdinaryFamily,
  q: number,
  point: OrdinaryFamilyPoint,
): OrdinaryMatrixRepresentative {
  const d = f.domain;
  if (d.kind !== 'four-sets') {
    throw new RangeError('Missing Spin class data');
  }
  if (d.nonlifting !== undefined || d.regularSpin?.kind === 'outer') {
    return negativeSpin(group, f, q, point);
  }
  if (d.primaries === undefined) {
    throw new RangeError('Missing Spin primaries');
  }
  const inner = d.regularSpin?.kind === 'inner';
  const mark = f.marks.find((m) => m.kind === 'lift');
  const general = d.generalSpin;
  if (mark === undefined && general?.kind !== 'scalar') {
    throw new RangeError('Missing Spin class marks');
  }
  const n = group.dimension,
    r = Math.floor(n / 2),
    minus = group.form === 'nonsplit';
  const tower = fields(q, false),
    b = tower.base,
    K = tower.over(2),
    a = matrices(b);
  const frame = orientation(b),
    side = mark?.side ?? 0;
  let end = mark?.orientation ?? 'unique',
    norm = 1,
    coefficient = 1;
  if (general?.kind === 'scalar') {
    end = general.orientation;
    const offset = 1 + Number(inner);
    const j = BigInt(point.point.classCoordinates!.at(-offset)!);
    const scalar = K.at(new Rational(2n * j + BigInt(general.normParity), 2n * BigInt(q - 1)));
    norm = K.mul(scalar, scalar);
    coefficient = scalar;
  }
  if (mark?.lift === -1) {
    coefficient = K.neg(coefficient);
  }
  let J = standardForm(b, n, false);
  if (n % 2 === 0) {
    J = evenForm(b, r, minus);
  }
  const primary: OrdinaryPrimaryBlock[] = [],
    blocks: Block[] = [];
  const regular: Matrix[] = [];
  const local: number[][] = [];
  let offset = 0;
  for (const sign of [1, -1] as const) {
    const fixed = f.marks.find(
      (m) => m.kind === 'cayley' && m.eigenvalue === sign * (1 - 2 * side),
    );
    if (fixed === undefined || fixed.kind !== 'cayley') {
      continue;
    }
    const { block, p, minus: negative, word } = spinFixed(tower, { ...fixed, eigenvalue: sign }, n);
    if (p !== undefined) {
      frame.orthogonal(p, negative);
    }
    if (sign < 0) {
      if (word === undefined) {
        throw new Error('Negative fixed space must have even dimension');
      }
      coefficient = K.mul(coefficient, word.scalar);
      for (const x of word.vectors) {
        const v = Array<number>(n).fill(0);
        for (const [i, t] of x.entries()) {
          v[offset + i] = t;
        }
        local.push(v);
      }
    }
    blocks.push(block);
    offset += block.h.length;
    regular.push(identity(block.h.length));
    let phase = '0';
    if (fixed.eigenvalue < 0) {
      phase = '1/2';
    }
    primary.push({ degree: 1, partition: fixed.partition, turn: phase });
  }
  const phases = new Map<string, Rational>();
  for (const [i, t] of point.expanded!.turns.entries()) {
    phases.set(f.inputs[i].name, turn(t));
  }
  if (d.orderFour) {
    phases.set('i', turn('1/4'));
  }
  for (const { degree, partition, sign, element } of d.primaries) {
    const phase = eigenvaluePhase(element.expression, BigInt(q), phases);
    primary.push({ degree, sign, partition, turn: String(phase) });
    const item = {
      degree,
      sign,
      partition,
      turn: String(moduloOne(phase.add(new Rational(side, 2)))),
    };
    coefficient = K.mul(coefficient, cycleScalar(tower, item));
    for (const x of free(tower, item, false, 1)) {
      if (n % 2 === 0) {
        if (sign === 1) {
          frame.linear(x.h.length / 2);
        } else {
          frame.unitary(tower.over(2 * degree), degree, x.h);
        }
      }
      regular.push(x.s);
      blocks.push(x);
    }
  }
  const H = direct(blocks.map((x) => x.h));
  if (H.length !== n) {
    throw new Error('Wrong Spin dimension');
  }
  let p = transport(b, H, J, false);
  if (n % 2 === 0) {
    p = frame.adjust(p, minus, end === 'odd');
  }
  if (mark?.spinor === -1) {
    const w = p.map((row) => [...row]);
    w[0] = w[0].map((x) => b.mul(b.generator, x));
    w[n - 1] = w[n - 1].map((x) => b.mul(b.inverse(b.generator), x));
    p = w;
  }
  let semisimple = a.conjugate(p, direct(blocks.map((x) => x.s)));
  const unipotent = a.conjugate(p, direct(blocks.map((x) => x.u)));
  const cliff = reflections(b, J, minus);
  // With the -1 semisimple factor removed, the scalar component is
  // nonzero and is unchanged by the commuting unipotent part.
  const tail = cliff.decompose(a.times(a.conjugate(p, direct(regular)), unipotent));
  const vectors = local.map((x) => apply(b, p, x));
  vectors.push(...tail.vectors);
  coefficient = K.mul(coefficient, K.inverse(tail.scalar));
  if (side === 1) {
    const z = volume(tower, n, minus);
    vectors.unshift(...z.vectors);
    coefficient = K.mul(coefficient, z.scalar);
    semisimple = semisimple.map((row) => row.map((x) => b.neg(x)));
  }
  if (coefficient >= q || norm >= q) {
    throw new Error('Clifford scalar failed rational descent');
  }
  const matrix = a.times(semisimple, unipotent);
  a.checkForm(semisimple, J);
  a.checkForm(unipotent, J);
  const actual = cliff.project(vectors, coefficient),
    determinant = a.solve(matrix).determinant;
  if (
    !equal(matrix, actual.image) ||
    !equal(matrix, a.times(unipotent, semisimple)) ||
    actual.norm !== norm ||
    determinant !== 1
  ) {
    throw new Error('Invalid Clifford norm or vector projection');
  }
  let descent: OrdinaryCliffordLift['descent'];
  if (inner) {
    const j = BigInt(point.point.classCoordinates!.at(-1)!);
    const t = new Rational(j, q - 1 + 2 * Number(minus));
    const lambda = K.at(t.mul(q * Number(minus)).div(q - 1));
    const oddScale = K.at(t.neg());
    coefficient = K.mul(coefficient, lambda);
    norm = K.mul(norm, K.mul(lambda, lambda));
    let conjugate = coefficient;
    if (minus) {
      conjugate = K.mul(coefficient, oddScale);
    }
    if (K.pow(coefficient, q) !== conjugate) {
      throw new Error('The central Spin factors did not descend');
    }
    descent = { field: K.data, projectionScale: 1, oddScale };
  }
  const clifford = {
    target: group.kind,
    vectors,
    scalar: coefficient,
    norm,
    nonsplit: minus,
    ...(descent !== undefined && { descent }),
    ...(d.kernel !== undefined && { volumeIndex: d.kernel.volumeIndex }),
  };
  return {
    kind: 'matrix',
    point,
    field: b.data,
    gram: J,
    matrix,
    semisimple,
    unipotent,
    primary,
    determinant,
    clifford,
  };
}
