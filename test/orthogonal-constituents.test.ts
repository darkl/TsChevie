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

// The stable lines in the hyperbolic plane have eigenvalues x and x^-1.
// The only remaining stable isotropic line is the bottom of the 3-chain.
// Its quotient has no separating defect, so it drops out of the difference.
it('induces the ordered difference through a free determinant factor', () => {
  for (const [form, epsilon] of forms) {
    const G = group(3, form);
    const catalog = a.evenOrthogonalClassTypes(G, { scope: 'all' });
    const p = catalog.classInfo({
      primary: [{ degree: 1, sign: 1, partition: [1] }],
      plusOne: { rank: 2, form, unipotentLabel: '2,2(11)' },
    }).parameter;
    const x = p.cycles[0].element.expression;
    const [plus, minus] = orders.map(([constituent, sign]) => {
      const f = a.orthogonalCharacterExpression(
        G,
        {
          factors: [{ degree: 1, sign: 1, partition: [1], character: 'eta' }],
          residual: plane('split'),
          negativePlane: { form },
          constituent,
        },
        p,
      );
      expect(f.terms.filter((t) => t.quadraticMinusOne)).toEqual(
        [x, { kind: 'power', value: x, exponent: -1 }].map((argument) => ({
          theta: { kind: 'theta', argument: [argument] },
          coefficient: half(a.q.mul(epsilon * sign)),
          quadraticMinusOne: true,
        })),
      );
      return f;
    });
    const shared = (f: a.OrthogonalCharacterExpression) =>
      f.terms.filter((t) => !t.quadraticMinusOne);
    expect(shared(plus)).toEqual(shared(minus));
    // At q=7 a primitive sixth root and its inverse sum to 1.
    const options = { fieldSize: 7, eigenvalues: { x1: new a.Rational(1, 6) }, character: [1] };
    expect(
      plus
        .specialize(options)
        .value.sub(minus.specialize(options).value)
        .equals(-7 * epsilon),
    ).toBe(true);
  }
});

it('uses the relative fork of two degenerate labels and no constituent selector', () => {
  const G = group(4, 'split');
  const catalog = a.evenOrthogonalClassTypes(G, { scope: 'all' });
  const fork = (characterIndex: number) => ({ rank: 2, characterIndex });
  for (const label of ['2,11', '11,2']) {
    const p = catalog.classInfo({
      primary: [],
      plusOne: { rank: 2, form: 'split', unipotentLabel: '2,11' },
      minusOne: { rank: 2, form: 'split', unipotentLabel: label },
    }).parameter;
    for (const i of [1, 2])
      for (const j of [1, 2]) {
        const row = { factors: [], residual: fork(i), negative: fork(j) };
        const v = a.orthogonalCharacterExpression(G, row, p);
        expect(v.terms).toEqual([
          ...((i === j) === (label === '2,11')
            ? [{ coefficient: new a.RationalLaurentPolynomial(a.q.pow(2).mul(2)), theta }]
            : []),
          {
            coefficient: new a.RationalLaurentPolynomial(a.q.mul(2)),
            theta,
            quadraticMinusOne: true,
          },
        ]);
        expect(() => a.orthogonalCharacterExpression(G, { ...row, constituent: '+' }, p)).toThrow(
          /nondegenerate/,
        );
      }
  }
});

// Waldspurger 4.4(b)(iv). Interchanging the two dual signs twists
// by the spinor norm, even when the relative defects have opposite signs.
it('keeps the order under spinor exchange on a mixed SO10 class', () => {
  for (const [form] of forms) {
    const G = group(5, form);
    const p = a.evenOrthogonalClassTypes(G, { scope: 'all' }).classInfo({
      primary: [{ degree: 1, sign: 1, partition: [1] }],
      plusOne: { rank: 2, form: 'split', unipotentLabel: '2,2(11)' },
      minusOne: { rank: 2, form, unipotentLabel: '2,2(11)' },
    }).parameter;
    const four = {
      rank: 4,
      form,
      characterIndex: a
        .unipotentCharacters(group(4, form))
        .characters.findIndex((c) => c.name === (form === 'split' ? 'D4' : '.3')),
    };
    for (const [constituent] of orders) {
      const source = a.orthogonalCharacterExpression(
        G,
        { factors: [], residual: four, negative: plane('split'), constituent },
        p,
      );
      const target = a.orthogonalCharacterExpression(
        G,
        { factors: [], residual: plane('split'), negative: four, constituent, spinorTwist: true },
        p,
      );
      expect(target.degree).toEqual(source.degree);
      expect(target.terms).toHaveLength(source.terms.length);
      for (const term of source.terms) {
        expect(target.terms).toContainEqual(term);
      }
    }
  }
});
