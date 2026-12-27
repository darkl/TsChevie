import { CyclotomicHalfPolynomial as Polynomial } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import type { Rational } from '../../../../algebra/Rational.js';
import type { CyclotomicNumber } from '../../../../algebra/CyclotomicNumber.js';
import { centralLattice } from '../../irreducible/type-a/intermediate/CentralLattice.js';
import type {
  IntermediateTypeAClassFamily as Column,
  IntermediateTypeARowFamily as Row,
  IntermediateTypeAMarks,
} from '../../irreducible/type-a/intermediate/CatalogTypes.js';
import type { IntermediateTypeAExpression } from '../../irreducible/type-a/IntermediateTypeAExpression.js';
import { determinantGaussFactor } from '../../irreducible/type-a/ordered/LinearTraceGauss.js';
import { unitaryDeterminantSign } from '../../irreducible/type-a/ordered/TraceWeights.js';
import { polynomial, type NativePoint } from '../Exact.js';
import { termPage, type Prepared } from '../Selection.js';
import type { OrdinaryPageRequest, OrdinaryTerm, OrdinaryValue } from '../Types.js';
import type { OrdinaryTypeAField } from './Types.js';
import { gaussBranches } from './Gauss.js';

type Term = IntermediateTypeAExpression['terms'][number];

// The native flattened terms already contain the Ramanujan weight, the
// Whittaker sign and the ordinary Green coefficients. Only the finite
// scalar is still formal. Each order d divides n, so I/d and (q−ε)/d
// have identical parity for I=gcd(2n,q−ε).
function coefficient(t: Term, period: bigint, unit: CyclotomicNumber) {
  const a = Polynomial.of(t.coefficient);
  if ('gauss' in t && t.gauss !== undefined) {
    return a.mul(determinantGaussFactor(period, t.order, t.gauss.power, () => unit));
  }
  if ('regularScalar' in t && t.regularScalar !== undefined) {
    const scalar = t.regularScalar;
    const signed = a.scale(unitaryDeterminantSign(scalar, period));
    if (scalar.quadraticGauss) {
      return signed.scale(unit).shift(0.5);
    }
    return signed;
  }
  return a;
}

function termReader(formula: IntermediateTypeAExpression, field: OrdinaryTypeAField) {
  const period = BigInt(field.index);
  const components = new Map(
    formula.components.map((c) => [
      c.order,
      c.coordinates.map((p, i) => ({
        ...p,
        degree: c.source.character.factors[i].degree,
        shift: p.shift.toString(),
      })),
    ]),
  );
  const alternatives = gaussBranches(field, formula);
  return (page: OrdinaryPageRequest): OrdinaryValue => {
    function terms(unit: CyclotomicNumber) {
      return termPage(formula.terms, page, (t): OrdinaryTerm => {
        const coordinates = components.get(t.order);
        if (coordinates === undefined) {
          throw new Error('Missing determinant trace coordinates');
        }
        return {
          coefficient: polynomial(coefficient(t, period, unit)),
          phase: { kind: 'determinant', order: t.order, coordinates, arguments: t.theta.argument },
        };
      });
    }
    if (alternatives.length === 1) {
      return { kind: 'generic', terms: terms(alternatives[0].unit) };
    }
    return {
      kind: 'cases',
      branches: alternatives.map(({ condition, unit }) => ({ condition, terms: terms(unit) })),
    };
  };
}

/** Assemble one ordered restriction on the native Jordan or Hermitian cut. */
export function projector(
  r: Row,
  c: Column,
  marks: IntermediateTypeAMarks | undefined,
  field: OrdinaryTypeAField,
  image: boolean,
): Prepared {
  if (field.characteristic === 2 && marks?.additiveCharacterSquareClass === -1) {
    throw new RangeError('Every additive scale in characteristic two is a square');
  }
  const value = r.expression(c, marks);
  const { formula } = value;
  const { scalarModulus, scalarDiscrepancy, scalarCoefficients, determinant } =
    formula.centralFactor;
  const characterConditions = formula.characterConditions.map((condition) => {
    if (condition.kind === 'scalar-trivial') {
      throw new Error('An intermediate projector needs the unrestricted full-group source');
    }
    return condition;
  });
  return {
    degree: formula.degree,
    characterConditions,
    classConditions: formula.conditions,
    determinant: {
      scalarModulus: polynomial(scalarModulus),
      scalarCoefficients,
      scalarDiscrepancy: polynomial(scalarDiscrepancy),
      determinant,
      primaries: formula.source.parameter,
      originPower: formula.selection.originPower,
      additiveCharacterSquareClass: formula.selection.additiveCharacterSquareClass ?? 1,
    },
    value: termReader(formula, field),
    specialize({ fieldSize, character, coordinates, central }: NativePoint) {
      let extension = central?.extension;
      if (image) {
        // On the normalized special lift only extension zero kills the full finite centre.
        extension = 0;
      }
      let torus: readonly Rational[] | undefined = central?.torus;
      if (central?.digits !== undefined) {
        torus = centralLattice(c.domain, fieldSize).torus(c.obstruction, central.digits);
      }
      const row = {
        starts: character,
        ...(extension !== undefined && { extension }),
        ...(central?.weight !== undefined && { torusWeight: central.weight }),
      };
      const column = { starts: coordinates, ...(torus !== undefined && { torus }) };
      return value.polynomialValue(fieldSize, row, column).evaluate(fieldSize);
    },
  };
}
