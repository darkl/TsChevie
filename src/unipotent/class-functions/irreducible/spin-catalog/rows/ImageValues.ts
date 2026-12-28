import { CyclotomicHalfPolynomial as Polynomial } from '../../../../../algebra/CyclotomicHalfPolynomial.js';
import { rootdatum } from '../../../../../rootdata/RootDatumConstructors.js';
import { vectorSpinCharacterExpression } from '../../assembly/VectorSpinCharacter.js';
import { orthogonalCharacterExpression } from '../../orthogonal/OrthogonalCharacterExpression.js';
import type { Sign } from '../../signed/SignedSpinTypes.js';
import { quadraticSigns } from '../../signed/SignedSpinDomain.js';
import { halfSpinKernel } from '../../spin-central/SpinCentre.js';
import { signedSpinCentre } from '../../spin-central/SpinOrbits.js';
import { exchangeOrdinary } from '../../spin-exchange/ExchangeOrdinary.js';
import {
  exchangeSpectrum,
  type SignedSpinPacketPoint,
} from '../../spin-exchange/ExchangeSpectrum.js';
import { signedSpinPacketExpression } from '../../spin-exchange/ExchangedSpinPacket.js';
import { faithfulGSpinCharacterExpression } from '../../spin-expressions/FaithfulGSpinCharacter.js';
import { packetPoint } from '../../spin-packets/PacketShape.js';
import { packetPolynomials, packetRows } from '../../spin-packets/PacketTerms.js';
import type { HalfSpinImageClass, HalfSpinImageFamily } from '../half-spin/ClassTypes.js';
import type {
  HalfSpinCharacterRow,
  HalfSpinImageFormula,
  HalfSpinRowFamily,
  HalfSpinRowMarks,
} from './HalfSpinRowTypes.js';
import { projectionDeterminant } from '../classes/ClassLabels.js';
import { ordinaryExponents } from './Selector.js';
import type { SpinCharacterFamily } from './SpinCharacterCatalog.js';

function members(
  family: HalfSpinRowFamily,
  source: SpinCharacterFamily,
  marks: HalfSpinRowMarks,
): number[] {
  const { label, quotient, residue } = family;
  if (label.kind === 'extension') {
    return [label.member];
  }
  if (label.partner !== undefined) {
    return [label.member, label.partner];
  }
  const cocycle = marks.diagonalCocycle;
  if (source.source.kind === 'paired' && cocycle !== undefined) {
    const centre = signedSpinCentre({ ...source.source.label, diagonalCocycle: cocycle }, residue);
    const partner = halfSpinKernel(centre, quotient)?.orbits?.find(
      (o) => o[0] === label.member,
    )?.[1];
    if (partner !== undefined) {
      return [label.member, partner];
    }
  }
  throw new RangeError(
    'An unequal four-member return requires the marked diagonal cocycle on the image',
  );
}

/** Restrict by Clifford theory, cancelling an entire signed pair before requesting transports. */
export function imageFormula(
  family: HalfSpinRowFamily,
  source: SpinCharacterFamily,
  column: HalfSpinImageFamily,
  marks: HalfSpinRowMarks,
  comparisons?: Pick<HalfSpinRowMarks, 'calibrationPoint'>,
  maximumTerms?: number,
): HalfSpinImageFormula {
  const { residue } = family;
  const {
    projection,
    marks: { spinor, lift },
    fusion,
  } = column.image;
  const point: SignedSpinPacketPoint = {
    ...marks.image,
    primary: projection.primary,
    orientation: fusion.fibre.orientation,
    spinor,
    lift,
  };
  const { marks: base, branch, orbit } = column.image;
  const action = (spinor: Sign, lift: Sign) =>
    orbit.includes(branch.classIndex({ ...base, spinor, lift }));
  if (source.coveringSign === -1 && action(spinor, -lift as Sign)) {
    return { kind: 'constant', source, value: new Polynomial([]) };
  }
  if (column.classSize.equals(1) || family.degree.equals(1)) {
    const value = Polynomial.of(family.degree);
    if (source.coveringSign === -1 && lift === -1) {
      return { kind: 'constant', source, value: value.scale(-1) };
    }
    return { kind: 'constant', source, value };
  }
  const data = source.source;
  if (data.kind === 'paired') {
    const { label } = family;
    const i = label.member;
    const together = label.kind === 'induced' && label.partner === i + 1;
    // On a spinor-fixed column all differences vanish. In particular an
    // unequal induction takes one half-sum from each pair for either cocycle.
    if (together || action(-spinor as Sign, lift)) {
      const spectrum = exchangeSpectrum(
        { ...data.label, ...(maximumTerms !== undefined && { maximumTerms }) },
        residue,
      );
      const { ordinary } = packetPoint(spectrum.order, point);
      const { sums, substitute } = exchangeOrdinary(spectrum, ordinary);
      const averages = packetRows(
        spectrum.order,
        residue,
        sums,
        sums.map(() => []),
        substitute,
      );
      const terms = [...averages[i].terms];
      if (label.kind === 'induced') {
        terms.push(...averages[label.partner ?? 2].terms);
      }
      return { kind: 'sum', source, terms };
    }
  }
  return restrictionFormula(
    source,
    members(family, source, marks),
    point,
    comparisons,
    maximumTerms,
  );
}

/** Evaluate one or more ordered members on a marked Spin class before any
 * scalar quotient. The determinant comes from the actual vector form. */
export function restrictionFormula(
  source: SpinCharacterFamily,
  indices: readonly number[],
  point: SignedSpinPacketPoint,
  comparisons?: Pick<HalfSpinRowMarks, 'calibrationPoint'>,
  maximumTerms?: number,
): HalfSpinImageFormula {
  const { source: data, dimension, residue, form } = source;
  if (data.kind === 'paired') {
    const expression = signedSpinPacketExpression(
      { ...data.label, ...(maximumTerms !== undefined && { maximumTerms }) },
      point,
      residue,
      comparisons,
    );
    return { kind: 'packet', source, expression, members: indices };
  }
  const frame = {
    domain: { dimension },
    odd: dimension % 2 !== 0,
    determinant: projectionDeterminant(source),
    ...quadraticSigns(BigInt(residue)),
  };
  const { ordinary } = packetPoint(frame, point);
  let group: Parameters<typeof orthogonalCharacterExpression>[0] = rootdatum('so', dimension);
  if (form === 'nonsplit') {
    group = rootdatum('so-', dimension);
  }
  const summands = indices.map((i) => {
    if (data.kind === 'vector') {
      return vectorSpinCharacterExpression(
        orthogonalCharacterExpression(group, data.rows[i], ordinary.vector, maximumTerms),
      );
    }
    return faithfulGSpinCharacterExpression(group, data.rows[i], ordinary, maximumTerms);
  });
  return { kind: 'ordinary', source, summands };
}

/** Specialize the row and class phases, leaving all Green coefficients formal. */
export function imageValue(
  row: HalfSpinCharacterRow,
  column: HalfSpinImageClass,
  marks: HalfSpinRowMarks,
): Polynomial {
  const { family, fieldSize, residues, image } = row;
  const { eigenvalues } = column.image;
  const { parameter } = image;
  let selected = marks;
  if (parameter.kind === 'paired' && parameter.diagonalCocycle !== undefined) {
    if (
      marks.diagonalCocycle !== undefined &&
      marks.diagonalCocycle !== parameter.diagonalCocycle
    ) {
      throw new RangeError('The marked diagonal cocycles disagree');
    }
    selected = { ...marks, diagonalCocycle: parameter.diagonalCocycle };
  }
  const formula = imageFormula(family, image.family, column.family, selected);
  return imagePolynomial(formula, fieldSize, residues, eigenvalues, marks.calibrationPoint);
}

/** Resolve a prepared restriction in the canonical four-set coordinates.
 * The caller validates the central source and the marked class before entry. */
export function imagePolynomial(
  formula: HalfSpinImageFormula,
  fieldSize: bigint,
  residues: readonly bigint[],
  eigenvalues: HalfSpinImageClass['image']['eigenvalues'],
  calibrationPoint?: HalfSpinRowMarks['calibrationPoint'],
): Polynomial {
  switch (formula.kind) {
    case 'constant':
      return formula.value;
    case 'sum':
      return packetPolynomials(
        [formula],
        fieldSize,
        new Map(Object.entries(eigenvalues)),
        residues,
      )[0];
    case 'packet': {
      const values = formula.expression.polynomialValues({
        fieldSize,
        eigenvalues,
        character: residues,
        ...(calibrationPoint !== undefined && { calibrationPoint }),
      });
      return formula.members.reduce((sum, i) => sum.add(values[i]), new Polynomial([]));
    }
    case 'ordinary': {
      const data = formula.source.source;
      if (data.kind === 'paired') {
        throw new Error('Expected ordinary weights');
      }
      const character = ordinaryExponents(data.weights, fieldSize, residues);
      if (data.kind === 'faithful') {
        character.push(1n);
      }
      return formula.summands.reduce(
        (sum, e) => sum.add(e.polynomialValue({ fieldSize, eigenvalues, character })),
        new Polynomial([]),
      );
    }
  }
}
