import { expect, it } from 'vitest';
import * as a from '../src/index.js';

const mu = a.symbolicElement('mu', { fieldDegree: 1 });
const c = a.symbolicElement('c', { fieldDegree: 2 });
const z = a.symbolicElement('z', { fieldDegree: 2, norm: mu });
const character = { row: 'steinberg', extension: 1, multiplierCharacter: 'omega' } as const;

it('recovers the flip and Frobenius traces of regular GL2 norms at the same nonsquare determinant', () => {
  for (const group of [a.rootdatum('so', 4), a.rootdatum('so-', 4)]) {
    for (const sign of [1, -1] as const) {
      const element = sign === 1 ? a.symbolicConstant(1) : z;
      const f = a.goNonsquareOuterCharacterExpression(group, character, {
        multiplier: mu,
        scalarRoot: c,
        exchanged: { rank: 0 },
        cycles: [{ length: 1, sign, element, multiplicity: 1 }],
      });
      // The split and nonsplit GL2 Steinberg character has value +1 and -1 respectively.
      expect(String(f.degree)).toBe('q^2');
      expect(f.terms.map((t) => [String(t.coefficient), t.theta.argument])).toEqual([
        [String(sign), [mu.expression]],
      ]);
      const eigenvalues = {
        mu: new a.Rational(1, 4),
        c: new a.Rational(1, 8),
        ...(sign === -1 && { z: new a.Rational(1, 24) }),
      };
      expect(
        f
          .specialize({ fieldSize: 5, character: [1], eigenvalues })
          .value.equals(a.CyclotomicNumber.rootOfUnity(4).mul(sign)),
      ).toBe(true);
    }
  }
});

it('uses an odd-dimensional return space for the outer component and detects mixed elements', () => {
  const G = a.rootdatum('so-', 12);
  const cycle = { length: 1, sign: -1, element: z, multiplicity: 3 } as const;
  const param = { multiplier: mu, scalarRoot: c, exchanged: { rank: 1 }, cycles: [cycle] };
  // B1(q²) times U3(q) has split rank 2 and p-part q^5.
  const evaluate = a.goNonsquareOuterCharacterExpression;
  expect(evaluate(G, character, param).terms[0].coefficient.equals(a.q.pow(5).neg())).toBe(true);
  expect(
    evaluate(G, { ...character, extension: -1 }, param).terms[0].coefficient.equals(a.q.pow(5)),
  ).toBe(true);
  const mixed = { ...param, cycles: [{ ...cycle, unipotentPartition: [2, 1] }] };
  const zero = evaluate(G, character, mixed);
  expect(zero.terms).toEqual([]);
  expect(() =>
    zero.specialize({ fieldSize: 5, character: [0], eigenvalues: { mu: 0, c: 0, z: 0 } }),
  ).toThrow();
  expect(evaluate(G, { ...character, row: 'trivial' }, mixed).terms[0].coefficient.equals(1)).toBe(
    true,
  );
  expect(() => evaluate(G, character, { ...param, exchanged: { rank: 2 } })).toThrow();
});
