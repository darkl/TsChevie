import { Rational } from '../../../../algebra/Rational.js';
import { classicalFrames, type E6Factor, type LocalModel } from '../e6/Factors.js';
import { adjointE6Green, e6Pairing, e6Table } from '../e6/Green.js';
import { e6Weyl } from '../e6/Weyl.js';
import { oddE7Green, type OddE7Field } from './odd/Green.js';
import type { EvenE7Domain } from './Domains.js';
import { evenE7Green, fourier } from './Green.js';
import { ambientTori } from './Reflection.js';

/** Common embedded local datum for the principal torus calculation. */
export interface FrameDomain
  extends Pick<EvenE7Domain, 'centralizer' | 'armOrder' | 'side' | 'type'> {
  readonly field: EvenE7Domain['field'] | OddE7Field;
}
const models = new Map<string, LocalModel>();
/** Exceptional first returns, including the common twisted E₆ labels. */
export function exceptional(type: string, twisted: boolean, odd?: OddE7Field): LocalModel {
  let key = type + Number(twisted);
  if (odd !== undefined) {
    key += 'odd' + Number(odd.qMod12 % 3 === 0);
  }
  const known = models.get(key);
  if (known !== undefined) {
    return known;
  }
  const ambient = type === 'E7';
  const delta = ([1, -1] as const)[Number(twisted)];
  let data: Pick<LocalModel, 'green' | 'traces'> & { readonly classSizes: LocalModel['sizes'] };
  let slots: number[],
    classLabels: readonly string[],
    values: LocalModel['values'],
    S: readonly (readonly number[])[];
  if (ambient) {
    let g;
    if (odd !== undefined) {
      g = oddE7Green(odd);
    } else {
      g = evenE7Green();
    }
    data = g;
    slots = Array.from({ length: 10 }, (_, i) => 60 + i);
    S = fourier;
    classLabels = g.marks.map((c) => c.label);
    values = g.principal;
  } else {
    const form = (['split', 'twisted'] as const)[Number(twisted)];
    if (odd === undefined) {
      const even = adjointE6Green(form);
      data = even;
      values = even.values;
    } else {
      const table = e6Table({ form, qMod3: (odd.qMod12 % 3) as 0 | 1 | 2, characteristic: 'odd' });
      data = table;
      values = table.principal;
    }
    slots = [25, 27, 26];
    S = e6Pairing(delta);
    classLabels = data.classSizes.map((_, i) => 'u' + i);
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
const cache = new WeakMap<FrameDomain, readonly E6Factor[]>();
/** Embedded component cycles. In ambient E₇ only the pure degrees use model.values. */
export function frame(d: FrameDomain): readonly E6Factor[] {
  let factors = cache.get(d);
  if (factors === undefined) {
    let odd: OddE7Field | undefined;
    if ('qMod12' in d.field) {
      odd = d.field;
    }
    if (d.type === 'E7' || d.type === 'E6') {
      const { W, phi } = d.centralizer;
      const simple = Array.from({ length: W.semisimpleRank }, (_, i) => i);
      factors = [{ cycle: [simple], model: exceptional(d.type, phi[0] !== 0, odd) }];
    } else if ('qMod12' in d.field) {
      factors = classicalFrames({
        ...d,
        field: { form: 'split', qMod3: (d.field.qMod12 % 3) as 0 | 1 | 2, characteristic: 'odd' },
      });
    } else {
      factors = classicalFrames({ ...d, field: { form: 'split', qMod3: d.field.qMod3 } });
    }
    cache.set(d, factors);
  }
  return factors;
}
