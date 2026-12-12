import { expect, it, vi } from 'vitest';
import * as api from '../src/index.js';
import * as typeD from '../src/unipotent/type-d/TypeDSpringer.js';
import * as typeB from '../src/unipotent/classical/springer/ClassicalSpringer.js';
import { familyRationalClassPermutation } from '../src/unipotent/green/ClassProviders.js';
import { finiteField } from '../src/unipotent/FiniteField.js';

// In SO7 the involution with a single −1 plane leaves a B2 vector
// factor. In the embedded frame it has the reversed, adjoint C2 labels.
// The Springer fibre dimensions 4,1,2,0 identify the respective supports.
const embeddedB2 = new Map([
  ['11111', '1111'],
  ['311(11)', '22(11)'],
  ['311(2)', '22(2)'],
  ['221', '211'],
  ['5', '4'],
]);

for (const rank of [0, 1, 2, 3]) {
  it(
    'round trips all SO7(3) classes over an involution of negative rank ' +
      rank +
      ' against all signed tori',
    () => {
      const g = api.rootdatum('so', 7);
      const catalog = api.oddOrthogonalClassTypes(g, { scope: 'all' });
      const tori = api.twistings(g, []);
      const coordinates = Array.from({ length: 3 }, (_, i) => {
        if (i < rank) {
          return new api.Rational(1, 2);
        }
        return new api.Rational(0);
      });
      const splitting = api.rationalSemisimpleClasses(g, api.ss(g, coordinates), 3);
      for (const [branch, rational] of splitting.classes.entries()) {
        const mixed = api.mixedClasses(splitting, branch);
        const infos = [...catalog.classTypes].filter(
          (c) =>
            c.profile.primary.length === 0 &&
            (c.minusOne?.rank ?? 0) === rank &&
            (c.minusOne?.form === 'nonsplit') === (branch === 1),
        );
        expect(infos.length).toBe(mixed.classes.length);
        for (const info of infos) {
          expect(info.connectedOrderPolynomial.equals(rational.connectedOrderPolynomial)).toBe(
            true,
          );
          let labels = [info.plusOne.unipotentLabel];
          if (rank === 1) {
            labels = [embeddedB2.get(info.plusOne.unipotentLabel)!];
          }
          if (rank === 2) {
            labels = info.minusOne!.labels.map(
              (label) => label + ',' + info.plusOne.unipotentLabel,
            );
          }
          if (rank === 3) {
            labels = [...info.minusOne!.labels];
          }
          const cl = mixed.classes.find((c) => c.members.some((row) => row.name === labels[0]));
          expect(cl?.members.map((r) => r.name)).toEqual(labels);
          expect(cl?.componentStabilizerOrder).toBe(info.componentStabilizerOrder);
          for (const torus of tori) {
            const expr = api.deligneLusztigExpression(g, torus.twistWord, info.parameter);
            const actual = expr.specialize({ fieldSize: 3, eigenvalues: {} });
            const expected = api.deligneLusztigMixedValue(mixed, torus, cl!.index);
            expect(
              actual.value.equals(expected.value),
              JSON.stringify([labels, torus.twistWord]),
            ).toBe(true);
          }
        }
      }
    },
    30000,
  );
}

it('keeps uncertified root actions and nonadjoint B/C diagonal actions out of the orthogonal rule', () => {
  const ambient = api.rootdatum('so', 7);
  const field = finiteField(3, 3);
  const so = api.unipotentClasses(api.rootdatum('so', 5), 3);
  expect(familyRationalClassPermutation(so, [1, 0], field, ambient)).toBeUndefined();
  const sp = api.unipotentClasses(api.rootdatum('sp', 4), 3);
  expect(familyRationalClassPermutation(sp, [0, 1], field, ambient)).toBeUndefined();
});

it('constructs semisimple parameters and identity Green terms without a unipotent inventory', () => {
  const b = vi.spyOn(typeB, 'classicalSpringerData');
  const d = vi.spyOn(typeD, 'typeDSpringerData');
  try {
    const g = api.rootdatum('so', 21);
    const catalog = api.oddOrthogonalClassTypes(g, { scope: 'semisimple' });
    const info = catalog.classInfo({
      primary: [],
      plusOne: { rank: 5 },
      minusOne: { rank: 5, form: 'nonsplit' },
    });
    const expression = api.deligneLusztigExpression(g, [0], info.parameter);
    expect(expression.terms).toHaveLength(126);
    expect(b).not.toHaveBeenCalled();
    expect(d).not.toHaveBeenCalled();
  } finally {
    b.mockRestore();
    d.mockRestore();
  }
});
