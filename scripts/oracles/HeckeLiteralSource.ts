// Restricted readers for the pinned MIT Chevie.jl literal Hecke tables.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { LaurentPolynomial, q } from '../../dist/algebra/LaurentPolynomial.js';

export const heckeSourceRevision = 'a0a6890387c924be4e12cf6857c9ede87456be10';

/** Check the selected revision and every declared source digest before extraction. */
export async function checkedHeckeSources(
  checkout: string,
  inputs: readonly (readonly [path: string, sha256: string])[],
): Promise<readonly string[]> {
  assert.equal(
    execFileSync('git', ['-C', checkout, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim(),
    heckeSourceRevision,
  );
  return Promise.all(
    inputs.map(async ([path, digest]) => {
      const bytes = await readFile(resolve(checkout, path));
      assert.equal(createHash('sha256').update(bytes).digest('hex'), digest, path);
      return bytes.toString('utf8');
    }),
  );
}

/** Read the first balanced literal array following a checked marker. */
export function heckeLiteral(source: string, marker: string): string {
  const position = source.indexOf(marker);
  assert(position >= 0, marker);
  const start = source.indexOf('[', position + marker.length);
  assert(start >= 0);
  let depth = 0;
  for (let i = start; i < source.length; i++) {
    if (source[i] === '[') {
      depth++;
    } else if (source[i] === ']') {
      depth--;
      if (depth === 0) {
        return source.slice(start, i + 1);
      }
    }
  }
  throw new Error('Unterminated array after ' + marker);
}

/** Accept exact safe integer arrays only. */
export function heckeIntegers(input: unknown): number[] {
  assert(Array.isArray(input));
  assert(input.every((x: unknown) => typeof x === 'number' && Number.isSafeInteger(x)));
  return input;
}

/** Accept a rectangularity-independent array of integer vectors. */
export function heckeIntegerRows(input: unknown): number[][] {
  assert(Array.isArray(input));
  return input.map(heckeIntegers);
}

/** Accept a native vector of string labels. */
export function heckeStrings(input: unknown): string[] {
  assert(Array.isArray(input));
  assert(input.every((x: unknown) => typeof x === 'string'));
  return input;
}

const cyclotomics = new Map<number, LaurentPolynomial>();

/** Determine Phi_d by exact division in x^d-1=product of the divisor factors. */
export function sourceCyclotomic(d: number): LaurentPolynomial {
  const previous = cyclotomics.get(d);
  if (previous !== undefined) {
    return previous;
  }
  let value = q.pow(d).sub(1);
  for (let j = 1; j < d; j++) {
    if (d % j === 0) {
      value = value.divExact(sourceCyclotomic(j));
    }
  }
  cyclotomics.set(d, value);
  return value;
}

/** Exact coefficient vector with the source's initial variable exponent. */
export interface HeckeLiteralPolynomial {
  readonly coefficients: readonly string[];
  readonly valuation: number;
}
/** Read a literal matrix of Pol([...],valuation), without evaluating Julia. */
export function heckePolynomialRows(
  source: string,
  marker: string,
): readonly (readonly HeckeLiteralPolynomial[])[] {
  const entries: HeckeLiteralPolynomial[] = [];
  const encoded = heckeLiteral(source, marker).replace(
    /Pol\(\s*(?:\[([\d,\s-]*)\]\s*(?:,\s*(-?\d+))?)?\s*\)/g,
    (_all: string, coefficients: string | undefined, shift: string | undefined): string => {
      let values: number[] = [0, 1];
      if (coefficients !== undefined) {
        const parsed: unknown = JSON.parse('[' + coefficients + ']');
        values = heckeIntegers(parsed);
      }
      const polynomial = new LaurentPolynomial(values.map(BigInt), Number(shift ?? 0));
      entries.push({
        coefficients: polynomial.coefficients.map(String),
        valuation: polynomial.valuation,
      });
      return String(entries.length - 1);
    },
  );
  assert(/^[\d,\s[\]]+$/.test(encoded), 'Unrecognized literal polynomial matrix');
  const parsed: unknown = JSON.parse(encoded);
  return heckeIntegerRows(parsed).map((row) =>
    row.map((i) => {
      assert(entries[i] !== undefined);
      return entries[i];
    }),
  );
}
