import type { OrdinaryFamily, OrdinaryFamilyPoint } from '../../index.js';
import { turn } from '../../../unipotent/class-functions/selection/Exact.js';
import { fields } from '../Field.js';
import { equal, identity, type Matrix } from '../Matrix.js';
import { naturalStrings, type NaturalModel } from '../NaturalStrings.js';
import { checkSpectrum, spectralData } from '../Spectrum.js';
import { rootSystem } from '../f4/Roots.js';
import type { OrdinaryF4Chart, OrdinaryF4Root, OrdinaryMatrixRepresentative } from '../Types.js';
import { reeRoots } from './Roots.js';
import { cyclotomicSpectrum } from './Cyclotomic.js';
import { unitary } from './Unitary.js';
import { unipotentWord } from './Unipotent.js';

/** Twisted rank-two section in the two natural exterior traces.
 * The right-hand factors are rational lifts of the relative simple
 * reflections. Use a commuting rank-one section on the singular locus. */
export function largeReeRepresentative(
  model: NaturalModel,
  f: OrdinaryFamily,
  q: number,
  point: OrdinaryFamilyPoint,
): OrdinaryMatrixRepresentative {
  const d = f.domain;
  if ((d.kind !== 'root-torus' && d.kind !== 'tits') || d.ree === undefined) {
    throw new RangeError('Expected a large Ree family');
  }
  const { type, factor } = d.ree;
  const tower = fields(q, false),
    b = tower.base,
    R = rootSystem(model, b),
    { a, evaluate } = R;
  const { alpha, t, line, suzuki } = reeRoots(b);
  let { label } = f;
  let turns = point.expanded?.turns;
  const negative = f.marks.some((m) => m.kind === 'tits-lift' && m.sign === -1);
  if (d.kind === 'tits') {
    label = d.parents[0].label;
    turns = d.ree.turns;
  }
  let section: OrdinaryF4Root[] = [];
  let semisimple: Matrix = identity(26),
    word: OrdinaryF4Root[] = [];
  let local: { unipotent: Matrix; chart: OrdinaryF4Chart } | undefined;
  if (factor === 'ambient') {
    if (d.kind === 'tits' && label === 'F4_(E4^3)') {
      // The two positive lifts are required to be inverse in D.
      word = unipotentWord(b, 'F4_(-1)').reverse();
    } else {
      word = unipotentWord(b, label);
    }
  } else {
    const x = turns?.map(turn);
    if (x === undefined || x.length !== 4) {
      throw new RangeError('Missing large Ree torus coordinates');
    }
    let data: { period: number | bigint; e: number[] };
    if (type >= 16) {
      data = cyclotomicSpectrum(tower, model, type, x);
    } else {
      data = spectralData(model, x, tower);
    }
    const { e, period } = data;
    const k = b.pow(e[1], t);
    switch (factor) {
      case 'torus': {
        const u = b.pow(e[1], 2 * t),
          v = b.add(b.add(u, 1), e[2]);
        section = [...alpha(3, u), ...line, ...alpha(2, v), ...suzuki];
        break;
      }
      case 'Suzuki': {
        section = [...alpha(2, k), ...suzuki];
        if (label === 'involution' || label === '+') {
          word = alpha(12);
        }
        if (label === '+' || label === '-') {
          word = [...alpha(5), ...word];
        }
        break;
      }
      case 'SL2':
      case 'SU3': {
        section = [...alpha(3, k), ...line];
        if (factor === 'SU3' && label.startsWith('regular:')) {
          const component = f.marks.find((m) => m.kind === 'component');
          if (component === undefined && !(d.kind === 'tits' && label === 'regular:0')) {
            throw new Error('Missing cubic displacement');
          }
          local = unitary(model, tower, component?.exponent ?? 0);
        } else if (label !== '1') {
          word = alpha(10);
        }
        break;
      }
    }
    semisimple = evaluate(section);
    checkSpectrum(b, semisimple, e);
    if (!equal(a.power(semisimple, BigInt(period)), identity(26))) {
      throw new Error('Ree section has a nontrivial unipotent part');
    }
  }
  let unipotent = local?.unipotent ?? evaluate(word);
  let chart: OrdinaryF4Chart = local?.chart ?? { field: b.data, word };
  if (negative) {
    // α₅(1) represents the outer coset. Its conjugation exchanges
    // exactly the two lifts at every split position.
    const out = alpha(5),
      g = evaluate(out);
    semisimple = a.conjugate(g, semisimple);
    unipotent = a.conjugate(g, unipotent);
    if (section.length !== 0) {
      section = [...out, ...section, ...out.slice().reverse()];
    }
    if (chart.conjugator === undefined) {
      chart = { ...chart, word: [...out, ...word, ...out.slice().reverse()] };
    } else {
      const E = tower.over(2);
      chart = { ...chart, conjugator: rootSystem(model, E).a.times(g, chart.conjugator) };
    }
  }
  const matrix = a.times(semisimple, unipotent),
    determinant = a.solve(matrix).determinant;
  if (
    determinant !== 1 ||
    !equal(matrix, a.times(unipotent, semisimple)) ||
    !equal(a.power(unipotent, 16n), identity(26)) ||
    equal(unipotent, identity(26)) !== (label === '1')
  ) {
    throw new Error('Invalid Ree Jordan factors');
  }
  const gram = naturalStrings(model, b).adapt(matrix).gram!;
  a.checkForm(semisimple, gram);
  a.checkForm(unipotent, gram);
  return {
    kind: 'matrix',
    field: b.data,
    matrix,
    unipotent,
    semisimple,
    point,
    primary: [],
    determinant,
    gram,
    natural: {
      model: 'F4',
      word: [],
      weights: model.weights.map((w) => w.slice()),
      f4: chart,
      reeSemisimple: section,
    },
  };
}
