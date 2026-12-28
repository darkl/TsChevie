import { MultivariateLaurentPolynomial as P } from '../../algebra/MultivariateLaurentPolynomial.js';
import { columnMap } from '../representation/Columns.js';
import type { CosetLocalAction } from '../representation/CosetAction.js';
import { minimalTraces } from './MinimalTraces.js';
import { TraceReduction } from './Cocenter.js';
import type {
  GenericLocalContext,
  GenericLocalProvider,
  GenericLocalExtension,
} from './LocalTypes.js';

/** Untwisted return action, with the existing generic character and Phi=I. */
export async function splitProvider(context: GenericLocalContext): Promise<GenericLocalProvider> {
  const { algebra, orbit, axes, options, maxStates } = context;
  const minimum = await minimalTraces(algebra, orbit.base.table, options);
  const reduction = new TraceReduction(algebra, axes, orbit.returnDiagram, maxStates);
  return {
    extension(index: bigint): GenericLocalExtension {
      const row = axes.row(index);
      let model: Promise<CosetLocalAction> | undefined;
      const value = (j: bigint) => minimum(row.ordinaryIndex, j);
      return {
        normalization: Object.freeze({
          family: 'split',
          label: row.label,
          preferredSign: 1,
          normalizingScalar: P.of(1),
          fullTwistExponent: undefined,
          rootParameter: undefined,
        }),
        value,
        trace: (input) => reduction.trace(input, value),
        model(): Promise<CosetLocalAction> {
          return (model ??= (async () => {
            const { heckeRepresentation } = await import('../representation/Dispatcher.js');
            const ordinary = await heckeRepresentation(algebra, row.ordinaryIndex, options);
            return {
              dimension: ordinary.dimension,
              generator: (s: number, j: number) => columnMap(ordinary.column([s], j)),
              phi: (j: number) => new Map([[j, P.of(1)]]),
            };
          })());
        },
      };
    },
  };
}
