import type { NativePoint } from './Exact.js';
import type { OrdinaryPageRequest } from './Types.js';
import type { CyclotomicHalfInput } from '../../../algebra/CyclotomicHalfPolynomial.js';
import type { Matrix } from '../../../algebra/Matrix.js';
import type { TorusEvaluation } from '../symbolic/TorusPhase.js';
import { splitG2Catalog } from '../irreducible/g2/Catalog.js';
import type { G2ParameterDomain } from '../irreducible/g2/Parameters.js';
import { orthogonalPlaneCatalog } from '../irreducible/torus-families/OrthogonalPlane.js';
import { suzukiCatalog } from '../irreducible/torus-families/Suzuki.js';
import type {
  TorusOrbitDomain,
  TorusOrbitExpression,
} from '../irreducible/torus-families/Orbits.js';
import { polynomial } from './Exact.js';
import { selector, termPage, type Prepared } from './Selection.js';
import type {
  OrdinaryChart,
  OrdinaryGroup,
  OrdinaryMatrix,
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
  return {
    degree,
    value(page: OrdinaryPageRequest) {
      const terms = termPage(
        expression.terms,
        page,
        ({ coefficient, theta }): OrdinaryTerm => ({
          coefficient: polynomial(coefficient),
          phase: { kind, ...chart(theta) },
        }),
      );
      return { kind: 'generic', terms };
    },
    specialize({ fieldSize, character, coordinates }: NativePoint) {
      return expression.specialize(fieldSize, character, coordinates);
    },
  };
}

function residues(domain: { readonly moduli: readonly CyclotomicHalfInput[] }, prefix: string) {
  return domain.moduli.map((modulus, i) => ({
    kind: 'residue' as const,
    name: prefix + (i + 1),
    modulus: polynomial(modulus),
  }));
}

function cyclic<
  C extends { label: string; domain: TorusOrbitDomain; centralizerOrder: CyclotomicHalfInput },
  R extends {
    label: string;
    domain: TorusOrbitDomain;
    degree: CyclotomicHalfInput;
    expression(c: C): TorusOrbitExpression;
  },
>(group: OrdinaryGroup, data: { characters: readonly R[]; classes: readonly C[] }) {
  function family(domain: TorusOrbitDomain, prefix: string) {
    return {
      series: group.kind,
      inputs: residues(domain, prefix),
      multiplicity: polynomial(domain.multiplicity),
      domain: {
        kind: 'cyclic' as const,
        actions: domain.actions.map(matrix),
        ...(domain.excludeKernel !== undefined && {
          excludeKernel: domain.excludeKernel.map(polynomial),
        }),
      },
    };
  }
  function* rows() {
    for (const native of data.characters) {
      yield {
        native,
        label: native.label,
        ...family(native.domain, 'k'),
        degree: polynomial(native.degree),
      };
    }
  }
  function* columns() {
    for (const native of data.classes) {
      yield {
        native,
        label: native.label,
        ...family(native.domain, 'j'),
        centralizerOrder: polynomial(native.centralizerOrder),
      };
    }
  }
  return selector(group, rows, columns, (r, c) => torus(r.degree, r.expression(c)));
}

export function orbital(group: Extract<OrdinaryGroup, { kind: 'plane' | 'suzuki' }>) {
  if (group.kind === 'suzuki') {
    return cyclic(group, suzukiCatalog(group));
  }
  return cyclic(group, orthogonalPlaneCatalog(group));
}

export function splitG2(group: Extract<OrdinaryGroup, { kind: 'g2' }>) {
  const data = splitG2Catalog(group);
  function family(d: G2ParameterDomain, prefix: string) {
    return {
      series: d.series,
      inputs: residues(d, prefix),
      multiplicity: polynomial(d.multiplicity),
      domain: {
        kind: 'root-torus' as const,
        chart: chart(d),
        exclusions: rationalMatrix(d.exclusions),
        actions: d.actions.map(rationalMatrix),
      },
    };
  }
  function* rows() {
    for (const native of data.characters) {
      yield {
        native,
        label: native.label,
        ...family(native.domain, 'k'),
        degree: polynomial(native.degree),
      };
    }
  }
  function* columns() {
    for (const native of data.classes) {
      const marks = [];
      if (native.mark !== undefined) {
        marks.push(native.mark);
      }
      yield {
        native,
        label: native.label,
        ...family(native.domain, 'j'),
        centralizerOrder: polynomial(native.centralizerOrder),
        marks,
      };
    }
  }
  return selector(group, rows, columns, (r, c) => torus(r.degree, r.expression(c)));
}
