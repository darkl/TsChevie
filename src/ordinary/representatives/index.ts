import type { OrdinaryCharacterSelector, OrdinaryFamilyPoint } from '../index.js';
import { exceptionalE } from './minuscule/Index.js';
import { vectorGroup } from '../../unipotent/class-functions/selection/spin/Frame.js';
import { integer } from '../../unipotent/class-functions/selection/Exact.js';
import { safeNumber } from '../../algebra/Rational.js';
import { spinRepresentative } from './Spin.js';
export { ordinarySpinMatrix } from './Exterior.js';
import { evenTwoRepresentative } from './EvenTwo.js';
import { evenRepresentative } from './Even.js';
import { planeRepresentative } from './Plane.js';
import { polarLift } from './Polar.js';
import { oddRepresentative } from './Odd.js';
import { reciprocalRepresentative } from './Reciprocal.js';
import { largeReeRepresentative } from './ree-f4/Index.js';
import { exceptionalRepresentative, models } from './Exceptional.js';
import { trialityRepresentative } from './Triality.js';
import { torusRepresentative } from './Torus.js';
import { smallReeRepresentative } from './SmallRee.js';
import { suzukiRepresentative } from './Suzuki.js';
import { typeARepresentative } from './TypeA.js';
import type {
  OrdinaryMatrixRepresentative,
  OrdinaryRepresentativeRequest,
  OrdinaryRepresentativeLimits,
} from './Types.js';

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
  limits: OrdinaryRepresentativeLimits = {},
): OrdinaryMatrixRepresentative {
  const f = s.family(id);
  if (f.side !== 'class') {
    throw new RangeError('Select a class family');
  }
  const q = safeNumber(integer(fieldSize));
  if (s.group.kind === 'ree-f4' || s.group.kind === 'tits') {
    return largeReeRepresentative(models.f4, f, q, choose(s, id, q, options));
  }
  if (s.group.kind === 'suzuki') {
    return suzukiRepresentative(f, q, choose(s, id, q, options));
  }
  if (s.group.kind === 'ree-g2') {
    return smallReeRepresentative(f, q, choose(s, id, q, options));
  }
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
  if (s.group.kind === 'torus') {
    return torusRepresentative(s.group.frobenius, q, choose(s, id, q, options));
  }
  if (s.group.kind === 'triality') {
    return trialityRepresentative(f, q, choose(s, id, q, options));
  }
  if (s.group.kind === 'plane') {
    return planeRepresentative(s.group, f, q, choose(s, id, q, options));
  }
  const g = s.group;
  if (
    g.kind === 'orthogonal' ||
    ((g.kind === 'spin' ||
      g.kind === 'omega' ||
      g.kind === 'pomega' ||
      g.kind === 'gspin' ||
      g.kind === 'half-spin' ||
      g.kind === 'half-spin-image' ||
      g.kind === 'regular-spin') &&
      'characteristic' in g &&
      g.characteristic === 2)
  ) {
    const vector = vectorGroup(g);
    const point = choose(s, id, q, options);
    if (vector.dimension % 2 === 0) {
      if (vector.characteristic === 2) {
        const data = evenTwoRepresentative(vector, f, q, point);
        if (g.kind === 'regular-spin') {
          const plan = s.parameters(id);
          if (plan.kind !== 'orthogonal-orbits' || plan.centralFrobenius === undefined) {
            throw new Error('Missing central action');
          }
          const factor = torusRepresentative(plan.centralFrobenius, q, point);
          return {
            ...data,
            centralFactor: { field: factor.field, matrix: factor.matrix, ...factor.torus! },
          };
        }
        return data;
      }
      return evenRepresentative(vector, f, q, point);
    }
    if (vector.characteristic === 2) {
      const quotient = reciprocalRepresentative(
        { kind: 'sp', rank: (vector.dimension - 1) / 2, characteristic: 2 },
        f,
        q,
        point,
      );
      return oddRepresentative(vector, f, q, point, polarLift(quotient));
    }
    const base = reciprocalRepresentative(
      { kind: 'so-odd', rank: (vector.dimension - 1) / 2 },
      f,
      q,
      point,
    );
    return oddRepresentative(vector, f, q, point, base);
  }
  if (
    (g.kind === 'spin' ||
      g.kind === 'gspin' ||
      g.kind === 'regular-spin' ||
      g.kind === 'omega' ||
      g.kind === 'pomega' ||
      g.kind === 'half-spin' ||
      g.kind === 'half-spin-image') &&
    'qMod8' in g
  ) {
    return spinRepresentative(g, f, q, choose(s, id, q, options));
  }
  if (s.group.kind === 'e6' || s.group.kind === 'e7') {
    const limit = limits.maxFixedBorels ?? 100000;
    if (!Number.isSafeInteger(limit) || limit < 0) {
      throw new RangeError('Use a nonnegative safe integer for maxFixedBorels');
    }
    return exceptionalE(s.group, f, q, choose(s, id, q, options), limit);
  }
  if (s.group.kind === 'g2' || s.group.kind === 'f4') {
    return exceptionalRepresentative(s.group.kind, f, q, choose(s, id, q, options));
  }
  throw new RangeError('Matrix representatives unavailable for ' + s.group.kind);
}
