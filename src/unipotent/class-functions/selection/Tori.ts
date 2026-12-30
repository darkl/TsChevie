import { cyclicModel } from './CyclicPoints.js';
import type { TorusOrbitDomain } from '../irreducible/torus-families/Orbits.js';
import type { NativePoint } from './Exact.js';
import type { OrdinaryPageRequest } from './Types.js';
import type { CyclotomicHalfInput } from '../../../algebra/CyclotomicHalfPolynomial.js';
import type { Matrix } from '../../../algebra/Matrix.js';
import { q } from '../../../algebra/LaurentPolynomial.js';
import type { TorusEvaluation } from '../symbolic/TorusPhase.js';
import { polynomial } from './Exact.js';
import { selector, phasePages, type Prepared, type Entry } from './Selection.js';
import type {
  OrdinaryChart,
  OrdinaryGroup,
  OrdinaryMatrix,
  OrdinarySelection,
  OrdinaryRationalMatrix,
  OrdinaryTerm,
} from './Types.js';

type Pencil = readonly (readonly CyclotomicHalfInput[])[];
interface Chart {
  readonly numerator: Pencil;
  readonly denominator: CyclotomicHalfInput;
}
interface Term {
  readonly coefficient: CyclotomicHalfInput;
  readonly theta: Chart;
}
interface TorusFormula extends TorusEvaluation {
  readonly terms: Iterable<Term, void, void> | readonly Term[];
}

export function matrix(m: Pencil): OrdinaryMatrix {
  return m.map((row) => row.map(polynomial));
}

/** Columns of qF−I in the given digit basis. */
export function torusRelations(action: Matrix): OrdinaryMatrix {
  return matrix(action.map((row, i) => row.map((a, j) => q.mul(a).sub(Number(i === j)))));
}

export function rationalMatrix(m: Matrix): OrdinaryRationalMatrix {
  return m.map((row) => row.map(String));
}

export function chart(c: Chart): OrdinaryChart {
  return { numerator: matrix(c.numerator), denominator: polynomial(c.denominator) };
}

export function torus(
  degree: CyclotomicHalfInput,
  expression: TorusFormula,
  kind: 'affine' | 'bilinear' = 'bilinear',
): Prepared {
  const read = phasePages(
    expression.terms,
    ({ coefficient, theta }): OrdinaryTerm => ({
      coefficient: polynomial(coefficient),
      phase: { kind, ...chart(theta) },
    }),
  );
  return {
    degree,
    value(page: OrdinaryPageRequest) {
      return { kind: 'generic', terms: read(page) };
    },
    specialize({ fieldSize, character, coordinates }: NativePoint) {
      return expression.specialize(fieldSize, character, coordinates);
    },
  };
}

interface Centre {
  readonly centralizer: {
    readonly simpleRootIndices: readonly number[];
    readonly twistWord: readonly number[];
  };
  readonly side: 'class' | 'character';
  readonly id: string;
  readonly type: string;
  readonly dimension: number;
  readonly multiplicity: CyclotomicHalfInput;
  readonly relations: Pencil;
  readonly exclusions: Matrix;
}

/** Both fixed-centre parameterizations use lattice coordinates and
 * ambient actions. Keep the chart labels specific to each provider. */
export function fixedCentre(
  d: Centre,
  normalizerOrder: number,
  source: () => Iterable<Matrix, void, void>,
) {
  let prefix = 'j';
  if (d.side === 'character') {
    prefix = 'k';
  }
  const inputs = Array.from({ length: d.dimension }, (_, i) => ({
    kind: 'lattice' as const,
    name: prefix + (i + 1),
  }));
  const domain = {
    centralizerType: d.type,
    embedding: { roots: d.centralizer.simpleRootIndices, twist: d.centralizer.twistWord },
    relations: matrix(d.relations),
    exclusions: rationalMatrix(d.exclusions),
    normalizerOrder,
  };
  function* actions(): Generator<OrdinaryRationalMatrix, void, undefined> {
    for (const action of source()) {
      yield rationalMatrix(action);
    }
  }
  return { series: d.id, inputs, multiplicity: polynomial(d.multiplicity), domain, actions };
}

export function residues(
  domain: { readonly moduli: readonly CyclotomicHalfInput[] },
  prefix: string,
) {
  return domain.moduli.map((modulus, i) => ({
    kind: 'residue' as const,
    name: prefix + (i + 1),
    modulus: polynomial(modulus),
  }));
}

type Column = { readonly centralizerOrder: CyclotomicHalfInput } & (
  | { readonly label: string }
  | { readonly projected: { readonly label: string } }
);
type Row<C> = {
  readonly label: string;
  readonly degree: CyclotomicHalfInput;
  expression(c: C): TorusFormula;
};
type Parameters = Omit<Entry<never>, 'native' | 'label' | 'centralizerOrder' | 'degree'>;

/** Pass both translate indices to a native affine torus sum. */
export function affineValue<C>(
  row: {
    readonly degree: CyclotomicHalfInput;
    expression(
      column: C,
      options: Pick<OrdinarySelection, 'characterChart' | 'classChart'>,
    ): TorusFormula;
  },
  column: C,
  selection: OrdinarySelection,
): Prepared {
  return torus(row.degree, row.expression(column, selection), 'affine');
}

/** Defer native construction until the first page. Both cursors and every
 * selected expression share the same marked catalog instance. */
export function torusCatalog<C extends Column, R extends Row<C>>(
  group: OrdinaryGroup,
  source: () => { readonly characters: readonly R[]; readonly classes: readonly C[] },
  family: (entry: R | C, prefix: 'k' | 'j') => Parameters,
  prepare: (r: R, c: C, selection: OrdinarySelection) => Prepared = (r, c) =>
    torus(r.degree, r.expression(c)),
) {
  let data: ReturnType<typeof source> | undefined;
  function* rows() {
    data ??= source();
    for (const native of data.characters) {
      yield {
        native,
        label: native.label,
        ...family(native, 'k'),
        degree: polynomial(native.degree),
      };
    }
  }
  function* columns() {
    data ??= source();
    for (const native of data.classes) {
      let label: string;
      if ('label' in native) {
        label = native.label;
      } else {
        label = native.projected.label;
      }
      yield {
        native,
        label,
        ...family(native, 'j'),
        centralizerOrder: polynomial(native.centralizerOrder),
      };
    }
  }
  return selector(group, rows, columns, prepare);
}

/** Plane and Suzuki catalogs share cyclic markings and distinct orbit actions. */
export function cyclicFamily(series: 'plane' | 'suzuki') {
  return function family({ domain: d }: { domain: TorusOrbitDomain }, prefix: string): Parameters {
    return {
      series,
      model: cyclicModel(prefix === 'k', d),
      inputs: residues(d, prefix),
      multiplicity: polynomial(d.multiplicity),
      domain: {
        kind: 'cyclic',
        actions: d.actions.map(matrix),
        ...(d.excludeKernel !== undefined && { excludeKernel: d.excludeKernel.map(polynomial) }),
      },
    };
  };
}
