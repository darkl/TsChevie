import { q } from '../../../../../algebra/LaurentPolynomial.js';
import { rowTimes } from '../../../../../algebra/Matrix.js';
import { RationalLaurentPolynomial as Fraction } from '../../../../../algebra/RationalLaurentPolynomial.js';
import { connectedRows, triality } from '../../e6/Jordan.js';
import { frame } from '../Factors.js';
import { columnsOf, type OddE7Column } from './Columns.js';
import { oddE7Character, type OddE7Options, type OddE7Expression } from './Values.js';
import type { OddE7Field } from './Green.js';
import { domains, order, type OddE7Domain } from './Domains.js';

/** The groups A, G, P and C of the regular embedding, respectively. */
export type OddE7Form = 'adjoint' | 'simply-connected' | 'simple' | 'regular';
/** One ordinary label with the scalar twists and diagonal action accounted for. */
export interface OddE7Character {
  readonly domain: OddE7Domain;
  readonly form: OddE7Form;
  readonly label: string;
  /** Zero-based connected unipotent indices, in the embedded frame. */
  readonly indices: readonly number[];
  /** Transport by the component translating a lift by the nonidentity central element. */
  readonly transported: readonly number[];
  /** Ordered sign of a split restriction. Absent on the two parent groups. */
  readonly constituent?: 1 | -1;
  readonly degree: Fraction;
  /** Count this once per label, including each ordered constituent separately. */
  readonly multiplicity: Fraction;
  /** Pair this ordered label with a marked connected return. */
  expression(c: OddE7Column, options?: OddE7Options): OddE7Expression;
}
/** Ordinary series and projected semisimple parameters for one group and field branch. */
export interface OddE7Catalog {
  readonly form: OddE7Form;
  readonly field: OddE7Field;
  readonly order: Fraction;
  readonly series: readonly OddE7Domain[];
  readonly semisimple: readonly OddE7Domain[];
  readonly characters: readonly OddE7Character[];
  /** Connected Jordan inputs, before fusing scalar translates or taking diagonal lifts. */
  readonly columns: readonly OddE7Column[];
}

// The component commutes with Frobenius. Permute entire returning factors.
// A nontrivial diagram action on an individual label occurs only on split D₄.
/** Connected-label action of the scalar translating component. */
export function transport(
  d: OddE7Domain,
  dual: boolean = true,
): (indices: readonly number[]) => readonly number[] {
  const parts = frame(d);
  if (d.component === undefined) {
    return (v: readonly number[]) => v;
  }
  const roots = d.centralizer.W.simpleroots;
  const image = roots.map((r) => {
    const a = rowTimes(r, d.component!);
    return roots.findIndex((s) => s.every((x, j) => x === a[j]));
  });
  const moves = parts.map((f) => {
    const simple = f.cycle[0];
    const j = parts.findIndex((t) => t.cycle.some((c) => c.includes(image[simple[0]])));
    if (
      d.armOrder === 1 &&
      d.type.includes('D4') &&
      simple.length === 4 &&
      simple.some((i) => image[i] !== i)
    ) {
      const map = triality(
        f,
        simple.map((i) => simple.indexOf(image[i])),
        dual,
      );
      return (v: readonly number[]) => map[v[j]];
    }
    return (v: readonly number[]) => v[j];
  });
  return (v: readonly number[]) => moves.map((move) => move(v));
}
function parents(domain: OddE7Domain) {
  const act = transport(domain);
  return connectedRows(frame(domain), domain.semisimpleDegree).map(({ label, indices, degree }) => {
    const transported = act(indices);
    return {
      domain,
      label,
      indices: Object.freeze(indices),
      transported: Object.freeze(transported),
      degree,
    };
  });
}
function expression(
  this: OddE7Character,
  c: OddE7Column,
  options: OddE7Options = {},
): OddE7Expression {
  return oddE7Character(this, c, options);
}
type Parent = ReturnType<typeof parents>[number];
const labels = new WeakMap<OddE7Domain, Parent[]>();
function rows(d: OddE7Domain, form: OddE7Form) {
  let items = labels.get(d);
  if (items === undefined) {
    items = parents(d);
    labels.set(d, items);
  }
  const restrict = form === 'simple' || form === 'simply-connected';
  let m = d.multiplicity;
  if (form === 'simple' || form === 'adjoint') {
    m = d.liftingMultiplicity;
  }
  const rows: OddE7Character[] = [];
  if (m.isZero) {
    return rows;
  }
  const seen = new Set<string>();
  for (const item of items) {
    const { indices, transported, degree } = item;
    if (restrict && seen.has(indices.join())) {
      continue;
    }
    seen.add(transported.join());
    const fixed = indices.every((x, i) => x === transported[i]);
    if (restrict && d.componentOrder === 2 && fixed) {
      for (const constituent of [1, -1] as const) {
        rows.push(
          Object.freeze({
            ...item,
            expression,
            form,
            degree: new Fraction(degree.numerator, 2n * degree.denominator),
            constituent,
            multiplicity: m,
          }),
        );
      }
      continue;
    }
    // On the parent groups count all possible scalar lifts, modulo the
    // simultaneous action on lifts and connected labels. On G and P a
    // nonfixed pair has already been counted once by the orbit loop.
    let multiplicity = m;
    if (!restrict) {
      let scale = q.sub(1);
      if (form === 'adjoint') {
        scale = q.mul(0).add(2);
      }
      multiplicity = new Fraction(m.numerator.mul(scale), m.denominator * BigInt(d.componentOrder));
    }
    rows.push(Object.freeze({ ...item, form, multiplicity, expression }));
  }
  return rows;
}
const cache = new Map<string, OddE7Catalog>();
/**
 * Symbolic odd E₇ character labels. The adjoint and simple forms use
 * defect-zero dual points. The two component signs give separate rows.
 * @example oddE7Catalog({form:'simple',qMod12:3}).characters.filter(r=>r.constituent===1)
 */
export function oddE7Catalog({
  form,
  qMod12,
}: OddE7Field & { readonly form: OddE7Form }): OddE7Catalog {
  const key = form + qMod12;
  const prior = cache.get(key);
  if (prior !== undefined) {
    return prior;
  }
  if (!['adjoint', 'simply-connected', 'simple', 'regular'].includes(form)) {
    throw new RangeError('Choose a finite E₇ form');
  }
  const data = domains(qMod12);
  const series = data.series.filter(
    (d) => (form !== 'adjoint' && form !== 'simple') || !d.liftingMultiplicity.isZero,
  );
  const semisimple = data.semisimple.filter(
    (d) => (form !== 'simply-connected' && form !== 'simple') || !d.liftingMultiplicity.isZero,
  );
  let size = new Fraction(order);
  if (form === 'simple') {
    size = new Fraction(order, 2);
  }
  if (form === 'regular') {
    size = new Fraction(order.mul(q.sub(1)));
  }
  const result = Object.freeze({
    form,
    field: series[0].field,
    order: size,
    series: Object.freeze(series),
    semisimple: Object.freeze(semisimple),
    columns: Object.freeze(semisimple.flatMap(columnsOf)),
    characters: Object.freeze(series.flatMap((d) => rows(d, form))),
  });
  cache.set(key, result);
  return result;
}
