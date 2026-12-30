import type { OrdinaryCharacterSelector, OrdinaryFamilyPoint } from '../index.js';
import { integer } from '../../unipotent/class-functions/selection/Exact.js';
import { safeNumber } from '../../algebra/Rational.js';
import { evenRepresentative } from './Even.js';
import { oddRepresentative } from './Odd.js';
import { reciprocalRepresentative } from './Reciprocal.js';
import { exceptionalRepresentative } from './Exceptional.js';
import { typeARepresentative } from './TypeA.js';
import type { OrdinaryMatrixRepresentative, OrdinaryRepresentativeRequest } from './Types.js';

export type { OrdinaryMatrixField } from './Field.js';
export type * from './Types.js';

function choose(
  s: OrdinaryCharacterSelector,
  id: string,
  q: number,
  options?: OrdinaryRepresentativeRequest,
): OrdinaryFamilyPoint {
  if (s.multiplicity(id, q) === '0') {
    throw new RangeError('The class family is empty at this field');
  }
  if (options === undefined) {
    const item = s.points(id, q, { limit: 1 }).items[0];
    if (item === undefined) {
      throw new Error('No representative for a nonempty family');
    }
    return item;
  }
  if (Object.keys(options).length !== 1) {
    throw new RangeError('Specify a single class specialization');
  }
  let item: OrdinaryFamilyPoint;
  if ('key' in options) {
    item = s.replay(options.key);
  } else if ('parameters' in options) {
    item = s.fromParameters(id, q, options.parameters);
  } else if ('point' in options) {
    item = s.fromPoint(id, options.point);
  } else {
    throw new RangeError('Unknown specialization request');
  }
  if (item.id !== id || BigInt(item.point.fieldSize) !== BigInt(q)) {
    throw new RangeError('Wrong family or field in the selected point');
  }
  return item;
}

/** Construct a deterministic matrix for a rational class family or a selected point.
 * The returned field model, commuting Jordan factors and quotient corrections are
 * plain worker data. Unsupported presentations and invalid points throw RangeError. */
export function ordinaryClassRepresentative(
  s: OrdinaryCharacterSelector,
  id: string,
  fieldSize: number | string,
  options?: OrdinaryRepresentativeRequest,
): OrdinaryMatrixRepresentative {
  const f = s.family(id);
  if (f.side !== 'class') {
    throw new RangeError('Select a class family');
  }
  const q = safeNumber(integer(fieldSize));
  if (f.domain.kind === 'determinant' || s.group.kind === 'gl' || s.group.kind === 'gu') {
    return typeARepresentative(s, f, q, choose(s, id, q, options));
  }
  if (
    s.group.kind === 'sp' ||
    s.group.kind === 'so-odd' ||
    s.group.kind === 'gsp' ||
    s.group.kind === 'psp' ||
    s.group.kind === 'pgsp'
  ) {
    return reciprocalRepresentative(s.group, f, q, choose(s, id, q, options));
  }
  if (
    s.group.kind === 'orthogonal' &&
    s.group.dimension % 2 !== 0 &&
    s.group.characteristic === 0
  ) {
    const point = choose(s, id, q, options);
    const base = reciprocalRepresentative(
      { kind: 'so-odd', rank: (s.group.dimension - 1) / 2 },
      f,
      q,
      point,
    );
    return oddRepresentative(s.group, f, q, point, base);
  }
  if (s.group.kind === 'orthogonal' && s.group.characteristic === 0) {
    return evenRepresentative(s.group, f, q, choose(s, id, q, options));
  }
  if (s.group.kind === 'g2' || s.group.kind === 'f4') {
    return exceptionalRepresentative(s.group.kind, f, q, choose(s, id, q, options));
  }
  throw new RangeError('Matrix representatives unavailable for ' + s.group.kind);
}
