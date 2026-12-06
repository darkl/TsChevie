import { readFixture } from './fixtures/FixtureIO.ts';
import { readFileSync } from 'node:fs';
import { expect, it, vi } from 'vitest';
import * as api from '../src/index.js';
import * as kernel from '../src/unipotent/green/GreenKernel.js';
import { reeF4CharacterData } from '../src/unipotent/exceptional/ReeF4Characters.js';
import {
  alignReeRows,
  canonicalReePolynomial,
  verifyReeGreenInventory,
  verifyReeSpringerCase,
  verifyReeGreenCase,
  verifyReeDeterminants,
  verifyReeIdentityFlag,
  verifyReeParabolicControl,
} from './fixtures/verify-ree-f4-green.ts';
import { reeF4Input } from './fixtures/verify-ree-f4-classes.ts';

const fixture = readFixture('ree-f4-green.json', new URL('./fixtures/oracles/ree-f4-green.json', import.meta.url));

it('pins eleven ordinary Ree coset rows, nineteen columns and full stable Springer metadata', () => {
  verifyReeGreenInventory(fixture);
});

for (const entry of fixture.cases) {
  it(`Ree ${entry.frame} roots=${entry.permutation}: exact stable Springer series and geometric indices`, () => {
    verifyReeSpringerCase(api, entry);
  });

  it(`Ree ${entry.frame} roots=${entry.permutation}: every ordinary Green coefficient in both column modes`, () => {
    verifyReeGreenCase(api, entry);
  });

  it(`Ree ${entry.frame} roots=${entry.permutation}: independent integral det(I-t*wJ)`, () => {
    verifyReeDeterminants(api, fixture, entry);
  });
}

it('checks the empty-word identity flag polynomial in the field size Q=2t²', () => {
  verifyReeIdentityFlag(api, fixture.cases[0]);
});

it('uses class words to distinguish the duplicate 8a labels and survive row reordering', () => {
  const entry = fixture.cases[0];
  const table = api.greenTable(reeF4Input(api, entry), { exact: true });
  const reverse = {
    ...table,
    rowWords: [...table.rowWords!].reverse(),
    rowSeries: [...table.rowSeries!].reverse(),
    rowNames: [...table.rowNames].reverse(),
    scalar: [...table.scalar].reverse(),
  };
  expect(
    alignReeRows(reverse, entry).map((row) =>
      row.map((value: api.LaurentPolynomial|api.CyclotomicHalfPolynomial|(number|string[])[][]) => canonicalReePolynomial(api, value)),
    ),
  ).toEqual(entry.green);
  const duplicates = entry.rowNames.flatMap((name: string, i: number) => {
    if (name === '8a') {
      return [i];
    }
    return [];
  });
  expect(duplicates).toHaveLength(2);
  expect(canonicalReePolynomial(api, table.scalar[duplicates[0]][0])).not.toEqual(
    canonicalReePolynomial(api, table.scalar[duplicates[1]][0]),
  );
});

it('reads every stable Springer block without constructing Green or ICC factors', () => {
  const solve = vi.spyOn(kernel, 'greenFactorization').mockImplementation(() => {
    throw new Error('Unexpected Green factorization');
  });
  try {
    const uc = new api.UnipotentClasses(api.rootdatum('2F4'));
    expect(uc.springerSeries.map((series) => series.localSystems.length)).toEqual([
      11, 1, 3, 1, 1, 1, 1,
    ]);
    expect(uc.springerSeriesAt(8)).toBe(uc.springerSeries);
    expect(uc.closureCovers).toHaveLength(10);
    expect(solve).not.toHaveBeenCalled();
  } finally {
    vi.restoreAllMocks();
  }
});

it('shares the stable ICC catalog while distinguishing Green and actual character rows', () => {
  const uc = api.unipotentClasses(api.rootdatum('2F4'));
  expect(api.iccTable(uc).seriesCount).toBe(7);
  expect(api.unipotentValues(uc, { exact: true }).scalar).toHaveLength(21);
  expect(api.greenTable(uc, { exact: true }).scalar).toHaveLength(19);
});

it('canonicalizes equivalent half-Laurent terms and exact Phi8 coordinates', () => {
  const root2 = api.CyclotomicNumber.rootOfUnity(8).sub(api.CyclotomicNumber.rootOfUnity(8, 3));
  const polynomial = new api.CyclotomicHalfPolynomial(
    [new api.Rational(1, 2), 0, 0, 0, root2.mul(new api.Rational(1, 2))],
    -0.5,
  );
  const other = [
    [3, ['0', '1/4', '0', '-1/4']],
    [7, ['0', '0', '0', '0']],
    [-1, ['-1/-2', '0', '0', '0']],
    [3, ['0', '2/8', '0', '1/-4']],
  ] as const;
  expect(canonicalReePolynomial(api, polynomial)).toEqual(canonicalReePolynomial(api, other));
});

it('collapses the exact sqrt(2)*sqrt(2) numeric specialization inside Q(zeta8)', () => {
  const root2 = api.CyclotomicNumber.rootOfUnity(8).add(api.CyclotomicNumber.rootOfUnity(8, -1));
  expect(new api.CyclotomicHalfPolynomial([root2], 0.5).evaluate(8).toBigInt()).toBe(4n);
});

it('pairs each exceptional relative pullback with its declared integral Cartan matrix', () => {
  const series = api.unipotentClasses(api.rootdatum('2F4')).springerSeries;
  for (const block of series) {
    if (block.relativeRank === 0) {
      continue;
    }
    const n = block.relativeRank;
    const identity = Array.from({ length: n }, (_, i) =>
      Array.from({ length: n }, (_, j) => Number(i === j)),
    );
    const relative = new api.RootDatum(identity, block.relativeCartan);
    const pullback = block.relativeFrobeniusPullback!;
    const product = (a: readonly (readonly number[])[], b: readonly (readonly number[])[]) =>
      a.map((row) => b[0].map((_, j) => row.reduce((sum, x, k) => sum + x * b[k][j], 0)));
    expect(product(pullback, pullback)).toEqual(identity.map((row) => row.map((x) => 2 * x)));
    for (let i = 0; i < n; i++) {
      expect(product(relative.reflectionMatrices[i], pullback)).toEqual(
        product(pullback, relative.reflectionMatrices[block.relativeFrobenius![i]]),
      );
    }
  }
});

it('matches all preferred coset character coefficients and their exact orthogonality', () => {
  const data = reeF4CharacterData();
  const root2 = api.CyclotomicNumber.rootOfUnity(8).add(api.CyclotomicNumber.rootOfUnity(8, -1));
  expect(data.classWords).toEqual(fixture.weyl.classWords);
  expect(data.classNames).toEqual(fixture.weyl.classNames);
  expect(data.restrictions).toEqual(fixture.weyl.restrictions);
  for (let i = 0; i < data.characters.length; i++) {
    let scale = api.CyclotomicNumber.of(1);
    if (data.characterNorms[i] === 2n) {
      scale = root2;
    }
    expect(data.characters[i].map((value) => scale.mul(value).toCanonical(8))).toEqual(
      fixture.weyl.characters[i],
    );
    for (let j = 0; j < data.characters.length; j++) {
      const product =
        data.characters[i].reduce(
          (sum, value, k) => sum + value * data.characters[j][k] * data.classSizes[k],
          0n,
        ) * data.characterNorms[i];
      let expected = 0n;
      if (i === j) {
        expected = 1152n;
      }
      expect(product).toBe(expected);
    }
  }
});

it('recovers all nineteen full-group Q=2 centralizers and the unipotent mass from public class sizes', () => {
  const frobenius = api.rootdatum('2F4');
  const table = api.greenTable(frobenius, 2, { exact: true });
  const order = frobenius.groupOrder(2);
  const centralizers = table.cardClass
    .map((size) => {
      expect(order % size).toBe(0n);
      return order / size;
    })
    .sort((a, b) => {
      if (a < b) {
        return -1;
      }
      if (a > b) {
        return 1;
      }
      return 0;
    });
  expect(centralizers).toEqual([
    16n,
    16n,
    16n,
    16n,
    16n,
    16n,
    32n,
    64n,
    64n,
    128n,
    128n,
    192n,
    256n,
    384n,
    1280n,
    1280n,
    3072n,
    20480n,
    35942400n,
  ]);
  expect(table.cardClass.reduce((sum, value) => sum + value, 0n)).toBe(2n ** 24n);
});

it('matches independent Q=2 signed Green rows from both GAP parabolic inductions', () => {
  verifyReeParabolicControl(api);
});
