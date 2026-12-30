import { orthogonalModel } from './Points.js';
import { evenRegular } from '../spin/EvenRegular.js';
import { oddDimension } from './OddDimension.js';
import { orthogonalCharacterExpression } from '../../irreducible/orthogonal/OrthogonalCharacterExpression.js';
import type { OrthogonalCharacterTerm } from '../../irreducible/orthogonal/OrthogonalCharacterTypes.js';
import { gsoCharacterExpression } from '../../irreducible/gso/GSOCharacterExpression.js';
import { goCharacterExpression } from '../../irreducible/gso/full/GOCharacterExpression.js';
import { pgoCharacterExpression } from '../../irreducible/gso/projective/PGOCharacterExpression.js';
import type { GOClass, GOCharacter } from '../../irreducible/gso/GSOTypes.js';
import {
  orthogonalImageCharacterExpression,
  projectiveOrthogonalCharacterExpression,
} from '../../irreducible/gso/projective/ProjectiveOrthogonalExpression.js';
import { fullOrthogonalImageCharacterExpression } from '../../irreducible/gso/projective/ProjectiveOrthogonalVariants.js';
import { fullIsometrySum } from '../../irreducible/orthogonal-variants/FullOrthogonalExpression.js';
import { evenOrthogonalSimilitudeCharacterExpression } from '../../irreducible/orthogonal-variants/OrthogonalSimilitudeExpression.js';
import type { NativePoint } from '../Exact.js';
import { selector, type Prepared } from '../Selection.js';
import { primary, fixQuadraticSign } from '../Primary.js';
import { validateStarts, multiplierExponent, descendTerm } from '../ReciprocalDescent.js';
import type { EvenSpinGroup } from '../spin/Frame.js';
import type { OrdinaryCharacterSelector } from '../Types.js';
import { frame, vectorGroup, type Frame } from './Frame.js';
import { rows, type Row } from './Characters.js';
import { evenColumns, evenMultiplier, type Column, type Isometry } from './Columns.js';
import { isometries } from './Isometries.js';
import { similitudes } from './Similitudes.js';
import type { OrdinaryOrthogonalGroup } from './Types.js';

function lift(
  { vector, adjoint }: Frame,
  { connected, extension }: Row,
  p: GOClass,
  limit?: number,
) {
  if (connected === undefined) {
    throw new Error('A similitude needs its connected lift');
  }
  if (extension === undefined) {
    if (p.kind !== 'connected') {
      throw new Error('GSO requires a proper class');
    }
    if (adjoint !== undefined) {
      return projectiveOrthogonalCharacterExpression(adjoint, connected, p.class, limit);
    }
    return gsoCharacterExpression(vector, connected, p.class, limit);
  }
  const label: GOCharacter = { row: 'ordinary', connected, extension };
  if (adjoint !== undefined) {
    return pgoCharacterExpression(adjoint, label, p, limit);
  }
  return goCharacterExpression(vector, label, p, limit);
}

function isometry(f: Frame, { orthogonal, extension }: Row, p: Isometry, limit?: number) {
  const { vector, group } = f;
  if (group.characteristic === 2) {
    const row = { ...orthogonal, characteristic: 2 as const };
    if (f.scalar) {
      let kind: 'go' | 'gso' = 'gso';
      if (f.full) {
        kind = 'go';
      }
      return evenOrthogonalSimilitudeCharacterExpression(
        { kind, specialOrthogonal: vector },
        {
          orthogonal: row,
          scalarCharacter: 'scalar',
          ...(extension !== undefined && { extension }),
        },
        { orthogonal: p, multiplier: evenMultiplier },
        limit,
      );
    }
    if (extension !== undefined) {
      return fullIsometrySum(vector, row, p, extension, limit);
    }
    if (p.kind !== 'even-orthogonal' || p.minusOne !== undefined) {
      throw new Error('Expected the single fixed space of SO');
    }
    const { minusOne, ...parameter } = p;
    return orthogonalCharacterExpression(vector, row, { ...parameter, characteristic: 2 }, limit);
  }
  if (p.kind === 'even-field') {
    throw new Error('Expected odd characteristic');
  }
  if (extension !== undefined) {
    if (f.image) {
      return fullOrthogonalImageCharacterExpression(vector, orthogonal, p, extension, limit);
    }
    return fullIsometrySum(vector, orthogonal, p, extension, limit);
  }
  if (p.kind !== 'even-orthogonal') {
    throw new Error('Expected an SO class');
  }
  if (f.image) {
    return orthogonalImageCharacterExpression(vector, orthogonal, p, limit);
  }
  return orthogonalCharacterExpression(vector, orthogonal, p, limit);
}

function nativeExpression(f: Frame, row: Row, column: Column, limit?: number) {
  const p = column.parameter;
  if (p.kind === 'connected' || p.kind === 'square-outer' || p.kind === 'nonsquare-outer') {
    return lift(f, row, p, limit);
  }
  return isometry(f, row, p, limit);
}

/** Resolve the quadratic sign on the chosen field branch but retain every
 * eigenvalue argument, also when the central exponent depends on a start. */
function prepare(f: Frame, row: Row, column: Column, limit?: number): Prepared {
  const { group } = f;
  const e = nativeExpression(f, row, column, limit);
  const { multiplier, slots } = row.domain;
  const terms = e.terms.map((term: OrthogonalCharacterTerm) => {
    if (group.characteristic === 2) {
      return term;
    }
    if (multiplier !== undefined) {
      return fixQuadraticSign(descendTerm(term, multiplier), group.qMod4);
    }
    return fixQuadraticSign(term, group.qMod4);
  });
  return primary({
    degree: e.degree,
    terms,
    conditions: e.conditions,
    characterConditions: e.characterConditions.filter((c) => c.kind !== 'scalar-trivial'),
    specialize(point: NativePoint) {
      if (group.characteristic === 0) {
        validateStarts(group.qMod4, slots, point);
      }
      const digits = point.character.slice();
      if (multiplier !== undefined) {
        digits.push(multiplierExponent(multiplier, row.offset, point));
      }
      const value = e.specialize({ ...point, character: digits });
      column.validate?.(point);
      return value;
    },
  });
}

function columns(f: Frame) {
  if (f.group.characteristic === 2) {
    return evenColumns(f);
  }
  if (f.scalar || f.adjoint !== undefined) {
    return similitudes(f);
  }
  return isometries(f);
}

/** Stream the ordinary vector frames in the selected rational form. */
export function orthogonalSelector(
  target: OrdinaryOrthogonalGroup | EvenSpinGroup,
  limit?: number,
): OrdinaryCharacterSelector {
  const group = vectorGroup(target);
  const f = frame(group);
  if (group.dimension % 2 === 1) {
    return oddDimension(f, limit, target);
  }
  if (target.kind === 'regular-spin') {
    return evenRegular(
      target,
      () => rows(f),
      () => columns(f),
      (r, c) => prepare(f, r, c, limit),
      (family) => orthogonalModel(f, family)!,
    );
  }
  return selector(
    target,
    () => rows(f),
    () => columns(f),
    (r, c) => prepare(f, r, c, limit),
    undefined,
    (family) => orthogonalModel(f, family),
  );
}
