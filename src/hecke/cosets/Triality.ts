// Generic preferred triality traces: MIT Chevie.jl tbl/weyl3d4.jl:48–163.
// Copyright (C) 1994–2001 The Chevie Team; (c) 2025 Jean Michel and contributors.
// See LICENSES/Chevie.jl.txt.
import { MultivariateLaurentPolynomial as P } from '../../algebra/MultivariateLaurentPolynomial.js';
import { safeNumber } from '../../algebra/Rational.js';
import type { CosetLocalAction } from '../representation/CosetAction.js';
import { commonRootParameter } from '../characters/SplittingRoot.js';
import { trialityFrame } from '../weyl/cosets/TrialityFrame.js';
import { TraceReduction } from './Cocenter.js';
import type {
  GenericLocalContext,
  GenericLocalProvider,
  GenericLocalExtension,
} from './LocalTypes.js';
import { trialityTracePolynomials } from './triality/TraceData.js';

/** All seven native rows. Traces are homogeneous polynomials in (a,b);
 * only actual sparse matrix construction may need the model root r. */
export function trialityProvider(context: GenericLocalContext): GenericLocalProvider {
  const { algebra, orbit, axes, options, maxStates } = context;
  const transport = trialityFrame(algebra.group, orbit.returnDiagram);
  const [a, b] = algebra.parameters[0],
    c = b.neg();
  let chosen: P | undefined;
  if (options.rootParameter !== undefined) {
    chosen = P.of(options.rootParameter);
  }
  const root = commonRootParameter([a, b], chosen);
  const reduction = new TraceReduction(algebra, axes, orbit.returnDiagram, maxStates);
  return {
    extension(index: bigint): GenericLocalExtension {
      const i = safeNumber(index),
        row = axes.row(index),
        values = new Map<bigint, P>();
      let model: Promise<CosetLocalAction> | undefined;
      function value(j: bigint): P {
        const previous = values.get(j);
        if (previous !== undefined) {
          return previous;
        }
        const [valuation, coefficients] = trialityTracePolynomials[i][safeNumber(j)];
        const length = axes.column(j).word.length;
        let result = P.of(0);
        for (const [k, n] of coefficients.entries()) {
          if (n === 0n) {
            continue;
          }
          const power = valuation + k;
          if (power < 0 || power > length) {
            throw new Error('Triality source trace exceeds its lift length');
          }
          result = result.add(
            a
              .pow(power)
              .mul(c.pow(length - power))
              .mul(n),
          );
        }
        values.set(j, result);
        return result;
      }
      return {
        normalization: Object.freeze({
          family: '3D4',
          label: row.label,
          preferredSign: 1,
          normalizingScalar: P.of(1),
          fullTwistExponent: undefined,
          rootParameter: root,
        }),
        value,
        trace: (input) => reduction.trace(input, value),
        model: () =>
          (model ??= (async () => {
            const { trialityModel } = await import('./triality/Model.js');
            return trialityModel(i, transport.toNative, a, b, root);
          })()),
      };
    },
  };
}
