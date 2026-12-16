import { expect, it } from 'vitest';
import * as a from '../src/index.js';

const multiplier = a.symbolicElement('mu', { fieldDegree: 1 });
const scalarRoot = a.symbolicElement('c', { fieldDegree: 2 });
const x = a.symbolicElement('x', { fieldDegree: 1 });
type Form = 'split' | 'nonsplit';
function vector(n: number, form: Form) {
  return form === 'split' ? a.rootdatum('so', 2 * n) : a.rootdatum('so-', 2 * n);
}
function exchanged(form: Form, orientation: 'even' | 'odd' = 'even') {
  return {
    kind: 'nonsquare',
    multiplier,
    scalarRoot,
    orientation,
    cycles: [],
    exchanged: { rank: 1, form },
  } as const;
}
function row(rank: number, form: Form, characterIndex: number, extension: 1 | -1 = 1) {
  return {
    orthogonal: { factors: [], residual: { rank, form, characterIndex } },
    multiplierCharacter: 'omega',
    extension,
  } as const;
}

it('checks both split GSO4 half-spin frames by tensoring GL2 characters', () => {
  // A has eigenvalues c,-c and B has eigenvalues 1,-1. St(A)=-1, St(B)=1.
  // The marked positive two-cycle interchanges the two coordinates.
  for (const [orientation, expected] of [
    ['even', [-1, 1, -1, 1]],
    ['odd', [-1, -1, 1, 1]],
  ] as const) {
    for (const [i, value] of expected.entries())
      for (const extension of [1, -1] as const) {
        const f = a.gsoCharacterExpression(
          vector(2, 'split'),
          row(2, 'split', i, extension),
          exchanged('split', orientation),
        );
        expect(f.terms.map((t) => [String(t.coefficient), t.theta.argument])).toEqual([
          [String(value * extension), [multiplier.expression]],
        ]);
      }
  }
});

it('checks nonsplit GSO4 on Hermitian matrices by the elliptic GL2(q²) Steinberg value', () => {
  // The GL2(q²) eigenvalues are b,-b with b^q²=-b and b^(q+1)=c.
  for (const orientation of ['even', 'odd'] as const) {
    const f = a.gsoCharacterExpression(
      vector(2, 'nonsplit'),
      row(2, 'nonsplit', 0),
      exchanged('nonsplit', orientation),
    );
    expect(String(f.degree)).toBe('q^2');
    expect(f.terms.map((t) => String(t.coefficient))).toEqual(['-1']);
    const data = {
      fieldSize: 3,
      character: [1],
      eigenvalues: { mu: new a.Rational(1, 2), c: new a.Rational(1, 4) },
    };
    expect(f.specialize(data).value.equals(1)).toBe(true);
    expect(() => f.specialize({ ...data, eigenvalues: { mu: 0, c: 0 } })).toThrow();
  }
});

it('counts stable singular lines on a mixed GSO10 class in both forms', () => {
  for (const form of ['split', 'nonsplit'] as const) {
    const i = a
      .unipotentCharacters(vector(4, form))
      .characters.findIndex((r) => r.degree.equals(1));
    const f = a.gsoCharacterExpression(
      vector(5, form),
      {
        orthogonal: {
          residual: { rank: 4, form, characterIndex: i },
          factors: [{ degree: 1, sign: 1, partition: [1], character: 'eta' }],
        },
        multiplierCharacter: 'omega',
        extension: 1,
      },
      {
        ...exchanged(form),
        cycles: [{ sign: 1, length: 1, element: x, multiplicity: 3, unipotentPartition: [2, 1] }],
      },
    );
    // Each rational primary has a two-dimensional fixed space for u. The exchanged part has no Fq-line.
    expect(f.terms.map((t) => String(t.coefficient))).toEqual(['q + 1', 'q + 1']);
    expect(f.terms.map((t) => t.theta.argument)).toContainEqual([
      x.expression,
      multiplier.expression,
    ]);
    expect(
      f
        .specialize({
          fieldSize: 7,
          character: [1, 0],
          eigenvalues: {
            mu: new a.Rational(1, 6),
            c: new a.Rational(1, 12),
            x: new a.Rational(1, 3),
          },
        })
        .value.equals(
          a.CyclotomicNumber.rootOfUnity(6, 2).add(a.CyclotomicNumber.rootOfUnity(6, -1)).mul(8),
        ),
    ).toBe(true);
  }
});

it('induces the paired fixed symbols and validates the class even for a zero trace', () => {
  for (const form of ['split', 'nonsplit'] as const) {
    const character = {
      orthogonal: {
        factors: [],
        residual: { rank: 1, characterIndex: 0 },
        negativePlane: { form },
        constituent: '+',
      },
      multiplierCharacter: 'omega',
      extension: 'induced',
    } as const;
    const f = a.gsoCharacterExpression(vector(2, form), character, exchanged(form));
    expect(f.terms).toEqual([]);
    expect(() =>
      a.gsoCharacterExpression(vector(2, form), { ...character, extension: 1 }, exchanged(form)),
    ).toThrow(/induced/);
    expect(() =>
      a.gsoCharacterExpression(
        vector(2, form),
        character,
        exchanged(form === 'split' ? 'nonsplit' : 'split'),
      ),
    ).toThrow(/Witt/);
  }
});

it('orders the exchanged D4 cuspidal signs by the mod-two trace of the underlying 3311 class', () => {
  for (const form of ['split', 'nonsplit'] as const) {
    const n = vector(4, form);
    const index = a
      .unipotentCharacters(n)
      .characters.findIndex((r) => r.name === (form === 'split' ? 'D4' : '.3'));
    const epsilon = form === 'split' ? 1 : -1;
    for (const [unipotentLabel, mark] of [
      ['2,2(11)', 1],
      ['2,2(2)', -1],
    ] as const) {
      const f = a.gsoCharacterExpression(n, row(4, form, index), {
        ...exchanged(form),
        exchanged: { rank: 2, form, unipotentLabel },
      });
      const theta = { kind: 'theta', argument: [multiplier.expression] };
      expect(f.terms).toEqual([
        { theta, coefficient: new a.RationalLaurentPolynomial(-1, 2) },
        {
          theta,
          coefficient: new a.RationalLaurentPolynomial(a.q.pow(2).mul(-epsilon * mark), 2),
          quadraticMinusOne: true,
        },
      ]);
      for (const q of [3, 5, 7, 9]) {
        const delta = q % 4 === 1 ? 1 : -1;
        const v = f.specialize({
          fieldSize: q,
          character: [0],
          eigenvalues: { mu: new a.Rational(1, q - 1), c: new a.Rational(1, 2 * (q - 1)) },
        });
        const u = delta * mark === epsilon ? q ** 3 : 0;
        expect(v.value.equals((-1 - epsilon * mark * delta * q * q) / 2)).toBe(true);
        expect(((-1 - epsilon * mark * delta * q * q) / 2 - u) % 2 === 0).toBe(true);
      }
    }
  }
});

it('takes the sum on the square subgroup for both orders of the Clifford pair', () => {
  const c = a.symbolicElement('b', { fieldDegree: 1 });
  const G = vector(2, 'split');
  for (const constituent of ['+', '-'] as const) {
    const f = a.gsoCharacterExpression(
      G,
      {
        orthogonal: {
          factors: [],
          residual: { rank: 1, characterIndex: 0 },
          negativePlane: { form: 'split' },
          constituent,
        },
        extension: 'induced',
        multiplierCharacter: 'omega',
      },
      {
        kind: 'square',
        multiplier,
        scalarRoot: c,
        orthogonal: {
          kind: 'even-orthogonal',
          stratum: 'semisimple-cycles',
          cycles: [],
          orientation: 'unique',
          plusOne: { rank: 2, form: 'split', unipotentLabel: '2,2(11)' },
        },
      },
    );
    expect(String(f.degree)).toBe('q^2 + 2q + 1');
    expect(f.terms.map((t) => String(t.coefficient))).toEqual(['1']);
    expect(f.terms[0].orthogonalPhase).toEqual([
      { argument: c.expression, exponent: new a.RationalLaurentPolynomial(a.q.sub(1), 2) },
    ]);
    expect(
      f
        .specialize({
          fieldSize: 5,
          character: [0],
          eigenvalues: { mu: new a.Rational(1, 2), b: new a.Rational(1, 4) },
        })
        .value.equals(-1),
    ).toBe(true);
  }
});

it('retains the unitary Levi embedding across the two relative tori on the tensor model', () => {
  const G = vector(2, 'split');
  const z = a.symbolicElement('z', { fieldDegree: 2, norm: a.symbolicConstant(1) });
  const w = a.symbolicElement('w', { fieldDegree: 2, norm: multiplier });
  const orthogonal = {
    factors: [{ degree: 1, sign: -1, partition: [2], character: 'eta' }],
  } as const;
  for (const orientation of ['even', 'odd'] as const) {
    const cycles = [{ length: 1, sign: -1, element: z, multiplicity: 2 }] as const;
    const f = a.orthogonalCharacterExpression(G, orthogonal, {
      kind: 'even-orthogonal',
      stratum: 'semisimple-cycles',
      orientation,
      cycles,
    });
    const g = a.gsoCharacterExpression(
      G,
      { orthogonal, multiplierCharacter: 'omega', extension: 1 },
      {
        kind: 'nonsquare',
        orientation,
        multiplier,
        scalarRoot,
        cycles: [{ ...cycles[0], element: w }],
      },
    );
    // A cuspidal GL2 row on one tensor axis. On the other axis it sees a scalar.
    for (const data of [f, g]) {
      expect(data.terms.map((t) => String(t.coefficient))).toEqual(
        orientation === 'even' ? ['-1', '-1'] : ['q - 1'],
      );
    }
  }
});

it('uses the same negative two-cycle character frame as SO on either multiplier branch', () => {
  const G = vector(2, 'nonsplit');
  const z = a.symbolicElement('z', { fieldDegree: 4, norm: multiplier, normToDegree: 2 });
  const orthogonal = {
    factors: [{ degree: 2, sign: -1, partition: [1], character: 'eta' }],
  } as const;
  for (const orientation of ['even', 'odd'] as const) {
    const f = a.gsoCharacterExpression(
      G,
      { orthogonal, multiplierCharacter: 'omega', extension: 1 },
      {
        kind: 'nonsquare',
        orientation,
        multiplier,
        scalarRoot,
        cycles: [{ length: 2, sign: -1, element: z, multiplicity: 1 }],
      },
    );
    const eigenvalues = {
      mu: new a.Rational(1, 2),
      c: new a.Rational(1, 4),
      z: new a.Rational(1, 20),
    };
    const power = orientation === 'even' ? 3 : 1;
    const expected = a.CyclotomicNumber.rootOfUnity(20, power)
      .add(a.CyclotomicNumber.rootOfUnity(20, 10 - power))
      .neg();
    expect(
      f.specialize({ fieldSize: 3, eigenvalues, character: [1, 0] }).value.equals(expected),
    ).toBe(true);
    expect(
      f.specialize({ fieldSize: 3, eigenvalues, character: [11, -1] }).value.equals(expected),
    ).toBe(true);
  }
});

it('transports a nonuniform negative block by division of the full spinor lift', () => {
  const G = vector(6, 'split');
  const point = a.symbolicElement('b', { fieldDegree: 2 });
  const A = { rank: 2, form: 'split', characterIndex: 1 } as const;
  const B = {
    rank: 4,
    form: 'split',
    characterIndex: a
      .unipotentCharacters(vector(4, 'split'))
      .characters.findIndex((r) => r.name === 'D4'),
  } as const;
  for (const orientation of ['even', 'odd'] as const) {
    const parameter = {
      kind: 'nonsquare',
      orientation,
      multiplier,
      scalarRoot,
      exchanged: { rank: 2, form: 'split', unipotentLabel: '2,2(11)' },
      cycles: [{ length: 2, sign: 1, element: point, multiplicity: 1 }],
    } as const;
    // Both lifts square to 1 here. Multiplication by the total lift exchanges their roles.
    for (const orthogonal of [
      { factors: [], residual: A, negative: B },
      { factors: [], residual: B, negative: A, spinorTwist: true },
    ]) {
      const f = a.gsoCharacterExpression(
        G,
        { orthogonal, multiplierCharacter: 'omega', extension: 1 },
        parameter,
      );
      const correction = f.terms.filter((t) => t.quadraticMinusOne);
      expect(correction).toHaveLength(8);
      for (const [i, t] of correction.entries()) {
        expect(
          new a.RationalLaurentPolynomial(a.q.pow(2).mul(i < 4 ? 1 : -1), 8).equals(t.coefficient),
        ).toBe(true);
      }
      for (const q of [5, 7, 9]) {
        const value = f.specialize({
          fieldSize: q,
          character: [0],
          eigenvalues: {
            mu: new a.Rational(1, q - 1),
            c: new a.Rational(1, 2 * (q - 1)),
            b: new a.Rational(2, q * q - 1),
          },
        }).value;
        expect(
          value.equals((orientation === 'even' ? -1 : 1) * (1 + (q % 4 === 1 ? 1 : -1) * q * q)),
        ).toBe(true);
      }
    }
  }
});
