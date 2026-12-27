import { finiteField } from '../../../../algebra/FiniteField.js';
import { Rational } from '../../../../algebra/Rational.js';
import {
  RationalLaurentPolynomial,
  type ValuePolynomial,
} from '../../../../algebra/RationalLaurentPolynomial.js';
import { moduloOne } from '../../../../rootdata/semisimple/geometric/TorsionCoordinates.js';
import type { TrialityClassData } from '../../irreducible/triality/classes/TrialityClassTypes.js';
import { centralTorusExpression } from '../../symbolic/CentralExpression.js';
import { polynomial, type NativePoint } from '../Exact.js';
import { termPage, type Prepared } from '../Selection.js';
import type { OrdinaryTerm, OrdinaryPageRequest } from '../Types.js';
import type { Frame } from './Frame.js';
import type { Row } from './Series.js';
import type { Stratum } from './Strata.js';

export interface Column {
  parameter: Stratum['parameter'];
  data: TrialityClassData;
}

export interface Character {
  row: Row;
  degree: ValuePolynomial;
}

function eigenvalues(p: Stratum['parameter'], { fieldSize, coordinates }: NativePoint) {
  switch (p.kind) {
    case 'fixed':
      return {};
    case 'cyclic': {
      const modulus = p.modulus.evaluate(fieldSize).toBigInt();
      const j = coordinates[0];
      if (
        (2n * j) % modulus === 0n ||
        (p.excludedStep !== undefined && j % p.excludedStep.evaluate(fieldSize).toBigInt() === 0n)
      ) {
        throw new RangeError('This cyclic class parameter belongs to a larger centralizer');
      }
      return { x: moduloOne(new Rational(j, modulus)) };
    }
    case 'regular': {
      const turns = centralTorusExpression(p.torus.F).point(fieldSize, coordinates);
      return Object.fromEntries(turns.map((v, i) => ['x' + (i + 1), v]));
    }
  }
}

function centralPoint({ central }: Frame, { fieldSize, central: input }: NativePoint) {
  if (input === undefined) {
    return undefined;
  }
  const { weight, torus } = input;
  let digits: readonly bigint[] | undefined = input.digits;
  if (torus !== undefined) {
    digits = central.digits(fieldSize, torus);
  }
  if (weight === undefined || digits === undefined || central.frobenius.length === 0) {
    throw new RangeError(
      'Supply the central weight and class digits only for a connected central torus',
    );
  }
  return { weight, digits };
}

type Source = ReturnType<Row['make']>;
type Sum = Exclude<Source, { readonly value: ValuePolynomial }>;

function term(t: Sum['terms'][number]): OrdinaryTerm {
  const coefficient = polynomial(t.coefficient);
  const args = t.theta.argument;
  if ('twiceCharacterWeight' in t) {
    const powers = args.map((argument, i) => ({
      argument,
      exponent: polynomial(new RationalLaurentPolynomial(t.twiceCharacterWeight[i], 2)),
    }));
    return { coefficient, phase: { kind: 'eigenvalues', arguments: [], powers } };
  }
  return { coefficient, phase: { kind: 'eigenvalues', arguments: args, powers: [] } };
}

export function prepare(
  frame: Frame,
  { row, degree }: Character,
  { parameter, data }: Column,
): Prepared {
  const source = row.make(data.parameter);
  const expression = frame.transport.expression(source);
  return {
    degree,
    classConditions: data.conditions,
    ...(frame.description.basis.length > 0 && { central: frame.description.theta }),
    value(page: OrdinaryPageRequest) {
      if ('value' in source) {
        const single: OrdinaryTerm = {
          coefficient: polynomial(source.value),
          phase: { kind: 'eigenvalues', arguments: [], powers: [] },
        };
        return { kind: 'generic', terms: termPage([single], page, (t) => t) };
      }
      return {
        kind: 'generic',
        terms: termPage<Sum['terms'][number], OrdinaryTerm>(source.terms, page, term),
      };
    },
    specialize(point: NativePoint) {
      const { fieldSize, character } = point;
      if ((finiteField(fieldSize, 0).characteristic === 2) !== (frame.characteristic === 2)) {
        throw new RangeError('Field size does not match this triality branch');
      }
      const central = centralPoint(frame, point);
      return expression.specialize({
        fieldSize,
        character,
        eigenvalues: eigenvalues(parameter, point),
        ...(central !== undefined && { central }),
      });
    },
  };
}
