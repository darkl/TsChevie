import { CyclotomicHalfPolynomial } from '../../../algebra/CyclotomicHalfPolynomial.js';
import type { CyclotomicNumber } from '../../../algebra/CyclotomicNumber.js';
import { Rational } from '../../../algebra/Rational.js';
import { moduloOne } from '../../../rootdata/semisimple/geometric/TorsionCoordinates.js';
import { eigenvaluePhase, rootOfUnity } from '../symbolic/EigenvalueSpecialization.js';
import type { OrthogonalCharacterPower } from './even-symplectic/EvenCharacterTypes.js';
import type { OrthogonalCharacterTerm } from './orthogonal/OrthogonalCharacterTypes.js';

type Values = ReadonlyMap<string, Rational>;
type Pairing = Pick<OrthogonalCharacterTerm, 'theta' | 'orthogonalPhase'>;

/** Sum the prescribed torus powers in turns. An integral difference tests equality
 * without converting the phases to cyclotomic numbers. */
export function prescribedPhase(
  powers: readonly OrthogonalCharacterPower[],
  q: bigint,
  values: Values,
): Rational {
  return powers.reduce(
    (sum, power) =>
      sum.add(
        eigenvaluePhase(power.argument, q, values).mul(power.exponent.evaluate(q).toBigInt()),
      ),
    new Rational(0),
  );
}

/** Pair the free determinant coordinates and prescribed powers in the same torus chart. */
export function characterTermPhase(
  term: Pairing,
  q: bigint,
  values: Values,
  exponents: readonly bigint[],
): CyclotomicNumber {
  const phase = term.theta.argument.reduce(
    (sum, argument, i) => sum.add(eigenvaluePhase(argument, q, values).mul(exponents[i])),
    prescribedPhase(term.orthogonalPhase ?? [], q, values),
  );
  return rootOfUnity(moduloOne(phase));
}

/** The optional quadratic character of −1 contributes a minus sign precisely at q ≡ 3 mod 4. */
export function negativeQuadraticSign(q: bigint, selected: boolean | undefined): boolean {
  return selected === true && q % 4n === 3n;
}

function sumPolynomial(
  terms: readonly OrthogonalCharacterTerm[],
  fieldSize: bigint,
  phase: (term: OrthogonalCharacterTerm, index: number) => CyclotomicNumber,
): CyclotomicHalfPolynomial {
  let result = new CyclotomicHalfPolynomial([]);
  for (const [i, term] of terms.entries()) {
    let factor = phase(term, i);
    if (negativeQuadraticSign(fieldSize, term.quadraticMinusOne)) {
      factor = factor.neg();
    }
    result = result.add(CyclotomicHalfPolynomial.of(term.coefficient).scale(factor));
  }
  return result;
}

/** Resolve determinant phases and quadratic signs on a validated class, leaving q formal. */
export function characterPhasePolynomial(
  terms: readonly OrthogonalCharacterTerm[],
  fieldSize: bigint,
  values: Values,
  exponents: readonly bigint[],
): CyclotomicHalfPolynomial {
  return sumPolynomial(terms, fieldSize, (term) =>
    characterTermPhase(term, fieldSize, values, exponents),
  );
}

/** Reuse the phases already calculated for the very same ordered terms at a finite point. */
export function pairedPhasePolynomial(
  terms: readonly OrthogonalCharacterTerm[],
  point: {
    readonly fieldSize: bigint;
    readonly terms: readonly { readonly theta: CyclotomicNumber }[];
  },
): CyclotomicHalfPolynomial {
  return sumPolynomial(terms, point.fieldSize, (_, i) => point.terms[i].theta);
}
