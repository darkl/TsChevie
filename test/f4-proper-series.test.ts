import { it, expect } from 'vitest';
import {
  CyclotomicHalfPolynomial as Value,
  q,
  Rational,
  splitF4OrdinaryCatalog,
  type F4CharacterFamily,
  type F4JordanClass,
  type F4CharacterExpression,
} from '../src/index.js';

// Apply the augmentation of the formal phase algebra to check the
// coefficients independently of the choice of torus coordinates.
function sum(expression: F4CharacterExpression) {
  return expression.terms.reduce((s, t) => s.add(t.coefficient), new Value([]));
}

function correction(row: F4CharacterFamily, c: F4JordanClass) {
  const x = row.expression(c);
  expect(x.kind).toBe('irreducible');
  return sum(x).add(sum(row.uniformProjection(c)).scale(-1));
}

it('inverts all five relative columns of the isolated dual B4 with both root lengths', () => {
  const g = splitF4OrdinaryCatalog({ qMod12: 3 });
  const labels = ['B2:11.', 'B2:1.1', 'B2:.11', 'B2:2.', 'B2:.2'];
  // On the class-side two-plane Levi each relative conjugation
  // occurs |C(w)| times. This cancels the denominator of (19).
  const weights = [
    ['1', [1, 2, 1, 1, 1]],
    ['s2s1s2', [-1, 0, 1, -1, 1]],
    ['s2s1s2s3s2s1s2s3', [1, -2, 1, 1, 1]],
    ['s3', [-1, 0, -1, 1, 1]],
    ['s2s1s2s3', [1, 0, -1, -1, 1]],
  ] as const;
  for (const [w, b] of weights) {
    for (const [i, label] of labels.entries()) {
      const r = g.characterFamily('1.2.3.13:1', label);
      const value = Value.of(q).scale(new Rational(b[i], 2));
      for (const j of [0, 1]) {
        const c = g.classFamily('1.23:' + w, '2,2@' + j);
        expect(correction(r, c), w + ' ' + label).toEqual(value.scale((-1) ** j));
      }
    }
  }
});

it('retains the disconnected centre of the middle-Levi intersection in every proper series', () => {
  const g = splitF4OrdinaryCatalog({ qMod12: 5 });
  const cases = [
    ['2.1:1', 'B2', 4],
    ['2.1.0:1', 'B2:2', 2],
    ['3.2.1:1', 'B2:11', 2],
    ['1.2.23:1', 'B2,11', 2],
    ['0.1.2.23:1', 'B2:2,11', 1],
  ] as const;
  // In the two-dimensional split centre every ordered frame survives
  // the identity twist. In the exchanged pair the actual torus differs
  // by the short-root reflection, even for the same relative element.
  for (const [id, label, n] of cases) {
    const row = g.characterFamily(id, label);
    for (const c of [
      g.classFamily('1.23:1', '2,2@0'),
      g.classFamily('1.23:s0s2s1s2s3s2s1s0s2', '2@0'),
    ]) {
      expect(correction(row, c)).toEqual(Value.of(q.mul(n)));
    }
  }
});

it('separates the two central Spin₉ lifts by the signed q³ term on the isolated dual point', () => {
  const g = splitF4OrdinaryCatalog({ qMod12: 3 });
  const row = g.characterFamily('1.2.3.13:1', 'B2:1.1');
  // All phases have denominator four. For q ≡ −1 mod 4 reduce
  // the integer numerator modulo q+1 and keep the coefficients formal.
  function reduce(x: F4CharacterExpression) {
    return x.terms.reduce((s, { theta, coefficient }) => {
      expect(theta.denominator.equals(4)).toBe(true);
      const turn = theta.numerator[0][0].evaluate(-1).toBigInt();
      expect(turn % 2n).toBe(0n);
      return s.add(coefficient.scale((-1) ** Number(turn / 2n)));
    }, new Value([]));
  }
  for (const name of ['531(1)', '531(z)']) {
    const c = g.classFamily('0.1.2.15:1', name);
    const principal = q.pow(2).neg();
    const actual = principal.add(q.pow(3).mul(c.splitFlag!));
    expect(reduce(row.uniformProjection(c))).toEqual(Value.of(principal));
    expect(reduce(row.expression(c))).toEqual(Value.of(actual));
    expect(row.expression(c).specialize(3).a.toBigInt()).toBe(actual.evaluate(3).toBigInt());
  }
});
