import { Rational } from '../../../../algebra/Rational.js';
import { bipartitions, type Bipartition } from '../../../classical/characters/ClassicalSymbols.js';
import { signedCharacter } from '../../../classical/characters/SignedCharacters.js';
import { partitionCentralizer } from '../../../classical/characters/SymmetricCharacters.js';
import { orthogonalBlockChoices } from '../../symbolic/orthogonal/OrthogonalBlockClasses.js';
import { symbolFourier } from '../ClassicalSymbolExpansion.js';
import { traceBlock } from '../orthogonal/OrthogonalTraceMatches.js';

// Relative to the two split seeds. The rank-four base case follows from
// reduction of the ordinary trace modulo two on the 3311 unipotent class.
const signs = new Map<number, 1 | -1>([
  [0, 1],
  [2, -1],
]);

/**
 * The special row in rank h² has denominator 2^(h−1). Determine the
 * exchange on its last column by 2-integrality at formal q=1. In the
 * balanced part both orders of a symbol account for the two component
 * transports. At positive defect retain only the longer-first order.
 */
export function gsoExchangeSign(h: number, budget: number): 1 | -1 {
  const known = signs.get(h);
  if (known !== undefined) {
    return known;
  }
  const rank = (h * h) / 2;
  const partition = Array.from({ length: h }, (_, i) => 2 * (h - i) - 1);
  const block = orthogonalBlockChoices(rank, 'split', false).find(
    (b) => b.orbit.columns[0][1] === 0 && b.orbit.partition.join(',') === partition.join(','),
  );
  if (!block) {
    throw new Error('Missing split orthogonal return seed');
  }
  const even = Array.from({ length: h }, (_, i) => 2 * i);
  const columns = [...symbolFourier([even.map((x) => x + 1), even], true, budget)];
  let lower = new Rational(0);
  for (let d = 0; d < h; d += 2) {
    const pairs = columns.filter((t) => t.h === d).map((t) => t.pair);
    const local = traceBlock(block, 1, d);
    const phase = BigInt(gsoExchangeSign(d, budget));
    for (const [plus, minus] of bipartitions(rank - (d * d) / 2)) {
      if (d === 0 && minus.length % 2 !== 0) {
        continue;
      }
      const doubled: Bipartition = [plus.map((i) => 2 * i), minus.map((i) => 2 * i)];
      const trace = pairs.reduce((sum, pair) => sum + signedCharacter(pair, doubled), 0n);
      if (trace === 0n) {
        continue;
      }
      const cycles = [
        ...plus.map((length) => ({ length, sign: 1 as const })),
        ...minus.map((length) => ({ length, sign: -1 as const })),
      ];
      const z =
        partitionCentralizer(plus) * partitionCentralizer(minus) * 2n ** BigInt(cycles.length);
      const green = local.greenValue(cycles);
      let value;
      if ('direct' in green) {
        value = green.direct;
      } else {
        value = green;
      }
      lower = lower.add(new Rational(trace * phase, z).mul(value.evaluate(1)));
    }
  }
  const possible = ([1, -1] as const).filter(
    (sign) => lower.add(sign).div(2n ** BigInt(h - 1)).denominator % 2n === 1n,
  );
  if (possible.length !== 1) {
    throw new Error('The orthogonal special row must determine one exchange sign');
  }
  signs.set(h, possible[0]);
  return possible[0];
}
