import { CyclotomicHalfPolynomial } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import { CyclotomicNumber } from '../../../../algebra/CyclotomicNumber.js';
import { Rational } from '../../../../algebra/Rational.js';
import { moduloOne } from '../../../../rootdata/semisimple/geometric/TorsionCoordinates.js';
import { quadraticSigns } from '../../irreducible/signed/SignedSpinDomain.js';
import { spinTermCounter } from '../../irreducible/spin/SpinEvaluation.js';
import {
  cyclicStarts,
  resolvedFree,
} from '../../irreducible/spin-catalog/half-spin/NegativeFrobenius.js';
import { checkedTuple, type OrbitTuple } from '../../irreducible/spin-catalog/OrbitStarts.js';
import { ordinaryExponents } from '../../irreducible/spin-catalog/rows/Selector.js';
import { vectorBranches } from '../../irreducible/spin-catalog/rows/NonliftingValues.js';
import { dualFrame, visitDualTori } from '../../irreducible/spin-catalog/torus/DualTori.js';
import { evaluate } from '../../irreducible/spin-catalog/torus/Expression.js';
import type { HalfSpinTorusTerm } from '../../irreducible/spin-catalog/torus/ExpressionTypes.js';
import { torusPositions, weightPairing } from '../../irreducible/spin-catalog/torus/Positions.js';
import { vectorPhaseTerms } from '../../irreducible/spin-exchange/ExchangeOrdinary.js';
import { rootOfUnity } from '../../symbolic/EigenvalueSpecialization.js';
import type { NativePoint } from '../Exact.js';
import { termPage, type Prepared } from '../Selection.js';
import type { OrdinaryPageRequest } from '../Types.js';
import { last } from './GeneralSpin.js';
import { pairing } from './Nonlifting.js';
import { affine, encodeTerms } from './Phases.js';
import type { RegularRow, OuterColumn } from './RegularSpin.js';

interface Formula extends Omit<Prepared, 'degree' | 'specialize'> {
  evaluate(x: OrbitTuple, y: OrbitTuple): CyclotomicNumber;
}

// The connected dual centralizer has no component divisor. A degenerate
// return symbol contributes the trace of one ordered fork on its rational
// normalizer, once per connected transport of the class.
function uniform({ family }: RegularRow, c: OuterColumn, limit: number = 100_000): Formula {
  const check = spinTermCounter(limit, 'Regular Spin terms exceed maximumTerms');
  const frame = dualFrame(family, 0);
  const match = torusPositions(c, -1);
  const odd = c.data.orientation === 'odd';
  const terms: HalfSpinTorusTerm[] = [];
  visitDualTori(frame, (image, m) => {
    match(image, (reversed, green, slots) => {
      if ((frame.odd !== reversed) === odd) {
        check();
        terms.push({
          coefficient: CyclotomicHalfPolynomial.of(green).scale(m),
          pairing: weightPairing(image, frame.x, slots),
        });
      }
    });
  });
  return {
    value(page: OrdinaryPageRequest) {
      return { kind: 'generic', terms: termPage(terms, page, pairing) };
    },
    evaluate(x: OrbitTuple, y: OrbitTuple) {
      const v = evaluate(terms, x, y).evaluate(x.fieldSize);
      if (!v.b.isZero) {
        throw new Error('An ordinary torus projection has integral q-powers');
      }
      return v.a;
    },
  };
}

// Multiply the normalized vector by c, where c²=μ generates F_q^*.
// Cancel the actual scalar character on this common cover. In particular
// an odd scalar exponent must be evaluated at c, not reduced modulo q−1.
function vector({ family }: RegularRow, column: OuterColumn, limit?: number): Formula {
  const { source } = family;
  if (source.kind !== 'vector') {
    throw new Error('Expected a vector row');
  }
  const { weights } = source;
  const { scalar, branches } = vectorBranches(
    source.rows[0],
    column,
    [column.data.orientation],
    limit,
  );
  const { expression } = branches[0];
  const { minus } = quadraticSigns(BigInt(family.residue));
  const terms = affine(
    family,
    vectorPhaseTerms(expression.terms, weights.length + 1, minus),
    scalar,
  );
  const encode = encodeTerms(family);
  return {
    classConditions: expression.conditions,
    value(page: OrdinaryPageRequest) {
      return { kind: 'generic', terms: termPage(terms, page, encode) };
    },
    evaluate(x: OrbitTuple, y: OrbitTuple) {
      const { fieldSize, residues } = x;
      const character = ordinaryExponents(weights, fieldSize, residues);
      const mu = new Rational(1, fieldSize - 1n);
      const c = mu.div(2);
      const eigenvalues: Record<string, Rational> = { mu, c };
      for (const [i, { phase }] of resolvedFree(column, y.phases).entries()) {
        eigenvalues['a' + i] = moduloOne(phase.add(c));
      }
      const exponent = character.reduce(
        (a, k, i) => a + k * BigInt(scalar.weights[i]),
        scalar.offset.evaluate(fieldSize).toBigInt(),
      );
      const { value } = expression.specialize({
        fieldSize,
        eigenvalues,
        character: [...character, 0n],
      });
      return value.mul(rootOfUnity(c.mul(-exponent)));
    },
  };
}

/** The complement of CJ. Even a vanishing induced character requires
 * admissible starts, with both scalar digits in their prescribed periods. */
export function outerValue(r: RegularRow, column: OuterColumn, limit?: number) {
  const { family, weight } = r;
  let formula: Formula;
  switch (weight.route) {
    case 'induced':
      formula = {
        value: () => ({ kind: 'generic', terms: { items: [], nextOffset: null } }),
        evaluate: () => CyclotomicNumber.of(0),
      };
      break;
    case 'vector':
      formula = vector(r, column, limit);
      break;
    case 'uniform':
      formula = uniform(r, column, limit);
      break;
  }
  const cyclic = cyclicStarts(column);
  return {
    degree: r.degree,
    value: formula.value,
    ...(formula.classConditions !== undefined && { classConditions: formula.classConditions }),
    specialize({ fieldSize, character, coordinates }: NativePoint) {
      last(character, fieldSize, r.index, 'twist');
      const x = checkedTuple(family, family.coveringSign, fieldSize, character.slice(0, -1));
      const y = checkedTuple(cyclic, 1, fieldSize, coordinates.slice(0, -1));
      return formula.evaluate(x, y);
    },
  } satisfies Prepared;
}
