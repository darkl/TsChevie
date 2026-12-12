import { expect, it } from 'vitest';
import * as api from '../src/index.js';
import {
  liftBranches,
  projectiveLiftClass,
} from './fixtures/verify-projective-orthogonal-lifts.ts';

// Check the full labeled Green tables here. The installed-package verifier
// runs the larger ambient intersections with both choices of lift sign.
for (const branch of liftBranches) {
  it(`keeps the PSO16 ${branch.name} labels on the two GL2(F25) returns`, () => {
    const { mixed } = projectiveLiftClass(api, branch);
    const table = api.greenTable(mixed.unipotentClasses, { exact: true, fieldSize: 5 });
    expect(table.columnNames).toEqual(['11,11,11,11', ...branch.members, '2,2,2,2']);
    expect(table.factorRows).toEqual([
      [0, 0],
      [0, 1],
      [1, 0],
      [1, 1],
    ]);

    // On GL2(Q), the identity values are 1±Q and both regular values are 1.
    const split = new api.LaurentPolynomial([1, 0, 1]);
    const nonsplit = new api.LaurentPolynomial([1, 0, -1]);
    const regular = new api.LaurentPolynomial([1]);
    const expected = [split, nonsplit].flatMap((a) =>
      [split, nonsplit].map((b) =>
        [a.mul(b), a, b, regular].map((p) => api.CyclotomicHalfPolynomial.of(p).toCanonical(1)),
      ),
    );
    expect(table.scalar.map((row) => row.map((p) => p.toCanonical(1)))).toEqual(expected);
  });
}
