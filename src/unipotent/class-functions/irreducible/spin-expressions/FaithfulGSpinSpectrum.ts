import type { Rational } from '../../../../algebra/Rational.js';
import type { ValuePolynomial } from '../../../../algebra/RationalLaurentPolynomial.js';
import { ClassicalSymbol } from '../../../classical/characters/ClassicalSymbols.js';
import { polynomialCombination } from '../../../green/GreenKernel.js';
import {
  selectOrthogonalBlock,
  type OrthogonalBlockChoice,
} from '../../symbolic/orthogonal/OrthogonalBlockClasses.js';
import { orthogonalMatchingBlock } from '../../symbolic/orthogonal/OrthogonalBlockGreen.js';
import type { RelativeSignedCycle } from '../../symbolic/signed-cycles/SignedBlockMatching.js';
import type { EvenTorusCycle } from '../even-symplectic/EvenMixedPositions.js';
import { leadingRow, returnSources } from '../ordinary-return/ReturnSources.js';
import {
  normalizedOrthogonalCharacter,
  orthogonalCharacterDegree,
  type OrthogonalCharacterDomain,
} from '../orthogonal/OrthogonalCharacterDomain.js';
import { orthogonalInductionSign } from '../orthogonal/OrthogonalCharacterTori.js';
import type { OrthogonalJordanCharacter } from '../orthogonal/OrthogonalCharacterTypes.js';
import { quadraticSources } from '../quadratic/QuadraticSources.js';
import { checkedSign } from '../signed/SignedSpinDomain.js';
import type { Sign } from '../signed/SignedSpinTypes.js';
import { doubledCycles, spinTypeATori, type SpinReturnSource } from '../spin/SpinReturnTori.js';
import type { FaithfulGSpinCharacter } from './FaithfulGSpinCharacter.js';

/** The doubled cycles of the exceptional symbol precede the marked GL and U cycles. */
export interface FaithfulGSpinTorus {
  readonly source: SpinReturnSource;
  readonly doubled: readonly RelativeSignedCycle[];
  readonly free: readonly EvenTorusCycle[];
  readonly coefficient: Rational;
}

/** Return and free coordinates in the common dual orientation. */
export interface FaithfulGSpinSpectrum {
  readonly symbol: ClassicalSymbol;
  readonly row: OrthogonalJordanCharacter;
  readonly delta: Sign;
  readonly degree: ValuePolynomial;
  readonly tori: readonly FaithfulGSpinTorus[];
}

function freeRow(
  domain: OrthogonalCharacterDomain,
  character: FaithfulGSpinCharacter,
  symbol: ClassicalSymbol,
  delta: Sign,
): OrthogonalJordanCharacter {
  const rank = domain.rank - 2 * symbol.rank;
  const { factors } = character;
  if (!Array.isArray(factors) || rank < 0 || (factors.length === 0) !== (rank === 0)) {
    throw new RangeError('The quadratic return and type A factors must fill the ambient rank');
  }
  let orientation: 'even' | 'odd' = 'even';
  if (checkedSign(character.orientation ?? 1, 'Dual frame') === -1) {
    orientation = 'odd';
  }
  let form: OrthogonalCharacterDomain['form'] = 'split';
  if ((domain.form === 'nonsplit') !== (delta === -1)) {
    form = 'nonsplit';
  }
  if (rank === 0) {
    if (form !== 'split') {
      throw new RangeError('The quadratic return must give the ambient Witt form');
    }
    return Object.freeze({ factors: Object.freeze([]), orientation });
  }
  return normalizedOrthogonalCharacter({ factors, orientation }, { ...domain, rank, form });
}

function expansion(
  domain: OrthogonalCharacterDomain,
  symbol: ClassicalSymbol,
  delta: Sign,
  row: OrthogonalJordanCharacter,
  order: FaithfulGSpinCharacter['constituent'],
  limit: number,
): readonly FaithfulGSpinTorus[] {
  let sources: readonly SpinReturnSource[];
  let rankSign: Sign;
  if (domain.even) {
    sources = returnSources(symbol, limit);
    let form: 'split' | 'nonsplit' = 'split';
    if (delta === -1) {
      form = 'nonsplit';
    }
    rankSign = orthogonalInductionSign(domain, row.factors, { rank: 2 * symbol.rank, form });
  } else {
    sources = quadraticSources(symbol, limit);
    rankSign = orthogonalInductionSign(
      { rank: domain.rank - symbol.rank, form: 'split' },
      row.factors,
    );
  }
  const free = spinTypeATori(row.factors, Math.floor(limit / sources.length));
  return sources.flatMap((source) => {
    const doubled = doubledCycles(source);
    let coefficient = source.coefficient.mul(rankSign);
    if (order !== undefined) {
      // At unequal rows the even and odd heights expand √2 X and
      // √2 Z. The ordinary rows are (X ± Z)/√2 in largest-single order.
      coefficient = coefficient.div(2);
      if (order === '-' && source.height % 2 === 1) {
        coefficient = coefficient.neg();
      }
    }
    return free.map((piece) => ({
      source,
      doubled,
      free: piece.cycles,
      coefficient: coefficient.mul(piece.coefficient),
    }));
  });
}

// At the identity only height zero survives. Every logarithm pairs
// trivially and the two transports of an even identity block coincide.
function degreeAtIdentity(
  domain: OrthogonalCharacterDomain,
  tori: readonly FaithfulGSpinTorus[],
): ValuePolynomial {
  let block: OrthogonalBlockChoice;
  if (domain.even) {
    block = selectOrthogonalBlock(domain.rank, undefined, domain.form);
  } else {
    block = selectOrthogonalBlock(domain.rank);
  }
  const identity = orthogonalMatchingBlock(block, 1);
  const terms: [ValuePolynomial, Rational][] = [];
  for (const { source, doubled, free, coefficient } of tori) {
    if (source.height !== 0) {
      continue;
    }
    const value = identity.greenValue([...doubled, ...free]);
    if ('direct' in value) {
      terms.push([value.direct, coefficient]);
    } else {
      terms.push([value, coefficient]);
    }
  }
  return polynomialCombination(terms);
}

/** Normalize the rank, Witt sign and ordinary row choice before any class matching. */
export function faithfulGSpinSpectrum(
  domain: OrthogonalCharacterDomain,
  character: FaithfulGSpinCharacter,
  limit: number,
): FaithfulGSpinSpectrum {
  let symbol: ClassicalSymbol;
  if (character.symbol !== undefined) {
    symbol = new ClassicalSymbol(character.symbol);
  } else if (domain.even) {
    symbol = new ClassicalSymbol([[], []]);
  } else {
    symbol = new ClassicalSymbol([[0], []]);
  }
  if ((symbol.defect % 2 === 0) !== domain.even) {
    throw new RangeError('Use an odd defect in B and an even defect in D');
  }
  const { constituent } = character;
  const paired = domain.even && leadingRow(symbol.rows) !== 0;
  if (paired) {
    if (constituent !== '+' && constituent !== '-') {
      throw new RangeError('Choose the + or − ordinary constituent for unequal D rows');
    }
  } else if (constituent !== undefined) {
    throw new RangeError('Only unequal D rows take an ordinary constituent');
  }
  let delta: Sign = 1;
  if (domain.even && symbol.defect % 4 !== 0) {
    delta = -1;
  }
  const row = freeRow(domain, character, symbol, delta);
  const tori = expansion(domain, symbol, delta, row, constituent, limit);
  let degree: ValuePolynomial;
  if (symbol.rank === 0) {
    degree = orthogonalCharacterDegree(row, domain);
  } else {
    degree = degreeAtIdentity(domain, tori);
  }
  return { symbol, row, delta, degree, tori };
}
