import { torusModel } from './TorusPoints.js';
import { characteristicPolynomial } from '../../../algebra/CharacteristicPolynomial.js';
import { ONE, ZERO } from '../../../algebra/LaurentPolynomial.js';
import { transpose } from '../../../algebra/Matrix.js';
import { centralTorusExpression } from '../symbolic/CentralExpression.js';
import { polynomial, type NativePoint } from './Exact.js';
import { phasePages, selector, type Entry, type Prepared } from './Selection.js';
import { chart, torusRelations } from './Tori.js';
import type {
  OrdinaryCharacterSelector,
  OrdinaryGroup,
  OrdinaryPageRequest,
  OrdinaryTerm,
} from './Types.js';

type TorusGroup = Extract<OrdinaryGroup, { kind: 'torus' }>;

/** All characters and classes of T^F in the input basis, without a choice of Smith generators. */
export function rationalTorus(input: TorusGroup): OrdinaryCharacterSelector {
  if (!Array.isArray(input.frobenius)) {
    throw new RangeError('Specify the integral torus Frobenius matrix');
  }
  const pairing = centralTorusExpression(input.frobenius);
  const { frobenius, theta } = pairing;
  const group = Object.freeze({ kind: 'torus' as const, frobenius });
  const order = polynomial(characteristicPolynomial(frobenius));
  const unit = polynomial(ONE);
  const point = chart(theta);

  // The right relation on a weight row becomes the transposed
  // column relation. The chart maps each tuple to turns modulo one.
  function* families(dual: boolean): Generator<Entry<null>, void, undefined> {
    let action = frobenius;
    let coordinate = point;
    let prefix = 'j';
    let label = 'Point';
    if (dual) {
      action = transpose(frobenius);
      coordinate = { numerator: transpose(point.numerator), denominator: point.denominator };
      prefix = 'k';
      label = 'Weight';
    }
    yield {
      series: 'T',
      label,
      multiplicity: order,
      ...(dual && { degree: unit }),
      ...(!dual && { centralizerOrder: order }),
      domain: { kind: 'torus', relations: torusRelations(action), chart: coordinate },
      inputs: action.map((_, i) => ({ kind: 'lattice', name: prefix + (i + 1) })),
      native: null,
    };
  }

  function prepare(): Prepared {
    // An empty tuple is encoded by the constant column [1] in a bilinear phase.
    let phase = point;
    if (frobenius.length === 0) {
      phase = { numerator: [[polynomial(ZERO)]], denominator: unit };
    }
    const term: OrdinaryTerm = { coefficient: unit, phase: { kind: 'bilinear', ...phase } };
    const read = phasePages([term], (x) => x);
    return {
      degree: ONE,
      value(page: OrdinaryPageRequest) {
        return { kind: 'generic', terms: read(page) };
      },
      specialize({ fieldSize, character, coordinates }: NativePoint) {
        return pairing.specialize(fieldSize, { weight: character, digits: coordinates });
      },
    };
  }

  return selector(
    group,
    () => families(true),
    () => families(false),
    prepare,
    undefined,
    (f) => torusModel(frobenius, f),
  );
}
