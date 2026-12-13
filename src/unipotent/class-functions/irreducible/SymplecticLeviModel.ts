import { rootdatum } from '../../../rootdata/RootDatumConstructors.js';
import { LusztigTable } from '../../levi/lusztig/Lusztig.js';
import type { UnipotentCharacterParameter } from '../../UnipotentCharacterTypes.js';
import { unipotentCharacters } from '../../UnipotentCharacters.js';
import { signedWordImage } from '../../classical/characters/SignedWords.js';
import type { EvenLeviFactor } from './even-symplectic/EvenCharacterTypes.js';

/** A word for a signed image, in the existing tip-first signed-coordinate convention. */
function signedWord(image: readonly number[], chain: readonly number[]): readonly number[] {
  const p = [...image],
    word: number[] = [];
  for (let last = p.length - 1; last >= 0; last--) {
    let at = p.findIndex((x) => Math.abs(x) === last + 1);
    const swap = (i: number): void => {
      [p[i - 1], p[i]] = [p[i], p[i - 1]];
      word.push(chain[i]);
    };
    if (p[at] < 0) {
      while (at > 0) {
        swap(at--);
      }
      p[0] = -p[0];
      word.push(chain[0]);
    }
    while (at < last) {
      swap(++at);
    }
  }
  if (JSON.stringify(signedWordImage(chain, word)) !== JSON.stringify(image)) {
    throw new Error('Signed Levi word did not recover its certified return action');
  }
  return Object.freeze(word);
}

const cache = new Map<string, LusztigTable>();

/**
 * Canonical B/C unipotent induction matrix in the common symbol convention.
 * These coefficients are independent of the characteristic. The B model
 * fixes the accidental B2/C2 root order; callers retain their original lattice.
 */
export function symplecticLeviModel(
  rank: number,
  residual: number,
  factors: readonly EvenLeviFactor[],
): LusztigTable {
  const key = JSON.stringify([rank, residual, factors]);
  const prior = cache.get(key);
  if (prior !== undefined) {
    return prior;
  }
  const group = rootdatum('so', 2 * rank + 1);
  const chain = group.components[0].indices;
  const roots = [...chain.slice(0, residual)];
  const image = Array.from({ length: rank }, (_, i) => i + 1);
  let offset = residual;
  for (const factor of factors) {
    for (let copy = 0; copy < factor.degree; copy++) {
      const start = offset + copy * factor.size;
      roots.push(...chain.slice(start + 1, start + factor.size));
      for (let i = 0; i < factor.size; i++) {
        let sign = 1;
        if (copy + 1 === factor.degree) {
          sign = factor.sign;
        }
        image[start + i] = sign * (offset + ((copy + 1) % factor.degree) * factor.size + i + 1);
      }
    }
    offset += factor.size * factor.degree;
  }
  if (offset !== rank) {
    throw new RangeError('Rational Levi factors must fill the ambient rank');
  }
  const table = new LusztigTable(group, roots, signedWord(image, chain));
  cache.set(key, table);
  return table;
}

/** Compare stable partition/symbol identities without relying on formatted character labels. */
export function characterParameterKey(parameter: UnipotentCharacterParameter): string {
  if (parameter.kind === 'symbol') {
    return 's' + parameter.symbol.toString();
  }
  if (parameter.kind === 'partition') {
    return 'p' + parameter.parts.join(',');
  }
  throw new RangeError('Expected a classical symbol or a type-A partition');
}

/** One Levi product row in the exact order used by the existing induction matrices. */
export function evenLeviRow(
  table: LusztigTable,
  residualRank: number,
  residualIndex: number,
  partitions: readonly (readonly number[])[],
): number {
  // Toral factors have a unique unipotent row. A rank-one A frame can
  // present the split torus by two marked GL1 coordinates.
  if (
    residualRank === 0 &&
    partitions.every((parts) => parts.length === 1 && parts[0] === 1) &&
    table.sourceCharacters.length === 1
  ) {
    return 0;
  }
  const keys = partitions.map((parts) => 'p' + parts.join(','));
  if (residualRank > 0) {
    const model = rootdatum('sp', 2 * residualRank);
    const character = unipotentCharacters(model).characters[residualIndex];
    if (character === undefined) {
      throw new RangeError('Invalid residual symplectic unipotent character index');
    }
    keys.unshift(characterParameterKey(character.parameter));
  }
  const index = table.sourceCharacters.findIndex(
    (c) =>
      c.parameter.kind === 'product' &&
      JSON.stringify(c.parameter.factors.map(characterParameterKey)) === JSON.stringify(keys),
  );
  if (index < 0) {
    throw new Error('A rational Levi row is missing its product character parameter');
  }
  return index;
}
