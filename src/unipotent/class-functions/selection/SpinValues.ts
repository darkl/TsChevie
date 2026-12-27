import { CyclotomicHalfPolynomial } from '../../../algebra/CyclotomicHalfPolynomial.js';
import { rootdatum } from '../../../rootdata/RootDatumConstructors.js';
import { quadraticSigns } from '../irreducible/signed/SignedSpinDomain.js';
import { orthogonalCharacterExpression } from '../irreducible/orthogonal/OrthogonalCharacterExpression.js';
import { faithfulGSpinCharacterExpression } from '../irreducible/spin-expressions/FaithfulGSpinCharacter.js';
import type { FaithfulGSpinTerm } from '../irreducible/spin-expressions/FaithfulGSpinTerms.js';
import { SpinPowers, type SpinPacketPower } from '../irreducible/spin-expressions/SpinPhases.js';
import type { SpinReturnSign } from '../irreducible/spin/SpinReturnSigns.js';
import { vectorPhaseTerms } from '../irreducible/spin-exchange/ExchangeOrdinary.js';
import { packetPoint } from '../irreducible/spin-packets/PacketShape.js';
import { packetPhase } from '../irreducible/spin-packets/PacketTerms.js';
import { projectionDeterminant } from '../irreducible/spin-catalog/classes/ClassLabels.js';
import type { SpinClassFamily } from '../irreducible/spin-catalog/classes/SpinClassCatalog.js';
import type { SpinCharacterFamily } from '../irreducible/spin-catalog/rows/SpinCharacterCatalog.js';
import {
  ordinaryExponents,
  type SpinCharacterSource,
} from '../irreducible/spin-catalog/rows/Selector.js';
import { polynomial, type NativePoint } from './Exact.js';
import { termPage, type Prepared } from './Selection.js';
import type { OrdinaryPageRequest, OrdinarySelection, OrdinaryTerm } from './Types.js';
import type { OrdinaryReturnSign } from './SpinTypes.js';

export interface SpinColumn {
  readonly family: SpinClassFamily;
  readonly column: NonNullable<OrdinarySelection['columns']>;
}
export interface SpinRow {
  readonly family: SpinCharacterFamily;
  readonly source: Exclude<SpinCharacterSource, { kind: 'paired' }>;
  readonly member: number;
}

function signRule(rule: SpinReturnSign): OrdinaryReturnSign {
  const { height, form, modulus, leading, lower } = rule;
  return {
    height,
    ...(form !== undefined && { form }),
    modulus: String(modulus),
    leading: polynomial(leading),
    lower: lower.map(({ coefficient, sourceSign }) => ({
      coefficient: polynomial(coefficient),
      ...(sourceSign !== undefined && { sourceSign: signRule(sourceSign) }),
    })),
  };
}

// Apply the ordinary affine weights to the compressed digits. The final
// coordinate is one for both the faithful multiplier and fixed SO powers.
function powers(row: SpinRow, term: FaithfulGSpinTerm) {
  const out = new SpinPowers();
  for (const { argument, coordinate, exponent } of term.theta.powers) {
    const { numerator, denominator } = exponent;
    const weight = row.source.weights[coordinate];
    if (weight === undefined) {
      out.add({ argument }, numerator, denominator);
      continue;
    }
    if (weight.coordinate !== undefined) {
      out.add(
        { argument, coordinate: weight.coordinate },
        numerator.mul(weight.slope),
        denominator,
      );
    }
    out.add(
      { argument },
      numerator.mul(weight.offset.numerator),
      denominator * weight.offset.denominator,
    );
  }
  return out.finish();
}

function power(p: SpinPacketPower) {
  const { argument, coordinate, exponent } = p;
  return {
    argument,
    ...(coordinate !== undefined && { coordinate }),
    exponent: polynomial(exponent),
  };
}

function contribution(
  row: SpinRow,
  family: SpinClassFamily,
  term: FaithfulGSpinTerm,
): OrdinaryTerm {
  const { sourceSign } = term.theta;
  let coefficient = CyclotomicHalfPolynomial.of(term.coefficient);
  const phase = [...powers(row, term)];
  if (row.source.kind === 'faithful' && family.marks.side === 1) {
    const opposite = family.fusion.oppositeLift;
    if (opposite === undefined) {
      throw new Error('Missing volume transport for the opposite projection');
    }
    coefficient = coefficient.scale(opposite.sign);
    phase.push(...opposite.powers);
  }
  const collected = packetPhase(family.residue, { kind: 'theta', powers: phase }, coefficient);
  return {
    coefficient: polynomial(collected.coefficient),
    phase: {
      kind: 'spin',
      powers: collected.theta.powers.map(power),
      ...(sourceSign !== undefined && { sourceSign: signRule(sourceSign) }),
    },
  };
}

export function restriction(
  row: SpinRow,
  column: SpinColumn,
  selection: OrdinarySelection,
): Prepared {
  const { source, member } = row;
  const { family } = column;
  const { dimension, residue, form, projection, marks } = family;
  const field = quadraticSigns(BigInt(residue));
  const frame = {
    domain: { dimension },
    odd: dimension % 2 !== 0,
    determinant: projectionDeterminant(family),
    ...field,
  };
  const point = {
    ...projection,
    spinor: marks.spinor,
    lift: marks.lift,
    ...(frame.odd && { column: { ...column.column, ...selection.columns } }),
  };
  const { ordinary } = packetPoint(frame, point);
  function vectorGroup() {
    if (form === 'split') {
      return rootdatum('so', dimension);
    }
    return rootdatum('so-', dimension);
  }
  const datum = vectorGroup();

  function prepare() {
    if (source.kind === 'vector') {
      const character = source.rows[member];
      const expression = orthogonalCharacterExpression(datum, character, ordinary.vector);
      return {
        expression,
        terms: vectorPhaseTerms(expression.terms, character.factors.length, field.minus),
      };
    }
    const expression = faithfulGSpinCharacterExpression(datum, source.rows[member], ordinary);
    return { expression, terms: expression.terms };
  }
  const { expression, terms } = prepare();
  return {
    degree: row.family.degree,
    classConditions: expression.conditions,
    value(page: OrdinaryPageRequest) {
      return {
        kind: 'generic',
        terms: termPage(terms, page, (term) => contribution(row, family, term)),
      };
    },
    specialize({ fieldSize, coordinates, character }: NativePoint) {
      const tuple = row.family.specialize(fieldSize, character);
      const c = family.specialize(fieldSize, coordinates);
      const weights = ordinaryExponents(source.weights, fieldSize, tuple.residues);
      if (source.kind === 'faithful') {
        weights.push(1n);
      }
      const { value } = expression.specialize({
        fieldSize,
        character: weights,
        eigenvalues: c.eigenvalues,
      });
      if (source.kind === 'faithful' && c.point.lift !== marks.lift) {
        return value.neg();
      }
      return value;
    },
  };
}
