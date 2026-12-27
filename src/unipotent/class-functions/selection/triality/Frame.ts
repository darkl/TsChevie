import { blockDiagonal, integerInverse, type Matrix } from '../../../../algebra/Matrix.js';
import { q } from '../../../../algebra/LaurentPolynomial.js';
import { rootdatum } from '../../../../rootdata/RootDatumConstructors.js';
import { spets } from '../../../../rootdata/RootDatumCoset.js';
import { trialityCentralTransport } from '../../irreducible/triality/TrialityCentral.js';
import { centralTorusExpression } from '../../symbolic/CentralExpression.js';
import { centralFrobenius } from '../../symbolic/CentralTorus.js';
import { chart, matrix, rationalMatrix } from '../Tori.js';
import { polynomial } from '../Exact.js';
import type { OrdinaryTrialityGroup, OrdinaryTrialityCentre } from './Types.js';

const names = { adjoint: '3D4', 'simply-connected': '3D4sc', regular: '3gpin8' } as const;

function ambient(group: OrdinaryTrialityGroup) {
  if (group.isogeny === 'lattice') {
    if ('orientation' in group || 'centralFrobenius' in group) {
      throw new RangeError('Specify the whole Frobenius action on the triality lattice');
    }
    return spets(rootdatum(group.simpleRoots, group.simpleCoroots), group.frobenius);
  }
  if (
    !Object.hasOwn(names, group.isogeny) ||
    'simpleRoots' in group ||
    'simpleCoroots' in group ||
    'frobenius' in group
  ) {
    throw new RangeError('Choose a named triality form or a complete based lattice');
  }
  const original = rootdatum(names[group.isogeny]);
  let base = original;
  if (group.orientation === 'inverse') {
    base = spets(original.W, integerInverse(original.F));
  } else if (group.orientation !== undefined && group.orientation !== 'forward') {
    throw new RangeError('Choose forward or inverse triality');
  }
  if (group.centralFrobenius === undefined) {
    return base;
  }
  const extra = centralFrobenius(group.centralFrobenius.length, group.centralFrobenius);
  const extend = (m: Matrix) => m.map((r) => [...r, ...Array<number>(extra.length).fill(0)]);
  return spets(
    rootdatum(extend(base.W.simpleroots), extend(base.W.simplecoroots)),
    blockDiagonal(base.F, extra),
  );
}

export function trialityFrame(group: OrdinaryTrialityGroup) {
  const transport = trialityCentralTransport(ambient(group));
  const { centralFrobenius: action, centralBasis, derived, centralOrder: order } = transport;
  const central = centralTorusExpression(action);
  const description: OrdinaryTrialityCentre = {
    basis: rationalMatrix(centralBasis),
    frobenius: rationalMatrix(action),
    relations: matrix(action.map((row, i) => row.map((a, j) => q.mul(a).sub(Number(i === j))))),
    order: polynomial(order),
    theta: chart(central.theta),
  };
  return { transport, derived, central, description, order, characteristic: group.characteristic };
}
export type Frame = ReturnType<typeof trialityFrame>;
