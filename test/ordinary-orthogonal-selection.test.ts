import { expect, it } from 'vitest';
import {
  ordinaryCharacterSelector,
  ordinarySelectionGroups,
  CyclotomicNumber,
  q,
  Rational,
  RationalLaurentPolynomial,
  type OrdinaryOrthogonalGroup,
  type OrdinaryPolynomial,
  type OrdinaryFamily,
} from '../src/index.js';
import { polynomialCombination } from '../src/unipotent/green/GreenKernel.js';
import {
  rationalValue,
  valueProduct,
} from '../src/unipotent/green/factorization/GreenPolynomials.js';

const groups = ['SO', 'O', 'PSO-image', 'PO-image', 'GSO', 'GO', 'PSO', 'PGO'] as const;
const forms = ['split', 'nonsplit'] as const;
const fields = [
  { characteristic: 0, qMod4: 1 },
  { characteristic: 0, qMod4: 3 },
  { characteristic: 2 },
] as const;
function open(
  group: OrdinaryOrthogonalGroup['group'],
  form: OrdinaryOrthogonalGroup['form'],
  field: (typeof fields)[number],
  dimension: number = 4,
) {
  return ordinaryCharacterSelector({ kind: 'orthogonal', group, form, dimension, ...field });
}

function reload<T>(x: T): T {
  const result: unknown = JSON.parse(JSON.stringify(x));
  expect(result).toStrictEqual(x);
  return x;
}

function real(p: OrdinaryPolynomial) {
  return polynomialCombination(
    p.terms.map(({ twicePower, coefficient }) => {
      if (twicePower % 2 !== 0 || coefficient.order !== 1) {
        throw new Error('Expected rational polynomial');
      }
      const [a, b = '1'] = coefficient.coefficients[0].split('/');
      return [q.pow(twicePower / 2), new Rational(BigInt(a), BigInt(b))] as const;
    }),
  );
}
function total(page: readonly OrdinaryFamily[]) {
  return rationalValue(polynomialCombination(page.map((x) => [real(x.multiplicity), 1])));
}

it('offers both Witt forms, separates rational points from finite images and validates saved branches', () => {
  const menu = ordinarySelectionGroups().filter(({ group }) => group.kind === 'orthogonal');
  for (const group of groups) {
    for (const form of forms) {
      expect(
        menu.filter(
          (x) =>
            x.group.kind === 'orthogonal' &&
            x.group.group === group &&
            x.group.form === form &&
            x.group.dimension === 4,
        ),
      ).toHaveLength(3);
    }
  }
  expect(() => open('O', 'nonsplit', fields[0], 5)).toThrow(/odd|split/);
  expect(() => open('GO', 'split', fields[0], 2)).toThrow(/plane|three/);
  expect(() =>
    ordinaryCharacterSelector({
      kind: 'orthogonal',
      group: 'O',
      form: 'split',
      dimension: 4,
      characteristic: 0,
      qMod4: 2 as 1,
    }),
  ).toThrow(/residue/);
});
for (const group of groups) {
  it('matches the row and column inventories and the symbolic group order for ' + group, () => {
    for (const [i, form] of forms.entries()) {
      for (const field of fields) {
        for (const rank of [2, 3]) {
          const p = open(group, form, field, 2 * rank);
          const { items: rows, nextOffset } = p.characters({ limit: 1000 });
          const { items: columns, nextOffset: end } = p.classes({ limit: 1000 });
          expect([nextOffset, end]).toEqual([null, null]);
          const title = [group, form, rank, JSON.stringify(field)].join(' ');
          const count = total(columns);
          expect(
            total(rows).equals(count),
            title + ' ' + String(total(rows)) + ' vs ' + String(count),
          ).toBe(true);
          const full = ['O', 'PO-image', 'GO', 'PGO'].includes(group);
          const quotient = group === 'PO-image' || group === 'PSO-image';
          const scalar = group === 'GO' || group === 'GSO';
          let order = q
            .pow(rank * (rank - 1))
            .mul(q.pow(rank).sub(1 - 2 * i))
            .mul(1 + Number(full));
          for (let d = 1; d < rank; d++) {
            order = order.mul(q.pow(2 * d).sub(1));
          }
          if (scalar) {
            order = order.mul(q.sub(1));
          }
          const target = new RationalLaurentPolynomial(
            order,
            1 + Number(quotient && field.characteristic === 0),
          );
          const mass = polynomialCombination(
            rows.map(
              (r) =>
                [
                  valueProduct([real(r.multiplicity), real(r.degree!), real(r.degree!)]),
                  1,
                ] as const,
            ),
          );
          expect(target.equals(mass), title + ' degree mass: ' + String(mass)).toBe(true);
          const classes = polynomialCombination(
            columns.map((c) => {
              const central = rationalValue(real(c.centralizerOrder!));
              const scale = central.numerator.coefficients.at(-1)!;
              const size = new RationalLaurentPolynomial(
                order.mul(central.denominator * scale).divExact(central.numerator),
                scale,
              );
              return [valueProduct([real(c.multiplicity), size]), 1] as const;
            }),
          );
          expect(
            rationalValue(classes).equals(order),
            title + ' class equation: ' + String(classes),
          ).toBe(true);
          // PGO4+ is PGL2 wr S2. For PGO4- the field involution fixes q+2 classes.
          if (rank === 2 && group === 'PGO' && field.characteristic === 0) {
            expect(
              count.equals(
                new RationalLaurentPolynomial(
                  q
                    .pow(2)
                    .add(q.mul([7, 3][i]))
                    .add([10, 8][i]),
                  2,
                ),
              ),
            ).toBe(true);
          }
        }
      }
    }
  });
}

it('retains the odd-dimensional O signs and the scalar torus on the polar quotient', () => {
  for (const field of fields) {
    for (const group of groups) {
      const p = open(group, 'split', field, 5);
      const rows = p.characters({ limit: 500 }).items;
      const cols = p.classes({ limit: 500 }).items;
      expect(total(rows).equals(total(cols))).toBe(true);
      const scalars = group === 'GO' || group === 'GSO';
      const signs = group === 'O' && field.characteristic === 0;
      const base = q.pow(4).mul(q.pow(2).sub(1)).mul(q.pow(4).sub(1));
      let factor = q.pow(0).mul(1 + Number(signs));
      if (scalars) {
        factor = q.sub(1);
      }
      const mass = polynomialCombination(
        rows.map(
          (r) =>
            [valueProduct([real(r.multiplicity), real(r.degree!), real(r.degree!)]), 1] as const,
        ),
      );
      expect(rationalValue(mass).equals(base.mul(factor))).toBe(true);
      const linear = rows.filter(
        (r) => real(r.degree!).equals(1) && r.inputs.length === Number(scalars),
      );
      const identity = cols.find(
        (c) =>
          real(c.centralizerOrder!).equals(base.mul(factor)) &&
          (!signs || c.marks.some((m) => m.kind === 'central-scalar' && m.sign === -1)),
      )!;
      for (const r of linear) {
        const pair = { characterId: r.id, classId: identity.id };
        reload(p.expression(pair));
        let size = 4;
        if (field.characteristic === 0) {
          size = 6 - field.qMod4;
        }
        if (scalars) {
          const value = p.specialize(pair, {
            fieldSize: size,
            character: [1],
            eigenvalues: { c: '1/' + (size - 1) },
          });
          expect(value.a).toEqual(CyclotomicNumber.rootOfUnity(size - 1).toJSON());
        } else {
          const v = p.specialize(pair, { fieldSize: size });
          const negative = r.marks.some((m) => m.kind === 'central-scalar' && m.sign === -1);
          expect(v.a.coefficients).toEqual([String(1 - 2 * Number(negative))]);
        }
      }
      expect(linear.length).toBe((1 + Number(field.characteristic === 0)) * (1 + Number(signs)));
    }
  }
});

// Tensor cover of SO4. The two signs distinguish the products of Gauss sums,
// including the quadratic-extension sign of the nonsplit pair.
it('orders both SO4 constituents on the two regular rational marks before specializing', () => {
  for (const [i, form] of forms.entries()) {
    for (const field of [fields[0], fields[1]]) {
      const p = open('SO', form, field);
      const rows = p
        .characters({ limit: 100 })
        .items.filter(
          (x) =>
            x.domain.kind === 'orthogonal-dual' &&
            x.domain.positive?.form === 'split' &&
            x.domain.negative?.form === form &&
            x.domain.constituent !== undefined,
        );
      expect(rows).toHaveLength(2);
      for (const [j, mark] of ['2,2(11)', '2,2(2)'].entries()) {
        const c = p
          .classes({ limit: 150 })
          .items.find(
            (x) => x.domain.kind === 'orthogonal-class' && x.domain.plusOne?.label === mark,
          )!;
        for (const [k, r] of rows.entries()) {
          const pair = { characterId: r.id, classId: c.id };
          const e = reload(p.expression(pair));
          if (e.value.kind !== 'generic') {
            throw new Error('Expected the selected residue');
          }
          const value = polynomialCombination(
            e.value.terms.items.map((t) => [real(t.coefficient), 1]),
          );
          const sign = (-1) ** (i + j + k + Number(field.qMod4 === 3));
          expect(new RationalLaurentPolynomial(q.mul(sign).add(1), 2).equals(value)).toBe(true);
          const size = 6 - field.qMod4;
          expect(p.specialize(pair, { fieldSize: size }).a.coefficients).toEqual([
            String((1 + size * sign) / 2),
          ]);
        }
      }
    }
  }
});
