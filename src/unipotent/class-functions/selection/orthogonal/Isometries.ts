import { connectedTuples } from '../../symbolic/orthogonal/EvenOrthogonalJordanLabels.js';
import type { EvenOrthogonalJordanInfo } from '../../catalogs/orthogonal/EvenOrthogonalJordanTypes.js';
import { primaryRank } from '../../catalogs/PrimaryProfiles.js';
import { RationalLaurentPolynomial } from '../../../../algebra/RationalLaurentPolynomial.js';
import type { LaurentPolynomial } from '../../../../algebra/LaurentPolynomial.js';
import { EvenOrthogonalJordanCatalog } from '../../catalogs/orthogonal/EvenOrthogonalJordanCatalog.js';
import type { EvenOrthogonalJordanParameter } from '../../catalogs/orthogonal/EvenOrthogonalJordanTypes.js';
import {
  oddBlockChoices,
  orthogonalJordanBlocks,
  orthogonalCentralizerOrder,
} from '../../catalogs/orthogonal/OrthogonalJordanData.js';
import { validateOrthogonalScalarOrder } from '../../catalogs/orthogonal/GOClassRecords.js';
import { projectiveTraceMultiplicity } from '../../catalogs/projective/ProjectiveTraceCounts.js';
import { jordanCycles, orthogonalTraceSupply } from '../../catalogs/TraceOrbits.js';
import { symbolicConstant } from '../../symbolic/SymbolicElements.js';
import { validatedEigenvalues } from '../../symbolic/ConstrainedSpecialization.js';
import {
  orthogonalWittSign,
  type OrthogonalBlockOrbit,
} from '../../symbolic/orthogonal/OrthogonalBlockClasses.js';
import type { OddFieldOrthogonalOuterClass } from '../../irreducible/full-orthogonal/OuterTypes.js';
import type { NativePoint } from '../Exact.js';
import type { Entry } from '../Selection.js';
import { column, type Column, type Mark } from './Columns.js';
import type { Frame, Sign } from './Frame.js';
import type { OrdinaryOrthogonalBlock } from './Types.js';

const one = symbolicConstant(1);

export function block(
  orbit: OrthogonalBlockOrbit & { form?: 'split' | 'nonsplit' },
  label: string = orbit.unipotentLabel,
): OrdinaryOrthogonalBlock {
  const { form, rank, partition } = orbit;
  return {
    rank,
    label,
    partition,
    componentIndex: orbit.columns[0][1],
    ...(form !== undefined && { form }),
  };
}

/** The determinant compensation acts on the two occupied spaces together.
 * An additional graph reversal is allowed only after fusion. */
export function tuples(
  orbits: Pick<EvenOrthogonalJordanInfo, 'plusOne' | 'minusOne'>,
  orientation: EvenOrthogonalJordanParameter['orientation'],
  fused: boolean,
) {
  const choices = [...connectedTuples(orbits, orientation)];
  if (
    fused &&
    orientation === 'even' &&
    (orbits.plusOne !== undefined || orbits.minusOne !== undefined)
  ) {
    choices.push(...connectedTuples(orbits, 'odd'));
  }
  return choices.map((t) => [t.plusOne, t.minusOne].filter((x): x is string => x !== undefined));
}

// Compare full local labels first. Even-dimensional fixed spaces exchange
// by a proper permutation. On two odd spaces the discriminants must travel too.
function key(b: OrdinaryOrthogonalBlock | undefined): string {
  if (b === undefined) {
    return '1';
  }
  return '0' + JSON.stringify([b.rank, b.form, b.partition, b.label, b.discriminantSign]);
}

/** On a negation-stable trace set, only y=0 can reverse an odd number
 * of pairs. Other fixed polynomials have even degree. A quadratic return
 * adds one reversal exactly when its Witt type is nonsplit. */
export function reverses(data: Mark): boolean {
  let parity = Number(data.exchanged?.form === 'nonsplit');
  for (const s of data.slots) {
    parity += primaryRank(s);
  }
  return parity % 2 !== 0;
}

type Parameter = EvenOrthogonalJordanParameter | OddFieldOrthogonalOuterClass;
function* quotient(
  frame: Frame,
  p: Parameter,
  data: Mark,
  centralizer: LaurentPolynomial,
): Generator<Entry<Column>, void, undefined> {
  const { slots: primary } = data;
  const { multiplicity, conditions } = orthogonalTraceSupply(primary);
  if (!frame.image) {
    yield column(frame, { parameter: p }, data, multiplicity, centralizer);
    return;
  }
  // Read the canonical full-isometry label for the comparison even when
  // the native second very-even label realizes the odd frame.
  const plus = key(data.plusOne),
    minus = key(data.minusOne);
  if (plus > minus) {
    return;
  }
  const selfDualFixed = plus === minus;
  const decoration = { primary, selfDualFixed };
  const pools = conditions.filter((c) => c.kind === 'orbit-capacity');
  const { group } = frame;
  if (group.characteristic !== 0) {
    throw new Error('Expected an odd field');
  }
  for (const order of [1, 2] as const) {
    const count = projectiveTraceMultiplicity(
      multiplicity,
      pools,
      'square',
      order,
      0,
      decoration,
    ).branches.find((b) => b.residue === group.qMod4)!.polynomial;
    if (count.isZero) {
      continue;
    }
    const fused = order === 2 && !frame.full && data.orientation !== 'unique' && reverses(data);
    if (fused && data.orientation === 'odd') {
      continue;
    }
    let scalarOrder: 1 | 2 = order;
    if (fused) {
      scalarOrder = 1;
    }
    const native: Column = {
      parameter: p,
      validate(point: NativePoint) {
        const { q, values } = validatedEigenvalues(
          p.cycles.map((c) => c.element),
          [],
          point,
        );
        validateOrthogonalScalarOrder(
          { primary, scalarOrder: order },
          selfDualFixed,
          p.cycles,
          one,
          q,
          values,
        );
      },
    };
    yield column(
      frame,
      native,
      { ...data, selfDualFixed, scalarOrder, fullScalarOrder: order, ...(fused && { fused }) },
      count,
      new RationalLaurentPolynomial(centralizer.mul(scalarOrder), 2),
    );
  }
}

function* proper(frame: Frame): Generator<Entry<Column>, void, undefined> {
  const catalog = new EvenOrthogonalJordanCatalog(frame.vector, 'all');
  for (const info of catalog.classTypes) {
    const { orientation, primary } = info.profile;
    if (frame.full && orientation === 'odd') {
      continue;
    }
    const { plusOne, minusOne } = info;
    const fused = frame.full && orientation === 'even';
    const representatives = tuples(info, orientation, fused);
    const data: Mark = {
      component: 1,
      slots: primary,
      orientation,
      representatives,
      ...(plusOne !== undefined && { plusOne: block(plusOne) }),
      ...(minusOne !== undefined && { minusOne: block(minusOne) }),
      ...(fused && { fused }),
    };
    const index = 1 + Number(frame.full && orientation === 'unique');
    yield* quotient(frame, info.parameter, data, info.centralizerOrderPolynomial.mul(index));
  }
}

/** Odd-field isometry classes in both components and their central images. */
export function* isometries(frame: Frame): Generator<Entry<Column>, void, undefined> {
  yield* proper(frame);
  const { group } = frame;
  if (!frame.full || group.characteristic !== 0) {
    return;
  }
  const delta = 2 - group.qMod4;
  for (const { primary, plus, minus } of orthogonalJordanBlocks(
    frame.rank - 1,
    'all',
    oddBlockChoices,
    oddBlockChoices,
  )) {
    const nu = orthogonalWittSign(primary);
    const cycles = jordanCycles(primary, one);
    const centralizer = orthogonalCentralizerOrder(primary, plus, minus, 4n, false);
    for (const beta of [1, -1] as const) {
      const alpha = (delta * frame.witt * nu * beta) as Sign;
      const parameter: OddFieldOrthogonalOuterClass = {
        kind: 'odd-field',
        cycles,
        minusDiscriminant: beta,
        plusOne: { rank: plus.orbit.rank, unipotentLabel: plus.orbit.unipotentLabel },
        minusOne: { rank: minus.orbit.rank, unipotentLabel: minus.orbit.unipotentLabel },
      };
      yield* quotient(
        frame,
        parameter,
        {
          component: -1,
          slots: primary,
          plusOne: { ...block(plus.orbit), discriminantSign: alpha },
          minusOne: { ...block(minus.orbit), discriminantSign: beta },
        },
        centralizer,
      );
    }
  }
}
