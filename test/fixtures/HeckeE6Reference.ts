import { isJsonValue } from './JsonValues.ts';
import { matchesJsonSchema } from './JsonSchema.ts';
import {
  heckeReferenceSchema,
  referenceList,
  referencePolynomial,
  readHeckeReference,
  type HeckeReferencePolynomial,
  type HeckeSourceReference,
} from './HeckeSourceReference.ts';

export type E6ReferencePolynomial = HeckeReferencePolynomial;

/** Literal-source oracle, independent of the runtime pool and evaluator. */
export interface E6HeckeReference extends HeckeSourceReference {
  readonly schema: 'chevie-hecke-e6-source-v1';
  readonly family: 'E6';
  readonly normalized: readonly (readonly E6ReferencePolynomial[])[];
}

const schema = heckeReferenceSchema('E6', 'chevie-hecke-e6-source-v1', {
  normalized: referenceList(referenceList(referencePolynomial)),
});
function isE6HeckeReference(input: unknown): input is E6HeckeReference {
  return isJsonValue(input) && matchesJsonSchema(schema, input);
}

/** Validate the complete committed shape before exposing the E6 table. */
export function e6HeckeReference(): E6HeckeReference {
  const input = readHeckeReference(new URL('./hecke-e6-source.json', import.meta.url));
  if (!isE6HeckeReference(input)) {
    throw new TypeError('Invalid E6 Hecke source fixture');
  }
  return input;
}
