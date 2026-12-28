import type { Word } from '../../../../coxeter/Coxeter.js';
import {
  composePermutation,
  permutationOrder,
  permutationPower,
} from '../../../../coxeter/WeylEnumeration.js';
import { integer, lcm } from '../../../../algebra/Rational.js';
import { matrixPower } from '../../../../algebra/Matrix.js';
import { RootDatumCoset } from '../../../../rootdata/RootDatumCoset.js';
import type { WeylCosetCharacters } from '../Types.js';
import type { WeylTableIndex } from '../../Types.js';
import type { WeylCosetTable, WeylCosetPowerMap, WeylCosetPower } from './Types.js';

/** Row-action root permutation of the actual written coset element. */
function rootAction(characters: WeylCosetCharacters, word: Word): readonly number[] {
  return composePermutation(characters.ordinary.group.wordtoperm(word), characters.coset.phi);
}
/** Root action is faithful modulo central directions; the full Phi coordinate
 * retains the remaining kernel. Their joint order is the actual element order. */
export function cosetElementOrder(characters: WeylCosetCharacters, word: Word): bigint {
  return lcm(permutationOrder(rootAction(characters, word)), BigInt(characters.coset.order));
}

/** Exact powers in W semidirect <Phi>, retaining the destination coset.
 * Root permutations compute arbitrary integer powers in linear space. Dividing
 * the result on the right by Phi^k recovers a certified Weyl word. */
export function cosetPowers(
  source: WeylCosetTable,
  create: (coset: RootDatumCoset) => Promise<WeylCosetTable>,
): Pick<WeylCosetTable, 'powerTarget' | 'powerMap' | 'power'> {
  const characters = source.characters,
    m = BigInt(characters.coset.order),
    targets = new Map<bigint, Promise<WeylCosetTable>>();
  targets.set(1n % m, Promise.resolve(source));
  function residue(k: bigint): bigint {
    return ((k % m) + m) % m;
  }
  function target(k: bigint): Promise<WeylCosetTable> {
    const r = residue(k),
      previous = targets.get(r);
    if (previous !== undefined) {
      return previous;
    }
    const coset = new RootDatumCoset(
      characters.coset.W,
      matrixPower(characters.coset.F, Number(r)),
    );
    const result = create(coset);
    targets.set(r, result);
    return result;
  }
  async function powerMap(exponent: number | bigint): Promise<WeylCosetPowerMap> {
    const k = integer(exponent),
      table = await target(k);
    const inverse = permutationPower(characters.coset.phi, -k);
    function image(column: WeylTableIndex): bigint {
      const c = source.column(column),
        power = permutationPower(rootAction(characters, c.word), k);
      const ordinary = composePermutation(power, inverse);
      const word = characters.ordinary.group.permtoword(ordinary);
      return table.classOf(word);
    }
    return Object.freeze({
      source,
      target: table,
      exponent: k,
      cosetExponent: residue(k),
      image,
      *entries(): Generator<{ readonly source: bigint; readonly target: bigint }, void, undefined> {
        for (let j = 0n; j < source.size; j++) {
          yield Object.freeze({ source: j, target: image(j) });
        }
      },
    });
  }
  return {
    powerTarget: (exponent: number | bigint) => target(integer(exponent)),
    powerMap,
    async power(column: WeylTableIndex, exponent: number | bigint): Promise<WeylCosetPower> {
      const map = await powerMap(exponent);
      return Object.freeze({
        table: map.target,
        index: map.image(column),
        exponent: map.exponent,
        cosetExponent: map.cosetExponent,
      });
    },
  };
}
