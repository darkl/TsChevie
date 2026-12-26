import { CyclotomicHalfPolynomial } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import { ONE } from '../../../../algebra/LaurentPolynomial.js';
import { Rational } from '../../../../algebra/Rational.js';
import { moduloOne } from '../../../../rootdata/semisimple/geometric/TorsionCoordinates.js';
import {
  integerPartitions,
  partitionStatistic,
} from '../../../classical/characters/SymmetricCharacters.js';
import { primaryBlockSize } from '../../catalogs/PrimaryProfiles.js';
import { symbolicElement, symbolicFrobenius } from '../../symbolic/SymbolicElements.js';
import { characterTermPhase } from '../even-symplectic/EvenCharacterSpecialization.js';
import { linearCharacterDomain, linearCharacterResidues } from '../type-a/LinearCharacterDomain.js';
import { linearCharacterTerms } from '../type-a/LinearCharacterExpansion.js';
import type { GeneralLinearJordanCharacter } from '../type-a/LinearCharacterTypes.js';
import { compressLinearCharacter, compressedLinearResidues } from '../type-a/LinearTraceDomain.js';
import { quadraticGaussPower } from '../type-a/LinearTraceGauss.js';
import { OrdinaryFlags, columnLengths } from './OrdinaryFlags.js';
import type { SignedDomain, SignedOrbit } from './SignedSpinDomain.js';
import type { SignedSpinPrimary, SignedSpinProduct } from './SignedSpinTypes.js';

interface Compressed {
  readonly character: GeneralLinearJordanCharacter;
  readonly residues: readonly bigint[];
  readonly gauss: CyclotomicHalfPolynomial;
}

function checkMackey(
  domain: SignedDomain,
  product: SignedSpinProduct,
  residues: readonly bigint[],
): void {
  if (product.irreducibility === 'certified') {
    return;
  }
  const q = domain.field.q,
    n = 2 * domain.halfDimension;
  const w = product.residualDimension;
  let index = Math.floor(w / 2);
  if (product.form === 'nonsplit') {
    index--;
  }
  if (residues.length === 1 && product.linear.factors[0].degree === n && n > index) {
    const theta = new Rational(residues[0], q ** BigInt(n) - 1n);
    const opposite = moduloOne(new Rational(domain.scalarExponent, q - 1n).sub(theta));
    for (let i = 0; i < n; i++) {
      if (opposite.equals(moduloOne(theta.mul(q ** BigInt(i))))) {
        throw new RangeError('The opposite cuspidal block agrees after the scalar twist');
      }
    }
    return;
  }
  throw new RangeError(
    'Outside the cuspidal Mackey criterion, certify irreducibility independently',
  );
}

/** Compress by the quadratic subgroup of the full determinant stabilizer.
 * The geometric generator to the power h/2 always translates by 1/2, even if h does not divide q−1. */
export function compressedFactor(domain: SignedDomain, product: SignedSpinProduct): Compressed {
  const { field, halfDimension: m } = domain;
  const { character, coordinates, conditions } = linearCharacterDomain(2 * m, product.linear);
  const { residues, stabilizer } = linearCharacterResidues(
    character,
    coordinates,
    conditions,
    field.q,
    product.character,
  );
  if (stabilizer.rationalOrder % 2 !== 0) {
    throw new RangeError(
      'The linear factor must be invariant under the quadratic determinant twist',
    );
  }
  checkMackey(domain, product, residues);
  const result = compressLinearCharacter(
    character,
    {
      order: stabilizer.geometricOrder,
      determinantPermutation: stabilizer.generatorPermutation,
      index: 0,
      originPower: 0,
    },
    2,
  );
  const degrees = result.character.factors.map((f) => f.degree);
  const gauss = quadraticGaussPower(field, m, product.additiveCharacterSquareClass ?? 1);
  return {
    character: result.character,
    residues: compressedLinearResidues(character, result.coordinates, degrees, field.q, residues),
    gauss: gauss.scale(domain.two ** m),
  };
}

interface Assigned extends SignedOrbit {
  readonly size: number;
}

function* assignments(
  domain: SignedDomain,
  primary: readonly SignedSpinPrimary[],
): Generator<readonly Assigned[], void, undefined> {
  // Each paired side consumes 2b chains' worth of dimension on BOTH sides.
  // Fixed and unitary primaries lose 4b in their single eigenvalue space.
  const remaining = primary.map((block) => {
    const size = primaryBlockSize(block);
    if ('sign' in block && block.sign === 1) {
      return Math.floor(size / 2);
    }
    return Math.floor(size / 4);
  });
  function* visit(
    i: number,
    left: number,
    chosen: Assigned[],
  ): Generator<readonly Assigned[], void, undefined> {
    if (left === 0) {
      yield chosen;
      return;
    }
    if (i === domain.orbits.length) {
      return;
    }
    const orbit = domain.orbits[i],
      index = orbit.primary;
    const maximum = Math.min(remaining[index], Math.floor(left / orbit.degree));
    for (let size = maximum; size > 0; size--) {
      remaining[index] -= size;
      yield* visit(i + 1, left - size * orbit.degree, [...chosen, { ...orbit, size }]);
      remaining[index] += size;
    }
    yield* visit(i + 1, left, chosen);
  }
  yield* visit(0, domain.halfDimension, []);
}

type Shape = readonly (readonly number[])[];

function* shapes(
  assigned: readonly Assigned[],
  prefix: Shape = [],
): Generator<Shape, void, undefined> {
  const i = prefix.length;
  if (i === assigned.length) {
    yield prefix;
    return;
  }
  // Descending lexicographic order extends dominance. F is unit upper triangular.
  for (const parts of [...integerPartitions(assigned[i].size)].reverse()) {
    yield* shapes(assigned, [...prefix, parts]);
  }
}

function ordinary(
  domain: SignedDomain,
  linear: Compressed,
  assigned: readonly Assigned[],
  shape: Shape,
): CyclotomicHalfPolynomial {
  const values = new Map<string, Rational>();
  const primary = assigned.map(({ degree, phase }, i) => {
    const name = 'x' + i;
    values.set(name, phase);
    return { degree, partition: shape[i], element: symbolicElement(name, { fieldDegree: degree }) };
  });
  const orbits = primary.map((p) =>
    Array.from({ length: p.degree }, (_, j) => symbolicFrobenius(p.element, j)),
  );
  const terms = linearCharacterTerms(linear.character, primary, orbits, domain.maximumTerms);
  let value = new CyclotomicHalfPolynomial([]);
  for (const term of terms) {
    const theta = characterTermPhase(term, domain.field.q, values, linear.residues);
    value = value.add(CyclotomicHalfPolynomial.of(term.coefficient).scale(theta));
  }
  return value;
}

interface FlagCoefficient {
  readonly shape: Shape;
  readonly value: CyclotomicHalfPolynomial;
}

/** One H-basis term of equation (16.12), with the frame steps still to be taken. */
export interface LinearFlagTerm {
  readonly steps: readonly (SignedOrbit & { readonly width: number })[];
  readonly scalar: Rational;
  readonly linear: CyclotomicHalfPolynomial;
}

function expansion(
  domain: SignedDomain,
  linear: Compressed,
  assigned: readonly Assigned[],
  flags: OrdinaryFlags,
): FlagCoefficient[] {
  const coefficients: FlagCoefficient[] = [];
  for (const shape of shapes(assigned)) {
    let value = ordinary(domain, linear, assigned, shape);
    // Solve c F = ordinary. Only earlier nonzero coefficients contribute.
    for (const earlier of coefficients) {
      let entry = ONE;
      for (const [i, orbit] of assigned.entries()) {
        entry = entry.mul(flags.value(earlier.shape[i], shape[i], orbit.degree));
        if (entry.isZero) {
          break;
        }
      }
      if (!entry.isZero) {
        value = value.add(earlier.value.mul(entry).scale(-1));
      }
    }
    if (!value.isZero) {
      coefficients.push({ shape, value });
    }
  }
  return coefficients;
}

/** Convert the ordinary compressed row to ordered columns without specializing any Green coefficients. */
export function* linearFlags(
  domain: SignedDomain,
  linear: Compressed,
  primary: readonly SignedSpinPrimary[],
): Generator<LinearFlagTerm, void, undefined> {
  const q = domain.field.q;
  const flags = new OrdinaryFlags();
  for (const assigned of assignments(domain, primary)) {
    let sign = 1,
      scalar = new Rational(0);
    for (const { phase, degree: e, size } of assigned) {
      const norm = (q ** BigInt(e) - 1n) / (q - 1n);
      scalar = moduloOne(scalar.sub(phase.mul(norm * BigInt(size))));
      sign *= domain.minus ** ((size * e * (e - 1)) / 2) * (-1) ** ((e - 1) * size);
    }
    for (const { shape, value } of expansion(domain, linear, assigned, flags)) {
      const shift = shape.reduce(
        (sum, parts, i) => sum + assigned[i].degree * partitionStatistic(parts),
        0,
      );
      const steps = shape.flatMap((parts, i) =>
        columnLengths(parts).map((width) => ({ ...assigned[i], width })),
      );
      yield { scalar, steps, linear: value.mul(linear.gauss).scale(sign).shift(shift) };
    }
  }
}
