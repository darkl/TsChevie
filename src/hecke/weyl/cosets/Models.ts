import { safeNumber } from '../../../algebra/Rational.js';
import { cosetAction } from '../../representation/CosetAction.js';
import type { CosetContext, LocalExtension } from './Context.js';
import type { PreferredWeylExtension, PreferredWeylModel } from './Types.js';

/** Reuse the same cyclic sparse action as generic Hecke coset models. */
export async function preferredModel(
  context: CosetContext,
  extension: PreferredWeylExtension,
  locals: readonly LocalExtension[],
): Promise<PreferredWeylModel> {
  safeNumber(extension.row.degree);
  const models = await Promise.all(locals.map((local) => local.model()));
  return cosetAction(
    context,
    extension.row.degree,
    extension.row.label,
    () => context.ordinary.size,
    models,
    { extension },
  );
}
