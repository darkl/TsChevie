import { rowTimes } from '../../../../../algebra/Matrix.js';
import { chartAt, e6Sign } from '../Parameters.js';
import { q, ONE } from '../../../../../algebra/LaurentPolynomial.js';
import { RationalLaurentPolynomial as Count } from '../../../../../algebra/RationalLaurentPolynomial.js';
import { rootdatum } from '../../../../../rootdata/RootDatumConstructors.js';
import { spets, type RootDatumCoset } from '../../../../../rootdata/RootDatumCoset.js';
import { rationalValue } from '../../../../green/factorization/GreenPolynomials.js';
import { adjointE6Catalog, type AdjointE6Catalog, type E6ClassFamily } from '../Catalog.js';
import { e6Factors } from '../Factors.js';
import {
  adjointE6JordanCatalog,
  e6Frame,
  connectedWeight,
  jordan,
  rotation,
  connectedRows,
  type E6Weight,
  type E6Character,
  type E6JordanClass,
} from '../Jordan.js';
import type { AdjointE6Field } from '../Parameters.js';
import type { E6CharacterExpression } from '../Values.js';
import {
  directParameter,
  fibres,
  thirds,
  third,
  v,
  type CubicE6Group,
  type CubicE6Parameter,
  type E6Third,
} from './Fibres.js';
import { active } from './Green.js';
import { cubicValue } from './Values.js';

/** Two independent rational chart choices. Defaults respect the cubic congruences. */
export interface CubicE6Options {
  readonly characterChart?: number;
  readonly classChart?: number;
}

/** An ordinary row for each marked parameter in the central sector. */
export interface CubicE6Character extends CubicE6Parameter {
  readonly group: CubicE6Group;
  readonly label: string;
  readonly indices: readonly number[];
  readonly degree: Count;
  /** Central character on z, in powers of exp(2πi/3). */
  readonly centralExponent: E6Third;
  /** Zero is fixed by graph after inversion. Undefined for an unsplit character. */
  readonly constituent: E6Third | undefined;
  /** Evaluate on a compatible marked Jordan class, including both signed Fourier terms. */
  expression(column: CubicE6Class, options?: CubicE6Options): E6CharacterExpression;
}

/** A Jordan family with independent central lift and rational unipotent comparison. */
export interface CubicE6Class extends CubicE6Parameter {
  readonly group: CubicE6Group;
  /** Local label before lifting. At the isolated point use its determinant as j. */
  readonly projected: E6JordanClass;
  readonly classSize: Count;
  readonly centralizerOrder: Count;
  /** Power of z on a simply connected semisimple lift. */
  readonly lift: E6Third;
  /** Translation Δ^k from the fixed origin, or from j times the isolated point. */
  readonly translation?: E6Third;
}

/** Classes and rows of one finite central form at a prime power q. */
export interface CubicE6Catalog {
  readonly field: AdjointE6Field;
  readonly group: CubicE6Group;
  /** Order d of the rational kernel on the simply connected group. */
  readonly centreOrder: 1 | 3;
  /** Regular embedding on the integral lattice of rank seven. */
  readonly embedding: RootDatumCoset;
  readonly order: Count;
  readonly classes: readonly CubicE6Class[];
  readonly characters: readonly CubicE6Character[];
}

function cubicIndex(active: boolean): 1 | 3 {
  if (active) {
    return 3;
  }
  return 1;
}

function makeRow(
  p: CubicE6Parameter,
  group: CubicE6Group,
  row: E6Weight | E6Character,
  label: string,
  degree: Count,
  constituent?: E6Third,
): CubicE6Character {
  const item: CubicE6Character = Object.freeze({
    ...p,
    group,
    label,
    indices: row.indices,
    degree,
    centralExponent: p.residue,
    constituent,
    expression(column: CubicE6Class, options: CubicE6Options = {}): E6CharacterExpression {
      if (!owners.has(column) || column.group !== group || p.domain.field !== column.domain.field) {
        throw new RangeError('Expected an E6 Jordan label from the same group and field branch');
      }
      return cubicValue(item, row, column, options);
    },
  });
  return item;
}

function rows(
  a: AdjointE6Catalog,
  d: E6ClassFamily,
  group: CubicE6Group,
  parts: CubicE6Parameter[],
) {
  const frame = e6Factors(d);
  const rotate = rotation(d, frame, true);
  const index = a.order
    .mul(d.componentOrder)
    .divExact(d.centralizerOrder)
    .shift(d.centralizer.W.N - a.group.W.N);
  const result: CubicE6Character[] = [];
  const seen = new Set<string>();
  for (const { indices, label, degree: parent } of connectedRows(frame, index)) {
    if (group !== 'regular' && seen.has(indices.join())) {
      continue;
    }
    const image = rotate(indices);
    const fixed = image.join() === indices.join();
    seen.add(image.join());
    seen.add(rotate(image).join());
    const split = group !== 'regular' && d.componentOrder === 3 && fixed;
    let degree = parent;
    if (split) {
      degree = new Count(parent.numerator, parent.denominator * 3n);
    }
    const row = connectedWeight(d, indices, frame);
    for (const p of parts) {
      if (split) {
        for (const j of thirds) {
          result.push(makeRow(p, group, row, label, degree, j));
        }
      } else {
        result.push(makeRow(p, group, row, label, degree));
      }
    }
  }
  return result;
}

const owners = new WeakSet<CubicE6Class>();
const siblings = new WeakMap<CubicE6Class, readonly CubicE6Class[]>();

function isSplit(c: E6JordanClass) {
  switch (c.domain.type) {
    case 'E6':
      return active(c.domain.field.characteristic).includes(c.columns[0]);
    case 'A5':
    case 'A1+A5':
      return e6Frame(c).some(
        (f, i) =>
          f.cycle[0].length === 5 && ['6', '33'].includes(f.model.classLabels[c.columns[i]]),
      );
    case 'A1+A2+A2':
    case 'A2+A2':
      return e6Frame(c).every(
        (f, i) => f.cycle[0].length !== 2 || f.model.classLabels[c.columns[i]] === '3',
      );
    case 'A2+A2+A2':
      return e6Frame(c).filter((f, i) => f.model.classLabels[c.columns[i]] === '3').length >= 2;
    default:
      return false;
  }
}

function columns(d: E6ClassFamily, group: CubicE6Group, parts: CubicE6Parameter[]) {
  const result: CubicE6Class[] = [];
  const regular = group === 'regular',
    simple = group === 'simple';
  let N = ONE;
  if (regular) {
    N = q.sub(e6Sign(d.field.form));
  }
  const labels = jordan(d, !simple);
  for (const p of parts) {
    if (!regular && p.residue !== 0) {
      continue;
    }
    for (const c of labels) {
      const split = !regular && isSplit(c);
      // Rotation on the isolated all-regular marks is a nonzero
      // translation exactly when the projected determinant is nonzero.
      const shifted = c.determinant !== undefined && c.determinant !== 0;
      let copies = 1;
      if (simple && d.componentOrder === 3 && c.orbitSize === 1 && !shifted) {
        copies = 3;
      }
      const factor = copies * c.orbitSize * cubicIndex(split);
      const classSize = new Count(
        c.classSize.numerator.mul(d.componentOrder),
        c.classSize.denominator * BigInt(factor),
      );
      const z = rationalValue(c.centralizerOrder);
      const centralizerOrder = new Count(
        z.numerator.mul(factor).mul(N),
        z.denominator * BigInt(d.componentOrder * cubicIndex(simple)),
      );
      let lifts: readonly E6Third[] = [0];
      if (group === 'simply-connected' && d.componentOrder === 1) {
        lifts = thirds;
      }
      for (const lift of lifts) {
        const column = { ...p, group, projected: c, classSize, centralizerOrder, lift };
        if (split && !(simple && shifted)) {
          for (const translation of thirds) {
            result.push(Object.freeze({ ...column, translation }));
          }
        } else {
          result.push(Object.freeze(column));
        }
      }
    }
  }
  if (group === 'simply-connected') {
    for (const c of result) {
      siblings.set(c, result);
    }
  }
  return result;
}

function build(a: AdjointE6Catalog, group: CubicE6Group): CubicE6Catalog {
  const { field } = a;
  const cubic = field.qMod3 === 1 + Number(field.form === 'twisted');
  let embedding: RootDatumCoset;
  if (field.form === 'split') {
    embedding = spets(rootdatum('CE6'));
  } else {
    embedding = rootdatum('2CE6');
  }
  let N = ONE;
  if (group === 'regular') {
    N = q.sub(e6Sign(field.form));
  }
  const order = new Count(a.order.mul(N), cubicIndex(group === 'simple' && cubic));
  const classes: CubicE6Class[] = [],
    characters: CubicE6Character[] = [];
  if (cubic) {
    for (const d of a.classes) {
      const parts = fibres(d, group);
      if (parts.length === 0) {
        continue;
      }
      characters.push(...rows(a, d, group, parts));
      classes.push(...columns(d, group, parts));
    }
  } else {
    const g = adjointE6JordanCatalog(field);
    for (const r of g.characters) {
      characters.push(makeRow(directParameter(r.domain, group), group, r, r.label, r.degree));
    }
    for (const c of g.classes) {
      const z = rationalValue(c.centralizerOrder);
      classes.push(
        Object.freeze({
          ...directParameter(c.domain, group),
          group,
          projected: c,
          classSize: c.classSize,
          centralizerOrder: new Count(z.numerator.mul(N), z.denominator),
          lift: 0,
        }),
      );
    }
  }
  for (const c of classes) {
    owners.add(c);
  }
  return Object.freeze({
    field,
    group,
    order,
    embedding,
    centreOrder: cubicIndex(cubic),
    classes: Object.freeze(classes),
    characters: Object.freeze(characters),
  });
}
const cache = new WeakMap<AdjointE6Catalog, Map<CubicE6Group, CubicE6Catalog>>();
/**
 * Symbolic ordinary characters and rational classes of the simple image,
 * simply connected group or regular embedding in the given field branch.
 * Use each label once per admissible parameter orbit. In the regular group
 * add one cyclic coordinate on each side.
 * @example const g = cubicE6Catalog({ form: 'twisted', qMod3: 2 }, 'simply-connected');
 * g.characters.filter((r) => r.centralExponent === 1).length; // 383
 */
export function cubicE6Catalog(field: AdjointE6Field, group: CubicE6Group): CubicE6Catalog {
  if (group !== 'regular' && group !== 'simple' && group !== 'simply-connected') {
    throw new RangeError('Choose an E6 central form');
  }
  const a = adjointE6Catalog(field);
  let bucket = cache.get(a);
  if (bucket === undefined) {
    bucket = new Map<CubicE6Group, CubicE6Catalog>();
    cache.set(a, bucket);
  }
  let g = bucket.get(group);
  if (g === undefined) {
    g = build(a, group);
    bucket.set(group, g);
  }
  return g;
}

// The component g acts by z^h on the chosen lift. Its defect is
// constant on each connected chart, computed at the affine origin.
function shift(d: E6ClassFamily, index: number) {
  const chart = chartAt(d.charts, index);
  const w = rowTimes(v, d.component!);
  const num = w.reduce(
    (s, x, i) => s + BigInt(x - v[i]) * chart.numerator[i][0].coefficient(0),
    0n,
  );
  const den = chart.denominator.coefficient(0);
  if (num % den !== 0n || (num / den) % 3n === 0n) {
    throw new Error('Expected a nonzero cubic E6 translation');
  }
  return third(Number((num / den) % 3n));
}

/**
 * Multiply a simply connected class by z^power in the selected chart.
 * The return to the chosen semisimple frame can rotate partitions,
 * act by triality or change the isolated all-regular translation.
 * @throws RangeError for any other group or an invalid chart or power.
 */
export function translateE6Class(
  c: CubicE6Class,
  power: number,
  chart: number = c.defaultChart,
): CubicE6Class {
  if (!owners.has(c) || c.group !== 'simply-connected' || !Number.isSafeInteger(power)) {
    throw new RangeError('Translate a simply connected E6 class by an integral power');
  }
  const d = c.projected.domain;
  chartAt(d.charts, chart);
  const family = siblings.get(c);
  const k = third(power);
  if (family === undefined || k === 0) {
    return c;
  }
  if (d.component === undefined) {
    return family.find(
      (t) =>
        t.projected === c.projected &&
        t.translation === c.translation &&
        t.lift === third(c.lift + k),
    )!;
  }
  const j = c.projected.determinant;
  if (j !== undefined && c.translation !== undefined) {
    const delta = third(c.translation - e6Sign(d.field.form) * k * j);
    return family.find((t) => t.projected === c.projected && t.translation === delta)!;
  }
  const move = rotation(d, e6Frame(c.projected));
  // Rotation reads the source at each target factor. The triality
  // permutation instead pushes forward a torus row in the Green matrix.
  let steps = third(-k * shift(d, chart));
  if (d.type === 'D4') {
    steps = third(-steps);
  }
  let cols = c.projected.columns;
  for (let i = 0; i < steps; i++) {
    cols = move(cols);
  }
  return family.find(
    (t) =>
      t.projected.columns.join() === cols.join() &&
      t.translation === c.translation &&
      t.projected.involution?.sign === c.projected.involution?.sign,
  )!;
}
