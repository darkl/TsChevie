import { expect, it } from 'vitest';
import * as api from '../src/index.js';
import { readFixture, requiredFixture } from './fixtures/FixtureIO.ts';
import { polynomial as greenPolynomial } from './fixtures/verify-spin-values.ts';
import { polynomial } from '../src/unipotent/class-functions/selection/Exact.js';

const {
  ordinaryCharacterSelector,
  CyclotomicNumber,
  q,
  Rational,
  CyclotomicHalfPolynomial: Polynomial,
} = api;
const frame = { dimension: 8, form: 'split', qMod8: 3 } as const;

// The two proper ends use disjoint orientations. On the odd end the
// substitution a₀ = x + c and the exponent −k/2 on μ cancel 2c=μ.
it('opens one central sector and coset directly and cancels the dependent scalar', () => {
  const p = ordinaryCharacterSelector({
    ...frame,
    kind: 'half-spin',
    quotient: 0,
    volume: 1,
    coveringSign: 1,
  });
  const columns = p.classes({ limit: 2400 }).items;
  const rows = p.characters({ limit: 2400 }).items;
  expect(columns.every((c) => c.marks.some((m) => m.kind === 'nonlifting'))).toBe(true);
  expect(
    rows.every((r) => r.marks.some((m) => m.kind === 'clifford' && m.coveringSign === 1)),
  ).toBe(true);
  function regular(f: api.OrdinaryFamily) {
    const s = f.domain;
    return (
      s.kind === 'four-sets' &&
      s.slots[0]?.degree === 4 &&
      s.slots[0].sign === 1 &&
      !s.slots[0].exchanged
    );
  }
  const c = columns.find(regular)!;
  const odd = rows.filter(
    (r) =>
      regular(r) && r.marks.some((m) => m.kind === 'restriction' && m.row.orientation === 'odd'),
  );
  expect(odd).toHaveLength(2);
  const expected = [1, 3, 9, 27].reduce((sum, k) => {
    const z = CyclotomicNumber.rootOfUnity(40, k);
    return sum.sub(z).sub(z.conjugate());
  }, CyclotomicNumber.of(0));
  for (const [i, r] of odd.entries()) {
    const pair = { characterId: r.id, classId: c.id };
    const { value } = p.expression(pair);
    if (value.kind !== 'cases') {
      throw new Error('Expected both proper ends');
    }
    expect(value.branches.map((b) => b.terms.items.length)).toEqual([0, 8]);
    const t = value.branches[1].terms.items[0];
    expect(t.phase).toMatchObject({
      kind: 'spin',
      powers: [
        { argument: { name: 'a0' }, coordinate: 0, exponent: polynomial(new Polynomial([1])) },
        {
          argument: { name: 'mu' },
          coordinate: 0,
          exponent: polynomial(new Polynomial([new Rational(-1, 2)])),
        },
      ],
    });
    const x = { fieldSize: 3, character: [2], classCoordinates: [1] };
    expect(p.specialize(pair, x).a).toEqual(expected.mul((-1) ** i).toJSON());
    expect(() => p.specialize(pair, { ...x, character: [1] })).toThrow();
  }
});

function first(
  page: api.OrdinaryCharacterSelector['classes'],
  test: (f: api.OrdinaryFamily) => boolean,
) {
  let offset = 0;
  for (;;) {
    const { items, nextOffset } = page({ offset, limit: 256 });
    const f = items.find(test);
    if (f) {
      return f;
    }
    if (nextOffset === null) {
      throw new Error('Missing marked family');
    }
    offset = nextOffset;
  }
}

it('serializes the four primitive chain tests and replays the selected subgroup comparison', () => {
  const p = ordinaryCharacterSelector({
    kind: 'omega',
    dimension: 11,
    form: 'split',
    sector: 'split',
    qMod8: 1,
  });
  const r = first(p.characters, (r) =>
    r.marks.some(
      (m) =>
        m.kind === 'packet' &&
        m.label.symbol.join('|') === '0,1,2|' &&
        m.label.exceptional?.join() === '1',
    ),
  );
  const c = first(
    p.classes,
    (c) =>
      c.marks.some(
        (m) =>
          m.kind === 'cayley' &&
          m.eigenvalue === -1 &&
          m.partition.join() === '7,3' &&
          m.signs.join() === '1,1',
      ) && c.marks.some((m) => m.kind === 'lift' && m.spinor === 1),
  );
  const answers: Record<string, number | string> = {};
  const selection = { characterId: r.id, classId: c.id, spin: { transport: 1 as const, answers } };
  const requests: string[] = [];
  for (let i = 0; i < 12; i++) {
    const request = p.nextComparison(selection);
    if (!request) {
      break;
    }
    requests.push(request.kind);
    expect(request.kind).not.toBe('subgroup-column');
    answers[request.id] = 1;
  }
  expect(requests.filter((x) => x === 'subgroup-spinor')).toHaveLength(4);
  const { value } = p.expression(selection);
  if (value.kind !== 'generic') {
    throw new Error('Expected one branch');
  }
  const test = value.terms.items.flatMap((t) =>
    t.phase.kind === 'spin' ? (t.phase.primitive?.tests ?? []) : [],
  )[0];
  if (test.kind !== 'chain') {
    throw new Error('Expected the chain subgroup');
  }
  expect(test.entries.map((e) => e.eigenvalues)).toEqual([
    [1, 1, 1],
    [-1, 1, -1],
    [1, -1, -1],
    [-1, -1, 1],
  ]);
  expect(test.entries.filter((e) => e.leading.terms.length > 0).map((e) => e.leading)).toEqual([
    polynomial(new Polynomial([1], 3.5)),
  ]);
  expect(p.specialize(selection, { fieldSize: 9 }).a.coefficients).toEqual(['-1116']);
  expect(() =>
    p.expression({ ...selection, spin: { ...selection.spin, answers: { ...answers, extra: 1 } } }),
  ).toThrow(/unexpected comparison/i);
}, 45000);

it('keeps both D6 determinant cuts independent of the lifting obstruction and the extension', () => {
  const p = ordinaryCharacterSelector({
    kind: 'half-spin',
    quotient: 1,
    coveringSign: 1,
    volume: 1,
    qMod8: 1,
    dimension: 12,
    form: 'split',
    sector: 'split',
  });
  const r = first(p.characters, (r) => {
    if (r.domain.kind !== 'four-sets') {
      return false;
    }
    const [slot] = r.domain.slots;
    return (
      slot?.degree === 1 &&
      slot.sign === 1 &&
      !slot.exchanged &&
      r.marks.some((m) => m.kind === 'packet' && m.label.symbol.join('|') === '1|1') &&
      r.marks.some(
        (m) => m.kind === 'clifford' && m.label.kind === 'extension' && m.label.sign === 1,
      )
    );
  });
  const c = first(p.classes, (c) => {
    if (c.domain.kind !== 'four-sets' || !c.domain.nonlifting) {
      return false;
    }
    const [slot] = c.domain.slots;
    return slot?.degree === 1 && slot.sign === 1 && slot.exchanged && slot.first.join() === '6';
  });
  const values = [];
  for (const cut of [1, -1]) {
    const answers: Record<string, number> = {};
    const s = { characterId: r.id, classId: c.id, spin: { transport: 1 as const, answers } };
    for (let index = 0; index < 2; index++) {
      const request = p.nextComparison(s)!;
      expect(request.kind).toBe('determinant-cut');
      answers[request.id] = cut;
    }
    expect(Object.keys(answers)).toHaveLength(2);
    // F₉ = F₃[i]. Multiplication by 1+i in one coordinate has
    // nonsquare determinant over F₉. The return here is GL₂(9).
    const matrix = Array.from({ length: 4 }, (_, i) =>
      Array.from({ length: 4 }, (_, j) => Number(i === j)),
    );
    if (cut === -1) {
      matrix[0][1] = -1;
      matrix[1][0] = 1;
    }
    const geometric = (fieldSize: number, gram?: number[][]) => ({
      ...s,
      spin: {
        transport: 1 as const,
        geometry: Object.fromEntries(
          Object.keys(answers).map((id) => [id, { fieldSize, matrix, ...(gram && { gram }) }]),
        ),
      },
    });
    expect(p.expression(geometric(9)).value).toEqual(p.expression(s).value);
    const cayley = matrix.map((row, i) => row.map((_, j) => Number(j === i + 2)));
    const actual = matrix.map((row, i) =>
      row.map((_, j) => Number(j >= 2 && i < 2) * (row[j - 2] ?? 0)),
    );
    const jordan = { fieldSize: 9, reference: { cayley }, actual: { cayley: actual } };
    const geometry = Object.fromEntries(Object.keys(answers).map((id) => [id, jordan]));
    expect(p.expression({ ...s, spin: { transport: 1, geometry } }).value).toEqual(
      p.expression(s).value,
    );
    expect(() => p.expression(geometric(3))).toThrow(/field/);
    expect(() => p.expression(geometric(9, matrix))).toThrow(/linear/);
    expect(() =>
      p.specialize(geometric(9), { fieldSize: 17, character: [1], classCoordinates: [0] }),
    ).toThrow(/field/);
    const { value } = p.expression(s, { limit: 1024 });
    let terms: readonly api.OrdinaryTerm[];
    if (value.kind === 'cases') {
      terms = value.branches.flatMap((b) => b.terms.items);
    } else {
      terms = value.terms.items;
    }
    expect(
      terms.some(
        (t) =>
          t.phase.kind === 'half-spin' && t.phase.pairing.some((x) => x.point.kind === 'shift'),
      ),
    ).toBe(true);
    values.push(p.specialize(s, { fieldSize: 9, character: [1], classCoordinates: [0] }).a);
  }
  expect(values).toEqual([
    { order: 8, coefficients: ['0', '-13', '0', '13'] },
    { order: 8, coefficients: ['0', '14', '0', '-14'] },
  ]);
}, 45000);

// CTblLib O8+(3), rows 68–71. The two regular supports switch
// under the Cayley mark. This does not pick an external triality numbering.
it('orders all four graph rows by the two disjoint marked supports', () => {
  const p = ordinaryCharacterSelector({ ...frame, kind: 'omega', sector: 'split' });
  const rows = p
    .characters({ limit: 1000 })
    .items.filter((r) =>
      r.marks.some((m) => m.kind === 'packet' && m.label.symbol.join('|') === '2|0'),
    );
  expect(rows).toHaveLength(4);
  const columns = p
    .classes({ limit: 5000 })
    .items.filter(
      (c) =>
        c.marks.some(
          (m) => m.kind === 'cayley' && m.eigenvalue === 1 && m.partition.join() === '7,1',
        ) && c.marks.some((m) => m.kind === 'lift' && m.spinor === 1),
    );
  expect(columns).toHaveLength(2);
  for (const c of columns) {
    const mark = c.marks.find((m) => m.kind === 'cayley')!;
    const active = 1 - mark.signs[0];
    for (const [i, r] of rows.entries()) {
      const pair = { characterId: r.id, classId: c.id };
      const { value } = p.expression(pair);
      if (value.kind !== 'generic') {
        throw new Error('Expected a single frame');
      }
      const expected = Polynomial.of(q.add(1)).scale(new Rational(1, 4));
      let coefficient = expected;
      if (i === active) {
        coefficient = coefficient.add(Polynomial.of(q.neg()));
      }
      expect(value.terms.items).toEqual([
        { coefficient: polynomial(coefficient), phase: { kind: 'spin', powers: [] } },
      ]);
      expect(p.specialize(pair, { fieldSize: 3 }).a).toEqual(
        CyclotomicNumber.of(coefficient.evaluate(3).toBigInt()).toJSON(),
      );
    }
  }
}, 20000);

// CTblLib 1.3.11, ctoorth2.tbl, O8+(3). The six order-nine classes
// with centralizer 2916 are columns 58–63. Use the triality ordering
// 60,63,58,61,59,62 and degree-23400 rows 33,30,34,31. The table
// alone does not distinguish simultaneous permutations of the pairs.
it('evaluates the two very-even ends and their spinor translates on the projective image', () => {
  const p = ordinaryCharacterSelector({ ...frame, kind: 'pomega', sector: 'split' });
  const rows = p
    .characters({ limit: 64 })
    .items.filter((r) =>
      r.marks.some((m) => m.kind === 'packet' && m.label.exceptional?.join() === '2,2'),
    );
  const columns = p
    .classes({ limit: 5000 })
    .items.filter((c) =>
      c.marks.some(
        (m) =>
          m.kind === 'cayley' &&
          m.eigenvalue === 1 &&
          ['4,4', '5,1,1,1'].includes(m.partition.join()),
      ),
    );
  expect(rows).toHaveLength(4);
  expect(columns).toHaveLength(6);
  const table = [
    [0, 0, -9, 18, 0, 0],
    [0, 0, 18, -9, 0, 0],
    [0, 0, 0, 0, -9, 18],
    [0, 0, 0, 0, 18, -9],
  ];
  for (const [i, row] of rows.entries()) {
    for (const [j, column] of columns.entries()) {
      const pair = { characterId: row.id, classId: column.id };
      const { value } = p.expression(pair);
      if (value.kind !== 'generic') {
        throw new Error('Expected a single frame');
      }
      const expected = table[i][j];
      expect(p.specialize(pair, { fieldSize: 3 }).a).toEqual(
        CyclotomicNumber.of(expected).toJSON(),
      );
      if (expected === 0) {
        expect(value.terms.items).toEqual([]);
      } else {
        // The two by two block has sum q² and difference q³.
        const sign = Math.sign(expected);
        const coefficient = Polynomial.of(q.pow(2).add(q.pow(3).mul(sign))).scale(
          new Rational(1, 2),
        );
        expect(value.terms.items).toEqual([
          { coefficient: polynomial(coefficient), phase: { kind: 'spin', powers: [] } },
        ]);
      }
    }
  }
}, 20000);

// The based unitary torus in the Julia oracle uses signed cycles
// |1,1 and 2|. The ordinary sum has coefficient −1/2 on each.
it('matches the shared B2 projection to both stored Green functions and reverses the difference', () => {
  const p = ordinaryCharacterSelector({
    kind: 'omega',
    dimension: 5,
    form: 'split',
    sector: 'split',
    qMod8: 3,
  });
  const rows = p
    .characters()
    .items.filter((r) =>
      r.marks.some((m) => m.kind === 'packet' && m.label.exceptional?.join() === '2'),
    );
  const c = p
    .classes({ limit: 500 })
    .items.find(
      (c) =>
        c.marks.some((m) => m.kind === 'cayley' && m.partition.join() === '2,2,1') &&
        c.marks.some((m) => m.kind === 'lift' && m.spinor === 1),
    )!;
  const { cases } = readFixture(
    'spin-b-values.json',
    new URL('./fixtures/oracles/spin-b-values.json', import.meta.url),
  );
  const oracle = requiredFixture(
    cases.find((c) => c.rank === 2 && c.fieldBranch === 3 && c.characteristic === 0),
  );
  const green = (name: string) =>
    greenPolynomial(
      api,
      requiredFixture(oracle.green[oracle.greenRowNames.indexOf(name)])[
        oracle.columnNames.indexOf('221(1)')
      ],
    );
  const average = green('B2:|1,1').add(green('B2:2|')).scale(new Rational(-1, 4));
  expect(rows).toHaveLength(2);
  for (const [i, r] of rows.entries()) {
    const native = { characterId: r.id, classId: c.id };
    expect(p.nextComparison(native)).toBeNull();
    const pair = { ...native, spin: { transport: 1 as const, flagFrame: 'external' as const } };
    const request = p.nextComparison(pair)!;
    expect(request.kind).toBe('flag-spinor');
    const marked = (s: number) => ({
      ...pair,
      spin: { ...pair.spin, answers: { [request.id]: s } },
    });
    expect(p.expression(native).value).toEqual(p.expression(marked(1)).value);
    expect(() => p.expression(marked(0))).toThrow(/flag-spinor/);
    const form = [1, 2, 1, 1, 1];
    const gram = form.map((a, i) => form.map((_, j) => a * Number(i === j)));
    const matrix = form.map((_, i) =>
      form.map((_, j) => (1 - 2 * Number(i < 2)) * Number(i === j)),
    );
    const geometry = { [request.id]: { fieldSize: 3, gram, matrix } };
    const derived = { ...pair, spin: { ...pair.spin, geometry } };
    expect(p.nextComparison(derived)).toBeNull();
    expect(p.expression(derived).value).toEqual(p.expression(marked(-1)).value);
    // Two paired chains of length two and a fixed line. Scaling the
    // lower chain levels by −1 on one hyperbolic plane has spinor −1.
    const split = form.map((_, i) =>
      form.map((_, j) => Number(i + j === 3 || (i === 4 && j === 4))),
    );
    const cayley = form.map((_, i) =>
      form.map((_, j) => Number(i === 1 && j === 0) - Number(i === 3 && j === 2)),
    );
    const jordan = {
      fieldSize: 3,
      gram: split,
      reference: { cayley },
      actual: { cayley: cayley.map((row) => row.map((x) => -x)) },
    };
    const local = { ...pair, spin: { ...pair.spin, geometry: { [request.id]: jordan } } };
    expect(p.expression(local).value).toEqual(p.expression(marked(-1)).value);
    // For the canonical ordered frame (e₀,e₁) the initial pair
    // (2e₁,e₀) has determinant −2 = 1 over F₃. No initial operator,
    // transporter or regular comparison is needed on this column.
    const single = (scalar: number) => ({
      ...pair,
      spin: {
        splitFlags: {
          plusOne: {
            fieldSize: 3,
            gram: split,
            cayley: cayley.map((row) => row.map((x) => scalar * x)),
          },
        },
      },
    });
    for (const sign of [1, -1]) {
      expect(p.nextComparison(single(sign))).toBeNull();
      expect(p.expression(single(sign)).value).toEqual(p.expression(marked(sign)).value);
      expect(p.specialize(single(sign), { fieldSize: 3 })).toEqual(
        p.specialize(marked(sign), { fieldSize: 3 }),
      );
    }
    expect(() => p.expression(single(0))).toThrow(/primary|odd lengths/);
    expect(() => p.specialize(single(1), { fieldSize: 11 })).toThrow(/same field/);
    expect(() => p.specialize(local, { fieldSize: 11 })).toThrow(/same field/);
    expect(() => p.expression({ ...pair, spin: { ...marked(1).spin, geometry } })).toThrow(/both/);

    for (const s of [1, -1]) {
      const { value } = p.expression(marked(s));
      if (value.kind !== 'generic') {
        throw new Error('Expected one branch');
      }
      expect(value.terms.items[0].coefficient).toEqual(polynomial(average));
      expect(value.terms.items[1]).toMatchObject({
        coefficient: polynomial(new Polynomial([new Rational(s * (-1) ** i, 2)], 1.5)),
        phase: { absoluteGauss: true },
      });
    }
  }
});
