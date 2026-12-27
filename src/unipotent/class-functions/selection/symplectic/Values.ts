import { rootdatum } from '../../../../rootdata/RootDatumConstructors.js';
import type { RootDatum } from '../../../../rootdata/RootDatum.js';
import { q } from '../../../../algebra/LaurentPolynomial.js';
import { symplecticCharacterExpression } from '../../irreducible/even-symplectic/SymplecticCharacterExpression.js';
import type {
  SymplecticCharacterTerm,
  SymplecticJordanCharacter,
} from '../../irreducible/even-symplectic/EvenCharacterTypes.js';
import { scalarCharacterExponent } from '../../irreducible/even-symplectic/EvenCharacterSpecialization.js';
import { symplecticValueForm } from '../../irreducible/SymplecticValueForms.js';
import { isometryValue } from '../Reciprocal.js';
import { primary } from '../Primary.js';
import { selector, type Prepared } from '../Selection.js';
import type { NativePoint } from '../Exact.js';
import type { OrdinaryCharacterSelector } from '../Types.js';
import { columns, validateColumn, type Column } from './Classes.js';
import { rows, type Row } from './Characters.js';
import type { OrdinarySymplecticGroup } from './Types.js';

const models = { psp: 'sp', gsp: 'csp', pgsp: 'psp' } as const;

/** A single negative plane is toral. The rank-two and larger factors
 * use their connected orthogonal index, with the fork restored by omega. */
function similitudeRow(group: OrdinarySymplecticGroup, row: Row): SymplecticJordanCharacter {
  const { characteristic } = group;
  const { positive, negative } = row;
  const result: SymplecticJordanCharacter = {
    characteristic,
    factors: row.factors,
    ...(positive.core !== undefined && { residual: positive.core }),
    ...((group.kind === 'gsp' || characteristic === 0) && { multiplierCharacter: 'omega' }),
  };
  if (negative?.core === undefined) {
    return result;
  }
  const { rank, characterIndex } = negative.core;
  const sign = negative.witt;
  if (rank === 1) {
    return {
      ...result,
      factors: [...row.factors, { degree: 1, sign, partition: [1], character: 'plane' }],
    };
  }
  return { ...result, orthogonal: { rank, sign, characterIndex } };
}

function nativeExpression(
  group: OrdinarySymplecticGroup,
  datum: RootDatum,
  row: Row,
  column: Column,
  maximumTerms?: number,
) {
  if (group.kind === 'psp') {
    return isometryValue(
      datum,
      group.characteristic,
      row,
      column.lift.parameter,
      maximumTerms,
      'psp',
    );
  }
  return symplecticCharacterExpression(
    datum,
    similitudeRow(group, row),
    column.parameter,
    maximumTerms,
  );
}

function freeTerm(row: Row, term: SymplecticCharacterTerm) {
  const { multiplier, negative } = row.domain;
  const args = [...term.theta.argument];
  const powers = [...(term.orthogonalPhase ?? [])];
  if (negative?.rank === 1) {
    const [argument] = args.splice(row.factors.length, 1);
    powers.push({ argument, exponent: row.offset });
  }
  const free = {
    coefficient: term.coefficient,
    theta: { argument: args },
    orthogonalPhase: powers,
  };
  if (multiplier === undefined) {
    return free;
  }
  const argument = args.pop();
  if (argument === undefined) {
    throw new Error('Missing PGSp multiplier argument');
  }
  return { ...free, multiplier: { ...multiplier, argument } };
}

/** Substitute the same plane and multiplier exponents in the native specialization.
 * Keep the free digits in their marked orientations until the multiplier is determined. */
function exponents(group: OrdinarySymplecticGroup, row: Row, point: NativePoint) {
  const { fieldSize: size, character } = point;
  if (group.characteristic === 2) {
    return character;
  }
  if (size < 3n || size % 4n !== BigInt(group.qMod4)) {
    throw new RangeError('Field size lies outside the selected residue modulo four');
  }
  const { slots, negative, multiplier } = row.domain;
  for (const [i, slot] of slots.entries()) {
    const k = character[i];
    if (slot.quadratic !== undefined && (k % 2n === 0n) !== (slot.quadratic === 1)) {
      throw new RangeError('Determinant exponent has the wrong parity for this orbit pool');
    }
    if (slot.degree === 1 && (2n * k) % (size - BigInt(slot.sign)) === 0n) {
      throw new RangeError(
        'A free reciprocal orbit excludes trivial and isolated quadratic characters',
      );
    }
  }
  if (group.kind === 'psp') {
    return character;
  }
  const digits = [...character];
  if (negative?.rank === 1) {
    digits.splice(slots.length, 0, row.offset.evaluate(size).toBigInt());
  }
  if (multiplier !== undefined) {
    const weight = scalarCharacterExponent(
      {
        kind: 'scalar-trivial',
        weights: multiplier.weights,
        modulus: q.sub(1),
        offset: row.offset,
      },
      size,
      character,
    );
    const numerator = BigInt(multiplier.solution) * (size - 1n) - weight;
    if (numerator % 2n !== 0n) {
      throw new RangeError('No scalar-trivial multiplier twist on the marked row');
    }
    digits.push(numerator / 2n);
  }
  return digits;
}

function prepare(
  group: OrdinarySymplecticGroup,
  datum: RootDatum,
  row: Row,
  column: Column,
  maximumTerms?: number,
): Prepared {
  const expression = nativeExpression(group, datum, row, column, maximumTerms);
  // Orbit disjointness refers to the free inputs. The fixed plane and
  // central congruence have already been resolved in the row domain.
  const data = {
    degree: expression.degree,
    conditions: expression.conditions,
    characterConditions: row.conditions,
    specialize: (point: NativePoint) => {
      const value = expression.specialize({ ...point, character: exponents(group, row, point) });
      validateColumn(group, column, point);
      return value;
    },
  };
  if ('branches' in expression) {
    if (group.characteristic !== 0) {
      throw new Error('Involution labels require odd characteristic');
    }
    return primary({ ...data, terms: expression.branches[Number(group.qMod4 === 3)].terms });
  }
  if (group.kind === 'psp' || group.characteristic === 2) {
    return primary({ ...data, terms: expression.terms });
  }
  // A quadratic multiplier self-twist forces exact vanishing on the
  // other coset, also for a free spectrum with no marked square root.
  if (row.domain.twistStabilizer === 2 && column.domain.multiplierSquareClass === 'nonsquare') {
    return primary({ ...data, terms: [] });
  }
  const terms = expression.terms.filter((t) => t.qMod4 === undefined || t.qMod4 === group.qMod4);
  return primary({ ...data, terms: terms.map((t) => freeTerm(row, t)) });
}

/** Use the Sp lift only for the finite image. PGSp keeps the adjoint lattice. */
export function symplecticSelector(
  group: OrdinarySymplecticGroup,
  maximumTerms?: number,
): OrdinaryCharacterSelector {
  const datum = rootdatum(models[group.kind], 2 * group.rank);
  const form = symplecticValueForm(datum);
  return selector(
    group,
    () => rows(group, form),
    () => columns(group, datum),
    (row, column) => prepare(group, datum, row, column, maximumTerms),
  );
}
