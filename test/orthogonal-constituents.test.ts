import { expect, it } from 'vitest';
import * as a from '../src/index.js';

const half = (p: a.LaurentPolynomial) => new a.RationalLaurentPolynomial(p, 2);
const one = a.q.pow(0);
const labels = [
  ['2,2(11)', 1],
  ['2,2(2)', -1],
] as const;
const orders = [
  ['+', 1],
  ['-', -1],
] as const;
const theta = { kind: 'theta', argument: [] };
const forms = [
  ['split', 1],
  ['nonsplit', -1],
] as const;
type Form = (typeof forms)[number][0];
const plane = (form: Form) => ({ rank: 1, form, characterIndex: 0 });
const group = (rank: number, form: Form) =>
  form === 'split' ? a.rootdatum('so', 2 * rank) : a.rootdatum('so-', 2 * rank);

// On the tensor cover take t_b x t_c. The equal-sign and opposite-sign
// pairs of exceptional SL2 principal rows give (1 +/- delta q kappa(bc))/2.
// For exchanged factors the lifted quadratic Gauss sum is -delta q.
it('orders the two SO4 constituents at regular unipotents in both Witt forms', () => {
  for (const [form, epsilon] of forms) {
    const G = group(2, form);
    const catalog = a.evenOrthogonalClassTypes(G, { scope: 'all' });
    for (const [label, mark] of labels) {
      const p = catalog.classInfo({
        primary: [],
        plusOne: { rank: 2, form, unipotentLabel: label },
      }).parameter;
      for (const [constituent, sign] of orders) {
        const row = { factors: [], residual: plane('split'), negative: plane(form), constituent };
        const f = a.orthogonalCharacterExpression(G, row, p);
        expect(f.degree).toEqual(half(epsilon === 1 ? a.q.add(1).pow(2) : a.q.pow(2).add(1)));
        expect(f.terms).toEqual([
          { coefficient: half(one), theta },
          { coefficient: half(a.q.mul(mark * sign * epsilon)), quadraticMinusOne: true, theta },
        ]);
        for (const q of [3, 5]) {
          const delta = q === 3 ? -1 : 1;
          expect(
            f
              .specialize({ fieldSize: q, eigenvalues: {} })
              .value.equals((1 + delta * q * mark * sign * epsilon) / 2),
          ).toBe(true);
        }
      }
    }
  }
});

// A hyperbolic plane carrying x and x^-1 has connected GL1 centralizer.
// Removing it from the positive dual space leaves the SO4 pair. Removing
// it from a split negative plane gives two phases of weight 1/2 carrying
// the same quadratic character of x. An anisotropic plane cannot take x.
it('keeps the separating coefficient on a mixed SO6 class and its central translate', () => {
  const x = a.symbolicElement('x', { fieldDegree: 1 });
  for (const [form, epsilon] of forms) {
    const G = group(3, form);
    const trivial = a
      .unipotentCharacters(a.rootdatum('so', 4))
      .characters.findIndex((c) => c.degree.equals(1));
    for (const [label, mark] of labels) {
      const block = { rank: 2, form, unipotentLabel: label };
      for (const [constituent, sign] of orders) {
        const row = {
          factors: [],
          residual: { rank: 2, characterIndex: trivial },
          negative: plane(form),
          constituent,
        };
        for (const negative of [false, true]) {
          const p: a.EvenOrthogonalJordanParameter = {
            kind: 'even-orthogonal',
            stratum: 'semisimple-cycles',
            orientation: 'unique',
            cycles: [{ element: x, sign: 1, length: 1, multiplicity: 1, unipotentPartition: [1] }],
            ...(negative ? { minusOne: block } : { plusOne: block }),
          };
          const f = a.orthogonalCharacterExpression(G, row, p);
          const central = negative ? epsilon : 1;
          expect(f.terms).toEqual([
            {
              coefficient: half(one.mul(central)),
              theta,
              ...(negative ? { quadraticMinusOne: true } : {}),
            },
            ...(epsilon === 1
              ? [
                  {
                    coefficient: new a.RationalLaurentPolynomial(one),
                    theta,
                    orthogonalPhase: [{ argument: x.expression, exponent: half(a.q.sub(1)) }],
                  },
                ]
              : []),
            {
              coefficient: half(a.q.mul(central * epsilon * sign * mark)),
              theta,
              ...(negative ? {} : { quadraticMinusOne: true }),
            },
          ]);
        }
      }
    }
  }
});

// The defect-two interval characters at 5311 are 01 and 11 (odd
// sizes 1,3,5). In the nonsplit form the chosen origin changes the
// first space, so the two signs at the origin are opposite. Forgetting
// this would give a half-integral rational value at q=3.
it('transports the two local systems separately at 5311 in SO10', () => {
  for (const [form, epsilon] of forms) {
    const G = group(5, form);
    const catalog = a.evenOrthogonalClassTypes(G, { scope: 'all' });
    const name = epsilon === 1 ? 'D4' : '.3';
    const characterIndex = a
      .unipotentCharacters(group(4, form))
      .characters.findIndex((c) => c.name === name);
    for (const [x, sx] of [
      ['11', 1],
      ['2', -1],
    ] as const)
      for (const [y, sy] of [
        ['11', 1],
        ['2', -1],
      ] as const) {
        const p = catalog.classInfo({
          primary: [],
          plusOne: { rank: 5, form, unipotentLabel: `5311(${x},${y})` },
        }).parameter;
        for (const [constituent, sign] of orders) {
          const f = a.orthogonalCharacterExpression(
            G,
            {
              factors: [],
              residual: { rank: 4, form, characterIndex },
              negative: plane('split'),
              constituent,
            },
            p,
          );
          expect(f.terms).toEqual(
            sx === epsilon
              ? []
              : [
                  { coefficient: half(a.q.pow(3)), theta },
                  {
                    coefficient: half(a.q.pow(4).mul(-epsilon * sy * sign)),
                    quadraticMinusOne: true,
                    theta,
                  },
                ],
          );
        }
      }
  }
});
