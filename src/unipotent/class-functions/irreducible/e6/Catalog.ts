import type { LaurentPolynomial as Poly } from '../../../../algebra/LaurentPolynomial.js';
import { RationalLaurentPolynomial as Count } from '../../../../algebra/RationalLaurentPolynomial.js';
import { rootdatum } from '../../../../rootdata/RootDatumConstructors.js';
import { spets, type RootDatumCoset } from '../../../../rootdata/RootDatumCoset.js';
import { subspets, type RootDatumSubcoset } from '../../../../rootdata/RootDatumSubcoset.js';
import { connectedOrderPolynomial } from '../../../../rootdata/semisimple/rational/ReductiveOrder.js';
import { e6Strata, type E6Centre } from './Centres.js';
import {
  coordinates,
  residueSix,
  exponent,
  type AdjointE6Field,
  type E6ParameterDomain,
  type E6PhaseOptions,
  type E6Phase,
} from './Parameters.js';
import { e6Weyl, type E6Return } from './Weyl.js';

/** Semisimple classes in the full adjoint fixed points. */
export interface E6ClassFamily extends E6ParameterDomain {
  readonly side: 'class';
  /** For A₂³, the adjoint quotient exponent i of each chart. Empty for other centralizers. */
  readonly isolatedCosets: readonly (0 | 1 | 2)[];
  /** Size of one class. A fixed cubic component divides the connected index by three. */
  readonly classSize: Count;
}

/** Rational Lusztig series in the simply connected dual. */
export interface E6CharacterSeries extends E6ParameterDomain {
  readonly side: 'character';
  /** Prime-to-p index of the connected centralizer. */
  readonly semisimpleDegree: Poly;
  /** Pair the marked torus weight with a transported point before choosing q. */
  phase(column: E6ClassFamily, options?: E6PhaseOptions): E6Phase;
}

/** Symbolic rational semisimple parameters in the two paired integral lattices. */
export interface AdjointE6Catalog {
  readonly field: AdjointE6Field;
  readonly group: RootDatumCoset;
  readonly dual: RootDatumCoset;
  readonly order: Poly;
  readonly classes: readonly E6ClassFamily[];
  readonly series: readonly E6CharacterSeries[];
}

/** Order of the triality or fork permutation in a connected return. */
export function arms(c: RootDatumSubcoset): 1 | 2 | 3 {
  const d = c.W.components.find((x) => x.type === 'D');
  if (d === undefined || d.indices.every((i) => c.phi[i] === i)) {
    return 1;
  }
  if (d.indices.every((i) => c.phi[c.phi[i]] === i)) {
    return 2;
  }
  return 3;
}

interface Orbit {
  readonly centre: E6Centre;
  readonly counts: readonly Poly[];
  readonly lifted?: readonly Poly[];
  readonly generator?: number;
  readonly normalizer?: readonly number[];
}

// At y=±e4/3 use the full pullback to compute x0(qF-I)y, with
// 3x0=(4,3,5,6,4,2). Changing q by three leaves this phase unchanged
// since the fourth coordinate of x0F is integral.
function isolatedCosets(domain: E6ParameterDomain, cubic: boolean): readonly (0 | 1 | 2)[] {
  if (domain.type !== 'A2+A2+A2') {
    return Object.freeze([]);
  }
  const { F } = domain.centralizer;
  const weight = [4, 3, 5, 6, 4, 2];
  const fourth = weight.reduce((s, a, i) => s + a * F[i][3], 0) / 3;
  return Object.freeze(
    domain.charts.map((chart) => {
      if (!cubic) {
        return 0;
      }
      const orientation = Number(chart.numerator[3][0].coefficient(0));
      const exponent = orientation * (domain.field.qMod3 * fourth - 2);
      return ([0, 1, 2] as const)[((exponent % 3) + 3) % 3];
    }),
  );
}

const liftable = new WeakMap<E6ClassFamily, Count>();
/** Count projected parameters with trivial central obstruction, before adding Jordan labels. */
export function imageCount(c: E6ClassFamily): Count {
  const count = liftable.get(c);
  if (count === undefined) {
    throw new RangeError('Expected a catalogued adjoint E6 parameter');
  }
  return count;
}

function build(field: AdjointE6Field): AdjointE6Catalog {
  const { elements, matrix } = e6Weyl();
  const twisted = field.form === 'twisted';
  let group: RootDatumCoset, dual: RootDatumCoset;
  if (twisted) {
    group = rootdatum('2E6');
    dual = rootdatum('2E6sc');
  } else {
    group = spets(e6Weyl().group);
    dual = spets(rootdatum('E6sc'));
  }
  const order = connectedOrderPolynomial(group);
  const classes: E6ClassFamily[] = [],
    series: E6CharacterSeries[] = [];
  const cubic = field.qMod3 === 1 + Number(twisted);
  const branch = 5 * Number(twisted) + residueSix(field) - 1;
  function add(r: E6Return, orbit: Orbit, isDual: boolean, excluded: readonly number[] = []) {
    const points = orbit.counts[branch];
    if (points.isZero) {
      return;
    }
    const normalizer = orbit.normalizer ?? r.rational;
    const generator = orbit.generator;
    let componentOrder: 1 | 3 = 1;
    let stabilizer: Pick<E6ParameterDomain, 'component'> = {};
    if (generator !== undefined) {
      componentOrder = 3;
      stabilizer = { component: matrix(generator) };
    }
    const multiplicity = new Count(points, normalizer.length / componentOrder);
    const actions = Object.freeze(normalizer.map((i) => matrix(i, isDual)));
    const excludedStabilizers = Object.freeze(excluded.map((i) => matrix(i)));
    const { base } = r.face;
    const word = [...elements[r.index].word];
    if (twisted) {
      word.push(...elements[elements.length - 1].word);
    }
    const centralizer = subspets([group, dual][Number(isDual)], base, word);
    const size = connectedOrderPolynomial(centralizer);
    const index = order.divExact(size);
    const type =
      centralizer.W.components
        .map((c) => c.type + c.indices.length)
        .sort()
        .join('+') || 'T';
    const id = [base.join('.') || 'T', r.index, generator ?? 0].join(':');
    const domain: E6ParameterDomain = {
      field,
      id,
      type,
      armOrder: arms(centralizer),
      centralizer,
      centralizerOrder: size.mul(componentOrder),
      componentOrder,
      ...stabilizer,
      multiplicity,
      actions,
      excludedStabilizers,
      ...coordinates(field, centralizer, orbit.centre, excludedStabilizers),
    };
    if (isDual) {
      series.push(
        Object.freeze({
          ...domain,
          side: 'character',
          semisimpleDegree: index.shift(centralizer.W.N - group.W.N),
          phase(column: E6ClassFamily, options: E6PhaseOptions = {}): E6Phase {
            return exponent(domain, column, options);
          },
        }),
      );
    } else {
      const family: E6ClassFamily = Object.freeze({
        ...domain,
        side: 'class',
        isolatedCosets: isolatedCosets(domain, cubic),
        classSize: new Count(index, componentOrder),
      });
      let count = multiplicity;
      if (cubic) {
        count = new Count(orbit.lifted![branch], (3 * normalizer.length) / componentOrder);
      }
      liftable.set(family, count);
      classes.push(family);
    }
  }
  for (const { face, column, row, exceptional } of e6Strata()) {
    if (!cubic) {
      add(face, column, false);
      add(face, row, true);
      continue;
    }
    add(
      face,
      column,
      false,
      exceptional.flatMap((f) => f.conjugates),
    );
    for (const orbit of exceptional) {
      add(face, orbit, false);
    }
    add(face, row, true);
  }
  return Object.freeze({
    field,
    group,
    dual,
    order,
    classes: Object.freeze(classes),
    series: Object.freeze(series),
  });
}
const catalogs = new Map<string, AdjointE6Catalog>();

/**
 * Semisimple class and series families for E₆(q)ad or ²E₆(q)ad at any prime power.
 * A family can have zero multiplicity at a particular field size.
 * @example const series = adjointE6Catalog({ form: 'twisted', qMod3: 2 }).series;
 * series.filter((s) => s.type === 'D4').length; // 3
 * @throws RangeError for an invalid graph form or residue.
 */
export function adjointE6Catalog(input: AdjointE6Field): AdjointE6Catalog {
  const { form, qMod3, characteristic = 'even' } = input;
  if (
    (form !== 'split' && form !== 'twisted') ||
    (qMod3 !== 1 && qMod3 !== 2 && (qMod3 !== 0 || characteristic !== 'odd')) ||
    (characteristic !== 'odd' && characteristic !== 'even')
  ) {
    throw new RangeError('Select an E6 graph form and a compatible field residue');
  }
  const key = form + residueSix(input);
  let catalog = catalogs.get(key);
  if (catalog === undefined) {
    if (characteristic === 'odd') {
      catalog = build(Object.freeze({ form, qMod3, characteristic }));
    } else {
      catalog = build(Object.freeze({ form, qMod3 }));
    }
    catalogs.set(key, catalog);
  }
  return catalog;
}
