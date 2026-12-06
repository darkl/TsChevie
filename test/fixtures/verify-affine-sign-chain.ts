import assert from 'node:assert/strict';
import type { AffineEntry, TraceCache } from './affine-traces.ts';
import {
  scale,
  shiftedUpperBound,
  strictlyNegativeShifted,
  traceFormula,
} from './affine-traces.ts';
import type { CanonicalTerm } from './canonical.ts';
import { requiredFixture } from './FixtureIO.ts';
import { canonicalHalfPolynomial } from './verify-symplectic-values.ts';
export interface AffineSignCertificate {
  readonly kind: string;
  readonly width: number;
  readonly anchor: number;
  readonly status?: string;
  readonly tracePairs: readonly {
    readonly columns: readonly number[];
    readonly heckeClass: number;
  }[];
  readonly steps: readonly {
    readonly index: number;
    readonly tracePair: number;
    readonly orientation: number;
    readonly rejectedSign?: number;
    readonly shiftedBound: readonly CanonicalTerm[];
  }[];
  readonly unresolved?: readonly number[];
  readonly relativeSigns?: readonly number[];
}
export interface AffineSignInput extends AffineEntry {
  readonly comparisonCertificate?: AffineSignCertificate;
  readonly columnNames: readonly string[];
  readonly rationalClasses: readonly (readonly number[])[];
}
export interface SignCertificateResult {
  readonly normalization: readonly number[];
  readonly traceForms: number;
  readonly fieldRange: string;
  readonly status?: string;
  readonly unresolved?: readonly number[];
  readonly steps?: number;
  readonly tracePairs?: number;
  readonly excluded?: number | string;
}

/**
 * Verify exact implications between arbitrary-width sign arrays for q>=2.
 * A v2 result can retain unresolved signs. Completeness is checked separately
 * from soundness of each bound; the anchor is a relative orientation.
 */
export function verifyAffineSignChain(entry: AffineSignInput): SignCertificateResult {
  const certificate = requiredFixture(entry.comparisonCertificate);
  const partialSchema = certificate.kind === 'chevie-affine-sign-search-v2';
  assert(partialSchema || certificate.kind === 'chevie-affine-sign-chain-v1');
  const width = entry.nonuniform.length;
  assert.equal(certificate.width, width);
  assert(
    Number.isInteger(certificate.anchor) && certificate.anchor >= 0 && certificate.anchor < width,
  );
  if (partialSchema) {
    assert(certificate.steps.length <= width - 1);
    assert(certificate.status === 'complete' || certificate.status === 'incomplete');
  } else {
    assert.equal(certificate.steps.length, width - 1);
  }
  const cache: TraceCache = new Map();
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
  // Hence the anchor can be +1. Each step must eliminate one fresh trial sign.
  const assignment: number[] = Array<number>(width).fill(0);
  assignment[certificate.anchor] = 1;

  for (const step of certificate.steps) {
    assert(Number.isInteger(step.index) && step.index >= 0 && step.index < width);
    assert.equal(assignment[step.index], 0, 'Sign was already forced');
    assert(
      Number.isInteger(step.tracePair) && step.tracePair >= 0 && step.tracePair < formulas.length,
    );
    assert(step.orientation === 1 || step.orientation === -1);
    let rejectedSign = -1;

    if (partialSchema) {
      rejectedSign = requiredFixture(step.rejectedSign);
      assert(rejectedSign === 1 || rejectedSign === -1);
    }

    const trial = assignment.slice();
    trial[step.index] = rejectedSign;
    const bound = shiftedUpperBound(formulas[step.tracePair], trial, step.orientation);
    assert.deepEqual(step.shiftedBound, canonicalHalfPolynomial(step.shiftedBound));
    assert.deepEqual(bound, step.shiftedBound);
    assert(strictlyNegativeShifted(bound), 'Upper bound must be negative for every q>=2');
    assignment[step.index] = -rejectedSign;
  }

  if (partialSchema) {
    const unresolved = assignment.flatMap((value, index) => {
      if (value === 0) {
        return [index];
      }
      return [];
    });
    let status = 'complete';

    if (unresolved.length !== 0) {
      status = 'incomplete';
    }

    assert.equal(certificate.status, status, 'An incomplete chain cannot certify every sign');
    assert.deepEqual(certificate.unresolved, unresolved);

    if (certificate.relativeSigns !== undefined) {
      assert.deepEqual(certificate.relativeSigns, assignment);
    }

    return {
      status,
      normalization: assignment,
      unresolved,
      steps: certificate.steps.length,
      tracePairs: certificate.tracePairs.length,
      traceForms: cache.size,
      fieldRange: 'q>=2',
    };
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
