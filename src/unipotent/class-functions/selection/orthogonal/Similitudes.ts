import {
  connectedTuples,
  markedBlocks,
} from '../../symbolic/orthogonal/EvenOrthogonalJordanLabels.js';
import { GOClassCatalog } from '../../catalogs/orthogonal/GOClassCatalog.js';
import type { GOClassInfo, GOClassMark } from '../../catalogs/orthogonal/GOClassTypes.js';
import type { GOClass } from '../../irreducible/gso/GSOTypes.js';
import { orthogonalWittSign } from '../../symbolic/orthogonal/OrthogonalBlockClasses.js';

import type { Entry } from '../Selection.js';
import { column, type Column, type Mark } from './Columns.js';
import type { Frame, Sign } from './Frame.js';
import { block, reverses, tuples } from './Isometries.js';

function representatives(
  marks: readonly GOClassMark[],
  orientation: Mark['orientation'],
  fused: boolean,
) {
  const result: string[][] = [];
  for (const m of marks) {
    if (m.kind === 'square') {
      result.push(...tuples(m, orientation ?? 'unique', fused));
    } else if (m.kind === 'square-outer') {
      result.push([
        m.plusOne.unipotentLabel,
        m.minusOne.unipotentLabel,
        String(m.minusDiscriminant),
      ]);
    } else if (m.exchanged !== undefined) {
      for (const label of m.exchanged.labels) {
        result.push([label]);
      }
    }
  }
  return result;
}

function mark(frame: Frame, c: GOClassInfo): Mark {
  const {
    multiplierSquareClass,
    determinantSign: component,
    profile: { primary: slots, scalarOrder },
    rationalMarks,
  } = c;
  const first = rationalMarks[0];
  const common = {
    slots,
    component,
    selfDualFixed: c.selfDualFixed,
    multiplierSquareClass,
    scalarOrder,
    fullScalarOrder: scalarOrder,
  };
  if (first.kind === 'square-outer') {
    const { group } = frame;
    if (group.characteristic !== 0) {
      throw new Error('Expected odd characteristic');
    }
    const beta = first.minusDiscriminant;
    const alpha = ((2 - group.qMod4) * frame.witt * orthogonalWittSign(slots) * beta) as Sign;
    return {
      ...common,
      plusOne: { ...block(first.plusOne), discriminantSign: alpha },
      minusOne: { ...block(first.minusOne), discriminantSign: beta },
    };
  }
  if (first.kind === 'square') {
    return {
      ...common,
      orientation: first.orientations[0],
      ...(first.plusOne !== undefined && { plusOne: block(first.plusOne) }),
      ...(first.minusOne !== undefined && { minusOne: block(first.minusOne) }),
    };
  }
  return {
    ...common,
    ...(first.exchanged !== undefined && { exchanged: block(first.exchanged) }),
    ...(first.kind === 'nonsquare' && { orientation: 'even' }),
  };
}

function reverse(parameter: GOClass, mark: GOClassMark): GOClass {
  if (parameter.kind !== 'connected') {
    throw new Error('Only proper classes have two orientations');
  }
  const c = parameter.class;
  if (c.kind === 'nonsquare') {
    return { kind: 'connected', class: { ...c, orientation: 'odd' } };
  }
  if (mark.kind !== 'square' || c.orthogonal.stratum !== 'semisimple-cycles') {
    throw new Error('Expected a marked SO class');
  }
  const h = c.orthogonal;
  const fixed = markedBlocks(mark, connectedTuples(mark, 'odd')[0]);
  return { kind: 'connected', class: { ...c, orthogonal: { ...h, ...fixed, orientation: 'odd' } } };
}

/** Restrict a full orbit to the proper component. When both frames occur,
 * a scalar can join them only in the projective group. A nonsplit
 * quadratic return contributes the reversal from changing the root c. */
export function* similitudes(frame: Frame): Generator<Entry<Column>, void, undefined> {
  const { group, adjoint, vector, full } = frame;
  if (group.characteristic !== 0) {
    throw new Error('Expected odd characteristic');
  }
  const options = { ...(!full && { determinantSign: 1 as const }) };
  let source: GOClassCatalog;
  if (adjoint === undefined) {
    source = new GOClassCatalog(vector, 'GO', options);
  } else {
    source = new GOClassCatalog(adjoint, 'PGO', options);
  }
  for (const c of source.classTypes) {
    const count = c.classMultiplicity.branches.find((b) => b.residue === group.qMod4)!.polynomial;
    if (count.isZero) {
      continue;
    }
    const data = mark(frame, c);
    const split = data.orientation === 'even';
    const exchange = split && data.scalarOrder === 2 && reverses(data);
    const separate = split && !full && !(exchange && adjoint !== undefined);
    const centralizer = c.centralizerOrderPolynomial.divExact(1 + Number(!full && !separate));
    const parameter = c.parameter;
    const native = { parameter, validate: c.validateRepresentative };
    const marked: Mark = {
      ...data,
      representatives: representatives(c.rationalMarks, data.orientation, split && !separate),
      ...(exchange && !full && { scalarOrder: 1 }),
      ...(split && !separate && { fused: true }),
    };
    yield column(frame, native, marked, count, centralizer);
    if (separate) {
      const other = reverse(parameter, c.rationalMarks[0]);
      yield column(
        frame,
        { ...native, parameter: other },
        {
          ...marked,
          orientation: 'odd',
          representatives: representatives(c.rationalMarks, 'odd', false),
        },
        count,
        centralizer,
      );
    }
  }
}
