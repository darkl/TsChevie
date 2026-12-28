import { torusExpression } from '../torus/Expression.js';
import type { HalfSpinTorusExpression, HalfSpinTorusMarks } from '../torus/ExpressionTypes.js';
import { CyclotomicHalfPolynomial as Polynomial } from '../../../../../algebra/CyclotomicHalfPolynomial.js';
import { Rational } from '../../../../../algebra/Rational.js';
import { RationalLaurentPolynomial } from '../../../../../algebra/RationalLaurentPolynomial.js';
import { rootdatum } from '../../../../../rootdata/RootDatumConstructors.js';
import { moduloOne } from '../../../../../rootdata/semisimple/geometric/TorsionCoordinates.js';
import { symbolicCycleElement } from '../../../symbolic/signed-cycles/SignedCycleData.js';
import { symbolicElement } from '../../../symbolic/SymbolicElements.js';
import { markedVectorValue } from '../../graph/GraphSpinOrdinary.js';
import { goNonsquareClass } from '../../gso/full/GOClassParameters.js';
import { gsoCharacterExpression } from '../../gso/GSOCharacterExpression.js';
import { orthogonalScalarDescent } from '../../orthogonal-variants/OrthogonalSimilitudeSource.js';
import { spinPartitionSize } from '../../signed/SignedSpinDomain.js';
import type { HalfSpinNonliftingClass, HalfSpinNonliftingFamily } from '../half-spin/ClassTypes.js';
import {
  negativeReturns,
  possibleOrientations,
  transferBlock,
} from '../half-spin/NegativeFrobenius.js';
import type {
  HalfSpinCharacterRow,
  HalfSpinRowFamily,
  HalfSpinNonliftingFormula,
  HalfSpinRowMarks,
} from './HalfSpinRowTypes.js';
import { quotientValue } from './QuotientValues.js';
import { ordinaryExponents } from './Selector.js';

type VectorFormula = Extract<HalfSpinNonliftingFormula, { kind: 'vector' }>;

/** In the vector sector multiply the negative-Frobenius class by c.
 * This gives a proper rational similitude of multiplier μ=c². */
export function nonliftingFormula(
  family: HalfSpinRowFamily,
  column: HalfSpinNonliftingFamily,
  maximumTerms?: number,
): HalfSpinNonliftingFormula {
  const { label, sources } = family;
  if (label.kind === 'induced') {
    return { kind: 'zero' };
  }
  const source = sources[0];
  if (source.source.kind !== 'vector') {
    const dualLift = label.sign;
    return {
      kind: 'torus',
      dualLift,
      member: label.member,
      sources,
      column,
      expression(marks: HalfSpinTorusMarks = {}): HalfSpinTorusExpression {
        return torusExpression(family, column, dualLift, marks);
      },
      polynomialValue(
        fieldSize: number | bigint,
        character: readonly (number | bigint)[] = [],
        eigenvalues: readonly (number | bigint)[] = [],
        marks: HalfSpinRowMarks = {},
      ): Polynomial {
        const row = family.specialize(fieldSize, character);
        return quotientValue(row, column.specialize(fieldSize, eigenvalues), marks, dualLift);
      },
    };
  }
  const { scalar, branches } = vectorBranches(
    source.source.rows[label.member],
    column,
    possibleOrientations(column.orientation),
    maximumTerms,
  );
  return { kind: 'vector', source, sign: label.sign, scalar, branches };
}

/** Normalize a proper nonsquare similitude on the actual vector frame.
 * The scalar exponent retained here can be odd on a regular embedding. */
export function vectorBranches(
  orthogonal: Parameters<typeof orthogonalScalarDescent>[0],
  column: Pick<
    HalfSpinNonliftingFamily,
    'form' | 'dimension' | 'fixed' | 'coordinates' | 'orderFourPartition' | 'residue'
  >,
  orientations: readonly ('even' | 'odd')[],
  limit?: number,
) {
  const { dimension, form } = column;
  let group: Parameters<typeof gsoCharacterExpression>[0] = rootdatum('so', dimension);
  if (form === 'nonsplit') {
    group = rootdatum('so-', dimension);
  }
  const multiplier = symbolicElement('mu', { fieldDegree: 1 });
  const scalarRoot = symbolicElement('c', { fieldDegree: 2 });
  const cycles = negativeReturns(column).map(({ degree, sign, partition }, i) => ({
    length: degree,
    sign,
    multiplicity: spinPartitionSize(partition),
    unipotentPartition: partition,
    element: symbolicCycleElement('a' + i, degree, sign, multiplier),
  }));
  let returnLabel: string | undefined;
  if (column.fixed) {
    // Both quadratic scalars are squares on the q² return.
    returnLabel = transferBlock(column.fixed).orbit.unipotentLabel;
  }
  const branches = orientations.map((orientation) => {
    const data = goNonsquareClass(group, {
      multiplier,
      scalarRoot,
      cycles,
      orientation,
      ...(returnLabel !== undefined && { returnLabel }),
    });
    if (data.kind !== 'connected') {
      throw new Error('The half-spin projection must be a proper similitude');
    }
    const expression = gsoCharacterExpression(
      group,
      { orthogonal, extension: 1, multiplierCharacter: 'omega' },
      data.class,
      limit,
    );
    return { orientation, expression };
  });
  const { weights, offset } = orthogonalScalarDescent(orthogonal, dimension / 2, form);
  let constant = offset;
  if (!(constant instanceof RationalLaurentPolynomial)) {
    constant = new RationalLaurentPolynomial(constant ?? 0);
  }
  const scalar = { weights: weights.slice(0, -1), offset: constant };
  return { scalar, branches };
}

function vectorValue(
  row: HalfSpinCharacterRow,
  column: HalfSpinNonliftingClass,
  formula: VectorFormula,
): Polynomial {
  const {
    sign,
    scalar,
    branches,
    source: { source },
  } = formula;
  const branch = branches.find((b) => b.orientation === column.orientation);
  if (!branch || source.kind !== 'vector') {
    throw new Error('Missing proper orientation on a vector extension');
  }
  const { fieldSize: q, residues } = row;
  const character = ordinaryExponents(source.weights, q, residues);
  const mu = new Rational(1, q - 1n);
  const c = mu.div(2);
  const eigenvalues: Record<string, Rational> = { mu, c };
  for (const [i, { phase }] of column.point.free.entries()) {
    eigenvalues['a' + i] = moduloOne(phase.add(c));
  }
  // Triviality at −I makes the scalar exponent A even. Choose the
  // extension trivial on scalar matrices by twisting through μ^(−A/2).
  const exponent = character.reduce(
    (a, k, i) => a + k * BigInt(scalar.weights[i]),
    scalar.offset.evaluate(q).toBigInt(),
  );
  if (exponent % 2n !== 0n) {
    throw new Error('A vector half-spin row must be trivial on the scalar involution');
  }
  const period = q - 1n;
  character.push((period - ((exponent / 2n) % period)) % period);
  return markedVectorValue(branch.expression, { fieldSize: q, eigenvalues, character }).scale(sign);
}

/** An induced row vanishes throughout this coset. Stable rows extend on
 * the actual quotient torus or via the scalar-trivial GSO character. */
export function nonliftingValue(
  row: HalfSpinCharacterRow,
  column: HalfSpinNonliftingClass,
  marks: HalfSpinRowMarks,
  prepared?: HalfSpinNonliftingFormula,
): Polynomial {
  const { label, degree } = row.family;
  if (label.kind === 'extension' && degree.equals(1)) {
    return new Polynomial([label.sign]);
  }
  const formula = prepared ?? nonliftingFormula(row.family, column.family);
  switch (formula.kind) {
    case 'zero':
      return new Polynomial([]);
    case 'vector':
      return vectorValue(row, column, formula);
    case 'torus':
      return quotientValue(row, column, marks, formula.dualLift);
  }
}
