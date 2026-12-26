import { RationalLaurentPolynomial } from '../../../../../algebra/RationalLaurentPolynomial.js';
import type { ValuePolynomial } from '../../../../../algebra/RationalLaurentPolynomial.js';
import type { DeligneLusztigExpressionSpecialization } from '../../../symbolic/ExpressionTypes.js';
import type {
  DeterminantJordanClass,
  SpecializedDeterminantJordanClass,
} from '../../../catalogs/DeterminantClassLabels.js';
import { linearCharacterResidues } from '../LinearCharacterDomain.js';
import { Rational } from '../../../../../algebra/Rational.js';
import { moduloOne } from '../../../../../rootdata/semisimple/geometric/TorsionCoordinates.js';
import type {
  GeneralLinearJordanCharacter,
  LinearCharacterFactor,
  LinearCharacterCoordinate,
  LinearCharacterCondition,
} from '../LinearCharacterTypes.js';
import type { OrderedLinearConstituent, CompressedLinearCoordinate } from './OrderedLinearTypes.js';

interface DualSlot {
  readonly coordinate: number;
  readonly power: number;
  readonly next: number;
  readonly partition: readonly number[];
}

function slots(character: GeneralLinearJordanCharacter): DualSlot[] {
  let offset = 0;
  return character.factors.flatMap((f, coordinate) => {
    const first = offset;
    offset += f.degree;
    return Array.from({ length: f.degree }, (_, power) => ({
      coordinate,
      power,
      next: first + ((power + 1) % f.degree),
      partition: f.partition,
    }));
  });
}

function cycles(permutation: readonly number[]): number[][] {
  const seen = new Set<number>(),
    result: number[][] = [];
  for (let i = 0; i < permutation.length; i++) {
    if (seen.has(i)) {
      continue;
    }
    const cycle: number[] = [];
    let x = i;
    do {
      seen.add(x);
      cycle.push(x);
      x = permutation[x];
    } while (x !== i);
    result.push(cycle);
  }
  return result;
}

/** Validate a permutation certificate without choosing a field or character residues. */
export function orderedLinearDomain(
  character: GeneralLinearJordanCharacter,
  selection: OrderedLinearConstituent,
): OrderedLinearConstituent {
  const { order, index, originPower, determinantPermutation: p } = selection;
  const domain = slots(character);
  if (
    !Number.isSafeInteger(order) ||
    order < 1 ||
    !Number.isSafeInteger(index) ||
    index < 0 ||
    index >= order ||
    !Number.isSafeInteger(originPower)
  ) {
    throw new RangeError(
      'Choose a positive constituent order, an index in that order and an integral origin power',
    );
  }
  if (
    selection.additiveCharacterSquareClass !== undefined &&
    selection.additiveCharacterSquareClass !== 1 &&
    selection.additiveCharacterSquareClass !== -1
  ) {
    throw new RangeError('The additive character scale must have square class 1 or -1');
  }
  if (
    !Array.isArray(p) ||
    p.length !== domain.length ||
    new Set<number>(p).size !== p.length ||
    p.some((x: number) => !Number.isSafeInteger(x) || x < 0 || x >= p.length)
  ) {
    throw new RangeError('The determinant permutation must permute the expanded dual slots');
  }
  if (
    cycles(p).some((c) => c.length !== order) ||
    domain.some(
      (s, i) =>
        domain[p[i]].partition.join(',') !== s.partition.join(',') ||
        p[s.next] !== domain[p[i]].next,
    )
  ) {
    throw new RangeError(
      'Determinant permutation cycles must have the selected order, preserve partitions and commute with Frobenius',
    );
  }
  return Object.freeze({
    ...selection,
    determinantPermutation: Object.freeze([...selection.determinantPermutation]),
    originPower: ((originPower % order) + order) % order,
  });
}

interface CompressedLinearCharacter {
  readonly character: GeneralLinearJordanCharacter;
  readonly coordinates: readonly CompressedLinearCoordinate[];
}

/** Power of a certified translation on the expanded geometric dual slots. */
export function powerPermutation(generator: readonly number[], power: number): number[] {
  return generator.map((_, i) => {
    let j = i;
    for (let k = 0; k < power; k++) {
      j = generator[j];
    }
    return j;
  });
}

/** Quotient dual slots by an order-d scalar and follow their induced Frobenius cycles. */
export function compressLinearCharacter(
  character: GeneralLinearJordanCharacter,
  selection: OrderedLinearConstituent,
  d: number,
): CompressedLinearCharacter {
  const domain = slots(character),
    h = selection.order;
  const permutation = powerPermutation(selection.determinantPermutation, h / d);
  const blocks = cycles(permutation);
  const blockOf = Array<number>(domain.length);
  blocks.forEach((block, i) =>
    block.forEach((x) => {
      blockOf[x] = i;
    }),
  );
  const next = blocks.map((block) => blockOf[domain[block[0]].next]);
  const factors: LinearCharacterFactor[] = [],
    coordinates: CompressedLinearCoordinate[] = [];
  for (const cycle of cycles(next)) {
    const slot = domain[blocks[cycle[0]][0]];
    factors.push(
      Object.freeze({
        degree: cycle.length,
        partition: slot.partition,
        character: 'compressed' + factors.length,
      }),
    );
    coordinates.push(
      Object.freeze({
        sourceCoordinate: slot.coordinate,
        frobeniusPower: slot.power,
        power: d,
        shift: new Rational(d - 1, 2),
      }),
    );
  }
  return {
    character: Object.freeze({ factors: Object.freeze(factors) }),
    coordinates: Object.freeze(coordinates),
  };
}

/** Verify the prescribed translation and exact stabilizer for q or inverse-q Frobenius. */
export function validateLinearPermutation(
  character: GeneralLinearJordanCharacter,
  selection: OrderedLinearConstituent,
  q: bigint,
  residues: readonly bigint[],
  actualOrder: number,
  step: 1 | -1 = 1,
): void {
  if (actualOrder !== selection.order || (q - BigInt(step)) % BigInt(selection.order) !== 0n) {
    throw new RangeError(
      'The selected determinant self-twist order differs from the full rational stabilizer',
    );
  }
  const domain = slots(character),
    p = selection.determinantPermutation;
  const phases = domain.map((s) =>
    moduloOne(
      new Rational(
        residues[s.coordinate] * BigInt(step ** (character.factors[s.coordinate].degree - 1)),
        q ** BigInt(character.factors[s.coordinate].degree) -
          BigInt(step ** character.factors[s.coordinate].degree),
      ).mul((BigInt(step) * q) ** BigInt(s.power)),
    ),
  );
  const shift = new Rational(1, selection.order);
  if (phases.some((beta, i) => !moduloOne(beta.add(shift)).equals(phases[p[i]]))) {
    throw new RangeError(
      'The selected self-twist permutation is not translation by 1/h on these residues',
    );
  }
}

/** Compute residues of the compressed character in its own Frobenius-degree moduli. */
export function compressedLinearResidues(
  character: GeneralLinearJordanCharacter,
  coordinates: readonly CompressedLinearCoordinate[],
  degrees: readonly number[],
  q: bigint,
  residues: readonly bigint[],
  step: 1 | -1 = 1,
): bigint[] {
  return coordinates.map((c, i) => {
    const beta = new Rational(
      residues[c.sourceCoordinate] *
        BigInt(step ** (character.factors[c.sourceCoordinate].degree - 1)),
      q ** BigInt(character.factors[c.sourceCoordinate].degree) -
        BigInt(step ** character.factors[c.sourceCoordinate].degree),
    );
    const value = moduloOne(
      beta.mul(BigInt(c.power) * (BigInt(step) * q) ** BigInt(c.frobeniusPower)).add(c.shift),
    );
    return value
      .mul(
        (q ** BigInt(degrees[i]) - BigInt(step ** degrees[i])) * BigInt(step ** (degrees[i] - 1)),
      )
      .toBigInt();
  });
}

/** Character and class domains needed before either ordered SL or SU Fourier sum. */
interface OrderedTraceData {
  readonly parameter: DeterminantJordanClass;
  readonly character: GeneralLinearJordanCharacter;
  readonly characterCoordinates: readonly LinearCharacterCoordinate[];
  readonly characterConditions: readonly LinearCharacterCondition[];
}

/** Validated original class labels and the exact dual residues in their original moduli. */
interface OrderedTraceSpecialization {
  readonly label: SpecializedDeterminantJordanClass;
  readonly residues: readonly bigint[];
}

/** Divide the covering degree by the certified restriction index without losing rational coefficients. */
export function orderedTraceDegree(
  degree: ValuePolynomial,
  order: number,
): RationalLaurentPolynomial {
  let rational: RationalLaurentPolynomial;
  if (degree instanceof RationalLaurentPolynomial) {
    rational = degree;
  } else {
    rational = new RationalLaurentPolynomial(degree);
  }
  return new RationalLaurentPolynomial(rational.numerator, rational.denominator * BigInt(order));
}

/** Replace the irreducible-restriction guard by the full certified stabilizer, retaining central descent. */
export function orderedTraceConditions(
  conditions: readonly LinearCharacterCondition[],
  selection: OrderedLinearConstituent,
): readonly LinearCharacterCondition[] {
  return Object.freeze([
    ...conditions.filter((c) => c.kind !== 'determinant-stabilizer-trivial'),
    Object.freeze({
      kind: 'determinant-self-twist' as const,
      order: selection.order,
      permutation: selection.determinantPermutation,
    }),
  ]);
}

/** Resolve the square class of the scale in the fixed absolute-trace character. */
export function additiveScale(fieldSize: bigint, square: 1 | -1 = 1): 1 | -1 {
  if (fieldSize % 2n === 0n && square === -1) {
    throw new RangeError('Every additive scale in characteristic two is a square');
  }
  return square;
}

/** Validate both original domains before any zero Fourier weight can suppress evaluation.
 * The same determinant-fibre and central-descent checks apply to GL/SL and GU/SU.
 * The step selects ordinary or inverse-q Frobenius, with the respective cyclic moduli. */
export function orderedTraceSpecialization(
  data: OrderedTraceData,
  selection: OrderedLinearConstituent,
  options: DeligneLusztigExpressionSpecialization,
  step: 1 | -1 = 1,
): OrderedTraceSpecialization {
  const label = data.parameter.specialize(options);
  const fieldSize = label.fieldSize;
  additiveScale(fieldSize, selection.additiveCharacterSquareClass);
  const { residues, stabilizer } = linearCharacterResidues(
    data.character,
    data.characterCoordinates,
    data.characterConditions,
    fieldSize,
    options.character,
    step,
  );
  validateLinearPermutation(
    data.character,
    selection,
    fieldSize,
    residues,
    stabilizer.rationalOrder,
    step,
  );
  return { label, residues };
}
