import { ONE, q } from '../../../../algebra/LaurentPolynomial.js';
import type { ValuePolynomial } from '../../../../algebra/RationalLaurentPolynomial.js';
import { valueProduct } from '../../../green/factorization/GreenPolynomials.js';
import { traceOrbitKeys, traceOrbitMultiplicity } from '../../catalogs/TraceOrbits.js';
import { traceOrbitCount } from '../../catalogs/TraceOrbitCounts.js';
import { EvenOrthogonalCharacteristicTwoCatalog } from '../../catalogs/orthogonal/CharacteristicTwoCatalog.js';
import { EvenOrthogonalFullClassCatalog } from '../../catalogs/outer-orthogonal/FullClassCatalog.js';
import type { EvenOrthogonalJordanParameter } from '../../catalogs/orthogonal/EvenOrthogonalJordanTypes.js';
import type { EvenOrthogonalCharacteristicTwoInfo } from '../../catalogs/orthogonal/CharacteristicTwoTypes.js';
import type { GOClass } from '../../irreducible/gso/GSOTypes.js';
import type {
  EvenFieldOrthogonalOuterClass,
  OddFieldOrthogonalOuterClass,
} from '../../irreducible/full-orthogonal/OuterTypes.js';
import { symbolicConstant, symbolicElement } from '../../symbolic/SymbolicElements.js';
import { capacity, eigenvalue } from '../Primary.js';
import { shapes } from '../Reciprocal.js';
import { polynomial, type NativePoint } from '../Exact.js';
import type { Entry } from '../Selection.js';
import type { Frame } from './Frame.js';
import type { OrdinaryOrthogonalClass } from './Types.js';

export type Isometry =
  | EvenOrthogonalJordanParameter
  | EvenFieldOrthogonalOuterClass
  | OddFieldOrthogonalOuterClass;
export interface Column {
  readonly parameter: Isometry | GOClass;
  readonly validate?: (point: NativePoint) => void;
}
export type Mark = Omit<OrdinaryOrthogonalClass, 'kind' | 'tracePairs'>;
export const evenMultiplier = symbolicElement('mu', { fieldDegree: 1 });

function title(data: Mark) {
  const parts: string[] = [];
  if (data.component === 1) {
    parts.push('proper');
  } else {
    parts.push('outer');
  }
  if (data.multiplierSquareClass !== undefined) {
    parts.push(data.multiplierSquareClass);
  }
  for (const [name, block] of [
    ['+', data.plusOne],
    ['−', data.minusOne],
    ['return', data.exchanged],
  ] as const) {
    if (block !== undefined) {
      parts.push(
        [name, block.form, block.label, block.discriminantSign]
          .filter((x) => x !== undefined)
          .join(' '),
      );
    }
  }
  if (data.fixed !== undefined) {
    const { partition, epsilonZeroParts, componentCoordinates } = data.fixed;
    parts.push(
      '[' +
        partition.join() +
        '] ε₀(' +
        epsilonZeroParts.join() +
        ') (' +
        componentCoordinates.map(Number).join() +
        ')',
    );
  }
  if (data.slots.length > 0) {
    parts.push(shapes(data.slots));
  }
  if (data.orientation !== undefined && data.orientation !== 'unique') {
    parts.push(data.orientation);
  }
  if (data.fullScalarOrder !== undefined) {
    parts.push('scalar ' + data.fullScalarOrder);
  }
  return parts.join(' ');
}

/** Keep μ/x on a nonsquare lift. On all other lifts use x and 1/x in the isometry. */
export function column(
  frame: Frame,
  native: Column,
  data: Mark,
  multiplicity: ValuePolynomial,
  centralizer: ValuePolynomial,
): Entry<Column> {
  const { group } = frame;
  const { parameter: p } = native;
  let source;
  if (p.kind === 'connected') {
    source = p.class;
  } else {
    source = p;
  }
  const inputs = [];
  let mu = symbolicConstant(1);
  let factor = ONE;
  if ('multiplier' in source) {
    inputs.push(eigenvalue(source.multiplier), eigenvalue(source.scalarRoot));
    if (!('orthogonal' in source)) {
      mu = source.multiplier;
    }
  } else if (group.characteristic === 2 && frame.scalar) {
    inputs.push(eigenvalue(evenMultiplier));
    factor = q.sub(1);
  }
  let cycles;
  if ('orthogonal' in source) {
    cycles = source.orthogonal.cycles;
  } else {
    cycles = source.cycles;
  }
  inputs.push(...cycles.map((c) => eigenvalue(c.element)));
  const branch = data.multiplierSquareClass ?? 'square';
  const { conditions } = traceOrbitMultiplicity(data.slots, (d, s) =>
    traceOrbitCount(d, s, branch, group.characteristic),
  );
  return {
    series: group.group,
    label: title(data),
    inputs,
    native,
    domain: {
      kind: 'orthogonal-class',
      ...data,
      tracePairs: traceOrbitKeys(cycles, mu).map((k) => k.terms),
    },
    multiplicity: polynomial(valueProduct([multiplicity, factor])),
    centralizerOrder: polynomial(valueProduct([centralizer, factor])),
    capacities: conditions.map(capacity),
  };
}

function connected(info: EvenOrthogonalCharacteristicTwoInfo, fused: boolean = false): Mark {
  const { plusOne, profile } = info;
  const data: Mark = {
    component: 1,
    slots: profile.primary,
    orientation: profile.orientation,
    ...(fused && { fused }),
  };
  if (plusOne === undefined) {
    return data;
  }
  const {
    rank,
    form,
    partition,
    unipotentLabel: label,
    componentRepresentative: componentIndex,
    epsilonZeroParts,
    orthogonalLabels,
  } = plusOne;
  const representatives = [[label]];
  if (fused && orthogonalLabels.length === 2) {
    representatives.push([orthogonalLabels[1]]);
  }
  return {
    ...data,
    plusOne: { rank, form, partition, label, componentIndex, epsilonZeroParts },
    representatives,
  };
}

/** In characteristic two the scalar root is unique. The isometry is in
 * the same vector frame on every central form. */
export function* evenColumns(frame: Frame): Generator<Entry<Column>, void, undefined> {
  if (!frame.full) {
    for (const c of new EvenOrthogonalCharacteristicTwoCatalog(frame.vector).classTypes) {
      yield column(
        frame,
        { parameter: c.parameter },
        connected(c),
        c.classMultiplicity,
        c.centralizerOrderPolynomial,
      );
    }
    return;
  }
  let catalog: EvenOrthogonalFullClassCatalog;
  if (frame.adjoint !== undefined) {
    catalog = new EvenOrthogonalFullClassCatalog(frame.adjoint, 'PGO');
  } else {
    catalog = new EvenOrthogonalFullClassCatalog(frame.vector);
  }
  for (const c of catalog.classTypes) {
    let data: Mark;
    if (c.component === 'connected') {
      data = connected(c.connectedClasses[0], c.connectedClasses.length === 2);
    } else {
      data = {
        slots: c.profile.primary,
        component: -1,
        fixed: c.profile.fixed,
        fixedForm: c.fixedForm,
      };
    }
    yield column(
      frame,
      { parameter: c.parameter },
      data,
      c.classMultiplicity,
      c.centralizerOrderPolynomial,
    );
  }
}
