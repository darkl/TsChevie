import type { NativePoint } from './Exact.js';
import type { OrdinaryPageRequest } from './Types.js';
import { CyclotomicHalfPolynomial } from '../../../algebra/CyclotomicHalfPolynomial.js';
import type {
  CyclotomicHalfInput,
  CyclotomicRadicalValue,
} from '../../../algebra/CyclotomicHalfPolynomial.js';
import type { CyclotomicNumber } from '../../../algebra/CyclotomicNumber.js';
import type { SymbolicClassCondition, SymbolicElement } from '../symbolic/SymbolicElementTypes.js';
import type {
  DeligneLusztigExpressionSpecialization,
  EigenvalueExpression,
} from '../symbolic/ExpressionTypes.js';
import type {
  SymplecticCharacterCondition,
  OrthogonalCharacterPower,
} from '../irreducible/even-symplectic/EvenCharacterTypes.js';
import type { LinearCharacterCondition } from '../irreducible/type-a/LinearCharacterTypes.js';
import type { OrdinaryInput, OrdinaryTerm } from './Types.js';
import { polynomial } from './Exact.js';
import { termPage, type Prepared } from './Selection.js';

export function eigenvalue(element: SymbolicElement): OrdinaryInput {
  if (element.expression.kind === 'eigenvalue') {
    return { kind: 'eigenvalue', name: element.expression.name, element };
  }
  if (element.variables.length !== 1) {
    throw new Error('A primary requires one independent variable');
  }
  return { kind: 'eigenvalue', name: element.variables[0].name, element };
}

export function coordinate({
  name,
  modulus,
}: {
  name: string;
  modulus: CyclotomicHalfInput;
}): OrdinaryInput {
  return { kind: 'residue', name, modulus: polynomial(modulus) };
}

export function capacity(condition: {
  degree: number;
  required: number;
  available: CyclotomicHalfInput;
  sign?: 1 | -1;
}) {
  const { degree, required, available, sign } = condition;
  return {
    degree,
    required,
    available: polynomial(available),
    ...(sign !== undefined && { sign }),
  };
}

interface Term {
  readonly coefficient: CyclotomicHalfInput;
  readonly theta: { readonly argument: readonly EigenvalueExpression[] };
  readonly multiplier?: Extract<OrdinaryTerm['phase'], { kind: 'eigenvalues' }>['multiplier'];
  readonly orthogonalPhase?: readonly OrthogonalCharacterPower[];
  readonly quadraticMinusOne?: true;
  readonly qMod4?: 1 | 3;
}
interface Branch {
  readonly qMod4: 1 | 3;
  readonly terms: readonly Term[];
  readonly coreCentralSign?: 1 | -1;
}
interface NativePrimary {
  readonly degree: CyclotomicHalfInput;
  readonly conditions: readonly SymbolicClassCondition[];
  readonly characterConditions: readonly (
    | LinearCharacterCondition
    | SymplecticCharacterCondition
  )[];
  specialize(point: DeligneLusztigExpressionSpecialization): {
    value: CyclotomicNumber | CyclotomicRadicalValue;
  };
}

export function fixQuadraticSign(term: Term, residue: 1 | 3): Term {
  if (term.quadraticMinusOne !== true) {
    return term;
  }
  const { quadraticMinusOne, ...base } = term;
  if (residue === 3) {
    return { ...base, coefficient: CyclotomicHalfPolynomial.of(term.coefficient).scale(-1) };
  }
  return base;
}

function contribution(term: Term): OrdinaryTerm {
  return {
    coefficient: polynomial(term.coefficient),
    phase: {
      kind: 'eigenvalues',
      arguments: term.theta.argument,
      ...(term.multiplier !== undefined && { multiplier: term.multiplier }),
      powers: (term.orthogonalPhase ?? []).map(({ argument, exponent }) => ({
        argument,
        exponent: polynomial(exponent),
      })),
    },
  };
}

export function primary(
  value: NativePrimary &
    ({ readonly terms: readonly Term[] } | { readonly branches: readonly Branch[] }),
): Prepared {
  const characterConditions = value.characterConditions.map((c) => {
    if (c.kind === 'scalar-trivial') {
      throw new RangeError('Scalar descent requires a quotient selector');
    }
    return c;
  });
  return {
    degree: value.degree,
    classConditions: value.conditions,
    characterConditions,
    specialize(point: NativePoint) {
      return value.specialize(point).value;
    },
    value(page: OrdinaryPageRequest) {
      let branches: readonly Branch[];
      if ('branches' in value) {
        branches = value.branches;
      } else if (value.terms.some((t) => t.qMod4 !== undefined || t.quadraticMinusOne === true)) {
        branches = ([1, 3] as const).map((qMod4) => ({
          qMod4,
          terms: value.terms
            .filter((t) => t.qMod4 === undefined || t.qMod4 === qMod4)
            .map((t) => fixQuadraticSign(t, qMod4)),
        }));
      } else {
        return { kind: 'generic', terms: termPage(value.terms, page, contribution) };
      }
      return {
        kind: 'cases',
        branches: branches.map(({ qMod4, terms, coreCentralSign }) => ({
          condition: { kind: 'residue', modulus: 4, residue: qMod4 },
          ...(coreCentralSign !== undefined && { coreCentralSign }),
          terms: termPage(terms, page, contribution),
        })),
      };
    },
  };
}
