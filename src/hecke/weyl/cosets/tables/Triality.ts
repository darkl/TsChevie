import { Coxeter, type Word } from '../../../../coxeter/Coxeter.js';
import { permutationCycles, composePermutation } from '../../../../coxeter/WeylEnumeration.js';
import { spets } from '../../../../rootdata/RootDatumCoset.js';
import { comparePartitions } from '../../../../unipotent/classical/characters/ClassicalSymbols.js';
import { partitionName } from '../../../../unipotent/classical/characters/PartitionNames.js';
import { weylCharacterTable } from '../../WeylCharacterTable.js';
import { characterImage } from '../CharacterAction.js';
import type { CosetFactor } from '../Context.js';
import {
  trialityWords,
  trialityNames,
  trialityParameters,
  trialityRestrictions,
  trialityClassSizes,
} from './TrialityData.js';
import { wrongParameter, type LocalAxes } from './Axes.js';
import type { WeylCosetFactorParameter } from './Types.js';

/** Native seven-class axis for either triality direction, transported together
 * with its seven preferred row labels. All root-cycle keys must be distinct. */
export async function trialityAxes(factor: CosetFactor, theta: Word): Promise<LocalAxes> {
  const G = factor.algebra.group,
    frame = G.cartantype[0][1];
  const standard = await weylCharacterTable(new Coxeter('D', 4)),
    sf = standard.group.cartantype[0][1];
  const toOriginal = Array<number>(4),
    toStandard = Array<number>(4);
  const start = frame[0],
    next = theta[start];
  toOriginal[sf[0]] = start;
  toOriginal[sf[1]] = next;
  toOriginal[sf[3]] = theta[next];
  toOriginal[sf[2]] = frame[2];
  for (const [s, i] of toOriginal.entries()) {
    toStandard[i] = s;
  }
  const words = trialityWords.map((w) => Object.freeze(w.map((s) => toOriginal[sf[s]])));
  const phi = spets(G.datum, theta).phi;
  function key(word: Word): string {
    const p = composePermutation(G.wordtoperm(word), phi),
      counts = new Map<number, number>();
    for (const c of permutationCycles(p)) {
      if (c.length > 1) {
        counts.set(c.length, (counts.get(c.length) ?? 0) + 1);
      }
    }
    return JSON.stringify([...counts].sort(([a], [b]) => a - b));
  }
  const positions = new Map(words.map((w, i) => [key(w), BigInt(i)]));
  if (positions.size !== 7) {
    throw new Error('Triality class signatures must be distinct');
  }
  const rows = trialityRestrictions.map((j, i) =>
    Object.freeze({
      ordinaryIndex: characterImage(standard, BigInt(j), factor.table, toStandard),
      label: trialityParameters[i].map(partitionName).join('.'),
      parameter: Object.freeze({
        family: '3D4' as const,
        kind: 'character' as const,
        bipartition: trialityParameters[i],
      }),
    }),
  );
  const columns = words.map((word, i) =>
    Object.freeze({
      word,
      label: trialityNames[i],
      parameter: Object.freeze({
        family: '3D4' as const,
        kind: 'class' as const,
        name: trialityNames[i],
      }),
      centralizer: 192n / trialityClassSizes[i],
    }),
  );
  return Object.freeze({
    size: 7n,
    row: (i: bigint) => rows[Number(i)],
    column: (i: bigint) => columns[Number(i)],
    rowIndex(p: WeylCosetFactorParameter): bigint {
      if (p.family !== '3D4' || p.kind !== 'character') {
        return wrongParameter();
      }
      const i = trialityParameters.findIndex((pair) =>
        pair.every((part, k) => comparePartitions(part, p.bipartition[k]) === 0),
      );
      if (i < 0) {
        return wrongParameter();
      }
      return BigInt(i);
    },
    classIndex(p: WeylCosetFactorParameter): bigint {
      if (p.family !== '3D4' || p.kind !== 'class') {
        return wrongParameter();
      }
      const i = trialityNames.indexOf(p.name);
      if (i < 0) {
        return wrongParameter();
      }
      return BigInt(i);
    },
    classOf(word: Word): bigint {
      const i = positions.get(key(word));
      if (i === undefined) {
        throw new Error('No certified triality class for this root action');
      }
      return i;
    },
  });
}
