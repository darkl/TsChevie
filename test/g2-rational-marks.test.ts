import { expect, it } from 'vitest';
import {
  CyclotomicHalfPolynomial as Poly,
  CyclotomicNumber as C,
  Rational,
  greenTable,
  q,
  rootdatum,
  splitG2Catalog,
  type G2RootArithmetic,
  type G2ClassMark,
} from '../src/index.js';

const exact = (p: Poly) => p.toCanonical(3);
const third = new Rational(1, 3);
const complex = C.rootOfUnity(3);
const Q = Poly.of(q);
const one = new Poly([1]);

it('transports the square mark and recovers the signed SO4 row without a choice modulo four', () => {
  for (const field of [{ characteristic: 0, qMod3: 2 }, { characteristic: 3 }] as const) {
    const g = splitG2Catalog(field);
    const h = greenTable(rootdatum('so', 4), { exact: true });
    const row = g.characterFamily('G2', 'phi2,1');
    for (const [sign, label] of [
      [1, '2,2(11)'],
      [-1, '2,2(2)'],
    ] as const) {
      const mark: G2ClassMark = { kind: 'involution', productSign: sign };
      const c = g.markedClass(mark);
      expect(c).toBe(g.classFamily('involution', label));
      expect(c.mark).toEqual(mark);
      const D = h.scalar[h.rowNames.indexOf('cuspidal')][h.columnNames.indexOf(label)];
      expect(exact(row.expression(c).terms[0].coefficient)).toEqual(
        exact(one.add(D).scale(new Rational(1, 2))),
      );
    }
  }
});

it('orders the two cyclic Green functions on both long A2 returns', () => {
  for (const [residue, size, name] of [
    [1, 7, 'sl'],
    [2, 5, 'su'],
  ] as const) {
    const g = splitG2Catalog({ characteristic: 0, qMod3: residue });
    const h = greenTable(rootdatum(name, 3), { exact: true, fieldSize: size });
    const eps = 3 - 2 * residue;
    const pair = g.cubicLabels(1);
    for (const [j, c] of pair.classes.entries()) {
      expect(c).toBe(g.classFamily('order3', ['3(1)', '3(E3)', '3(E3^2)'][j]));
      expect(c.mark).toEqual({ kind: 'order3', exponent: j });
      for (const [a, row] of pair.characters.entries()) {
        const i = 1 + a;
        const principal =
          h.scalar[h.rowNames.indexOf('order3^' + i + ':cuspidal')][h.columnNames.indexOf(c.label)];
        const other =
          h.scalar[h.rowNames.indexOf('order3^' + (3 - i) + ':cuspidal')][
            h.columnNames.indexOf(c.label)
          ];
        const expected = principal.scale(2).add(other.scale(-1)).add(one.scale(-eps)).scale(third);
        expect(exact(row.expression(c).terms[0].coefficient)).toEqual(exact(expected));
      }
    }
    const reverse = g.cubicLabels(2);
    expect(reverse.classes).toEqual([pair.classes[0], pair.classes[2], pair.classes[1]]);
    expect(reverse.characters).toEqual([...pair.characters].reverse());
    expect(g.markedClass({ kind: 'ratio', power: 1, scalarPower: 1 })).toBe(pair.classes[residue]);
    expect(g.markedClass({ kind: 'ratio', power: -1, scalarPower: 2 })).toBe(pair.classes[residue]);
    expect(
      g.markedClass({ kind: 'determinant', power: 3n ** 48n + 1n, origin: 1, scalarPower: 2 }),
    ).toBe(pair.classes[(1 + residue) % 3]);
    expect(g.markedClass({ kind: 'determinant', power: -1, origin: 0, scalarPower: 1 })).toBe(
      pair.classes[residue],
    );
  }
});

it('transports printed labels and retains the reversed native characteristic-three order', () => {
  for (const residue of [1, 2] as const) {
    const g = splitG2Catalog({ characteristic: 2, qMod3: residue });
    const printed = g.cubicLabels('enomoto-yamada');
    expect(printed.classes[1].mark).toEqual({ kind: 'order3', exponent: residue });
    expect(printed.characters[0]).toBe(g.cubicLabels(1).characters[residue - 1]);
    const entry = printed.characters[0].expression(printed.classes[1]);
    expect(exact(entry.terms[0].coefficient)).toEqual(
      exact(
        Q.add(one.scale(2 * residue - 3))
          .scale(third)
          .add(Q.scale(complex)),
      ),
    );
  }

  const g = splitG2Catalog({ characteristic: 3 });
  const first = g.cubicLabels(1);
  expect(first.classes.map((c) => c.label)).toEqual(['G2', 'G2_(zeta3^2)', 'G2_(zeta3)']);
  for (const trace of [1, 2] as const) {
    const { classes, characters } = g.cubicLabels(trace);
    expect(classes[1].mark).toEqual({ kind: 'regular', trace });
    expect(exact(characters[0].expression(classes[1]).terms[0].coefficient)).toEqual(
      exact(Q.scale(complex.add(third))),
    );
  }
  expect(() => g.cubicLabels('enomoto-yamada')).toThrow();
  expect(() => g.markedClass({ kind: 'ratio', power: 1, scalarPower: 2 })).toThrow();
  expect(() => g.markedClass({ kind: 'order3', exponent: 0 })).toThrow();
});

// F_{p²} with basis (1,u) and u²=u+1 in characteristic two, u²=-1 otherwise.
type Pair = readonly [number, number];
function extension(p: number): G2RootArithmetic<Pair> {
  return {
    zero: [0, 0],
    one: [1, 0],
    equal: ([a, b], [c, d]) => a === c && b === d,
    add: ([a, b], [c, d]) => [(a + c) % p, (b + d) % p],
    multiply: ([a, b], [c, d]) => {
      if (p === 2) {
        return [(a * c + b * d) % p, (b * c + a * d + b * d) % p];
      }
      return [(a * c + (p - 1) * b * d) % p, (a * d + b * c) % p];
    },
  };
}

it('computes quadratic and cubic marks from normalized root coordinates', () => {
  const g = splitG2Catalog({ characteristic: 0, qMod3: 1 });
  const F = extension(7);
  expect(g.classFromRoots(7, F, { kind: 'involution', A: [2, 0], B: [3, 0] }).label).toBe('2,2(2)');
  expect(
    g.classFromRoots(7, F, { kind: 'order3', A: [1, 0], B: [3, 0], lambda: [2, 0] }).label,
  ).toBe('3(E3)');
  expect(
    g.classFromRoots(7, F, { kind: 'order3', A: [3, 0], B: [1, 0], lambda: [4, 0] }).label,
  ).toBe('3(E3)');
  expect(() =>
    g.classFromRoots(7, F, { kind: 'order3', A: [1, 0], B: [0, 0], lambda: [2, 0] }),
  ).toThrow();
  expect(() =>
    g.classFromRoots(7, F, { kind: 'order3', A: [1, 0], B: [3, 0], lambda: [1, 0] }),
  ).toThrow();
  expect(() => g.classFromRoots(7, F, { kind: 'involution', A: [0, 1], B: [1, 0] })).toThrow();

  const h = splitG2Catalog({ characteristic: 2, qMod3: 2 });
  const E = extension(2);
  // SU3(2), A=u, B=u², λ=u. The negative exponent gives j=2.
  expect(
    h.classFromRoots(2, E, { kind: 'order3', A: [0, 1], B: [1, 1], lambda: [0, 1] }).label,
  ).toBe('3(E3^2)');
  expect(() =>
    h.classFromRoots(2, E, { kind: 'order3', A: [0, 1], B: [1, 0], lambda: [0, 1] }),
  ).toThrow();
  expect(() => h.classFromRoots(4, E, { kind: 'regular', Z: [1, 0], P: [0, 1] })).toThrow();
});

it('uses the absolute trace of P−Z in divided-power coordinates at both bad primes', () => {
  const even = splitG2Catalog({ characteristic: 2, qMod3: 1 });
  const E = extension(2);
  expect(even.classFromRoots(4, E, { kind: 'regular', Z: [0, 1], P: [1, 0] }).label).toBe('G2_(2)');
  expect(even.classFromRoots(4, E, { kind: 'regular', Z: [1, 1], P: [0, 1] }).label).toBe('G2');
  expect(() => even.markedClass({ kind: 'regular', trace: 2 })).toThrow();

  const three = splitG2Catalog({ characteristic: 3 });
  const F = extension(3);
  expect(three.classFromRoots(9, F, { kind: 'regular', Z: [1, 1], P: [0, 1] }).label).toBe(
    'G2_(zeta3^2)',
  );
  expect(three.classFromRoots(9, F, { kind: 'regular', Z: [0, 1], P: [1, 1] }).label).toBe(
    'G2_(zeta3)',
  );
  expect(three.classFromRoots(9, F, { kind: 'subregular', A: [1, 0], B: [1, 1] }).label).toBe(
    'G2(a1)_(2)',
  );
  expect(three.classFromRoots(9, F, { kind: 'involution', A: [1, 0], B: [1, 1] }).label).toBe(
    '2,2(2)',
  );
});
