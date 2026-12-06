import { isJsonObject, type JsonValue } from './JsonValues.ts';

/** Structural field requirements generated from the committed oracle schemas. */
export interface JsonSchemaField {
  readonly optional: boolean;
  readonly schema: JsonSchema;
}

/** Exact serializable shapes; tuples retain coefficient and local-system coordinates. */
export type JsonSchema =
  | { readonly kind: 'never' | 'string' | 'number' | 'boolean' | 'null' }
  | { readonly kind: 'literal'; readonly value: string | number | boolean }
  | { readonly kind: 'array'; readonly element: JsonSchema }
  | { readonly kind: 'tuple'; readonly elements: readonly JsonSchema[] }
  | { readonly kind: 'union'; readonly alternatives: readonly JsonSchema[] }
  | { readonly kind: 'record'; readonly fields: Readonly<Record<string, JsonSchemaField>> };

/** Check the complete recursive shape, retaining additional provenance fields. */
export function matchesJsonSchema(schema: JsonSchema, value: JsonValue): boolean {
  switch (schema.kind) {
    case 'never':
      return false;
    case 'string':
      return typeof value === 'string';
    case 'number':
      return typeof value === 'number' && Number.isFinite(value);
    case 'boolean':
      return typeof value === 'boolean';
    case 'null':
      return value === null;
    case 'literal':
      return value === schema.value;
    case 'array':
      return (
        Array.isArray(value) && value.every((entry) => matchesJsonSchema(schema.element, entry))
      );
    case 'tuple':
      return (
        Array.isArray(value) &&
        value.length === schema.elements.length &&
        schema.elements.every((element, index) => matchesJsonSchema(element, value[index]))
      );
    case 'union':
      return schema.alternatives.some((alternative) => matchesJsonSchema(alternative, value));
    case 'record':
      if (!isJsonObject(value)) {
        return false;
      }

      return Object.entries(schema.fields).every(([name, field]) => {
        const entry = value[name];

        if (entry === undefined) {
          return field.optional;
        }

        return matchesJsonSchema(field.schema, entry);
      });
  }
}
