import { Rational } from '../../../../algebra/Rational.js';
import { quadraticSigns } from '../../irreducible/signed/SignedSpinDomain.js';
import { vectorPhaseTerms } from '../../irreducible/spin-exchange/ExchangeOrdinary.js';
import type { HalfSpinNonliftingFamily } from '../../irreducible/spin-catalog/half-spin/ClassTypes.js';
import type { HalfSpinRowFamily } from '../../irreducible/spin-catalog/rows/HalfSpinRowTypes.js';
import {
  nonliftingFormula,
  nonliftingValue,
} from '../../irreducible/spin-catalog/rows/NonliftingValues.js';
import type {
  HalfSpinTorusTerm,
  HalfSpinLogarithm,
} from '../../irreducible/spin-catalog/torus/ExpressionTypes.js';
import { polynomial, type NativePoint } from '../Exact.js';
import { termPage, type Prepared } from '../Selection.js';
import type { OrdinaryPageRequest, OrdinaryTerm } from '../Types.js';
import type { OrdinaryHalfSpinLogarithm } from './Types.js';
import type { Comparisons } from './Comparisons.js';
import { affine, branches, encodeTerms } from './Phases.js';

function logarithm(v: HalfSpinLogarithm): OrdinaryHalfSpinLogarithm {
  if (v instanceof Rational) {
    return { kind: 'constant', turns: v.toString() };
  }
  return v;
}

export function pairing(t: HalfSpinTorusTerm): OrdinaryTerm {
  const { absoluteGauss, calibration } = t;
  return {
    coefficient: polynomial(t.coefficient),
    phase: {
      kind: 'half-spin',
      pairing: t.pairing.map(({ dual, point, factor }) => ({
        dual: logarithm(dual),
        point: logarithm(point),
        factor: polynomial(factor),
      })),
      ...(absoluteGauss === true && { absoluteGauss }),
      ...(calibration !== undefined && {
        calibration: { ...calibration, rotationTrace: polynomial(calibration.rotationTrace) },
      }),
    },
  };
}

/** Use the actual quotient tori on faithful and signed sources. Vector
 * extensions instead multiply the projection by c and cancel its scalar. */
export function nonlifting(
  row: HalfSpinRowFamily,
  column: HalfSpinNonliftingFamily,
  marks: Comparisons,
  maximumTerms?: number,
): Prepared {
  const { degree } = row;
  const formula = nonliftingFormula(row, column, maximumTerms);
  if (formula.kind === 'torus') {
    const e = formula.expression({
      ...marks.torus(column.volumeIndex),
      ...(maximumTerms !== undefined && { maximumTerms }),
    });
    return {
      degree,
      value: branches(
        e.branches.map(({ terms, source, orientation }) => ({
          condition: {
            kind: 'spin-frame',
            eligibility: source.eligibility,
            orientation: { ...column.orientation, value: orientation },
          },
          terms: (page) => termPage(terms, page, pairing),
        })),
      ),
      specialize({ fieldSize, coordinates, character }: NativePoint) {
        return e.polynomialValue(fieldSize, character, coordinates).evaluate(fieldSize);
      },
    };
  }
  function specialize({ fieldSize, coordinates, character }: NativePoint) {
    const r = row.specialize(fieldSize, character);
    const c = column.specialize(fieldSize, coordinates);
    return nonliftingValue(r, c, {}, formula).evaluate(fieldSize);
  }
  if (formula.kind === 'zero') {
    return {
      degree,
      specialize,
      value: () => ({ kind: 'generic', terms: { items: [], nextOffset: null } }),
    };
  }
  const { source, sign, scalar } = formula;
  const { minus } = quadraticSigns(BigInt(row.residue));
  const encode = encodeTerms(source);
  return {
    degree,
    specialize,
    classConditions: formula.branches[0].expression.conditions,
    value: branches(
      formula.branches.map(({ orientation, expression }) => {
        const count = expression.characterCoordinates.length;
        const terms = affine(
          source,
          vectorPhaseTerms(expression.terms, count, minus),
          scalar,
          sign,
        );
        return {
          condition: {
            kind: 'spin-frame',
            eligibility: source.eligibility,
            orientation: { ...column.orientation, value: orientation },
          },
          terms: (page: OrdinaryPageRequest) => termPage(terms, page, encode),
        };
      }),
    ),
  };
}
