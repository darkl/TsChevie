import { condition, typeAForm } from './Fields.js';
import { groupKey } from '../Field.js';
import { intermediateTypeACatalog } from '../../irreducible/type-a/intermediate/IntermediateCatalog.js';
import type { IntermediateTypeABranch } from '../../irreducible/type-a/intermediate/CatalogTypes.js';
import {
  intermediateTypeAPresentation,
  type IntermediateTypeAPresentationOptions,
} from '../../irreducible/type-a/intermediate/CentralPresentation.js';
import type { OrdinarySelectorOptions } from '../Types.js';
import { integer } from '../Exact.js';
import type { OrdinaryTypeAGroup, OrdinaryTypeAChoice, OrdinaryTypeARequest } from './Types.js';

/** Named series, central presentation or based root datum to resolve before choosing a field. */
export type OrdinaryTypeAInput =
  | OrdinaryTypeARequest
  | Parameters<typeof intermediateTypeAPresentation>[0];

function catalog(input: OrdinaryTypeAInput, options?: IntermediateTypeAPresentationOptions) {
  if (!('kind' in input)) {
    return {
      kind: 'type-a' as const,
      catalog: intermediateTypeAPresentation(input, options).catalog,
    };
  }
  const { kind, dimension } = input;
  const budget = {
    ...(options?.maximumTerms !== undefined && { maximumTerms: options.maximumTerms }),
  };
  if (kind === 'type-a') {
    const { form, kernelOrder, frobenius, kernelCoordinates } = input;
    return {
      kind,
      catalog: intermediateTypeACatalog(dimension, form, {
        kernelOrder,
        ...budget,
        ...(kernelCoordinates !== undefined && {
          kernelCoordinates: kernelCoordinates.map(integer),
        }),
        ...(frobenius !== undefined && { frobenius }),
      }),
    };
  }
  const form = typeAForm(input);
  let kernelOrder = 1;
  if (kind === 'pgl' || kind === 'pgu') {
    kernelOrder = dimension;
  }
  return { kind, catalog: intermediateTypeACatalog(dimension, form, { kernelOrder, ...budget }) };
}

function group(
  kind: OrdinaryTypeAGroup['kind'],
  branch: IntermediateTypeABranch,
): OrdinaryTypeAGroup {
  const { dimension, form, kernelOrder, kernelCoordinates, frobenius, fieldIndex } = branch;
  if (kind === 'type-a') {
    return Object.freeze({
      kind,
      dimension,
      form,
      kernelOrder,
      fieldIndex,
      kernelCoordinates: Object.freeze(kernelCoordinates.map(String)),
      frobenius,
    });
  }
  return Object.freeze({ kind, dimension, fieldIndex });
}

/**
 * List attainable determinant branches for a named group, central presentation or based datum.
 * A datum uses intermediateTypeAPresentation, including the actual central Frobenius.
 * Recompute the menu after changing dimension, isogeny or attachment.
 * @example
 * ordinaryTypeABranches({kind:'psu',dimension:3}).map(b=>b.group.fieldIndex); // [1, 2, 3, 6]
 */
export function ordinaryTypeABranches(
  input: OrdinaryTypeAInput,
  options?: Omit<IntermediateTypeAPresentationOptions, 'maximumTerms'>,
): readonly OrdinaryTypeAChoice[] {
  const { kind, catalog: data } = catalog(input, options);
  return data.fieldIndices.flatMap((index) => {
    const branch = data.branch(index);
    const field = condition(branch);
    if (field === undefined) {
      return [];
    }
    const choice = group(kind, branch);
    return [{ group: choice, field, id: groupKey(choice) }];
  });
}

export function resolveTypeA(input: OrdinaryTypeAGroup, limits?: OrdinarySelectorOptions) {
  const { kind, catalog: data } = catalog(input, limits);
  const branch = data.branch(input.fieldIndex);
  const field = condition(branch);
  if (field === undefined) {
    throw new RangeError('No prime power satisfies this determinant branch and central action');
  }
  return { group: group(kind, branch), field, branch };
}
