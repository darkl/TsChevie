import type { CyclotomicHalfPolynomial as Polynomial } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import { moduloOne } from '../../../../rootdata/semisimple/geometric/TorsionCoordinates.js';
import { unipotentCharacters } from '../../../UnipotentCharacters.js';
import { ClassicalSymbol } from '../../../classical/characters/ClassicalSymbols.js';
import { classicalRelativeCharacter } from '../../../levi/shared/ClassicalLeviCharacters.js';
import type { EvenOrthogonalConnectedLabels } from '../../catalogs/orthogonal/EvenOrthogonalJordanTypes.js';
import { graphOrdinary, graphRows } from '../graph/GraphSpinOrdinary.js';
import { orthogonalCoreGroup } from '../orthogonal/OrthogonalCharacterDomain.js';
import type {
  OrthogonalCharacterFactor,
  OrthogonalJordanCharacter,
} from '../orthogonal/OrthogonalCharacterTypes.js';
import { ordinaryQuadraticReturn } from '../quadratic/QuadraticSpinSum.js';
import type { Sign } from '../signed/SignedSpinTypes.js';
import type { SpinLift } from '../spin/SpinEvaluation.js';
import type { MixedOrder } from './MixedSpinOrder.js';

function oddRow(
  symbol: ClassicalSymbol,
  factors: readonly OrthogonalCharacterFactor[],
): OrthogonalJordanCharacter {
  const { rank } = symbol;
  if (rank === 0) {
    return { factors };
  }
  const group = orthogonalCoreGroup(false, { rank, characterIndex: 0 });
  const characterIndex = unipotentCharacters(group).characters.findIndex((c) => {
    const { pair, defect } = classicalRelativeCharacter(c.parameter);
    return symbol.equals(ClassicalSymbol.fromBipartition(pair, defect));
  });
  if (characterIndex < 0) {
    throw new RangeError('Choose an odd symplectic symbol of the indicated rank');
  }
  const residual = { rank, characterIndex };
  return { residual, negative: residual, factors };
}

/** SO series in extension order. Only the residue of q modulo eight enters the row labels. */
export function mixedRows(
  residue: bigint,
  symbol: ClassicalSymbol,
  delta: Sign,
  matching: Sign,
  factors: readonly OrthogonalCharacterFactor[],
): OrthogonalJordanCharacter[] {
  if (symbol.defect % 2 !== 0) {
    return [oddRow(symbol, factors)];
  }
  return graphRows(residue, symbol, delta, matching).map((row) => ({ ...row, factors }));
}

/** Evaluate the ordinary SO rows, or the genuine spin sum over the nonsquare symplectic return. */
export function mixedOrdinary(
  order: MixedOrder,
): (vector: SpinLift, labels: EvenOrthogonalConnectedLabels) => Polynomial[] {
  const { domain, symbol, delta, matching } = order;
  const {
    field: { q },
    maximumTerms,
  } = domain;
  if (order.fixedDefect) {
    const sum = ordinaryQuadraticReturn(domain, symbol);
    return (vector, labels) => {
      if (labels.plusOne === undefined) {
        throw new RangeError('Supply the native positive SO label of the mixed Spin column');
      }
      return [sum.valueAt(vector, { ...labels, plusOne: labels.plusOne })];
    };
  }
  const character: bigint[] = [];
  const factors = domain.freeFactors.map(({ degree, sign, phase, partition }, i) => {
    const logarithm = moduloOne(phase.sub(domain.multiplier.div(2)));
    const residue = logarithm.mul(q ** BigInt(degree) - BigInt(sign));
    character.push(residue.toBigInt());
    return { degree, sign, partition, character: 'w' + i };
  });
  const rows = mixedRows(q, symbol, delta, (matching * domain.ordinaryFrame) as Sign, factors);
  return (vector, labels) => graphOrdinary(q, vector, labels, rows, maximumTerms, character);
}
