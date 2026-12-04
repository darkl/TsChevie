import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { twistedDCharacterInput } from './verify-twisted-d-characters.mjs';
import { verifyICCDFamilyInventory, verifyICCClassicalSeries } from './verify-icc-d.mjs';

export function iccTwistedDCases() {
  const cases = [];
  for (const r of [4, 5, 6]) {
    for (const f of ['pso-', 'so-', 'spin-', 'cso-', 'gpin-', 'gspin-', 'spin-torus-']) {
      cases.push([f, r, 0, 1, 'all']);
    }
  }
  for (const r of [7, 8]) {
    for (const f of ['pso-', 'so-', 'spin-', 'cso-', 'gpin-', 'gspin-', 'spin-torus-']) {
      cases.push([f, r, 0, 1, 'nonprincipal']);
    }
  }
  for (const f of ['spin-', 'spin-torus-']) {
    for (const Q of [3, 9]) {
      cases.push([f, 5, 0, Q, 'all']);
    }
  }
  cases.push(...[4, 6].map((r) => ['gspin-inverse-', r, 0, 1, 'all']));
  cases.push(...[3, 9].map((Q) => ['spin-', 5, 3, Q, 'all']));
  cases.push(['so-', 5, 5, 1, 'all']);
  return cases;
}

// Character and ICC fixtures use the same paired lattices and ambient graph actions.
export function iccTwistedDInput(api, entry) {
  return twistedDCharacterInput(api, {
    ...entry,
    parameters: [2 * entry.rank],
    variant: 'standard',
  });
}

export function verifyICCTwistedDInventory(fixture) {
  assert.deepEqual(
    fixture.cases.map((c) => [c.family, c.rank, c.characteristic, c.constructorField, c.selection]),
    iccTwistedDCases(),
  );
  verifyICCDFamilyInventory(fixture, 'chevie-icc-twisted-d-v1');
  for (const c of fixture.cases) {
    for (const s of c.series) {
      const phi = Array.from({ length: s.relativeRank }, (_, i) => i);
      if (s.series === 0) {
        [phi[0], phi[1]] = [phi[1], phi[0]];
      }
      assert.deepEqual(s.relativeFrobenius, phi);
    }
  }
}

export function verifyICCTwistedDSeries(api, entry, series) {
  let phi;
  if (series.relativeFrobenius.some((x, i) => x !== i)) {
    phi = series.relativeFrobenius;
  }
  return verifyICCClassicalSeries(api, entry, series, iccTwistedDInput(api, entry), phi);
}

export function representativeICCTwistedDCases(cases) {
  return cases.filter((c) => c.rank === 4 || (c.family === 'spin-' && c.rank === 5));
}

export function verifyICCTwistedDFixtures(api, representative = false) {
  const fixture = JSON.parse(
    readFileSync(new URL('./oracles/icc-twisted-d.json', import.meta.url), 'utf8'),
  );
  verifyICCTwistedDInventory(fixture);
  let cases = fixture.cases;
  if (representative) {
    cases = representativeICCTwistedDCases(cases);
  }
  const counts = { cases: 0, series: 0, polynomials: 0, coefficients: 0, numericEntries: 0 };
  for (const c of cases) {
    counts.cases++;
    for (const s of c.series) {
      const result = verifyICCTwistedDSeries(api, c, s);
      counts.series++;
      for (const key of ['polynomials', 'coefficients', 'numericEntries']) {
        counts[key] += result[key];
      }
    }
  }
  return counts;
}
