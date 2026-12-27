import { Rational } from '../../../../algebra/Rational.js';
import { classicalFrames, type E6Factor, type LocalModel } from '../e6/Factors.js';
import { adjointE6Green, e6Pairing } from '../e6/Green.js';
import { e6Weyl } from '../e6/Weyl.js';
import type { EvenE7Domain } from './Domains.js';
import { evenE7Green, fourier } from './Green.js';
import { ambientTori } from './Reflection.js';

const models = new Map<string, LocalModel>();
function exceptional(type: string, twisted: boolean): LocalModel {
  const key = type + Number(twisted);
  const known = models.get(key);
  if (known !== undefined) {
    return known;
  }
  const ambient = type === 'E7';
  const delta = ([1, -1] as const)[Number(twisted)];
  let data: ReturnType<typeof evenE7Green> | ReturnType<typeof splitValues>;
  let slots: number[],
    classLabels: readonly string[],
    values: LocalModel['values'],
    S: readonly (readonly number[])[];
  if (ambient) {
    data = evenE7Green();
    slots = Array.from({ length: 10 }, (_, i) => 60 + i);
    S = fourier;
    classLabels = data.marks.map((c) => c.label);
    values = data.principal;
  } else {
    data = splitValues(twisted);
    slots = [25, 27, 26];
    S = e6Pairing(delta);
    classLabels = data.classSizes.map((_, i) => 'u' + i);
    values = data.values;
  }
  const model: LocalModel = {
    classLabels,
    rowLabels: values.map((_, i) => 'χ' + (i + 1)),
    sizes: data.classSizes,
    values,
    green: data.green,
    traces: data.traces,
    complementary: slots.map((i) => S[i].map((x) => new Rational(x, 6))),
    tori() {
      if (ambient) {
        return ambientTori.map(({ word, denominator }, row) => ({ row, word, denominator }));
      }
      const { returns, elements } = e6Weyl();
      const opposition = elements[elements.length - 1].word;
      return returns
        .filter((r) => r.face.base.length === 0)
        .map(({ index, rational }, row) => {
          const word = [...elements[index].word];
          if (twisted) {
            word.push(...opposition);
          }
          return { word, row, denominator: rational.length };
        });
    },
    greenIndex() {
      throw new Error('Exceptional tori use their marked Weyl representatives');
    },
  };
  models.set(key, model);
  return model;
}
function splitValues(twisted: boolean) {
  return adjointE6Green((['split', 'twisted'] as const)[Number(twisted)]);
}
const cache = new WeakMap<EvenE7Domain, readonly E6Factor[]>();
/** Embedded component cycles. In ambient E₇ only the pure degrees use model.values. */
export function frame(d: EvenE7Domain): readonly E6Factor[] {
  let factors = cache.get(d);
  if (factors === undefined) {
    if (d.type === 'E7' || d.type === 'E6') {
      const { W, phi } = d.centralizer;
      const simple = Array.from({ length: W.semisimpleRank }, (_, i) => i);
      factors = [{ cycle: [simple], model: exceptional(d.type, phi[0] !== 0) }];
    } else {
      factors = classicalFrames({ ...d, field: { form: 'split', qMod3: d.field.qMod3 } });
    }
    cache.set(d, factors);
  }
  return factors;
}
