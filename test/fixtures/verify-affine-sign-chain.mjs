import assert from 'node:assert/strict';
import { canonicalHalfPolynomial } from './verify-symplectic-values.mjs';
import {
  scale,
  traceFormula,
  shiftedUpperBound,
  strictlyNegativeShifted,
} from './affine-traces.mjs';

/** Verify a forcing chain for arbitrary-width sign arrays, with exact q>=2 bounds. */
export function verifyAffineSignChain(entry) {
  const certificate = entry.comparisonCertificate;
  assert.equal(certificate.kind, 'chevie-affine-sign-chain-v1');
  const width = entry.nonuniform.length;
  assert.equal(certificate.width, width);
  assert(
    Number.isInteger(certificate.anchor) && certificate.anchor >= 0 && certificate.anchor < width,
  );
  assert.equal(certificate.steps.length, width - 1);
  const cache = new Map();
  const formulas = certificate.tracePairs.map((pair) => {
    const [positive, negative] = pair.columns;
    assert(
      Number.isInteger(pair.heckeClass) &&
        pair.heckeClass >= 0 &&
        pair.heckeClass < entry.heckeCharacters[0].length,
    );
    assert(Number.isInteger(positive) && positive >= 0 && positive < entry.columnNames.length);
    assert(Number.isInteger(negative) && negative >= 0 && negative < entry.columnNames.length);
    assert.notEqual(positive, negative);
    assert.equal(entry.rationalClasses[positive][0], entry.rationalClasses[negative][0]);
    const first = traceFormula(entry, pair.heckeClass, positive, cache);
    const second = traceFormula(entry, pair.heckeClass, negative, cache);
    assert.deepEqual(first.base, second.base);
    assert.deepEqual(
      second.coefficients,
      first.coefficients.map((p) => scale(p, '-1')),
    );
    return first;
  });
  // Swapping every sign exchanges the two members of each checked trace pair.
  // Hence the anchor can be +1, and each step must eliminate one fresh -1.
  const assignment = Array(width).fill(0);
  assignment[certificate.anchor] = 1;

  for (const step of certificate.steps) {
    assert(Number.isInteger(step.index) && step.index >= 0 && step.index < width);
    assert.equal(assignment[step.index], 0, 'Sign was already forced');
    assert(
      Number.isInteger(step.tracePair) && step.tracePair >= 0 && step.tracePair < formulas.length,
    );
    assert(step.orientation === 1 || step.orientation === -1);
    const trial = assignment.slice();
    trial[step.index] = -1;
    const bound = shiftedUpperBound(formulas[step.tracePair], trial, step.orientation);
    assert.deepEqual(step.shiftedBound, canonicalHalfPolynomial(step.shiftedBound));
    assert.deepEqual(bound, step.shiftedBound);
    assert(strictlyNegativeShifted(bound), 'Upper bound must be negative for every q>=2');
    assignment[step.index] = 1;
  }

  assert(assignment.every((value) => value === 1));
  return {
    normalization: assignment,
    steps: certificate.steps.length,
    tracePairs: certificate.tracePairs.length,
    traceForms: cache.size,
    excluded: (2n ** BigInt(width) - 2n).toString(),
    fieldRange: 'q>=2',
  };
}
