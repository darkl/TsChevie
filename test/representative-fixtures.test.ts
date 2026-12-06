import { expect, it } from 'vitest';
import * as api from '../src/index.js';
import { verifyRepresentativeFixtures } from './fixtures/representative.ts';

it('checks representative complete exact matrices through every current value family', () => {
  const counts = verifyRepresentativeFixtures(api);
  expect(counts.cases).toBe(100);
  expect(counts.suites['triality-values.json']).toBe(8);
  expect(counts.suites['split-a-center-values.json']).toBe(8);
  expect(counts.suites['gspin-values.json']).toBe(5);
  expect(counts.polynomials).toBeGreaterThan(1000);
  expect(counts.coefficients).toBeGreaterThan(1000);
}, 600000);
