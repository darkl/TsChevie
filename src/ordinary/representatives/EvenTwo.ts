import type { OrdinaryFamily, OrdinaryFamilyPoint, OrdinaryOrthogonalGroup } from '../index.js';
import { moduloOne } from '../../rootdata/semisimple/geometric/TorsionCoordinates.js';
import { turn } from '../../unipotent/class-functions/selection/Exact.js';
import { fields } from './Field.js';
import { direct, equal, matrices } from './Matrix.js';
import { fixedQuadratic, freeQuadratic } from './OrthogonalChains.js';
import { checkQuadratic } from './Quadratic.js';
import { fieldRank, quadraticTransport } from './QuadraticOrientation.js';
import { free } from './Reciprocal.js';
import type { OrdinaryMatrixRepresentative, OrdinaryPrimaryBlock } from './Types.js';

/** In even characteristic the multiplier has a unique rational square
 * root. Transport the underlying isometry in a quadratic Witt basis,
 * then multiply its semisimple part by this scalar. */
export function evenTwoRepresentative(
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
    b = tower.base,
    a = matrices(b),
    rank = group.dimension / 2;
  const v = point.point.eigenvalues!;
  const root = moduloOne(turn(v.mu ?? 0).mul(q / 2)),
    c = b.at(root),
    multiplier = b.mul(c, c);
  const blocks = fixedQuadratic(b, d),
    primary: OrdinaryPrimaryBlock[] = [];
  const fixed = d.plusOne ?? d.fixed;
  if (fixed !== undefined) {
    primary.push({ turn: String(root), degree: 1, partition: fixed.partition });
  }
  const start = Number(group.group === 'GO' || group.group === 'GSO');
  for (const [i, slot] of d.slots.entries()) {
    const t = turn(v[f.inputs[i + start].name]);
    const orbit = { ...slot, turn: String(t) };
    primary.push({ ...orbit, turn: String(moduloOne(t.add(root))) });
    for (const x of free(tower, orbit, true, 1)) {
      blocks.push(freeQuadratic(b, x, slot.degree, slot.sign));
    }
  }
  let odd: boolean | undefined;
  if (!d.fused && (d.orientation === 'even' || d.orientation === 'odd')) {
    // D2 orders the second tensor factor first, as for odd fields.
    odd = (d.orientation === 'odd') !== (d.plusOne?.rank === 2);
  }
  const { p, Q } = quadraticTransport(tower, blocks, rank, group.form === 'nonsplit', odd);
  const iso = a.conjugate(p, direct(blocks.map((x) => x.s)));
  const semisimple = iso.map((row) => row.map((x) => b.mul(x, c)));
  const unipotent = a.conjugate(p, direct(blocks.map((x) => x.u)));
  const matrix = a.times(semisimple, unipotent),
    determinant = a.solve(matrix).determinant;
  checkQuadratic(b, semisimple, Q, multiplier);
  checkQuadratic(b, unipotent, Q);
  const gram = checkQuadratic(b, matrix, Q, multiplier);
  const action = a.times(iso, unipotent);
  const dickson =
    fieldRank(
      b,
      action.map((row, i) => row.map((x, j) => b.add(x, Number(i === j)))),
    ) % 2;
  if (
    d.component !== 1 - 2 * dickson ||
    determinant !== b.pow(multiplier, rank) ||
    !equal(matrix, a.times(unipotent, semisimple))
  ) {
    throw new Error('Invalid orthogonal Jordan factors or Dickson invariant');
  }
  const data = {
    kind: 'matrix' as const,
    point,
    field: b.data,
    gram,
    quadratic: Q,
    primary,
    matrix,
    semisimple,
    unipotent,
    determinant,
    multiplier,
  };
  if (group.group === 'PSO' || group.group === 'PGO') {
    return { ...data, quotient: { kernel: 'scalars', stabilizer: 1 } };
  }
  if (group.group === 'PSO-image' || group.group === 'PO-image') {
    return { ...data, quotient: { kernel: 'sign', stabilizer: 1 } };
  }
  return data;
}
