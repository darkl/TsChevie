import { expect, it } from 'vitest';
import {
  CyclotomicHalfPolynomial,
  faithfulSpinCharacter,
  LaurentPolynomial,
  q,
  Rational,
  regularSpinExpression,
  ordinarySpinExtensionSelector,
  RootDatum,
  rootdatum,
  spets,
  spinExtensionPresentation,
  stableHalfSpinExpression,
  type RootDatumCoset,
} from '../src/index.js';
import {
  identity,
  integerInverse,
  multiply,
  transpose,
  type Matrix,
} from '../src/algebra/Matrix.js';

function rebase(group: RootDatum | RootDatumCoset, l: Matrix) {
  const { W, F } = group instanceof RootDatum ? spets(group) : group;
  const inv = integerInverse(l);
  const Y = transpose(inv);
  const datum = new RootDatum(multiply(W.simpleroots, l), multiply(W.simplecoroots, Y));
  const ambient = spets(datum, multiply(multiply(inv, F), l));
  return { ambient, centralBasis: multiply(W.centralCocharacters.basis, Y) };
}

const half = new Rational(1, 2);
const eighth = new Rational(1, 8);

it('carries GSpin weights and the half-integral covering translation through a basis change', () => {
  for (const [group, logarithm] of [
    [rootdatum('gpin', 5), [half, eighth, 0]],
    [rootdatum('gspin', 8), [half, 0, 0, 0, 0]],
    [rootdatum('gspin-', 8), [half, eighth, 0, 0, 0]],
    [rootdatum('gpin', 8), [half, half, 0, 0, 0, 0]],
    [rootdatum('gpin-', 8), [half, eighth, eighth, 0, 0, 0]],
  ] as const) {
    const l = identity(logarithm.length);
    const i = logarithm.length === 6 ? 2 : 1;
    l[i][0] = 1;
    const { ambient, centralBasis } = rebase(group, l);
    const model = faithfulSpinCharacter(group, 3, { logarithm });
    const row = faithfulSpinCharacter(ambient, 3, { logarithm });
    const presentation = spinExtensionPresentation(ambient);
    expect(presentation.centralBasis).toEqual(centralBasis);
    expect(presentation.characterMap).toEqual(l);
    expect(presentation.inverse).toEqual(integerInverse(l));
    expect(row.unipotent.values).toEqual(model.unipotent.values);
    for (const [j, term] of model.terms.entries()) {
      const expected = [...term.character];
      expected[0] += expected[i];
      expect(row.terms[j].character).toEqual(expected);
    }
  }
}, 30000);

it('recovers compatible central generators when the Hermite basis has the wrong glue', () => {
  const g = rootdatum('gpin', 8);
  const l = identity(6);
  [l[0], l[1]] = [l[1], l[0]];
  const { ambient, centralBasis } = rebase(g, l);
  expect(ambient.W.centralCocharacters.basis).not.toEqual(centralBasis);
  expect(spinExtensionPresentation(ambient).characterMap).toEqual(l);
  const m = identity(6);
  m[1][0] = 17;
  const x = rebase(g, m);
  const chosen = spinExtensionPresentation(x.ambient, x.centralBasis);
  expect(chosen.characterMap).toEqual(m);
  const logarithm = [half, half, 0, 0, 0, 0];
  const row = faithfulSpinCharacter(x.ambient, 3, { logarithm, centralBasis: x.centralBasis });
  expect(row.terms[0].character).toEqual([18n, 1n, 0n, 0n, 0n, 0n]);
  expect(() =>
    spinExtensionPresentation(x.ambient, [x.centralBasis[0], x.centralBasis[0]]),
  ).toThrow(/basis/);
});

it('rejects the direct product, a wrong central return and a mismatched centre basis', () => {
  const spin = rootdatum('spin', 8);
  const product = new RootDatum(
    spin.simpleroots.map((r) => [0, ...r]),
    spin.simplecoroots.map((r) => [0, ...r]),
  );
  const g = rootdatum('gspin', 8);
  const f = identity(5);
  f[0] = [-1, -1, -1, -1, -1];
  expect(() => spinExtensionPresentation(product)).toThrow(/extension/);
  expect(() => spinExtensionPresentation(spets(g, f))).toThrow(/Frobenius/);
  const plain = rootdatum('gpin', 8);
  expect(() =>
    spinExtensionPresentation(plain, [...plain.centralCocharacters.basis].reverse()),
  ).toThrow(/extension/);
});

const g = rootdatum('gpin', 8);
const l = identity(6);
l[2][0] = 1;
const { ambient } = rebase(g, l);

it('conjugates every polynomial phase in the two-centre A1 projection', () => {
  const label = {
    kind: 'uniform',
    dualRoots: [],
    tori: [{ word: [], normalizerOrder: 1n, multiplicities: [1n] }],
    column: { roots: [2], unipotent: '2' },
  } as const;
  const model = regularSpinExpression({ ...label, group: g });
  const row = regularSpinExpression({ ...label, group: ambient });
  expect(row.terms).toHaveLength(96);
  for (const [i, { theta, coefficient }] of row.terms.entries()) {
    expect(coefficient).toEqual(new CyclotomicHalfPolynomial([1]));
    expect(theta.denominator).toEqual(q.sub(1));
    // k' = kL, j' = L⁻¹j, hence theta' = L⁻¹ theta L.
    const n = model.terms[i].theta.numerator.map((r) => [...r]);
    for (const r of n) {
      r[0] = r[0].add(r[2]);
    }
    n[2] = n[2].map((x, j) => x.sub(n[0][j]));
    expect(theta.numerator).toEqual(n);
  }
  const digits = [0, 0, 1, 2, 2, 3];
  const expected = model.polynomialValue({ fieldSize: 13, character: [1, 2, 1, 2, 3, 4], digits });
  const options = { fieldSize: 13, character: [2, 2, 1, 2, 3, 4], digits };
  expect(row.polynomialValue(options)).toEqual(expected);
  expect(row.polynomialValue({ ...options, digits: [6, 0, -5, 2, 2, 3] })).toEqual(
    expected.scale(-1),
  );
});

it('pulls the weight of a stable restriction back along the chosen central cocharacters', () => {
  const m = identity(6);
  m[0][1] = 1;
  const { ambient, centralBasis } = rebase(g, m);
  const tori = [[], [1], [1, 3], [2, 1], [3, 2, 1]].map((word, i) => ({
    word,
    normalizerOrder: [24n, 4n, 8n, 3n, 4n][i],
    multiplicities: [1n],
  }));
  const expression = regularSpinExpression({
    kind: 'uniform',
    group: ambient,
    centralBasis,
    dualRoots: [1, 2, 3],
    tori,
    column: { roots: [0, 1, 2, 3], unipotent: '11111111' },
  });
  const stable = stableHalfSpinExpression(expression, { volume: 0, quotient: 0, rootSign: -1 });
  const options = { fieldSize: 5, character: [1, 2, 0, 0, 0, 0], digits: [0, 0, 0, 0, 0, 0] };
  const degree = CyclotomicHalfPolynomial.of(new LaurentPolynomial([1, 1, 1, 2, 1, 1, 1]));
  expect(stable.polynomialValues(options, { digits: [0, 1], weight: [1, 2] })).toEqual([
    degree,
    degree,
  ]);
  expect(() => stable.polynomialValues(options, { digits: [0, 1], weight: [1, 0] })).toThrow(
    /weight/,
  );
});

it('opens ordinary selectors on paired data with both norm and second-centre digits', () => {
  for (const [g, k] of [
    [rootdatum('gpin', 5), 'gspin'],
    [rootdatum('gspin-', 6), 'gspin'],
    [rootdatum('gpin', 6), 'regular-spin'],
    [rootdatum('gpin-', 6), 'regular-spin'],
  ] as const) {
    const W = g instanceof RootDatum ? g : g.W;
    const l = identity(W.rank);
    l[W.rank - 1][0] = 3;
    const { ambient, centralBasis } = rebase(g, l);
    const s = ordinarySpinExtensionSelector(ambient, { qMod8: 3 });
    const expected = ordinarySpinExtensionSelector(g, { qMod8: 3 });
    expect(s.presentation.centralBasis).toEqual(centralBasis);
    expect(s.group.kind).toBe(k);
    expect(s.characters({ limit: 3 })).toEqual(expected.characters({ limit: 3 }));
    expect(s.classes({ limit: 3 })).toEqual(expected.classes({ limit: 3 }));
    const atTwo = ordinarySpinExtensionSelector(ambient, { characteristic: 2, centralBasis });
    expect(atTwo.group.kind).toBe(k);
    expect(atTwo.presentation.characterMap).toEqual(l);
  }
});
