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
