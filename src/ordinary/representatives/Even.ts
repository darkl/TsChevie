import type {
  OrdinaryFamily,
  OrdinaryFamilyPoint,
  OrdinaryOrthogonalBlock,
  OrdinaryOrthogonalGroup,
} from '../index.js';
import { moduloOne } from '../../rootdata/semisimple/geometric/TorsionCoordinates.js';
import { turn } from '../../unipotent/class-functions/selection/Exact.js';
import { fields } from './Field.js';
import { direct, equal, matrices } from './Matrix.js';
import { transport } from './Forms.js';
import { evenForm, orientation } from './Frame.js';
import { fixed, free, restrict, scalar, type Block } from './Reciprocal.js';
import type { OrdinaryMatrixRepresentative, OrdinaryPrimaryBlock } from './Types.js';

/** Ordered rational Witt bases for proper, improper and scalar lifts.
 * A square multiplier scales the isometry after choosing its primaries.
 * Nonsquare slots are already in the multiplier-relative tori. */
export function evenRepresentative(
  group: OrdinaryOrthogonalGroup,
  f: OrdinaryFamily,
  q: number,
  point: OrdinaryFamilyPoint,
): OrdinaryMatrixRepresentative {
  const d = f.domain;
  if (d.kind !== 'orthogonal-class') {
    throw new RangeError('Expected an orthogonal vector class');
  }
  const tower = fields(q, false),
    b = tower.base;
  const v = point.point.eigenvalues!;
  const rank = group.dimension / 2;
  const nonsplit = group.form === 'nonsplit',
    twist = d.multiplierSquareClass === 'nonsquare';
  const root = turn(v.c ?? 0),
    mu = b.at(turn(v.mu ?? 0));
  const primary: OrdinaryPrimaryBlock[] = [],
    blocks: Block[] = [];
  const frame = orientation(b);
  const marked = d.orientation !== undefined && d.orientation !== 'unique' && !d.fused;
  const witt = d.slots.reduce((s, p) => s * p.sign ** p.partition.reduce((a, k) => a + k, 0), 1);
  function fixedSpace(x: OrdinaryOrthogonalBlock, negative: boolean, exchanged: boolean) {
    let t = root,
      degree = 1;
    if (negative) {
      t = moduloOne(t.add(turn('1/2')));
    }
    let local = x;
    if (exchanged) {
      degree = 2;
      if (x.form === undefined) {
        // In odd return dimension the trace discriminant is nonsquare.
        const sign = -((-1) ** ((q - 1) / 2)) * (1 - 2 * Number(nonsplit)) * witt;
        local = { ...x, discriminantSign: sign as 1 | -1 };
      }
    }
    const E = tower.over(degree);
    primary.push({ degree, turn: String(t), partition: x.partition });
    const chains = fixed(E, { kind: 'block', ...local, sign: 1 }, false);
    if (exchanged) {
      if (marked) {
        frame.exchanged(E, direct(chains.map((a) => a.h)), x.form === 'nonsplit');
      }
    } else if (marked) {
      // In type D the first weighted diagram has a positive half-spectrum.
      // In the tensor frame 11,2 is supported on the second simple root.
      if (x.partition.some((d) => d % 2 !== 0) || x.rank % 2 !== 0) {
        throw new Error('An unfused fixed space needs a very-even partition');
      }
      frame.veryEven(x.rank, x.label === '11,2' || x.label.endsWith('-'));
      for (const a of chains) {
        frame.linear(a.h.length / 2);
      }
    }
    for (const chain of chains) {
      const data = { ...chain, s: scalar(E.at(t), chain.s.length) };
      if (exchanged) {
        blocks.push(restrict(E, q, data));
      } else {
        blocks.push(data);
      }
    }
  }
  if (d.plusOne !== undefined) {
    fixedSpace(d.plusOne, false, false);
  }
  if (d.minusOne !== undefined) {
    fixedSpace(d.minusOne, true, false);
  }
  if (d.exchanged !== undefined) {
    fixedSpace(d.exchanged, false, true);
  }
  const start = f.inputs.length - d.slots.length;
  for (const [i, slot] of d.slots.entries()) {
    let t = turn(v[f.inputs[start + i].name]);
    if (!twist) {
      t = moduloOne(t.add(root));
    }
    const block = { ...slot, turn: String(t) };
    primary.push(block);
    for (const x of free(tower, block, false, mu)) {
      if (marked) {
        if (slot.sign === 1) {
          frame.linear(x.h.length / 2);
        } else {
          frame.unitary(tower.over(2 * slot.degree), slot.degree, x.h);
        }
      }
      blocks.push(x);
    }
  }
  const J = evenForm(b, rank, nonsplit),
    H = direct(blocks.map((a) => a.h));
  if (H.length !== J.length) {
    throw new Error('Wrong orthogonal lift dimension');
  }
  let p = transport(b, H, J, false);
  if (marked) {
    p = frame.adjust(p, nonsplit, d.orientation === 'odd');
  }
  const a = matrices(b);
  const semisimple = a.conjugate(p, direct(blocks.map((x) => x.s)));
  const unipotent = a.conjugate(p, direct(blocks.map((x) => x.u)));
  const matrix = a.times(semisimple, unipotent),
    determinant = a.solve(matrix).determinant;
  a.checkForm(semisimple, J, mu);
  a.checkForm(unipotent, J);
  let target = b.pow(mu, rank);
  if (d.component === -1) {
    target = b.neg(target);
  }
  if (target !== determinant || !equal(matrix, a.times(unipotent, semisimple))) {
    throw new Error('Invalid orthogonal Jordan factors');
  }
  const data = {
    kind: 'matrix' as const,
    point,
    field: b.data,
    gram: J,
    primary,
    matrix,
    semisimple,
    unipotent,
    determinant,
    multiplier: mu,
  };
  const stabilizer = d.scalarOrder ?? 1;
  if (group.group === 'PSO' || group.group === 'PGO') {
    return { ...data, quotient: { kernel: 'scalars', stabilizer } };
  }
  if (group.group === 'PSO-image' || group.group === 'PO-image') {
    return { ...data, quotient: { kernel: 'sign', stabilizer } };
  }
  return data;
}
