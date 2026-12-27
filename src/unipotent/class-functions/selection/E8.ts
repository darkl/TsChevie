import { springerMarks } from '../irreducible/e8/Marks.js';
import { oddPrime } from '../irreducible/e8/odd/Fields.js';
import type { EvenE8Green } from '../irreducible/e8/Green.js';
import {
  cyclic,
  jordan,
  rows,
  type EvenE8Character,
  type EvenE8Class,
} from '../irreducible/e8/Catalog.js';
import {
  domainPairs,
  type EvenE8Branch,
  type EvenE8Domain,
  type EvenE8Series,
  type EvenE8ClassFamily,
} from '../irreducible/e8/Domains.js';
import { evenE8Green } from '../irreducible/e8/Green.js';
import { evenE8Character } from '../irreducible/e8/Values.js';
import { marks, type OddE8Class } from '../irreducible/e8/odd/Catalog.js';
import { oddE8Green, type OddE8Field } from '../irreducible/e8/odd/Green.js';
import { oddE8Character } from '../irreducible/e8/odd/Values.js';
import { polynomial } from './Exact.js';
import { selector } from './Selection.js';
import { chart, matrix, rationalMatrix, torus } from './Tori.js';
import type { OrdinaryGroup, OrdinaryMark } from './Types.js';

type Branch = EvenE8Branch | OddE8Field;
type E8 = Extract<OrdinaryGroup, { kind: 'e8' }>;

function components(
  column: Pick<OddE8Class, 'quadratic' | 'cubic' | 'quartic' | 'quintic' | 'sixth'>,
): OrdinaryMark[] {
  const result: OrdinaryMark[] = [];
  function add(order: number, exponent?: number) {
    if (exponent !== undefined) {
      result.push({ kind: 'component', order, exponent });
    }
  }
  if ('quadratic' in column) {
    add(2, Number(column.quadratic === -1));
  }
  add(3, column.cubic);
  if ('quartic' in column) {
    add(4, column.quartic);
  }
  add(5, column.quintic);
  if ('sixth' in column) {
    add(6, column.sixth);
  }
  return result;
}

function affine(d: EvenE8Domain<Branch>) {
  let prefix = 'j';
  if (d.side === 'character') {
    prefix = 'k';
  }
  const inputs = Array.from({ length: d.dimension }, (_, i) => ({
    kind: 'lattice' as const,
    name: prefix + (i + 1),
  }));
  const domain = {
    kind: 'affine' as const,
    centralizerType: d.type,
    record: d.record,
    relations: matrix(d.relations),
    exclusions: rationalMatrix(d.exclusions),
    charts: d.charts.map(chart),
    normalizerOrder: d.normalizerOrder,
  };
  function* actions() {
    for (const action of d.actions()) {
      yield rationalMatrix(action);
    }
  }
  return { series: d.id, inputs, multiplicity: polynomial(d.multiplicity), domain, actions };
}

// Cache one chamber at a time as either cursor reaches it. Root-system incidence
// counts are shared by a field branch. These pages never expand the whole product.
function catalogs<F extends Branch>(
  group: E8,
  field: F,
  characters: (domain: EvenE8Series<F>) => readonly EvenE8Character<F>[],
  classes: (domain: EvenE8ClassFamily<F>) => readonly EvenE8Class<F>[],
) {
  const stream = domainPairs(field);
  const cache: { column: EvenE8ClassFamily<F>; row: EvenE8Series<F> }[] = [];
  function* chambers() {
    for (let i = 0; ; i++) {
      if (i === cache.length) {
        const item = stream.next();
        if (item.done === true) {
          return;
        }
        cache.push(item.value);
      }
      yield cache[i];
    }
  }
  function* rowEntries() {
    for (const { row } of chambers()) {
      const family = affine(row);
      for (const native of characters(row)) {
        yield {
          ...family,
          native,
          label: native.label,
          ...(row.record !== 1 && { degree: polynomial(native.degree) }),
        };
      }
    }
  }
  function* columnEntries() {
    for (const { column } of chambers()) {
      const family = affine(column);
      for (const native of classes(column)) {
        yield {
          ...family,
          native,
          label: native.label,
          marks: components(native),
          ...(column.record !== 1 && { centralizerOrder: polynomial(native.centralizerOrder) }),
        };
      }
    }
  }
  return selector(
    group,
    rowEntries,
    columnEntries,
    (r, c, { characterChart = 0, classChart = 0 }) =>
      torus(r.degree, r.expression(c, { characterChart, classChart }), 'affine'),
  );
}

// Springer labels and the ordinary Fourier order suffice to browse the identity series.
function source(field: Branch, green: () => EvenE8Green) {
  let prime: Parameters<typeof springerMarks>[0] = 2;
  if ('qMod60' in field) {
    prime = oddPrime(field);
  }
  return {
    marks: springerMarks(prime).marks,
    get values(): EvenE8Green['values'] {
      return green().values;
    },
    get classSizes(): EvenE8Green['classSizes'] {
      return green().classSizes;
    },
  };
}

export function e8(group: E8) {
  if ('qMod60' in group) {
    if ('qMod15' in group) {
      throw new RangeError('Select just one E₈ field branch');
    }
    const field = Object.freeze({ qMod60: group.qMod60 });
    const g = source(field, () => oddE8Green(field));
    return catalogs(
      group,
      field,
      (d) => rows(d, g, oddE8Character),
      (d) => jordan(d, g, (names, columns) => marks(d, names, columns)),
    );
  }
  const field = Object.freeze({ qMod15: group.qMod15 });
  const g = source(field, () => evenE8Green({ qMod3: (field.qMod15 % 3) as 1 | 2 }));
  return catalogs(
    group,
    field,
    (d) => rows(d, g, evenE8Character),
    (d) => jordan(d, g, (names) => cyclic(d.record, names)),
  );
}
