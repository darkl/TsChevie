import { equalMatrices, identity } from '../../algebra/Matrix.js';
import { CyclotomicNumber } from '../../algebra/CyclotomicNumber.js';
import type { SemisimpleTorusPoint } from '../../rootdata/semisimple/tori/TorusIntersectionTypes.js';
import { Rational, safeNumber } from '../../algebra/Rational.js';
import type { SemisimpleTorusIntersection } from '../../rootdata/semisimple/tori/SemisimpleTorusIntersection.js';
import { finiteField } from '../FiniteField.js';
import { familyOrdinaryGreenRow } from '../green/ClassProviders.js';
import type { UnipotentClasses } from '../green/UnipotentClasses.js';
import { greenTable } from '../green/ValueTables.js';
import type {
  DeligneLusztigGreenContribution,
  DeligneLusztigUnipotentClass,
  DeligneLusztigUnipotentClassIndex,
} from './DeligneLusztigMixedTypes.js';

/** A verified connected label and every component-corrected Green term in point order. */
interface ConnectedGreenContributions {
  readonly unipotentClass: DeligneLusztigUnipotentClass;
  readonly entries: readonly DeligneLusztigGreenContribution[];
}

// A label can be ambiguous. Match the original pair when supplied and
// require uniqueness before selecting a Green column, even for a missed torus.
export function uniqueColumn(
  pairs: readonly (readonly [number, number])[],
  names: readonly string[],
  selected: string | DeligneLusztigUnipotentClassIndex,
): number {
  const matches: number[] = [];
  for (const [i, [support, component]] of pairs.entries()) {
    if (typeof selected === 'string') {
      if (names[i] === selected) {
        matches.push(i);
      }
    } else if (support === selected.geometricIndex && component === selected.componentIndex) {
      matches.push(i);
    }
  }

  if (matches.length !== 1) {
    throw new RangeError(
      'Select one exact connected rational unipotent label or its original index pair',
    );
  }

  return matches[0];
}

/**
 * Share exact class-column and ordinary-row selection between numeric values
 * and symbolic contribution expressions. The supplied class record must keep
 * the selected centralizer's original owner and full Frobenius. Validate a
 * connected rational label even when the ambient torus misses the semisimple
 * class; an empty intersection requests no Green factors. A nonempty point
 * contributes every individual component transport with weight one.
 */
export function connectedGreenContributions(
  intersection: SemisimpleTorusIntersection,
  uc: UnipotentClasses,
  selected: string | DeligneLusztigUnipotentClassIndex,
): ConnectedGreenContributions {
  const centralizer = intersection.semisimpleClass.connectedFrobenius;
  if (uc.group !== centralizer.W) {
    throw new RangeError('Connected classes must retain the selected centralizer owner');
  }
  const field = finiteField(intersection.fieldSize, uc.characteristic);
  const pullbackOwner = uc.productFrobenius ?? uc.frobeniusIsogeny;
  let sameFrobenius: boolean;
  if (pullbackOwner !== undefined) {
    // A one-factor explicit product can keep W while storing its action
    // outside uc.coset. Compare the actual exact pullback with q*F.
    const pullback = pullbackOwner.pullback(field.q);
    sameFrobenius =
      pullback.length === centralizer.W.rank &&
      pullback.every(
        (row, i) =>
          row.length === centralizer.W.rank &&
          row.every((value, j) => value === field.q * BigInt(centralizer.F[i][j])),
      );
  } else {
    const action = uc.coset?.F ?? identity(uc.group.rank);
    sameFrobenius = equalMatrices(action, centralizer.F);
  }
  if (!sameFrobenius) {
    throw new RangeError('Connected classes must retain the selected centralizer Frobenius');
  }

  const pairs = uc.rationalClassesAt(field.q);
  const names = uc.rationalClassNamesAt(field.q);
  const index = uniqueColumn(pairs, names, selected);
  const [geometricIndex, componentIndex] = pairs[index];
  const unipotentClass = Object.freeze({ label: names[index], geometricIndex, componentIndex });
  if (intersection.points.length === 0) {
    return Object.freeze({ unipotentClass, entries: Object.freeze([]) });
  }

  const rows = intersection.points.map((point) =>
    point.transports.map((transport) => familyOrdinaryGreenRow(uc, transport.relativeWord, field)),
  );
  const table = greenTable(uc, { exact: true, fieldSize: field.q });
  const column = table.classes.findIndex(([c, a]) => c === geometricIndex && a === componentIndex);
  if (column < 0) {
    throw new RangeError('The connected rational unipotent label is absent from the Green table');
  }
  const entries = intersection.points.flatMap((point, i) =>
    point.transports.map((transport, j): DeligneLusztigGreenContribution => {
      const row = rows[i][j];
      const green = table.scalar[row]?.[column];
      if (green === undefined) {
        throw new Error('An ordinary Green row must index the selected exact table');
      }
      return Object.freeze({
        point,
        transport,
        greenRow: row,
        greenColumn: column,
        green,
        weight: new Rational(1),
      });
    }),
  );
  return Object.freeze({ unipotentClass, entries: Object.freeze(entries) });
}

/** Pair each distinct intersection point once in the full lattice, leaving the Green factors formal. */
export function* torusGreenContributions(
  intersection: SemisimpleTorusIntersection,
  uc: UnipotentClasses,
  selected: string | DeligneLusztigUnipotentClassIndex,
  character: readonly bigint[],
): Generator<
  DeligneLusztigGreenContribution & { readonly theta: CyclotomicNumber },
  void,
  undefined
> {
  const plan = connectedGreenContributions(intersection, uc, selected);
  const characters = new Map<SemisimpleTorusPoint, CyclotomicNumber>();
  for (const entry of plan.entries) {
    let theta = characters.get(entry.point);
    if (theta === undefined) {
      const phase = entry.point.point.evaluate(character);
      theta = CyclotomicNumber.rootOfUnity(
        safeNumber(phase.denominator),
        safeNumber(phase.numerator),
      );
      characters.set(entry.point, theta);
    }
    yield { ...entry, theta };
  }
}
