import { ONE, q, type LaurentPolynomial } from '../../../../../algebra/LaurentPolynomial.js';
import type {
  GONonsquareOuterCharacter,
  GOWeightedLineCharacter,
  GOUnipotentCharacter,
} from '../GSOTypes.js';
import type { ValuePolynomial } from '../../../../../algebra/RationalLaurentPolynomial.js';
import type { OrthogonalCharacterDomain } from '../../orthogonal/OrthogonalCharacterDomain.js';
import type { NonsquareOuterClassData } from '../GSOClass.js';
import { goOuterUnipotentData, goOuterUnipotentTrace } from './GOOuterUnipotent.js';
import { goOuterLineCoefficients, type GOOuterLineCoefficient } from './GOOuterLineInduction.js';
import {
  goOuterPolarDegree,
  goOuterPolarDualTraces,
  goOuterPolarTraces,
  type GOOuterPolarRow,
} from './GOOuterPolar.js';
import { goOuterSteinbergTrace, type GOOuterSteinbergData } from './GOOuterSteinberg.js';

type GOOuterRow = GONonsquareOuterCharacter['row'] | GOWeightedLineCharacter['row'];
type WittForm = 'split' | 'nonsplit';

/** Normalized class data shared by scalar traces and singular-line fibres. */
export interface GOOuterRowContext extends NonsquareOuterClassData {
  readonly steinberg: GOOuterSteinbergData;
}

interface GOOuterRowBase {
  readonly minimumRank: number;
  /** Degree of the untwisted row, before its component or multiplier character. */
  degree(rank: number, form: WittForm): LaurentPolynomial;
}

/** An unweighted irreducible with a single multiplier phase. */
interface GOOuterScalarRow extends GOOuterRowBase {
  readonly kind: 'scalar';
  /** Canonical trace on a normalized nonsquare outer Jordan class. */
  trace(context: GOOuterRowContext): LaurentPolynomial;
}

/** A singular-line induction retaining the two line-scalar phases. */
interface GOOuterLineRow extends GOOuterRowBase {
  readonly kind: 'line';
  /** Exact quotient-fibre sum on each split singleton eigenspace. */
  coefficients(context: GOOuterRowContext): readonly GOOuterLineCoefficient[];
}

/** A native unipotent row with rational degree and ordered single-multiplier trace. */
interface GOOuterUnipotentRow {
  readonly kind: 'unipotent';
  readonly minimumRank: number;
  /** Native connected degree before either twist. */
  degree(rank: number, form: WittForm): ValuePolynomial;
  /** Individually ordered Fourier trace on the normalized Jordan class. */
  trace(context: GOOuterRowContext): ValuePolynomial;
}

/** Character behavior shared by fixed rows, line inductions and the unipotent family. */
export type GOOuterRowModel = GOOuterScalarRow | GOOuterLineRow | GOOuterUnipotentRow;

function scalarRow(
  minimumRank: number,
  degree: GOOuterScalarRow['degree'],
  trace: GOOuterScalarRow['trace'],
): GOOuterScalarRow {
  return Object.freeze({ kind: 'scalar', minimumRank, degree, trace });
}

function polarRow(row: GOOuterPolarRow, dual: boolean = false): GOOuterScalarRow {
  return scalarRow(
    3,
    (rank, form) => goOuterPolarDegree(rank, form, row, dual),
    (context) => {
      if (dual) {
        return goOuterPolarDualTraces(context.blocks, context.steinberg)[row];
      }
      return goOuterPolarTraces(context.blocks)[row];
    },
  );
}

function lineRow(row: GOWeightedLineCharacter['row'], quotient: GOOuterScalarRow): GOOuterLineRow {
  return Object.freeze({
    kind: 'line',
    minimumRank: quotient.minimumRank + 1,
    degree(rank: number, form: WittForm): LaurentPolynomial {
      const epsilon = 1 - 2 * Number(form === 'nonsplit');
      const index = q
        .pow(rank)
        .sub(epsilon)
        .mul(q.pow(rank - 1).add(epsilon))
        .divExact(q.sub(1));
      return index.mul(quotient.degree(rank - 1, form));
    },
    coefficients(context: GOOuterRowContext): readonly GOOuterLineCoefficient[] {
      return goOuterLineCoefficients(context.blocks, context.steinberg, row);
    },
  });
}

const trivial = scalarRow(
  2,
  () => ONE,
  () => ONE,
);
const steinberg = scalarRow(
  2,
  (rank) => q.pow(rank * (rank - 1)),
  (context) => goOuterSteinbergTrace(context.steinberg),
);
const polarR = polarRow('polar-r');
const polarS = polarRow('polar-s');
const polarRDual = polarRow('polar-r', true);
const polarSDual = polarRow('polar-s', true);
const rows: Readonly<Record<GOOuterRow, GOOuterRowModel>> = Object.freeze({
  trivial,
  steinberg,
  'polar-r': polarR,
  'polar-s': polarS,
  'polar-r-dual': polarRDual,
  'polar-s-dual': polarSDual,
  'weighted-line': lineRow('weighted-line', trivial),
  'weighted-line-steinberg': lineRow('weighted-line-steinberg', steinberg),
  'weighted-line-polar-r': lineRow('weighted-line-polar-r', polarR),
  'weighted-line-polar-s': lineRow('weighted-line-polar-s', polarS),
  'weighted-line-polar-r-dual': lineRow('weighted-line-polar-r-dual', polarRDual),
  'weighted-line-polar-s-dual': lineRow('weighted-line-polar-s-dual', polarSDual),
});

/** Resolve the proved row behavior and reject an unsupported runtime selector. */
export function goOuterRowModel(
  character: GOUnipotentCharacter | GONonsquareOuterCharacter | GOWeightedLineCharacter,
  domain: OrthogonalCharacterDomain,
  budget: number,
): GOOuterRowModel {
  if (character.row === 'unipotent') {
    const data = goOuterUnipotentData(domain, character);
    return Object.freeze({
      kind: 'unipotent',
      minimumRank: 2,
      degree: () => data.degree,
      trace: (context: GOOuterRowContext) =>
        goOuterUnipotentTrace(data.rows, domain.form, context, budget),
    });
  }
  const row = character.row;
  if (!Object.hasOwn(rows, row)) {
    throw new RangeError('Choose a certified GO row with extension sign and multiplier character');
  }
  return rows[row];
}
