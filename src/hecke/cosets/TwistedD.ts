// Signed B restriction with U^2=1, MIT Chevie.jl weyl2d.jl:263–271.
// Copyright (c) 2025 Jean Michel and contributors. See LICENSES/Chevie.jl.txt.
import { MultivariateLaurentPolynomial as P } from '../../algebra/MultivariateLaurentPolynomial.js';
import { HeckeAlgebra } from '../HeckeAlgebra.js';
import { typeBCharacterEvaluator } from '../characters/TypeBCharacterValues.js';
import { dFrame } from '../weyl/cosets/DFrame.js';
import { columnMap } from '../representation/Columns.js';
import type { CosetLocalAction } from '../representation/CosetAction.js';
import { TraceReduction } from './Cocenter.js';
import type {
  GenericLocalContext,
  GenericLocalProvider,
  GenericLocalExtension,
} from './LocalTypes.js';

/** The preferred B pair supplies both the actual D matrices and Phi=U. */
export async function twistedDProvider(
  context: GenericLocalContext,
): Promise<GenericLocalProvider> {
  const { algebra, orbit, axes, maxStates } = context;
  const transport = await dFrame(orbit.base, orbit.returnDiagram),
    { b, bf, toStandard, embed } = transport;
  const roots = algebra.parameters[algebra.group.cartantype[0][1][0]];
  const entry = typeBCharacterEvaluator([P.of(1), P.of(-1)], roots);
  const reduction = new TraceReduction(algebra, axes, orbit.returnDiagram, maxStates);
  return {
    extension(index: bigint): GenericLocalExtension {
      const row = axes.row(index);
      if (row.parameter.family !== '2D') {
        throw new Error('Expected a preferred D pair');
      }
      const pair = row.parameter.bipartition;
      function value(j: bigint): P {
        const p = axes.column(j).parameter;
        if (p.family !== '2D') {
          throw new Error('Expected an odd signed cycle type');
        }
        return entry(pair, p.bipartition);
      }
      let model: Promise<CosetLocalAction> | undefined;
      return {
        normalization: Object.freeze({
          family: '2D',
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
            const { bipartitionRepresentation } = await import(
              '../representation/type-b/Bipartition.js'
            );
            const parameters = bf.map((_, i) => {
              if (i === 0) {
                return [P.of(1), P.of(-1)] as const;
              }
              return roots;
            });
            const action = bipartitionRepresentation(new HeckeAlgebra(b, parameters), pair);
            return {
              dimension: action.dimension,
              generator: (s: number, j: number) =>
                columnMap(action.column(embed([toStandard[s]]), j)),
              phi: (j: number) => columnMap(action.column([bf[0]], j)),
            };
          })());
        },
      };
    },
  };
}
