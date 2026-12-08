import { CyclotomicNumber } from '../../algebra/CyclotomicNumber.js';
import { integer, Rational, safeNumber } from '../../algebra/Rational.js';
import { MixedClasses } from '../../conjugacy/MixedClasses.js';
import type { MixedClass, MixedUnipotentClass } from '../../conjugacy/MixedClassTypes.js';
import type { RootDatumSubcoset } from '../../rootdata/RootDatumSubcoset.js';
import {
  semisimpleTorusIntersection,
  type SemisimpleTorusIntersection,
} from '../../rootdata/semisimple/tori/SemisimpleTorusIntersection.js';
import { finiteField } from '../FiniteField.js';
import { familyOrdinaryGreenRow } from '../green/ClassProviders.js';
import { greenTable } from '../green/ValueTables.js';
import type {
  DeligneLusztigMixedOptions,
  DeligneLusztigMixedTerm,
} from './DeligneLusztigMixedTypes.js';

function selectedClass(mixed: MixedClasses, selected: number | MixedClass): MixedClass {
  let result: MixedClass | undefined;
  if (typeof selected === 'number') {
    if (Number.isSafeInteger(selected) && selected >= 0) {
      result = mixed.classes[selected];
    }
  } else if (mixed.classes.includes(selected)) {
    result = selected;
  }
  if (result === undefined) {
    throw new RangeError('Select an owned rational mixed class or its zero-based index');
  }
  return result;
}

/**
 * Exact R_T(theta)(su) for one rational mixed class, with all connected-coset terms.
 * The character formula divides the rational conjugator sum by |C_G(s)^0F|.
 * Our intersection already enumerates its connected cosets: each distinct torus
 * point carries every component correction once. Consequently each recorded
 * transport has weight one, including equal Green values or equal torus matrices.
 * Ordinary Green row lookup is polymorphic: split B/C signed cycles, split-return
 * type-A factor orbits, native permuted-A1 axes and tori use their existing tables.
 * Return groups use q^d for a length-d Frobenius cycle; each symbolic Green
 * term remains in the ambient q.
 * An empty rational intersection gives zero directly.
 */
export class DeligneLusztigMixedValue {
  /** Original rational mixed-class catalog, with its embedded connected centralizer. */
  readonly mixed: MixedClasses;
  /** Selected owned mixed class, retaining every fused connected member. */
  readonly mixedClass: MixedClass;
  /** Connected rational representative used for all Green terms. */
  readonly representative: MixedUnipotentClass;
  /** Original root-free torus embedded in the ambient lattice and full Frobenius. */
  readonly torus: RootDatumSubcoset;
  /** Integral theta row in the original ambient character basis. */
  readonly character: readonly bigint[];
  /** Finite-field size fixed by mixed.semisimple. */
  readonly fieldSize: bigint;
  /** Complete matching points and their individual component-corrected torus transports. */
  readonly intersection: SemisimpleTorusIntersection;
  /** Contributions in point order, then component-transport order; equal terms remain separate. */
  readonly terms: readonly DeligneLusztigMixedTerm[];
  /** Exact cyclotomic sum of all terms; no floating-point embeddings are used. */
  readonly value: CyclotomicNumber;

  /**
   * Evaluate R_T(theta) at the selected rational mixed class (index or owned record).
   * theta is options.character in the full ambient X basis and defaults to trivial.
   * options.representative selects an owned connected member before component fusion.
   * The torus must be a direct root-free subspets of the splitting's ambient owner/F.
   * Nonempty intersections use the existing exact Green table and ordinary-row capability;
   * unsupported centralizer families or within-factor return twists raise an explicit error.
   * @throws RangeError for incompatible torus/character/labels, unsupported Green lookup,
   * or exceeded point/orbit limits. A returned result contains the complete exact sum.
   * @throws TypeError when mixed is not a MixedClasses catalog.
   */
  constructor(
    mixed: MixedClasses,
    torus: RootDatumSubcoset,
    selected: number | MixedClass = 0,
    options: DeligneLusztigMixedOptions = {},
  ) {
    if (!(mixed instanceof MixedClasses)) {
      throw new TypeError('A Deligne-Lusztig mixed value requires a rational mixed-class catalog');
    }
    const rational = selectedClass(mixed, selected);
    const representative = options.representative ?? rational.representative;
    if (!rational.members.includes(representative)) {
      throw new RangeError('The connected representative must belong to the selected mixed class');
    }
    let character: readonly (number | bigint)[] = Array<bigint>(mixed.semisimple.W.rank).fill(0n);
    if (options.character !== undefined) {
      character = options.character;
    }
    if (character.length !== mixed.semisimple.W.rank) {
      throw new RangeError('A torus character needs the full ambient lattice rank');
    }
    this.mixed = mixed;
    this.mixedClass = rational;
    this.representative = representative;
    this.torus = torus;
    this.character = Object.freeze(character.map(integer));
    this.fieldSize = mixed.fieldSize;
    this.intersection = semisimpleTorusIntersection(
      mixed.semisimple,
      torus,
      mixed.semisimpleClass,
      options,
    );
    const terms: DeligneLusztigMixedTerm[] = [];
    let value = CyclotomicNumber.of(0);
    if (this.intersection.points.length !== 0) {
      const uc = mixed.unipotentClasses;
      const field = finiteField(this.fieldSize, uc.characteristic);
      const rows = this.intersection.points.map((point) =>
        point.transports.map((transport) =>
          familyOrdinaryGreenRow(uc, transport.relativeWord, field),
        ),
      );
      const table = greenTable(uc, { exact: true, fieldSize: this.fieldSize });
      const column = table.classes.findIndex(
        ([c, a]) => c === representative.geometricIndex && a === representative.componentIndex,
      );
      if (column < 0) {
        throw new RangeError(
          'The connected rational unipotent label is absent from the Green table',
        );
      }
      for (const [i, point] of this.intersection.points.entries()) {
        const phase = point.point.evaluate(this.character);
        const theta = CyclotomicNumber.rootOfUnity(
          safeNumber(phase.denominator),
          safeNumber(phase.numerator),
        );
        for (const [j, transport] of point.transports.entries()) {
          const row = rows[i][j];
          const green = table.scalar[row]?.[column];
          if (green === undefined) {
            throw new Error('An ordinary Green row must index the selected exact table');
          }
          const greenValue = CyclotomicNumber.of(green.evaluate(this.fieldSize).toBigInt());
          const weight = new Rational(1);
          const contribution = theta.mul(greenValue).mul(weight);
          terms.push(
            Object.freeze({
              point,
              transport,
              greenRow: row,
              greenColumn: column,
              green,
              greenValue,
              theta,
              weight,
              contribution,
            }),
          );
          value = value.add(contribution);
        }
      }
    }
    this.terms = Object.freeze(terms);
    this.value = value;
    Object.freeze(this);
  }
}

/**
 * Evaluate a torus Deligne-Lusztig character on one rational mixed class exactly.
 * Retains theta phases, symbolic Green factors and every component transport.
 * The existing GL class-type character API remains independently available.
 * @throws RangeError for incompatible inputs, unsupported ordinary Green lookup or exceeded bounds.
 * @throws TypeError when mixed is not a MixedClasses catalog.
 * @example
 * const G = rootdatum('pgl', 4);
 * const splitting = rationalSemisimpleClasses(G, ss(G, [0, new Rational(1, 2), 0]), 3);
 * deligneLusztigMixedValue(mixedClasses(splitting, 1), subspets(G, [], [0, 2])).value.toString(); // "40"
 * @example
 * const G = rootdatum('sp', 4);
 * const center = ss(G, [new Rational(1, 2), new Rational(1, 2)]);
 * const mixed = mixedClasses(rationalSemisimpleClasses(G, center, 3));
 * const cl = mixed.classes.find((c) => c.representative.name === '211(11)');
 * if (cl === undefined) {
 *   throw new Error('Expected the first rational transvection class');
 * }
 * deligneLusztigMixedValue(mixed, subspets(G, []), cl).value.toString(); // "16"
 */
export function deligneLusztigMixedValue(
  mixed: MixedClasses,
  torus: RootDatumSubcoset,
  selected: number | MixedClass = 0,
  options: DeligneLusztigMixedOptions = {},
): DeligneLusztigMixedValue {
  return new DeligneLusztigMixedValue(mixed, torus, selected, options);
}
