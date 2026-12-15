import { expect, it } from 'vitest';
import * as a from '../src/index.js';

const q = a.q;
const theta = { kind: 'theta', argument: [] };
const half = (p: a.LaurentPolynomial) => new a.RationalLaurentPolynomial(p, 2);
const forms = [
  ['split', 1],
  ['nonsplit', -1],
] as const;
const marks = [
  ['2,2(11)', 1],
  ['2,2(2)', -1],
] as const;
const core = (rank: number, name: string) => {
  const rows = a.unipotentCharacters(a.rootdatum('so', 2 * rank + 1)).characters;
  return { rank, characterIndex: rows.findIndex((c) => c.name === name) };
};
const trivial = core(1, '2');
const steinberg = core(1, '11');
const cusp = core(2, 'B2');

// Both dual Sp2's are connected. The two allocations to the negative
// four-space have cycle signs v and epsilon*v. Both connected Green
// values are 1 there. A Steinberg source contributes its cycle sign.
it('uses both independent rank-one symbols on SO5 with no constituent choice', () => {
  const G = a.rootdatum('so', 5);
  const catalog = a.oddOrthogonalClassTypes(G, { scope: 'all' });
  for (const [form, epsilon] of forms) {
    for (const [unipotentLabel] of marks) {
      const p = catalog.classInfo({
        primary: [],
        plusOne: { rank: 0 },
        minusOne: { rank: 2, form, unipotentLabel },
      }).parameter;
      for (const [residual, negative, power, coefficient] of [
        [trivial, trivial, 0, 0],
        [trivial, steinberg, 1, 1],
        [steinberg, trivial, 1, epsilon],
        [steinberg, steinberg, 2, 0],
      ] as const) {
        const row = { factors: [], residual, negative };
        const f = a.orthogonalCharacterExpression(G, row, p);
        expect(f.degree.equals(q.pow(2).add(1).mul(q.pow(power)))).toBe(true);
        expect(f.terms).toEqual(
          coefficient === 0
            ? []
            : [
                {
                  coefficient: new a.RationalLaurentPolynomial(q.pow(0).mul(coefficient)),
                  quadraticMinusOne: true,
                  theta,
                },
              ],
        );
        expect(() => a.orthogonalCharacterExpression(G, { ...row, constituent: '+' }, p)).toThrow(
          /constituent|disconnected/,
        );
      }
    }
  }
});

// The B2 cuspidal restriction on the negative four-space gives
// epsilon*(mark*q-1)/2. Its toral part is -epsilon/2. A nonsplit
// primary changes the nonuniform sign and can also land on either
// of the two negative singletons of the uniform B2 projection.
it('keeps the two rational marks and the sign of the quadratic cycle on mixed SO7', () => {
  const G = a.rootdatum('so', 7);
  const catalog = a.oddOrthogonalClassTypes(G, { scope: 'all' });
  for (const [form, epsilon] of forms) {
    for (const [unipotentLabel, mark] of marks) {
      for (const sign of [1, -1] as const) {
        const p = catalog.classInfo({
          primary: [{ degree: 1, sign, partition: [1] }],
          plusOne: { rank: 0 },
          minusOne: { rank: 2, form, unipotentLabel },
        }).parameter;
        const argument = p.cycles[0].element.expression;
        const orthogonalPhase = [{ argument, exponent: half(q.sub(sign)) }];
        for (const [other, power] of [
          [trivial, 0],
          [steinberg, 1],
        ] as const) {
          const row = { factors: [], residual: cusp, negative: other };
          const v = a.orthogonalCharacterExpression(G, row, p);
          const w = a.orthogonalCharacterExpression(
            G,
            { factors: [], residual: other, negative: cusp },
            p,
          );
          const main = half(
            q
              .mul(sign * mark)
              .sub(1)
              .mul(sign ** power),
          );
          const delta = new a.RationalLaurentPolynomial(q.pow(0).mul((-epsilon) ** power));
          expect(v.parameter).toEqual(p);
          expect(v.terms).toHaveLength(sign === 1 ? 1 : 2);
          expect(w.terms).toHaveLength(v.terms.length);
          expect(v.terms).toContainEqual({
            theta,
            coefficient: half(main.numerator.mul(epsilon)),
            orthogonalPhase,
          });
          expect(w.terms).toContainEqual({ theta, coefficient: main });
          if (sign === -1) {
            expect(v.terms).toContainEqual({
              theta,
              coefficient: new a.RationalLaurentPolynomial(delta.numerator.mul(epsilon)),
              quadraticMinusOne: true,
            });
            expect(w.terms).toContainEqual({
              theta,
              coefficient: delta,
              quadraticMinusOne: true,
              orthogonalPhase,
            });
          }
          const twist = a.orthogonalCharacterExpression(G, { ...row, spinorTwist: true }, p);
          expect(twist.terms).toHaveLength(w.terms.length);
          for (const term of twist.terms) expect(w.terms).toContainEqual(term);
          for (const fieldSize of sign === 1 ? [5, 7] : [3, 5]) {
            const args = { fieldSize, eigenvalues: { x1: new a.Rational(1, fieldSize - sign) } };
            const actual = v.specialize(args).value;
            const extra = sign === 1 ? 0 : (fieldSize % 4 === 1 ? 1 : -1) * (-epsilon) ** power;
            const expected =
              epsilon * (extra - (sign ** power * (sign * mark * fieldSize - 1)) / 2);
            expect(actual.equals(expected)).toBe(true);
            expect(w.specialize(args).value.equals(-epsilon * expected)).toBe(true);
          }
        }
      }
    }
  }
});

// Pair against the middle-chain character of the SO9 seed (5,3,1).
// The three principal masks are orthogonal to this mark. For heights
// (1,1) the positive seed contributes q^4 and the negative seed is empty.
it('separates absent and occupied zero-defect spaces in SO9 and SO11', () => {
  const successor = core(3, 'B2:2');
  for (const [form, epsilon] of [['absent', 1], ...forms] as const) {
    const G = a.rootdatum('so', form === 'absent' ? 9 : 11);
    const C = a.oddOrthogonalClassTypes(G, { scope: 'all' });
    const residual = form === 'absent' ? cusp : successor;
    for (const exchange of [false, true]) {
      const character = {
        factors: [],
        residual: exchange ? cusp : residual,
        negative: exchange ? residual : cusp,
      };
      const delta = exchange && form !== 'absent';
      let weighted = q.mul(0);
      for (const i of ['11', '2'])
        for (const j of ['11', '2']) {
          const p = C.classInfo({
            primary: [],
            plusOne: { rank: 4, unipotentLabel: `531(${i},${j})` },
            ...(form === 'absent' ? {} : { minusOne: { rank: 1, form } }),
          }).parameter;
          const f = a.orthogonalCharacterExpression(G, character, p);
          for (const term of f.terms) {
            if (!!term.quadraticMinusOne !== delta) continue;
            const v = term.coefficient;
            const sign = i === '11' ? 1 : -1;
            weighted = weighted.add(
              'denominator' in v
                ? v.numerator.mul(4 * sign).divExact(v.denominator)
                : v.mul(4 * sign),
            );
          }
        }
      // An occupied plane fixes one out of two cycle signs and doubles
      // the transport. The spinor twist on that plane is epsilon*delta.
      expect(weighted.equals(q.pow(4).mul(4 * (exchange ? 1 : epsilon)))).toBe(true);
    }
  }
});

// Assign x to the quadratic singleton and y to the free rank-one factor.
// The outer induction sign is lambda. In the localized term the seed sign
// also gains lambda. Only a negative y can occupy a B2 singleton instead.
it('retains the free determinant argument and return sign on SO9', () => {
  const G = a.rootdatum('so', 9);
  const catalog = a.oddOrthogonalClassTypes(G, { scope: 'all' });
  for (const [form, epsilon] of forms) {
    for (const [unipotentLabel, mark] of marks) {
      for (const sign of [1, -1] as const) {
        const p = catalog.classInfo({
          primary: [
            { degree: 1, sign: 1, partition: [1] },
            { degree: 1, sign, partition: [1] },
          ],
          plusOne: { rank: 0 },
          minusOne: { rank: 2, form, unipotentLabel },
        }).parameter;
        const f = a.orthogonalCharacterExpression(
          G,
          {
            residual: cusp,
            negative: trivial,
            factors: [{ degree: 1, sign, partition: [1], character: 'eta' }],
          },
          p,
        );
        const [x, y] = p.cycles.map((c) => c.element.expression);
        const coefficient = half(q.mul(mark).sub(sign).mul(epsilon));
        const allocations =
          sign === 1
            ? [
                [x, y],
                [y, x],
              ]
            : [[x, y]];
        for (const [argument, free] of allocations) {
          for (const phase of [free, { kind: 'power', value: free, exponent: -1 }]) {
            expect(f.terms).toContainEqual({
              coefficient,
              theta: { kind: 'theta', argument: [phase] },
              orthogonalPhase: [{ argument, exponent: half(q.sub(1)) }],
            });
          }
        }
        const extra = sign === -1 && epsilon === 1;
        expect(f.terms).toHaveLength(2 * allocations.length + Number(extra));
        if (extra) {
          expect(f.terms).toContainEqual({
            coefficient: new a.RationalLaurentPolynomial(q.pow(0).mul(2)),
            theta: { kind: 'theta', argument: [{ kind: 'constant', value: -1 }] },
            orthogonalPhase: [{ argument: x, exponent: half(q.sub(1)) }],
          });
        }
      }
    }
  }
});
