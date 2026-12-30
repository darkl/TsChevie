import { chart } from '../src/unipotent/class-functions/selection/Tori.js';
import { tripleComparison } from '../src/unipotent/class-functions/selection/transport/E7Triples.js';
import { it, expect } from 'vitest';
import {
  ordinaryCharacterSelector,
  ordinarySelectionGroups,
  oddE7Catalog,
  oddE7Comparison,
  CyclotomicNumber,
  CyclotomicHalfPolynomial as Value,
  Rational,
  q,
  type OrdinarySelection,
  type OrdinaryFamily,
  type OddE7Character,
  type OddE7ClassFamily,
} from '../src/index.js';
import { polynomial, exact } from '../src/unipotent/class-functions/selection/Exact.js';

function reload<T>(x: T) {
  const copy: unknown = JSON.parse(JSON.stringify(x));
  expect(copy).toStrictEqual(x);
  return copy as T;
}

it('lists every odd E₇ residue and all four forms independently of the even branches', () => {
  const odd = ordinarySelectionGroups().filter(
    (c) => c.group.kind === 'e7' && c.group.characteristic === 0,
  );
  expect(odd).toHaveLength(24);
  for (const entry of odd) {
    const group = entry.group;
    if (group.kind !== 'e7' || group.characteristic !== 0) {
      throw new Error('Expected an odd branch');
    }
    const p = ordinaryCharacterSelector(reload(group));
    if (group.qMod12 % 3 === 0) {
      expect(p.field).toMatchObject({ characteristic: 3 });
    }
    expect(p.field).toMatchObject({ residues: [{ modulus: 12, residue: group.qMod12 }] });
  }
  const stale = { kind: 'e7', isogeny: 'simple', characteristic: 0, qMod12: 3, qMod3: 0 } as const;
  expect(() => ordinaryCharacterSelector(stale)).toThrow(/qMod3|residue/);
});

function picker(form: OddE7Character['form'], qMod12: 3 | 5) {
  const g = oddE7Catalog({ form, qMod12 });
  const p = ordinaryCharacterSelector({ kind: 'e7', isogeny: form, characteristic: 0, qMod12 });
  function row(test: (r: OddE7Character) => boolean) {
    const offset = g.characters.findIndex(test);
    expect(offset).toBeGreaterThanOrEqual(0);
    const r = g.characters[offset];
    const item = p.characters({ offset, limit: 1 }).items[0];
    expect(item.degree).toEqual(polynomial(r.degree));
    expect(item.multiplicity).toEqual(polynomial(r.multiplicity));
    return { item, r };
  }
  function column(test: (c: OddE7ClassFamily) => boolean) {
    const offset = g.classes.findIndex(test);
    expect(offset).toBeGreaterThanOrEqual(0);
    const c = g.classes[offset];
    const item = p.classes({ offset, limit: 1 }).items[0];
    expect(item.centralizerOrder).toEqual(polynomial(c.centralizerOrder));
    expect(item.multiplicity).toEqual(polynomial(c.multiplicity));
    return { item, c };
  }
  return { p, row, column };
}

function pair(row: OrdinaryFamily, column: OrdinaryFamily): OrdinarySelection {
  return { characterId: row.id, classId: column.id, characterChart: 0, classChart: 0 };
}

it('retains the scalar lift and the half denominator on the regular embedding', () => {
  const { p, row, column } = picker('regular', 5);
  const r = row((r) => r.domain.type === 'E7' && r.label === 'χ1');
  const c = column((c) => c.domain.type === 'E7' && c.column().columns[0] === 0);
  const s = pair(r.item, c.item);
  for (const f of [r.item, c.item]) {
    const page = p.points(f.id, 5);
    expect(page.items.map((x) => x.parameters.values)).toEqual([['0'], ['2'], ['4'], ['6']]);
    expect(String(page.items.length)).toBe(p.multiplicity(f.id, 5));
    for (const x of page.items) {
      expect(p.replay(x.key)).toEqual(x);
    }
    expect(() => p.fromParameters(f.id, 5, { values: [1], chart: 0 })).toThrow(/scalar|defect/);
  }
  const e = reload(p.expression(s));
  expect(e.character.inputs).toEqual([
    { kind: 'residue', name: 'b', modulus: polynomial(q.sub(1).mul(2)) },
  ]);
  expect(e.column.inputs[0].name).toBe('m');
  expect(e.column.domain).toMatchObject({
    kind: 'exceptional-centre',
    quadratic: { scalarPeriod: 2, liftOnly: false },
  });
  expect(p.specialize(s, { fieldSize: 5, character: [2], classCoordinates: [2] }).a).toEqual(
    CyclotomicNumber.of(-1).toJSON(),
  );
  expect(() => p.specialize(s, { fieldSize: 5, character: [1], classCoordinates: [2] })).toThrow(
    /defect/,
  );
  expect(() => p.specialize(s, { fieldSize: 3, character: [2], classCoordinates: [2] })).toThrow();
}, 120000);

// Theorem 9.1 separates the two affine scalar lifts and the diagonal bit.
it('selects the ordered cubic and S₃ fibres including characteristic three', () => {
  for (const qMod12 of [3, 5] as const) {
    const { p, row, column } = picker('simply-connected', qMod12);
    const { item, r } = row(
      (r) =>
        r.domain.type === 'E6' &&
        r.constituent === 1 &&
        r.indices[0] === 2 &&
        r.domain.centralizer.phi[0] === 0,
    );
    expect(item.marks).toMatchObject([{ kind: 'e7-row', indices: [2], constituent: 1 }]);
    const b = r.domain.defect(qMod12);
    const rows = p.points(item.id, qMod12);
    expect(rows.items.map((x) => x.parameters.values)).toEqual([[String(b)]]);
    expect(p.replay(rows.items[0].key)).toEqual(rows.items[0]);
    for (const lift of [0, 1] as const) {
      const label = { qMod12, delta: 1, slot: 3 } as const;
      const target = column(
        (c) => c.lift === lift && c.column().domain.type === 'E7' && c.column().columns[0] === 44,
      );
      const s = pair(item, target.item);
      const expected = oddE7Comparison(label, { fibre: 'E7(a5)', order: 2, lift });
      expect(p.expression(s).value).toMatchObject({
        kind: 'generic',
        terms: { items: [{ coefficient: polynomial(expected.plus) }] },
      });
      expect(p.specialize(s, { fieldSize: qMod12, character: [b], classCoordinates: [0] })).toEqual(
        exact(expected.plus.evaluate(qMod12)),
      );
      const inverted = { ...s, e7: { gaussSign: -1 as const } };
      expect(p.expression(inverted).value).toMatchObject({
        terms: { items: [{ coefficient: polynomial(expected.minus) }] },
      });
      const regular = column(
        (c) => c.lift === lift && c.column().regularSix && c.column().cubic === 1,
      );
      const u = pair(item, regular.item);
      expect(regular.item.marks).toMatchObject([
        { kind: 'e7-column', lift, reference: { cubic: 1, regularSix: true } },
      ]);
      const pairValue = oddE7Comparison(label, { fibre: 'regular-six', cubic: 1, lift });
      expect(p.expression(u).value).toMatchObject({
        terms: { items: [{ coefficient: polynomial(pairValue.plus) }] },
      });
    }
  }
}, 180000);

// Use an explicit finite C₄ with inversion, computing both possible
// comparisons independently of the E₇ catalogue.
it('selects the simple-image column intrinsically and checks a supplied Lang comparison', () => {
  for (const qMod12 of [3, 5] as const) {
    const { p, row, column } = picker('simple', qMod12);
    const { item, r } = row((r) => r.domain.type === 'E7' && r.label === 'χ1');
    const { item: target, c } = column((c) => c.origin?.coxeter === 0 && c.lift === 1);
    const s = pair(item, target);
    const bit = qMod12 === 3 ? 1 : 0;
    expect(target.marks).toMatchObject([
      {
        kind: 'e7-column',
        reference: { coxeter: bit, primitiveSector: 1 },
        translation: { origin: { coxeter: 0 }, bit },
      },
    ]);
    expect(p.nextComparison(s)).toBeNull();
    const value = p.expression(reload(s)).value;
    if (value.kind !== 'generic') {
      throw new Error('Expected affine terms');
    }
    const expected = Array.from(r.expression(c.column(), { lift: c.lift }).terms, (t) =>
      polynomial(t.coefficient),
    );
    expect(value.terms.items.map((t) => t.coefficient)).toEqual(expected);
    const r4 = [1, 2, 3, 0],
      one = [0, 1, 2, 3];
    const lang = {
      generators: [r4],
      central: [2, 3, 0, 1],
      transporter: [0, 3, 2, 1],
      frobenius: one,
      cocycle: bit === 1 ? r4 : one,
    };
    expect(p.expression({ ...s, e7: { lang } }).value).toEqual(value);
    expect(p.expression({ ...s, e7: { answers: { translation: bit } } }).value).toEqual(value);
    expect(() =>
      p.expression({ ...s, e7: { lang: { ...lang, cocycle: bit === 1 ? one : r4 } } }),
    ).toThrow(/translation/);
    expect(() => p.expression({ ...s, e7: { answers: { translation: 1 - bit } } })).toThrow(
      /translation/,
    );
    expect(() => p.expression({ ...s, e7: { answers: { translation: 2 } } })).toThrow(/Invalid/);
  }
}, 180000);

it('uses the Coxeter index, central action and diagonal lift together on the simple image', () => {
  for (const qMod12 of [3, 5] as const) {
    const { p, row, column } = picker('simple', qMod12);
    const r = row((r) => r.label === '32111' && r.constituent === 1);
    for (const j of [0, 1, 2, 3]) {
      const supported = j % 2 === Number(qMod12 === 3);
      const sign = j < 2 ? 1 : -1;
      for (const lift of [0, 1] as const) {
        if (!supported && lift === 1) {
          continue;
        }
        const target = column((c) => c.column().coxeter === j && c.lift === lift);
        expect(target.item.marks).toMatchObject([
          { reference: { coxeter: j, primitiveSigns: { lifting: sign } } },
        ]);
        const s = pair(r.item, target.item);
        expect(p.nextComparison(s)).toBeNull();
        const entry = p.specialize(s, { fieldSize: qMod12, character: [0], classCoordinates: [0] });
        expect(entry).toEqual(
          exact(new Value([Number(supported) * sign * (-1) ** lift], 3).evaluate(qMod12)),
        );
      }
    }
  }
}, 180000);

it('keeps the two primitive transports separate from the relative triple comparison', () => {
  const { p, row, column } = picker('simply-connected', 5);
  const primitive = row(
    (r) =>
      r.constituent === 1 &&
      r.domain.type === 'E6' &&
      r.label === 'χ22' &&
      r.domain.centralizer.phi[0] === 0,
  );
  const { item, c } = column((c) => c.column().halfSpin === 'both' && c.lift === 0);
  const selection = pair(primitive.item, item);
  const oppositeSector = column(
    (x) => x.column().halfSpin === 'both' && x.column().quadratic === -1 && x.lift === 0,
  );
  const negativeSector = pair(primitive.item, oppositeSector.item);
  const partial = { 'lifting.negative': -1, 'lifting.spinor': 1 };
  expect(p.nextComparison({ ...negativeSector, e7: { answers: partial } })).toMatchObject({
    id: 'lifting.lift',
  });
  expect(() =>
    p.expression({ ...negativeSector, e7: { answers: { ...partial, 'lifting.lift': -1 } } }),
  ).toThrow(/lifting transport/);
  expect(
    p.nextComparison({ ...negativeSector, e7: { answers: { ...partial, 'lifting.lift': 1 } } }),
  ).toBeNull();
  expect(item.marks).toMatchObject([
    { reference: { primitiveSector: 1, primitiveSigns: { lifting: 1, nonlifting: -1 } } },
  ]);
  expect(p.nextComparison(selection)).toBeNull();
  const marked = {
    ...selection,
    e7: { answers: { 'lifting.positive': 1, 'lifting.spinor': 1, 'nonlifting.spinor': -1 } },
  };
  expect(
    p.nextComparison({ ...selection, e7: { answers: { 'lifting.positive': 1 } } }),
  ).toMatchObject({ id: 'lifting.spinor' });
  const value = p.expression(selection, { limit: 2 }).value;
  expect(p.expression(marked, { limit: 2 }).value).toEqual(value);
  expect(() => p.expression({ ...selection, e7: { answers: { 'nonlifting.spinor': 1 } } })).toThrow(
    /nonlifting/,
  );
  expect(() =>
    p.expression({
      ...selection,
      e7: { answers: { ...marked.e7.answers, tripleComparison: 1 } },
    }),
  ).toThrow(/Unused E₇ comparison tripleComparison/);
  // Two (5,1) Cayley bases, with unit primitive forms. Compare the
  // two Clifford products in the same proper frame on each D₆ return.
  const six = Array.from({ length: 6 }, (_, i) => i);
  const gram = six.map((i) => six.map((j) => Number(i + j === 4 || i + j === 10) * (-1) ** i));
  const cayley = six.map((i) => six.map((j) => Number(i === j + 1 && i < 5)));
  const positive = {
    fieldSize: 5,
    gram: gram.map((r, i) => r.map((x, j) => (i === 5 && j === 5 ? 1 : x))),
    cayley,
  };
  const identity = Array.from({ length: 12 }, (_, i) =>
    Array.from({ length: 12 }, (_, j) => Number(i === j)),
  );
  const word = { vectors: identity.slice(0, 6) };
  const transporter = {
    fieldSize: 5,
    gram: identity,
    matrix: identity,
    reference: word,
    actual: word,
  };
  // A quarter-turn on the final two unit vectors has spinor norm
  // 2 modulo squares. It fixes each vector of the Clifford word.
  const rotation = identity.map((r, i) =>
    r.map((x, j) => (i < 10 ? x : Number(i === 10 && j === 11) - Number(i === 11 && j === 10))),
  );
  const transports = {
    fieldSize: 5,
    lifting: { positive, negative: positive, transporter },
    nonlifting: { transporter: { ...transporter, matrix: rotation } },
  };
  const derived = { ...selection, e7: { transports } };
  expect(p.nextComparison(derived)).toBeNull();
  expect(p.expression(derived, { limit: 2 }).value).toEqual(value);
  expect(() =>
    p.expression({ ...selection, e7: { transports: { ...transports, fieldSize: 7 } } }),
  ).toThrow(/field/);

  if (value.kind !== 'generic') {
    throw new Error('Expected affine terms');
  }
  // The two primitive terms precede the parent sum. Compare the full
  // signed difference without expanding that sum.
  const native = primitive.r.expression(c.column(), {
    projection: 'difference',
    lift: 0,
    halfSpin: {
      lifting: { positive: 1, negative: 1, spinor: 1, lift: 1 },
      nonlifting: { primitive: -1, spinor: -1, lift: 1 },
    },
  });
  expect(value.terms.nextOffset).toBe(2);
  expect(value.terms.items).toEqual(
    Array.from(native.terms, (t) => ({
      coefficient: polynomial(t.coefficient.scale(new Rational(1, 2))),
      phase: { kind: 'affine', ...chart(t.theta) },
    })),
  );
  const explicit = {
    ...selection,
    e7: { answers: { ...marked.e7.answers, 'nonlifting.primitive': -1 } },
  };
  expect(p.expression(explicit, { limit: 2 }).value).toEqual(value);
  expect(() =>
    p.expression({
      ...selection,
      e7: { answers: { ...marked.e7.answers, 'nonlifting.primitive': 1 } },
    }),
  ).toThrow(/sector/);

  const folded = row(
    (r) =>
      r.constituent === 1 && r.domain.type === 'T' && r.domain.centralizer.twistWord.length === 0,
  );
  const target = column(
    (c) => c.column().domain.type === 'A1+D6' && c.column().label === '(11,1),2+',
  );
  const s = pair(folded.item, target.item);
  const opposite = column(
    (c) => c.column().domain === target.c.column().domain && c.column().label === '(11,1),2-',
  );
  const minus = pair(folded.item, opposite.item);
  expect(p.nextComparison(s)).toBeNull();
  expect(p.nextComparison(minus)).toBeNull();
  expect(() => p.expression({ ...s, e7: marked.e7 })).toThrow(/comparison/);
  const terms = (sign: 1 | -1) => p.expression(sign === 1 ? s : minus, { limit: 15 }).value;
  expect(
    p.expression({ ...s, e7: { answers: { tripleComparison: 1 } } }, { limit: 15 }).value,
  ).toEqual(terms(1));
  expect(() => p.expression({ ...s, e7: { answers: { tripleComparison: -1 } } })).toThrow(
    /quadratic mark/,
  );
  expect(terms(1)).not.toEqual(terms(-1));
  expect(reload(target.item.marks)).toMatchObject([
    {
      kind: 'e7-column',
      reference: {
        triples: target.c.column().triples,
        tripleComparison: 1,
        tripleFactors: [
          [
            { kind: 'vector', dimension: 12 },
            { kind: 'linear', dimension: 2 },
          ],
          [{ kind: 'half-spin', dimension: 12, sumFork: false }],
        ],
      },
    },
  ]);
  const hyperbolic = identity.slice().reverse();
  const plane = (x: number) => ({
    fieldSize: 5,
    matrix: [
      [x, 0],
      [0, 1],
    ],
  });
  const so = { fieldSize: 5, gram: hyperbolic, matrix: identity };
  const diag = [2, ...Array<number>(10).fill(1), 3];
  const moved = { ...so, matrix: identity.map((row, i) => row.map((v) => diag[i] * v)) };
  // An SO transporter acts trivially on the vector system, by its
  // spinor norm on either half-spin system.
  const local = (x: number) => ({
    ...(x === 1 ? minus : s),
    e7: { transports: { fieldSize: 5, triples: [[moved, plane(x)], [moved]] as const } },
  });
  expect(p.nextComparison(local(1))).toBeNull();
  expect(() => p.expression({ ...s, e7: local(1).e7 })).toThrow(/quadratic mark/);
  expect(p.expression(local(1), { limit: 15 }).value).toEqual(terms(-1));
  expect(p.expression(local(2), { limit: 15 }).value).toEqual(terms(1));
  // F₄ has order 1152. The two stabilizers B₄ and B₃ × A₁ give
  // 3 and 12 positions respectively, each carrying half a Gauss cube.
  const negative = p.expression(local(1), { limit: 15 }).value;
  if (negative.kind !== 'generic') {
    throw new Error('Expected one sign branch');
  }
  expect(negative.terms.items.map((t) => t.coefficient)).toEqual(
    Array.from({ length: 15 }, (_, i) =>
      polynomial(new Value([new Rational(i < 3 ? 1 : -1, 2)], 1.5)),
    ),
  );
  expect(() =>
    p.expression({ ...s, e7: { transports: { fieldSize: 5, triples: [[so], [moved]] } } }),
  ).toThrow(/factor/);
  const u = (t: number) => ({
    unipotent: [
      [1, t],
      [0, 1],
    ],
  });
  const origin = (t: number) => ({ fieldSize: 5, reference: u(1), actual: u(t) });
  const one = { planes: [origin(1), origin(1), origin(1)] };
  const two = { planes: [origin(2), origin(1), origin(1)] };
  const regular = { ...minus, e7: { transports: { fieldSize: 5, triples: [one, two] as const } } };
  expect(p.expression(regular, { limit: 15 }).value).toEqual(terms(-1));
  const scale = [2, ...Array<number>(9).fill(1), 3, 1];
  const eleven = identity.map((row, i) => row.map((_, j) => Number(i === j + 1 && i <= 10)));
  const jordan = {
    fieldSize: 5,
    gram: identity.map((row, i) =>
      row.map((_, j) => Number(i + j === 10) * (-1) ** i + Number(i === 11 && j === 11)),
    ),
    reference: { cayley: eleven },
    actual: {
      cayley: eleven.map((row, i) => row.map((x, j) => x * scale[i] * (scale[10 - j] ?? 1))),
    },
  };
  const matrices = {
    ...minus,
    e7: { transports: { fieldSize: 5, triples: [[jordan, origin(1)], [jordan]] as const } },
  };
  expect(p.expression(matrices, { limit: 15 }).value).toEqual(terms(-1));
  const shorter = column((x) => x.column().domain.type === 'A1+D6' && x.column().label === '75,2-');
  expect(() => p.expression({ ...regular, classId: shorter.item.id })).toThrow(/regular/);
  expect(() => p.expression({ ...matrices, classId: shorter.item.id })).toThrow(/partition/);
  expect(p.expression({ ...local(1), classId: shorter.item.id }, { limit: 1 }).value.kind).toBe(
    'generic',
  );
  // One F₂₅ factor for a swapped pair. Multiplication by i with
  // i²=2 has determinant −2, nonsquare over F₅.
  const swapped = column((x) => {
    const y = x.column();
    return (
      y.domain.type === 'A1+A1+A1+A1+A1' &&
      y.triples.length === 2 &&
      y.domain.centralizer.phi[1] === 4
    );
  });
  const doubled = {
    fieldSize: 25,
    reference: {
      cayley: [
        [0, 0, 1, 0],
        [0, 0, 0, 1],
        [0, 0, 0, 0],
        [0, 0, 0, 0],
      ],
    },
    actual: {
      cayley: [
        [0, 0, 0, 2],
        [0, 0, 1, 0],
        [0, 0, 0, 0],
        [0, 0, 0, 0],
      ],
    },
  };
  const projected = { planes: [origin(1), doubled] };
  expect(tripleComparison(swapped.c.column(), [projected, projected], 5n)).toBe(1);
  expect(
    tripleComparison(swapped.c.column(), [projected, { planes: [origin(2), doubled] }], 5n),
  ).toBe(-1);
  expect(() =>
    p.expression({ ...s, e7: { transports: { fieldSize: 5, triples: [one, { planes: [] }] } } }),
  ).toThrow(/cycle/);
}, 120000);

it('imposes the adjoint scalar kernel and checks projected coordinates even on a trivial row', () => {
  const { p, row, column } = picker('adjoint', 5);
  const r = row((t) => t.domain.type === 'E7' && t.label === 'χ1');
  const c = column((t) => t.domain.type === 'E7' && t.column().columns[0] === 0);
  const s = pair(r.item, c.item);
  expect(r.item.domain).toMatchObject({ quadratic: { liftOnly: true, trivialSimilitude: true } });
  expect(() => p.specialize(s, { fieldSize: 5, character: [2], classCoordinates: [0] })).toThrow(
    /central character/,
  );
  expect(p.specialize(s, { fieldSize: 5, character: [0], classCoordinates: [0] }).a).toEqual(
    CyclotomicNumber.of(1).toJSON(),
  );
  expect(() => p.expression({ ...s, e7: { answers: { translation: 0 } } })).toThrow(/Unused/);
}, 120000);
