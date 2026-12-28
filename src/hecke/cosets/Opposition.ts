import type { HeckeFactorOptions } from '../characters/HeckeCharacterTypes.js';
// Preferred opposition: MIT Chevie.jl weyl2a.jl:70–95,
// weyl2e6.jl:229–276 and HeckeAlgebras.jl:838–887.
// Copyright (c) 2025 Jean Michel and contributors. See LICENSES/Chevie.jl.txt.
import { longestperm, type Word } from '../../coxeter/Coxeter.js';
import { MultivariateLaurentPolynomial as P } from '../../algebra/MultivariateLaurentPolynomial.js';
import { safeNumber } from '../../algebra/Rational.js';
import { HeckeAlgebra } from '../HeckeAlgebra.js';
import {
  monomialQuotient,
  monomialSquareRoot,
  commonRootParameter,
} from '../characters/SplittingRoot.js';
import { columnMap } from '../representation/Columns.js';
import type { CosetLocalAction } from '../representation/CosetAction.js';
import type { HeckeCosetNormalization } from './Types.js';
import { minimalTraces } from './MinimalTraces.js';
import { TraceReduction } from './Cocenter.js';
import type {
  GenericLocalContext,
  GenericLocalProvider,
  GenericLocalExtension,
} from './LocalTypes.js';

/** Normalize the common pair by c=-b. Only Q=a/c must be a Laurent unit;
 * c may have a common nonmonomial factor, since generators are scaled later. */
export async function oppositionProvider(
  context: GenericLocalContext,
  family: '2A' | '2E6',
): Promise<GenericLocalProvider> {
  const { algebra, orbit, axes, options, maxStates } = context;
  const W = algebra.group,
    ordinary = orbit.base.table,
    [a, b] = algebra.parameters[0],
    c = b.neg();
  const Q = monomialQuotient(a, c);
  if (Q === undefined || Q.terms.length !== 1) {
    throw new RangeError(
      'Opposition normalization requires Q=-a/b to be a nonzero Laurent monomial',
    );
  }
  const normalized = new HeckeAlgebra(W, Q),
    inverse = new HeckeAlgebra(W, Q.pow(-1));
  const minimum = await minimalTraces(inverse, ordinary, {});
  const ordinaryReduction = new TraceReduction(inverse, ordinary, W.rank, maxStates);
  const reduction = new TraceReduction(algebra, axes, orbit.returnDiagram, maxStates);
  const w0 = W.permtoword(longestperm(W));
  let e6Signs: readonly number[] | undefined;
  if (family === '2E6') {
    const { e6SchurModels } = await import('../characters/e6/E6SchurData.js');
    e6Signs = e6SchurModels.map((m) => m.valuation);
  }
  return {
    extension(index: bigint): GenericLocalExtension {
      const row = axes.row(index),
        character = ordinary.row(row.ordinaryIndex),
        degree = character.degree;
      const t = ordinary.value(row.ordinaryIndex, ordinary.classOf([W.cartantype[0][1][0]]));
      const numerator = BigInt(W.N) * (degree + t);
      if ((degree + t) % 2n !== 0n || numerator % degree !== 0n) {
        throw new Error('The full-twist exponent must be integral');
      }
      const kappa = numerator / degree;
      let sign: 1 | -1 = 1,
        parity = 0n;
      if (e6Signs !== undefined) {
        parity = BigInt(e6Signs[safeNumber(row.ordinaryIndex)]);
      } else {
        if (character.parameter.family !== 'A') {
          throw new Error('Expected an A opposition partition');
        }
        parity = character.parameter.partition.reduce((n, p, i) => n + BigInt(p) * BigInt(i), 0n);
      }
      if (parity % 2n !== 0n) {
        sign = -1;
      }
      let chosen: P | undefined;
      if (options.rootParameter !== undefined) {
        chosen = P.of(options.rootParameter);
      }
      const root = commonRootParameter([a, b], chosen);
      let v: P | undefined;
      if (root !== undefined) {
        v = monomialQuotient(root, c);
      }
      if (v === undefined) {
        v = monomialSquareRoot(Q);
      }
      let eta: P;
      if (kappa % 2n === 0n) {
        eta = Q.pow(safeNumber(kappa / 2n));
      } else {
        if (v === undefined) {
          throw new RangeError(
            'This opposition row needs rootParameter r with r^2=-ab (a square root of Q)',
          );
        }
        eta = v.pow(safeNumber(kappa));
      }
      const scalar = eta.pow(-1).mul(sign);
      const normalization: Omit<HeckeCosetNormalization, 'components'> = Object.freeze({
        family,
        label: row.label,
        preferredSign: sign,
        normalizingScalar: eta,
        fullTwistExponent: kappa,
        rootParameter: root,
      });
      let model: Promise<CosetLocalAction> | undefined;
      function value(j: bigint): P {
        const word = axes.column(j).word;
        if (word.length === 0) {
          // Phi has order two; its trace is constant in the generic deformation.
          return P.of(orbit.provider.extension(row.ordinaryIndex).trace([]));
        }
        const entry = ordinaryReduction.trace(inverse.basis([...word, ...w0]), (k) =>
          minimum(row.ordinaryIndex, k),
        );
        return entry.mul(eta).mul(sign).mul(c.pow(word.length));
      }
      return {
        normalization,
        value,
        trace: (input) => reduction.trace(input, value),
        model(): Promise<CosetLocalAction> {
          return (model ??= (async () => {
            const { heckeRepresentation } = await import('../representation/Dispatcher.js');
            let roots: HeckeFactorOptions = {};
            if (v !== undefined) {
              roots = { rootParameter: v };
            }
            const action = await heckeRepresentation(normalized, row.ordinaryIndex, roots);
            return {
              dimension: action.dimension,
              generator: (s: number, j: number) => columnMap(action.column([s], j), c),
              phi: (j: number) => columnMap(action.column(w0, j), scalar),
            };
          })());
        },
      };
    },
  };
}
