import { turn } from '../../unipotent/class-functions/selection/Exact.js';
import type { OrdinaryFamily, OrdinaryFamilyPoint, OrdinaryCharacterSelector } from '../index.js';
import { digits, fields, type Field } from './Field.js';
import { direct, equal, identity, matrices, reversal, table, type Matrix } from './Matrix.js';
import { unitaryChains, unitaryOrbit } from './Unitary.js';
import type { OrdinaryMatrixRepresentative, OrdinaryPrimaryBlock } from './Types.js';

/** Multiplication on 1,z,...,z^(d−1) over the matrix entry field. */
export function multiplication(field: Field, size: number, d: number, x: number) {
  const columns = Array.from({ length: d }, (_, j) => digits(field.mul(x, size ** j), size, d));
  return table(d, (i, j) => columns[j][i]);
}

function spectrum(
  s: OrdinaryCharacterSelector,
  f: OrdinaryFamily,
  item: OrdinaryFamilyPoint,
): OrdinaryPrimaryBlock[] {
  const domain = f.domain;
  if (domain.kind === 'primary' && domain.action !== 'reciprocal') {
    return domain.slots.map(({ degree, partition }, i) => ({
      degree,
      partition,
      turn: String(item.point.eigenvalues![f.inputs[i].name]),
    }));
  }
  const plan = s.parameters(f.id);
  if (plan.kind !== 'determinant' || item.expanded === undefined) {
    throw new RangeError('Expected a type A class');
  }
  const turns = item.expanded.turns;
  return plan.expansion.map(({ slot, period }, i) => ({
    degree: period,
    partition: plan.domain.slots[slot].partition,
    turn: turns[i],
  }));
}

export function jordan(n: number) {
  const u = identity(n);
  for (let i = 0; i + 1 < n; i++) {
    u[i][i + 1] = 1;
  }
  return u;
}

export function typeARepresentative(
  s: OrdinaryCharacterSelector,
  f: OrdinaryFamily,
  q: number,
  item: OrdinaryFamilyPoint,
): OrdinaryMatrixRepresentative {
  const blocks = spectrum(s, f, item);
  const d = f.domain;
  const unitary = s.group.kind === 'gu' || (d.kind === 'determinant' && d.step === -1);
  const { base, over } = fields(q, unitary);
  let involution = 1;
  if (unitary) {
    involution = q;
  }
  const a = matrices(base, involution);
  let chains: ReturnType<typeof unitaryChains> | undefined;
  if (unitary) {
    chains = unitaryChains(base, q, a);
  }
  const semisimpleBlocks: Matrix[] = [],
    unipotentBlocks: Matrix[] = [],
    forms: Matrix[] = [];
  for (const block of blocks) {
    const { degree, partition } = block;
    let length = degree;
    if (unitary && degree % 2 === 0) {
      length = degree / 2;
    }
    const E = over(length);
    const alpha = E.at(turn(block.turn));
    let operator: Matrix = multiplication(E, base.size, length, alpha);
    let gram: Matrix = identity(degree);
    if (unitary) {
      const orbit = unitaryOrbit(a, q, E, operator, degree);
      operator = orbit.operator;
      gram = orbit.gram;
      a.checkForm(operator, gram);
    }
    for (const l of partition) {
      semisimpleBlocks.push(a.tensor(operator, identity(l)));
      unipotentBlocks.push(a.tensor(identity(degree), chains?.unipotent(l) ?? jordan(l)));
      if (chains !== undefined) {
        forms.push(a.tensor(gram, chains.form(l)));
      }
    }
  }
  const mark = f.marks.find((m) => m.kind === 'determinant-class');
  const label = mark?.labelPower ?? 0;
  const source = direct(semisimpleBlocks),
    unip = direct(unipotentBlocks);
  const n = source.length;
  let p = identity(n);
  let gram: Matrix | undefined;
  if (chains !== undefined) {
    gram = reversal(n);
    p = chains.transport(direct(forms), mark?.markCount ?? 1, label);
  } else {
    p[0][0] = base.pow(base.generator, label);
  }
  const semisimple = a.conjugate(p, source),
    unipotent = a.conjugate(p, unip);
  const matrix = a.times(semisimple, unipotent);
  if (!equal(matrix, a.times(unipotent, semisimple))) {
    throw new Error('Jordan factors do not commute');
  }
  if (gram !== undefined) {
    a.checkForm(semisimple, gram);
    a.checkForm(unipotent, gram);
    a.checkForm(matrix, gram);
  }
  const determinant = a.solve(matrix).determinant;
  let lift: OrdinaryMatrixRepresentative['lift'];
  if (d.kind === 'determinant' && mark !== undefined) {
    const scalar = item.expanded?.scalar;
    if (scalar === undefined) {
      throw new Error('Missing central correction');
    }
    const det = turn(scalar).mul(n);
    if (
      base.at(det) !== determinant ||
      det.sub(turn(mark.determinantExponent + '/' + (q - d.step))).denominator !== 1n
    ) {
      throw new Error('Failed determinant fibre check');
    }
    lift = {
      ...mark,
      scalar,
      torus: item.point.central?.torus?.map(String) ?? [],
      kernelOrder: d.central.kernelOrder,
    };
  }
  return {
    kind: 'matrix',
    field: base.data,
    matrix,
    semisimple,
    unipotent,
    determinant,
    primary: blocks,
    point: item,
    ...(gram !== undefined && { gram }),
    ...(lift !== undefined && { lift }),
  };
}
