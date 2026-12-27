import { rootdatum } from '../../../../rootdata/RootDatumConstructors.js';
import { quadraticSigns } from '../../irreducible/signed/SignedSpinDomain.js';
import { orthogonalCharacterExpression } from '../../irreducible/orthogonal/OrthogonalCharacterExpression.js';
import {
  vectorSpinCharacterExpression,
  VectorSpinCharacterExpression,
} from '../../irreducible/assembly/VectorSpinCharacter.js';
import { faithfulGSpinCharacterExpression } from '../../irreducible/spin-expressions/FaithfulGSpinCharacter.js';
import { vectorPhaseTerms } from '../../irreducible/spin-exchange/ExchangeOrdinary.js';
import { signedSpinPacketExpression } from '../../irreducible/spin-exchange/ExchangedSpinPacket.js';
import { packetPoint } from '../../irreducible/spin-packets/PacketShape.js';
import type { FaithfulSpinPacketTerm } from '../../irreducible/spin-packets/PacketTerms.js';
import { projectionDeterminant } from '../../irreducible/spin-catalog/classes/ClassLabels.js';
import type { SpinClassFamily } from '../../irreducible/spin-catalog/classes/SpinClassCatalog.js';
import type { SpinCharacterFamily } from '../../irreducible/spin-catalog/rows/SpinCharacterCatalog.js';
import { satisfies } from '../../irreducible/spin-catalog/rows/Selection.js';
import { imageFormula, imagePolynomial } from '../../irreducible/spin-catalog/rows/ImageValues.js';
import type {
  HalfSpinImageFormula,
  HalfSpinRowMarks,
} from '../../irreducible/spin-catalog/rows/HalfSpinRowTypes.js';
import type { HalfSpinImageFamily } from '../../irreducible/spin-catalog/half-spin/ClassTypes.js';
import type { NativePoint } from '../Exact.js';
import { termPage, type Prepared } from '../Selection.js';
import type { OrdinaryPageRequest, OrdinarySelection } from '../Types.js';
import type { SpinColumn, SpinRow } from './Catalog.js';
import { Comparisons, connected } from './Comparisons.js';
import { affine, encodeTerms, branches } from './Phases.js';
import { nonlifting } from './Nonlifting.js';

function projected(
  row: SpinRow,
  source: SpinCharacterFamily,
  column: SpinClassFamily | HalfSpinImageFamily,
  marks: Comparisons,
  selection: OrdinarySelection,
): HalfSpinImageFormula {
  const { member, rational } = row;
  const { dimension, residue, form } = source;
  const comparisons: Pick<HalfSpinRowMarks, 'calibrationPoint'> = {
    calibrationPoint: (t) => marks.subgroup(t, residue),
  };
  if ('volume' in column) {
    if (!rational) {
      throw new Error('Expected a rational half-spin row');
    }
    const { label } = rational;
    const choices: HalfSpinRowMarks = { image: marks.image() };
    if (label.kind === 'induced' && label.partner === undefined) {
      return imageFormula(
        rational,
        source,
        column,
        {
          ...choices,
          get diagonalCocycle() {
            return marks.diagonal();
          },
        },
        comparisons,
      );
    }
    return imageFormula(rational, source, column, choices, comparisons);
  }
  const {
    projection,
    marks: { spinor, lift },
  } = column;
  const data = source.source;
  const odd = dimension % 2 !== 0;
  const { column: fixed } = connected(projection.primary, residue);
  const point = {
    ...projection,
    spinor,
    lift,
    ...(odd && { column: { ...fixed, ...selection.columns } }),
  };
  if (data.kind === 'paired') {
    const expression = signedSpinPacketExpression(
      data.label,
      { ...marks.image(), ...point },
      residue,
      comparisons,
    );
    return { kind: 'packet', source, expression, members: [member] };
  }
  const frame = {
    domain: { dimension },
    odd,
    determinant: projectionDeterminant(column),
    ...quadraticSigns(BigInt(residue)),
  };
  const { ordinary } = packetPoint(frame, point);
  let group: Parameters<typeof orthogonalCharacterExpression>[0] = rootdatum('so', dimension);
  if (form === 'nonsplit') {
    group = rootdatum('so-', dimension);
  }
  if (data.kind === 'vector') {
    const vector = orthogonalCharacterExpression(group, data.rows[member], ordinary.vector);
    return { kind: 'ordinary', source, summands: [vectorSpinCharacterExpression(vector)] };
  }
  const sum = faithfulGSpinCharacterExpression(group, data.rows[member], ordinary);
  return { kind: 'ordinary', source, summands: [sum] };
}

function restrictions(formula: HalfSpinImageFormula): readonly FaithfulSpinPacketTerm[] {
  switch (formula.kind) {
    case 'constant': {
      if (formula.value.isZero) {
        return [];
      }
      return [{ coefficient: formula.value, theta: { kind: 'theta', powers: [] } }];
    }
    case 'sum':
      return formula.terms;
    case 'packet':
      return formula.members.flatMap((m) => formula.expression.rows[m].terms);
    case 'ordinary': {
      const { source } = formula;
      const { minus } = quadraticSigns(BigInt(source.residue));
      return formula.summands.flatMap((s) => {
        if (s instanceof VectorSpinCharacterExpression) {
          return affine(source, vectorPhaseTerms(s.terms, s.character.factors.length, minus));
        }
        return affine(source, s.terms);
      });
    }
  }
}

function lifting(
  row: SpinRow,
  column: SpinClassFamily | HalfSpinImageFamily,
  marks: Comparisons,
  selection: OrdinarySelection,
): Prepared {
  let family: SpinClassFamily;
  if ('volume' in column) {
    family = column.image;
  } else {
    family = column;
  }
  const formulas = row.sources.map((s) => projected(row, s, column, marks, selection));
  const alternatives = formulas.map((f) => {
    let encode = encodeTerms(f.source, family);
    if (f.kind === 'packet') {
      encode = encodeTerms(f.source, family, f.expression.primitiveComparisons);
    }
    const terms = restrictions(f);
    return {
      condition: { kind: 'spin-frame' as const, eligibility: f.source.eligibility },
      terms: (page: OrdinaryPageRequest) => termPage(terms, page, encode),
    };
  });
  const [first] = formulas;
  let classConditions: Prepared['classConditions'] = [];
  if (first.kind === 'ordinary') {
    classConditions = first.summands[0].conditions;
  }
  if (first.kind === 'packet') {
    classConditions = first.expression.conditions;
  }
  return {
    degree: (row.rational ?? row.sources[0]).degree,
    classConditions,
    value: branches(alternatives),
    specialize({ fieldSize, coordinates, character }: NativePoint) {
      const formula = formulas.find((f) => satisfies(f.source.eligibility, character));
      if (!formula) {
        throw new RangeError('No eligible Spin frame for this tuple');
      }
      const tuple = formula.source.specialize(fieldSize, character);
      const c = family.specialize(fieldSize, coordinates);
      let value = imagePolynomial(formula, fieldSize, tuple.residues, c.eigenvalues);
      if (formula.source.coveringSign === -1 && c.point.lift !== family.marks.lift) {
        value = value.scale(-1);
      }
      return value.evaluate(fieldSize);
    },
  };
}

export function evaluate(row: SpinRow, column: SpinColumn, selection: OrdinarySelection): Prepared {
  const marks = new Comparisons(selection.spin);
  let value: Prepared;
  if ('volume' in column && column.volume === 1) {
    if (!row.rational) {
      throw new Error('Expected the full quotient');
    }
    value = nonlifting(row.rational, column, marks);
  } else {
    value = lifting(row, column, marks, selection);
  }
  marks.finish();
  return value;
}
