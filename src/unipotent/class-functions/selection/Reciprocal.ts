import { primaryModel } from './OrbitPoints.js';
import { ONE, type LaurentPolynomial } from '../../../algebra/LaurentPolynomial.js';
import { valueProduct } from '../../green/factorization/GreenPolynomials.js';
import { projectiveSymplecticJordanCentralizer } from '../catalogs/projective/ProjectiveSymplecticJordanData.js';
import type { RootDatum } from '../../../rootdata/RootDatum.js';
import type {
  SymplecticSemisimpleCycleParameter,
  OddOrthogonalJordanParameter,
} from '../symbolic/ConstrainedExpressionTypes.js';
import type { OrdinarySymplecticGroup } from './symplectic/Types.js';
import { rootdatum } from '../../../rootdata/RootDatumConstructors.js';
import { ClassicalSymbol, type SymbolRows } from '../../classical/characters/ClassicalSymbols.js';
import { primaryProfiles } from '../catalogs/PrimaryProfiles.js';
import { traceOrbitMultiplicity, type DecoratedTraceOrbit } from '../catalogs/TraceOrbits.js';
import { traceOrbitCount } from '../catalogs/TraceOrbitCounts.js';
import { symplecticClassTypes } from '../catalogs/SymplecticClassCatalog.js';
import { oddOrthogonalClassTypes } from '../catalogs/orthogonal/OddOrthogonalClassCatalog.js';
import { fixedLabels, type FixedLabel } from '../irreducible/spin-catalog/rows/Spectra.js';
import { symplecticCharacterExpression } from '../irreducible/even-symplectic/SymplecticCharacterExpression.js';
import { symplecticInvolutionSeriesExpression } from '../irreducible/odd-symplectic/InvolutionSeries.js';
import { orthogonalCharacterCoordinates } from '../irreducible/orthogonal/OrthogonalCharacterDomain.js';
import { orthogonalCharacterExpression } from '../irreducible/orthogonal/OrthogonalCharacterExpression.js';
import type {
  OrthogonalCharacterFactor,
  OrthogonalJordanCharacter,
} from '../irreducible/orthogonal/OrthogonalCharacterTypes.js';
import { polynomial } from './Exact.js';
import { capacity, coordinate, eigenvalue, primary } from './Primary.js';
import { selector, type Entry } from './Selection.js';
import type { OrdinaryGroup, OrdinaryMark } from './Types.js';

type Group = Extract<OrdinaryGroup, { kind: 'sp' | 'so-odd' }>;
export interface Dual {
  readonly positive: FixedLabel;
  readonly negative?: FixedLabel;
  readonly factors: readonly OrthogonalCharacterFactor[];
}

export function shapes(slots: readonly DecoratedTraceOrbit[]) {
  return slots
    .map((p) => [p.sign === 1 ? '+' : '−', p.degree, '[', p.partition.join(), ']'].join(''))
    .join(' ');
}

function symbol(rows: SymbolRows) {
  return '(' + rows[0].join() + ' | ' + rows[1].join() + ')';
}

// The negative symplectic-dual centralizer in SO(odd) is connected.
// In the dual of Sp the graph automorphism restores a second ordering
// precisely for a nondegenerate symbol. Even characteristic has no −1 slot.
function* labels(
  group: Group | OrdinarySymplecticGroup,
  rank: number,
): Generator<Omit<Dual, 'factors'>, void, undefined> {
  let maximum = rank;
  if (group.kind !== 'so-odd' && group.characteristic === 2) {
    maximum = 0;
  }
  for (let b = 0; b <= maximum; b++) {
    const positive = fixedLabels(rank - b, false);
    if (b === 0) {
      for (const first of positive) {
        yield { positive: first };
      }
      continue;
    }
    for (const negative of fixedLabels(b, group.kind !== 'so-odd')) {
      for (const first of positive) {
        yield { positive: first, negative };
        if ((group.kind === 'sp' || group.kind === 'psp') && !negative.degenerate) {
          const [top, bottom] = negative.rows;
          yield { positive: first, negative: { ...negative, rows: [bottom, top] } };
        }
      }
    }
  }
}

interface ReciprocalProfile {
  readonly slots: readonly DecoratedTraceOrbit[];
  readonly factors: Dual['factors'];
  labels(): ReturnType<typeof labels>;
}

/** The signed GL/U primaries and the fixed symbols together determine the rank. */
export function* reciprocalProfiles(
  group: Group | OrdinarySymplecticGroup,
): Generator<ReciprocalProfile, void, undefined> {
  for (let rank = 0; rank <= group.rank; rank++) {
    for (const slots of primaryProfiles(group.rank - rank)) {
      const factors = slots.map((d, i) => ({ ...d, character: 'k' + (i + 1) }));
      yield { slots, factors, labels: () => labels(group, rank) };
    }
  }
}

/** Retain the full symbol rows, including their order, alongside the short family label. */
export function dualDescription(
  { positive, negative }: Omit<Dual, 'factors'>,
  slots: readonly DecoratedTraceOrbit[],
) {
  const parts = [symbol(positive.rows)];
  if (negative !== undefined) {
    parts.push('−1 ' + symbol(negative.rows));
  }
  if (slots.length > 0) {
    parts.push(shapes(slots));
  }
  return {
    label: parts.join(' '),
    marks: [{ kind: 'symbol' as const, positive: positive.rows, negative: negative?.rows ?? [] }],
  };
}

export function* reciprocalRows(
  group: Group,
  factor: LaurentPolynomial = ONE,
): Generator<Entry<Dual>, void, undefined> {
  let characteristic: 0 | 2 = 0;
  if (group.kind === 'sp') {
    characteristic = group.characteristic;
  }
  for (const { slots, factors, labels } of reciprocalProfiles(group)) {
    const { multiplicity, conditions } = traceOrbitMultiplicity(slots, (d, s) =>
      traceOrbitCount(d, s, 'square', characteristic),
    );
    const { coordinates } = orthogonalCharacterCoordinates({ factors });
    const common = {
      multiplicity: polynomial(valueProduct([multiplicity, factor])),
      capacities: conditions.map(capacity),
      inputs: coordinates.map(coordinate),
      domain: { kind: 'primary', action: 'reciprocal', slots } as const,
    };
    for (const fixed of labels()) {
      yield {
        ...common,
        series: group.kind,
        ...dualDescription(fixed, slots),
        native: { ...fixed, factors },
      };
    }
  }
}

/** Use the individual ordered involution formula also on the finite central quotient. */
export function isometryValue(
  datum: RootDatum,
  characteristic: 0 | 2,
  { factors, positive, negative }: Dual,
  column: SymplecticSemisimpleCycleParameter,
  maximumTerms?: number,
  descent?: 'psp',
) {
  const shared = { factors, ...(descent !== undefined && { descent }) };
  if (negative !== undefined) {
    return symplecticInvolutionSeriesExpression(
      datum,
      { ...shared, positive: new ClassicalSymbol(positive.rows), negative: negative.rows },
      column,
      maximumTerms,
    );
  }
  return symplecticCharacterExpression(
    datum,
    { characteristic, ...shared, ...(positive.core !== undefined && { residual: positive.core }) },
    column,
    maximumTerms,
  );
}

interface ScalarFibre {
  readonly multiplicity: LaurentPolynomial;
  readonly centralizer: LaurentPolynomial;
}

/** Lift the signed columns through the polar quotient with an optional central scalar. */
export function* symplecticColumns(
  group: Extract<Group, { kind: 'sp' }>,
  fibre?: ScalarFibre,
): Generator<Entry<SymplecticSemisimpleCycleParameter>, void, undefined> {
  const { rank, characteristic } = group;
  const datum = rootdatum('sp', 2 * rank);
  const classes = symplecticClassTypes(datum, { characteristic });

  for (const info of classes.classTypes) {
    const native = info.parameter;
    const { primary: slots, selfDual } = info.profile;
    const marks: OrdinaryMark[] = info.selfDualClasses.map((block) => {
      const count = new Set(block.partition.filter((d) => d % 2 === 0)).size;
      const signs = Array.from(
        { length: count },
        (_, i) =>
          (1 - 2 * (Math.floor(block.componentRepresentative / 2 ** (count - 1 - i)) % 2)) as
            | 1
            | -1,
      );
      return {
        kind: 'block',
        partition: block.partition,
        ...(characteristic === 0 && { signs }),
        ...(characteristic === 2 && { componentIndex: block.componentRepresentative }),
        ...(block.epsilonZeroParts !== undefined && { epsilonZeroParts: block.epsilonZeroParts }),
        rank: block.rank,
        sign: (1 - 2 * Number(block.root === 'minus')) as 1 | -1,
        label: block.unipotentLabel,
      };
    });
    const parts = selfDual.map((block) => block.root + ' ' + block.unipotentLabel);
    if (slots.length > 0) {
      parts.push(shapes(slots));
    }
    yield {
      native,
      label: parts.join(' '),
      series: group.kind,
      marks,
      inputs: native.cycles.map((c) => eigenvalue(c.element)),
      domain: {
        kind: 'primary' as const,
        action: 'reciprocal' as const,
        slots,
        tracePairs: info.traceOrbits.map((t) => t.terms),
      },
      multiplicity: polynomial(valueProduct([info.classMultiplicity, fibre?.multiplicity ?? ONE])),
      ...(fibre !== undefined && {
        centralizerOrder: polynomial(
          projectiveSymplecticJordanCentralizer(info, characteristic, 1, 1).mul(fibre.centralizer),
        ),
      }),
      capacities: info.conditions.filter((c) => c.kind === 'orbit-capacity').map(capacity),
    };
  }
}

function symplectic(group: Extract<Group, { kind: 'sp' }>, maximumTerms?: number) {
  const { rank, characteristic } = group;
  const datum = rootdatum('sp', 2 * rank);
  return selector(
    group,
    () => reciprocalRows(group),
    () => symplecticColumns(group),
    (row, column) => primary(isometryValue(datum, characteristic, row, column, maximumTerms)),
    undefined,
    primaryModel,
  );
}

export function orthogonalRow({ factors, positive, negative }: Dual): OrthogonalJordanCharacter {
  const first = positive.core,
    second = negative?.core;
  if (first === undefined && second !== undefined) {
    // The native single-negative chart takes its free coordinates before the spinor twist.
    return { factors, residual: second, spinorTwist: true };
  }
  return {
    factors,
    ...(first !== undefined && { residual: first }),
    ...(second !== undefined && { negative: second }),
  };
}

export function* oddColumns(
  group: Extract<Group, { kind: 'so-odd' }>,
  fibre?: ScalarFibre,
): Generator<Entry<OddOrthogonalJordanParameter>, void, undefined> {
  const datum = rootdatum('so', 2 * group.rank + 1);
  const classes = oddOrthogonalClassTypes(datum, { scope: 'all' });

  for (const info of classes.classTypes) {
    const native = info.parameter;
    const { primary: slots, plusOne, minusOne } = info.profile;
    const marks: OrdinaryMark[] = [
      {
        kind: 'block',
        sign: 1,
        rank: plusOne.rank,
        partition: info.plusOne.partition,
        label: plusOne.unipotentLabel ?? '1',
        discriminantSign: info.plusOne.discriminantSign,
        componentIndex: info.plusOne.columns[0][1],
      },
    ];
    const parts = ['+ ' + (plusOne.unipotentLabel ?? '1')];
    if (minusOne !== undefined) {
      parts.push('− ' + minusOne.form + ' ' + (minusOne.unipotentLabel ?? '1'));
      marks.push({
        kind: 'block',
        sign: -1,
        rank: minusOne.rank,
        partition: info.minusOne!.partition,
        form: minusOne.form,
        componentIndex: info.minusOne!.columns[0][1],
        label: minusOne.unipotentLabel ?? '1',
      });
    }
    if (slots.length > 0) {
      parts.push(shapes(slots));
    }
    yield {
      native,
      label: parts.join(' '),
      series: group.kind,
      marks,
      inputs: native.cycles.map((c) => eigenvalue(c.element)),
      domain: {
        kind: 'primary' as const,
        action: 'reciprocal' as const,
        slots,
        tracePairs: info.traceOrbits.map((t) => t.terms),
      },
      multiplicity: polynomial(valueProduct([info.classMultiplicity, fibre?.multiplicity ?? ONE])),
      centralizerOrder: polynomial(info.centralizerOrderPolynomial.mul(fibre?.centralizer ?? ONE)),

      capacities: info.conditions.filter((c) => c.kind === 'orbit-capacity').map(capacity),
    };
  }
}

function oddOrthogonal(group: Extract<Group, { kind: 'so-odd' }>, maximumTerms?: number) {
  const datum = rootdatum('so', 2 * group.rank + 1);
  return selector(
    group,
    () => reciprocalRows(group),
    () => oddColumns(group),
    (row, column) =>
      primary(orthogonalCharacterExpression(datum, orthogonalRow(row), column, maximumTerms)),
    undefined,
    primaryModel,
  );
}

export function reciprocal(group: Group, maximumTerms?: number) {
  if (group.kind === 'sp') {
    return symplectic(group, maximumTerms);
  }
  return oddOrthogonal(group, maximumTerms);
}
