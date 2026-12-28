import { readFileSync } from 'node:fs';
import type { JsonSchema } from './JsonSchema.ts';
import type { FixtureAPI } from './FixtureAPI.ts';
import type { CanonicalMultivariatePolynomial } from '../../src/algebra/MultivariateTypes.js';

interface HeckeOracleParameters {
  readonly variables: readonly string[];
  readonly cartan: readonly (readonly number[])[];
  readonly parameters: readonly (readonly CanonicalMultivariatePolynomial[])[];
}

/** Decode exact oracle coefficients in their declared variable order. */
export function oraclePolynomial(
  api: FixtureAPI,
  variables: readonly string[],
  terms: CanonicalMultivariatePolynomial,
): import('../../src/index.js').MultivariateLaurentPolynomial {
  return new api.MultivariateLaurentPolynomial(
    terms.map(([powers, coefficient]) => {
      const [n, d = '1'] = coefficient.split('/');
      return {
        powers: variables.map((name, i) => [name, powers[i]] as const),
        coefficient: new api.Rational(BigInt(n), BigInt(d)),
      };
    }),
  );
}

/** Recover the exact ordered roots in the ambient oracle frame. */
export function signedHeckeParent(
  api: FixtureAPI,
  c: HeckeOracleParameters,
): import('../../src/index.js').HeckeAlgebra {
  const polynomial = (terms: CanonicalMultivariatePolynomial) =>
    oraclePolynomial(api, c.variables, terms);
  const W = new api.Coxeter(c.cartan);
  return new api.HeckeAlgebra(
    W,
    c.parameters.map((p) => [polynomial(p[0]), polynomial(p[1])] as const),
  );
}

/** Increasing integer coefficients with the initial power of q. */
export interface HeckeReferencePolynomial {
  readonly coefficients: readonly string[];
  readonly valuation: number;
}

/** Shared metadata of the pinned literal-source Hecke tables. */
export interface HeckeSourceReference {
  readonly source: {
    readonly revision: string;
    readonly url: string;
    readonly license: string;
    readonly method: string;
    readonly origin: string;
    readonly sourceFiles: readonly { readonly path: string; readonly sha256: string }[];
  };
  readonly order: string;
  readonly rowParameters: readonly (readonly number[])[];
  readonly rowLabels: readonly string[];
  readonly columnLabels: readonly string[];
  readonly classWords: readonly (readonly number[])[];
  readonly classOrders: readonly number[];
  readonly classSizes: readonly number[];
  readonly schurModels: readonly (readonly number[])[];
  readonly schurs: readonly HeckeReferencePolynomial[];
}

export const referenceString: JsonSchema = { kind: 'string' };
export const referenceNumber: JsonSchema = { kind: 'number' };

/** Build a checked array shape for a literal source vector. */
export function referenceList(element: JsonSchema): JsonSchema {
  return { kind: 'array', element };
}

/** Build a checked record shape with every listed field required. */
export function referenceRecord(fields: Readonly<Record<string, JsonSchema>>): JsonSchema {
  return {
    kind: 'record',
    fields: Object.fromEntries(
      Object.entries(fields).map(([name, schema]) => [name, { optional: false, schema }]),
    ),
  };
}

export const referencePolynomial = referenceRecord({
  coefficients: referenceList(referenceString),
  valuation: referenceNumber,
});

/** Retain the complete common metadata and add the family-specific source descriptors. */
export function heckeReferenceSchema(
  family: 'E6' | 'E7' | 'E8',
  schema: string,
  extra: Readonly<Record<string, JsonSchema>>,
): JsonSchema {
  const list = referenceList,
    string = referenceString,
    number = referenceNumber;
  return referenceRecord({
    schema: { kind: 'literal', value: schema },
    family: { kind: 'literal', value: family },
    source: referenceRecord({
      revision: string,
      url: string,
      license: string,
      method: string,
      origin: string,
      sourceFiles: list(referenceRecord({ path: string, sha256: string })),
    }),
    order: string,
    rowParameters: list(list(number)),
    rowLabels: list(string),
    columnLabels: list(string),
    classWords: list(list(number)),
    classOrders: list(number),
    classSizes: list(number),
    schurModels: list(list(number)),
    schurs: list(referencePolynomial),
    ...extra,
  });
}

/** Read untrusted JSON before the family-specific type guard checks it. */
export function readHeckeReference(url: URL): unknown {
  const input: unknown = JSON.parse(readFileSync(url, 'utf8'));
  return input;
}
