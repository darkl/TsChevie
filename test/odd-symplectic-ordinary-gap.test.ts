import { expect, it } from 'vitest';
import * as api from '../src/index.js';

// GAP3 gap3-jm 64365f30757f5374c86511b377d7d98eb15c1e02, U4(2).2.
// One joint alignment by multiplier coset and full centralizer order.
// Where those keys repeat, all three rows agree on the ambiguous columns.
// Row 23 has value -1 at a projective Coxeter generator (column 24):
// x^2/mu is faithful of order ten and the four conjugates have sum -1.
const orders = [
  51840, 1152, 192, 648, 216, 108, 96, 16, 10, 72, 36, 36, 24, 9, 12, 1440, 96, 96, 32, 36, 36, 12,
  8, 10, 12,
];
const weil = [10, -6, 2, 1, -2, 4, 2, -2, 0, -3, 0, 0, 2, 1, -1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
const coxeter = [64, 0, 0, -8, 4, -2, 0, 0, -1, 0, 0, 0, 0, 1, 0, -16, 0, 0, 0, 2, 2, 0, 0, -1, 0];

// Choose phases of primitive marked eigenvalues, independently of the
// character being tested. In the outer coset the common multiplier is −1.
function marks(info: api.ProjectiveSymplecticJordanInfo) {
  const { multiplierSquareClass, primary } = info.profile;
  const square = multiplierSquareClass === 'square';
  const eigenvalues: Record<string, api.Rational | number> = {
    mu: square ? 0 : new api.Rational(1, 2),
    rho: square ? 0 : new api.Rational(1, 4),
  };
  const denominators: Readonly<Record<number, number>> = square
    ? { '-1': 4, 2: 8, '-2': 5 }
    : { 1: 1, '-1': 8, '-2': 20 };
  for (const [i, block] of primary.entries()) {
    const k = i === 1 && primary[0].sign === -1 ? 5 : 1;
    eigenvalues['x' + (i + 1)] = new api.Rational(k, denominators[block.sign * block.degree]);
  }
  return { fieldSize: 3, eigenvalues };
}

it('reproduces three PGSp4(3) rows on every rational class under one common alignment', () => {
  const catalog = api.projectiveSymplecticClassTypes(api.rootdatum('psp', 4), { scope: 'all' });
  const character: api.SymplecticJordanCharacter = {
    characteristic: 0,
    multiplierCharacter: 'omega',
    factors: [{ degree: 2, sign: -1, partition: [1], character: 'eta' }],
  };
  const actual: string[] = [];
  for (const info of catalog.classTypes) {
    if (!info.classExists(3)) {
      continue;
    }
    expect(String(info.classMultiplicity.evaluate(3))).toBe('1');
    const cls = marks(info);
    const A = api.projectiveSymplecticWeilExpression(catalog.group, info.parameter);
    const B = api.symplecticCharacterExpression(catalog.group, character, info.parameter);
    actual.push(
      [
        info.profile.multiplierSquareClass,
        info.centralizerOrder.evaluate(3),
        A.specialize(cls).value,
        B.specialize({ ...cls, character: [2, -1] }).value,
        B.specialize({ ...cls, character: [2, 0] }).value,
      ].join(':'),
    );
  }
  const expected = orders.map((order, i) =>
    [
      i < 15 ? 'square' : 'nonsquare',
      order,
      weil[i],
      coxeter[i],
      i < 15 ? coxeter[i] : -coxeter[i],
    ].join(':'),
  );
  expect(actual.sort()).toEqual(expected.sort());
});
