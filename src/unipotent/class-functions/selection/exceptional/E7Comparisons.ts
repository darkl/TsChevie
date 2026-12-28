import { e7TransportAnswers, withComparisonField } from '../transport/Comparisons.js';
import { integer } from '../Exact.js';
import { tripleFactors, tripleCycles } from '../transport/E7Triples.js';
import { oddE7LangTranslation } from './ComponentTransport.js';
import type { OddE7Character } from '../../irreducible/e7/odd/Catalog.js';
import type { OddE7ClassFamily } from '../../irreducible/e7/odd/Fusion.js';
import type { OddE7Column } from '../../irreducible/e7/odd/Columns.js';
import type { OddE7HalfSpinMarks } from '../../irreducible/e7/odd/restriction/PrimitiveMarks.js';
import { ComparisonNeeded } from '../Requests.js';
import { torus } from '../Tori.js';
import type { Prepared } from '../Selection.js';
import type { OrdinarySelection } from '../Types.js';
import type { OrdinaryE7ComparisonRequest, OrdinaryE7Return } from './Types.js';

type Question = OrdinaryE7ComparisonRequest;

export function markedReturn(c: OddE7Column): OrdinaryE7Return {
  const { label, columns, regularSix, split, triples, cubic, quadratic, coxeter, halfSpin } = c;
  return {
    label,
    columns,
    regularSix,
    split,
    triples,
    ...(triples.length === 2 && { tripleFactors: tripleFactors(c), tripleCycles: tripleCycles(c) }),
    ...(cubic !== undefined && { cubic }),
    ...(quadratic !== undefined && { quadratic }),
    ...(c.tripleComparison !== undefined && { tripleComparison: c.tripleComparison }),
    ...(coxeter !== undefined && { coxeter }),
    ...(halfSpin !== undefined && { halfSpin }),
    ...(c.primitiveSector !== undefined && { primitiveSector: c.primitiveSector }),
    ...(c.primitiveSigns !== undefined && { primitiveSigns: c.primitiveSigns }),
  };
}

// The native induction reads only checks in its support. Request missing
// coordinates only when a caller starts an external frame comparison.
export function oddE7Value(r: OddE7Character, f: OddE7ClassFamily, s: OrdinarySelection): Prepared {
  const { e7 = {}, characterChart = 0, classChart = 0 } = s;
  const { gaussSign = 1 } = e7;
  const answers: Record<string, number> = { ...e7.answers };
  if (
    Object.keys(e7).some(
      (k) => k !== 'answers' && k !== 'gaussSign' && k !== 'lang' && k !== 'transports',
    ) ||
    (gaussSign !== 1 && gaussSign !== -1)
  ) {
    throw new RangeError('Choose an E₇ Gauss sign and the requested comparisons');
  }
  const used = new Set<string>();
  function ask<T extends number>(
    position: OddE7Column,
    kind: Question['kind'],
    id: Question['id'],
    choices: readonly T[],
  ): T {
    if (!Object.hasOwn(answers, id)) {
      throw new ComparisonNeeded({ kind, id, position: markedReturn(position), choices });
    }
    return consume(id, choices);
  }
  function consume<T extends number>(id: string, choices: readonly T[]): T {
    const value = choices.find((v) => v === answers[id]);
    if (value === undefined) {
      throw new RangeError('Invalid E₇ comparison ' + id);
    }
    used.add(id);
    return value;
  }
  let translation: 0 | 1 | undefined;
  if (e7.lang !== undefined) {
    if (f.origin === undefined || Object.hasOwn(answers, 'translation')) {
      throw new RangeError(
        'Supply a Lang transporter only for a split origin without an explicit translation',
      );
    }
    translation = oddE7LangTranslation(e7.lang);
  } else if (f.origin !== undefined && Object.hasOwn(answers, 'translation')) {
    translation = consume('translation', [0, 1] as const);
  }
  const c = f.column(translation);
  if (e7.transports) {
    const resolved = e7TransportAnswers(e7.transports, r.domain.field.qMod12, c);
    for (const [id, value] of Object.entries(resolved)) {
      if (Object.hasOwn(answers, id)) {
        throw new RangeError('Duplicate E₇ comparison ' + id);
      }
      answers[id] = value;
    }
  }
  const signs = [1, -1] as const;
  type Sign = 1 | -1;
  function supplied(id: string): boolean {
    return Object.hasOwn(answers, id);
  }
  function position(name: 'lifting' | 'nonlifting', sector: Sign) {
    const kind = `e7-${name}` as const;
    const spinor = ask(c, kind, `${name}.spinor`, signs);
    const id = `${name}.lift` as const;
    if (sector === 1 && !supplied(id)) {
      return { spinor };
    }
    return { spinor, lift: ask(c, kind, id, signs) };
  }
  function lifting(sector: Sign) {
    let negative: Sign | undefined, positive: Sign;
    if (supplied('lifting.negative')) {
      negative = consume('lifting.negative', signs);
    }
    if (negative === undefined || supplied('lifting.positive')) {
      positive = ask(c, 'e7-lifting', 'lifting.positive', signs);
    } else {
      positive = (sector * negative) as Sign;
    }
    return {
      positive,
      negative: negative ?? ((sector * positive) as Sign),
      ...position('lifting', sector),
    };
  }
  function comparisons(): OddE7HalfSpinMarks {
    const sector = c.primitiveSector;
    if (sector === undefined) {
      throw new Error('Missing primitive E₇ sector');
    }
    const checkLifting = [
      'lifting.positive',
      'lifting.negative',
      'lifting.spinor',
      'lifting.lift',
    ].some(supplied);
    const checkNonlifting = ['nonlifting.primitive', 'nonlifting.spinor', 'nonlifting.lift'].some(
      supplied,
    );
    if (
      (checkLifting && c.halfSpin === 'nonlifting') ||
      (checkNonlifting && c.halfSpin === 'lifting')
    ) {
      throw new RangeError('The requested E₇ comparison has no such D₆ position');
    }
    let primitive = -sector as Sign;
    if (supplied('nonlifting.primitive')) {
      primitive = consume('nonlifting.primitive', signs);
    }
    return {
      ...(supplied('referenceSign') && { referenceSign: consume('referenceSign', signs) }),
      ...(checkLifting && { lifting: lifting(sector) }),
      ...(checkNonlifting && { nonlifting: { primitive, ...position('nonlifting', sector) } }),
    };
  }
  const expression = r.expression(c, {
    characterChart,
    classChart,
    gaussSign,
    get halfSpin() {
      return comparisons();
    },
    lift: f.lift,
    get tripleComparison() {
      if (c.tripleComparison !== undefined && !Object.hasOwn(answers, 'tripleComparison')) {
        return c.tripleComparison;
      }
      return consume('tripleComparison', signs);
    },
  });
  for (const id of Object.keys(answers)) {
    if (!used.has(id)) {
      throw new RangeError('Unused E₇ comparison ' + id);
    }
  }
  const result = torus(r.degree, expression, 'affine');
  if (e7.transports) {
    return withComparisonField(result, integer(e7.transports.fieldSize));
  }
  return result;
}
