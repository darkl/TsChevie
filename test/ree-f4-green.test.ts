import { readFileSync } from 'node:fs';
import { expect, it, vi } from 'vitest';
import * as api from '../src/index.js';
import * as kernel from '../src/unipotent/GreenKernel.js';
import {
  alignReeRows,
  canonicalReePolynomial,
  verifyReeGreenInventory,
  verifyReeSpringerCase,
  verifyReeGreenCase,
  verifyReeDeterminants,
  verifyReeIdentityFlag,
} from './fixtures/verify-ree-f4-green.mjs';
import { reeF4Input } from './fixtures/verify-ree-f4-classes.mjs';

const fixture = JSON.parse(
  readFileSync(new URL('./fixtures/oracles/ree-f4-green.json', import.meta.url), 'utf8'),
);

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
    rowNames: [...table.rowNames].reverse(),
    scalar: [...table.scalar].reverse(),
  };
  expect(
    alignReeRows(reverse, entry).map((row) =>
      row.map((value) => canonicalReePolynomial(api, value)),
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

it('keeps generalized ICC and actual values as separate capabilities', () => {
  const uc = api.unipotentClasses(api.rootdatum('2F4'));
  expect(() => api.iccTable(uc)).toThrow(RangeError);
  expect(() => api.unipotentValues(uc, { exact: true })).toThrow(/Ree/);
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
  ];
  expect(canonicalReePolynomial(api, polynomial)).toEqual(canonicalReePolynomial(api, other));
});

it('collapses the exact sqrt(2)*sqrt(2) numeric specialization inside Q(zeta8)', () => {
  const root2 = api.CyclotomicNumber.rootOfUnity(8).add(api.CyclotomicNumber.rootOfUnity(8, -1));
  expect(new api.CyclotomicHalfPolynomial([root2], 0.5).evaluate(8).toBigInt()).toBe(4n);
});
