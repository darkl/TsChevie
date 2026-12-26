import type { DeligneLusztigExpressionSpecialization } from '../../symbolic/ExpressionTypes.js';
import type { GSOCharacterExpression } from '../gso/GSOCharacterExpression.js';
import { CyclotomicHalfPolynomial as Polynomial } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import type { Rational } from '../../../../algebra/Rational.js';
import { unipotentCharacters } from '../../../UnipotentCharacters.js';
import { ClassicalSymbol } from '../../../classical/characters/ClassicalSymbols.js';
import { primaryBlockSize } from '../../catalogs/PrimaryProfiles.js';
import type {
  EvenOrthogonalConnectedLabels,
  EvenOrthogonalJordanBlock,
} from '../../catalogs/orthogonal/EvenOrthogonalJordanTypes.js';
import type {
  SignedJordanCycle,
  OddOrthogonalPlusBlock,
} from '../../symbolic/ConstrainedExpressionTypes.js';
import { symbolicConstant, symbolicElement } from '../../symbolic/SymbolicElements.js';
import { selectOrthogonalBlock } from '../../symbolic/orthogonal/OrthogonalBlockClasses.js';
import { orthogonalCoreGroup } from '../orthogonal/OrthogonalCharacterDomain.js';
import { orthogonalCharacterExpression } from '../orthogonal/OrthogonalCharacterExpression.js';
import type {
  OrthogonalCharacterCore,
  OrthogonalJordanCharacter,
  OrthogonalValueParameter,
} from '../orthogonal/OrthogonalCharacterTypes.js';
import { markedSymbol } from '../orthogonal/OrthogonalPairedExpansion.js';
import {
  fixedDeterminant,
  quadraticSigns,
  type SignedVectorClass,
} from '../signed/SignedSpinDomain.js';
import type { Sign, SignedSpinFixed } from '../signed/SignedSpinTypes.js';

function connected(symbol: ClassicalSymbol, delta: Sign): OrthogonalCharacterCore[] {
  let form: 'split' | 'nonsplit' = 'split';
  if (delta === -1) {
    form = 'nonsplit';
  }
  const { rank } = symbol;
  const group = orthogonalCoreGroup(true, { rank, form, characterIndex: 0 });
  const indices: OrthogonalCharacterCore[] = [];
  for (const characterIndex of unipotentCharacters(group).characters.keys()) {
    const core = { rank, form, characterIndex };
    const { rows } = markedSymbol(core);
    if (symbol.equals(new ClassicalSymbol(rows))) {
      indices.push(Object.freeze(core));
    }
  }
  if (indices.length === 0) {
    throw new RangeError('Choose an even orthogonal unipotent symbol');
  }
  return indices;
}

/** Apply the extension test or the relative matching to the ordinary SO labels. */
export function graphRows(
  field: bigint,
  symbol: ClassicalSymbol,
  delta: Sign,
  matching: Sign,
): readonly [OrthogonalJordanCharacter, OrthogonalJordanCharacter] {
  const [residual, fork] = connected(symbol, delta);
  const factors = Object.freeze([]);
  function row(order: Sign): OrthogonalJordanCharacter {
    if (fork !== undefined) {
      let negative = residual;
      if (order !== matching) {
        negative = fork;
      }
      return Object.freeze({ factors, residual, negative });
    }
    let constituent: '+' | '-' = '+';
    if (order !== quadraticSigns(field).two) {
      constituent = '-';
    }
    return Object.freeze({ factors, residual, negative: residual, constituent });
  }
  return Object.freeze([row(1), row(-1)]);
}

/** Determine the connected Witt form before selecting any rational class mark. */
export function graphFixed(block: SignedSpinFixed, minus: Sign): EvenOrthogonalJordanBlock {
  const rank = primaryBlockSize(block) / 2;
  let form: 'split' | 'nonsplit' = 'split';
  if (fixedDeterminant(block) * minus ** rank < 0) {
    form = 'nonsplit';
  }
  return { rank, form };
}

function fixed(block: SignedSpinFixed, minus: Sign, name?: string): EvenOrthogonalJordanBlock {
  const { rank, form } = graphFixed(block, minus);
  const choice = selectOrthogonalBlock(rank, name, form);
  if (choice.orbit.partition.join(',') !== block.partition.join(',')) {
    throw new RangeError('Use the native SO column of the specified vector partition');
  }
  return { rank, form, unipotentLabel: name ?? choice.orbit.unipotentLabel };
}

/** Apply the ordinary quadratic phases at the supplied point while retaining all q coefficients. */
export function graphOrdinary(
  fieldSize: bigint,
  vector: SignedVectorClass,
  labels: EvenOrthogonalConnectedLabels,
  rows: readonly OrthogonalJordanCharacter[],
  limit: number,
  character: readonly bigint[] = [],
  determinant: Sign = 1,
): Polynomial[] {
  const cycles: SignedJordanCycle[] = [];
  const eigenvalues: Record<string, Rational> = {};
  let odd: OddOrthogonalPlusBlock | undefined;
  const blocks: { plusOne?: EvenOrthogonalJordanBlock; minusOne?: EvenOrthogonalJordanBlock } = {};
  for (const block of vector.primary) {
    if ('eigenvalue' in block) {
      if (block.eigenvalue === 1 && vector.dimension % 2 === 1) {
        const rank = (primaryBlockSize(block) - 1) / 2;
        const { orbit } = selectOrthogonalBlock(rank, labels.plusOne);
        if (orbit.partition.join(',') !== block.partition.join(',')) {
          throw new RangeError('Use the native positive SO column of the specified partition');
        }
        odd = { rank, unipotentLabel: orbit.unipotentLabel };
      } else if (block.eigenvalue === 1) {
        blocks.plusOne = fixed(block, vector.minus, labels.plusOne);
      } else {
        blocks.minusOne = fixed(block, vector.minus, labels.minusOne);
      }
      continue;
    }
    const { sign, degree: length, partition: unipotentPartition } = block;
    const name = 'a' + cycles.length;
    let element = symbolicElement(name, { fieldDegree: length });
    if (sign === -1) {
      element = symbolicElement(name, {
        fieldDegree: 2 * length,
        norm: symbolicConstant(1),
        normToDegree: length,
      });
    }
    eigenvalues[name] = block.phase;
    cycles.push({
      element,
      length,
      sign,
      multiplicity: primaryBlockSize(block),
      unipotentPartition,
    });
  }
  if (
    (odd === undefined && blocks.plusOne === undefined && labels.plusOne !== undefined) ||
    (blocks.minusOne === undefined && labels.minusOne !== undefined)
  ) {
    throw new RangeError('The native SO labels must refer to occupied sign spaces');
  }
  let parameter: OrthogonalValueParameter;
  let form: 'split' | 'nonsplit' = 'split';
  if (odd !== undefined) {
    parameter = {
      ...blocks,
      kind: 'odd-orthogonal',
      stratum: 'semisimple-cycles',
      plusOne: odd,
      cycles,
    };
  } else {
    parameter = {
      kind: 'even-orthogonal',
      stratum: 'semisimple-cycles',
      orientation: vector.orientation,
      cycles,
      ...blocks,
    };
    if (determinant * vector.minus ** (vector.dimension / 2) === -1) {
      form = 'nonsplit';
    }
  }
  const group = orthogonalCoreGroup(odd === undefined, {
    rank: Math.floor(vector.dimension / 2),
    form,
    characterIndex: 0,
  });
  return rows.map((row) => {
    const sum = orthogonalCharacterExpression(group, row, parameter, limit);
    return markedVectorValue(sum, { fieldSize, eigenvalues, character });
  });
}

/** Specialize the torus pairings of an SO or GSO expression and retain the exact Green polynomials. */
export function markedVectorValue(
  sum: ReturnType<typeof orthogonalCharacterExpression> | GSOCharacterExpression,
  point: DeligneLusztigExpressionSpecialization,
): Polynomial {
  const { terms, fieldSize } = sum.specialize(point);
  const { minus } = quadraticSigns(fieldSize);
  let result = new Polynomial([]);
  for (const [i, term] of sum.terms.entries()) {
    let factor = terms[i].theta;
    if (term.quadraticMinusOne === true) {
      factor = factor.mul(minus);
    }
    result = result.add(Polynomial.of(term.coefficient).scale(factor));
  }
  return result;
}
