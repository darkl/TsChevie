// Regression targets for the reduction in docs/split-sl-traces.md.
// These use the public GL inputs. The separate matrix projector computes
// the ordered traces without compressing a character or a Jordan class.
import { expect, it } from 'vitest';
import * as a from '../src/index.js';

const z = a.CyclotomicNumber.rootOfUnity(3);
const gauss = z.sub(z.pow(2));

function pair(sum: a.CyclotomicNumber, trace: a.CyclotomicNumber) {
  return [sum.add(trace).div(2), sum.sub(trace).div(2)];
}

it('orders SL2(3) using the Whittaker line and the two inverse cycles in A4', () => {
  const sum = a
    .generalLinearCharacterExpression(
      a.rootdatum('gl', 2),
      { factors: [{ degree: 2, partition: [1], character: 'theta' }] },
      [{ degree: 1, partition: [2], element: a.symbolicConstant(1) }],
    )
    .specialize({ fieldSize: 3, character: [2], eigenvalues: {} }).value;
  expect(sum.equals(-1)).toBe(true);
  expect(gauss.pow(2).equals(-3)).toBe(true);
  // The upper transvection acts on the fixed line by psi(1)=z.
  expect(pair(sum, gauss)).toEqual([z, z.pow(2)]);
  expect(pair(sum, gauss.neg())).toEqual([z.pow(2), z]);
});

const x = a.symbolicElement('x', { fieldDegree: 2 });
const xq = { kind: 'frobenius', value: x.expression, power: 1 };
const square = { kind: 'power', value: x.expression, exponent: 2 };
const both = { kind: 'product', factors: [x.expression, xq] };
const conjugateSquare = { kind: 'power', value: xq, exponent: 2 };
const primitive = { fieldSize: 3, character: [2], eigenvalues: { x: new a.Rational(1, 8) } };

it('matches the repeated quadratic Speh input of Zelingher Appendix B, Table 1 symbolically', () => {
  for (const mixed of [true, false]) {
    const formula = a.generalLinearCharacterExpression(
      a.rootdatum('gl', 4),
      { factors: [{ degree: 2, partition: [2], character: 'theta' }] },
      [{ degree: 2, partition: mixed ? [2] : [1, 1], element: x }],
    );
    expect(formula.terms.map((t) => t.theta.argument)).toEqual([
      [square],
      [both],
      [conjugateSquare],
    ]);
    const [first, middle, last] = formula.terms;
    expect(first.coefficient.equals(1) && last.coefficient.equals(1)).toBe(true);
    expect(middle.coefficient.equals(mixed ? 1 : a.q.pow(2).add(1))).toBe(true);
    expect(formula.specialize(primitive).value.equals(mixed ? -1 : 8)).toBe(true);
  }
});

it('matches both GL4(3) projector traces, including the nonsplit regular-class translation', () => {
  for (const [partition, sign] of [
    [[2], 1],
    [[1, 1], -1],
  ] as const) {
    // The product of the two dual phases 2/8 and 6/8 is trivial.
    const smaller = a.generalLinearCharacterExpression(
      a.rootdatum('gl', 2),
      { factors: [{ degree: 1, partition, character: 'xi' }] },
      [{ degree: 2, partition: [1], element: x }],
    );
    expect(smaller.terms).toHaveLength(1);
    expect(smaller.terms[0].coefficient.equals(sign)).toBe(true);
    const local = smaller.specialize({ ...primitive, character: [0] }).value;
    // D=m=2. The outer minus is the degree-two orbit of the two d-blocks.
    const trace = gauss.pow(2).neg().mul(local);
    // Independent matrix sums from scripts/check-split-sl-traces.ts.
    expect(trace.equals(3 * sign)).toBe(true);
    for (const labelPower of [0, 1]) {
      const group = a.rootdatum('sl', 4);
      const marked = a.determinantOneJordanClass(
        group,
        {
          kind: 'special-linear',
          primary: [{ degree: 2, partition: [2], element: x }],
        },
        labelPower,
      );
      const expression = a.specialLinearCharacterExpression(
        group,
        {
          factors: [{ degree: 2, partition, character: 'theta' }],
          descent: 'psl',
        },
        marked,
      );
      expect(expression.restrictionIndex(3, [2])).toBe(2);
      const data = marked.specialize(primitive);
      expect(data.projectiveLabel).toEqual(data.unipotentLabel);
      expect(data.label.power).toBe(labelPower);
      const sum = expression.lift.specialize(primitive).value;
      const ordered = pair(sum, labelPower ? trace.neg() : trace);
      expect(ordered.every((v, i) => v.equals(i === labelPower ? sign : -2 * sign))).toBe(true);
    }
    const scalar = a.generalLinearCharacterExpression(
      a.rootdatum('gl', 4),
      { factors: [{ degree: 2, partition, character: 'theta' }] },
      [{ degree: 2, partition: [1, 1], element: x }],
    );
    // No nonidentity trace can survive a part of size one.
    expect(
      scalar
        .specialize(primitive)
        .value.div(2)
        .equals(4 * sign),
    ).toBe(true);
  }
});
