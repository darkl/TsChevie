import { CyclotomicHalfPolynomial as Value } from '../../../../algebra/CyclotomicHalfPolynomial.js';
import { ONE, ZERO } from '../../../../algebra/LaurentPolynomial.js';
import type { Matrix } from '../../../../algebra/Matrix.js';
import {
  affineColumn,
  constantPhase,
  TorusSum,
  torusEvaluation,
  type TorusEvaluation,
} from '../../symbolic/TorusPhase.js';
import { markedExponent, type F4TorusPhase } from './Catalog.js';
import { greenProduct, type LocalModel } from './Factors.js';
import { principalPart, type Column, type Row } from './Fourier.js';
import { almostValue, type F4ClassComparison } from './Mixed.js';
import { markedChart } from './Parameters.js';
import { middleTerms } from './Middle.js';

/** Choices of rational translates in the dual and ordinary torus charts. */
export interface F4ValueMarks extends F4ClassComparison {
  readonly characterMark?: number;
  readonly classMark?: number;
}

/** One Green coefficient times exp(2πi (1,k)ᵗN(1,j)/d). */
export interface F4CharacterTerm {
  readonly coefficient: Value;
  readonly theta: Pick<F4TorusPhase, 'numerator' | 'denominator'>;
}

/** A symbolic value checked on both marked domains, even when the term list is empty. */
export interface F4CharacterExpression extends TorusEvaluation {
  readonly kind: 'irreducible' | 'uniform-projection';
  /** Actual Smith marks selected for the row and column respectively. */
  readonly characterMark: number;
  readonly classMark: number;
  readonly terms: readonly F4CharacterTerm[];
}

type Sink = (value: Value, action?: Matrix, transporter?: Matrix) => void;

function uniformTerms(row: Row, column: Column, add: Sink) {
  if (column.family.domain.type === 'F4') {
    const [u] = column.columns;
    const { green } = column.factors[0].model;
    for (const { torus, weight } of row.expansion()) {
      add(green.scalar[torus.ambient][u].scale(weight));
    }
    return;
  }
  for (const { torus, weight } of row.expansion()) {
    for (const { transporter, rows } of column.weyl.positions(torus.action)) {
      const entry = greenProduct(column.factors, rows, column.columns);
      if (!entry.isZero) {
        add(entry.scale(weight), torus.action, transporter);
      }
    }
  }
}

function ambientValue(
  index: number,
  column: Column,
  ambient: LocalModel,
  marks: F4ValueMarks,
  project: boolean,
) {
  if (!project && column.family.domain.type === 'F4') {
    return ambient.values().scalar[index][column.columns[0]];
  }
  let result = principalPart(ambient, index, column);
  if (!project) {
    for (let i = ambient.principal; i < ambient.fourier.length; i++) {
      const c = ambient.fourier[i][index];
      if (c.numerator !== 0n) {
        result = result.add(almostValue(ambient, i, column, marks).scale(c));
      }
    }
  }
  return result;
}

/** Evaluate the ordinary or projected row by transporting each rational torus position once. */
export function expression(
  row: Row,
  column: Column,
  ambient: LocalModel,
  marks: F4ValueMarks,
  project: boolean,
): F4CharacterExpression {
  const { domain } = row;
  const c = column.family.domain;
  const x = markedChart(domain.charts, marks.characterMark);
  const y = markedChart(c.charts, marks.classMark);
  const constant = constantPhase(x.numerator[0].length, y.numerator[0].length, ZERO, ONE);
  const terms = new TorusSum();
  const add: Sink = (coefficient, action, transporter) => {
    if (coefficient.isZero) {
      return;
    }
    let theta: F4CharacterTerm['theta'] = constant;
    if (action !== undefined && transporter !== undefined) {
      theta = markedExponent(domain, x, y, action, transporter);
    }
    terms.add(coefficient, theta);
  };
  if (domain.type === 'F4') {
    add(ambientValue(row.indices[0], column, ambient, marks, project));
  } else {
    uniformTerms(row, column, add);
    if (!project && !row.uniform) {
      middleTerms(row, column, add);
    }
  }
  let kind: F4CharacterExpression['kind'] = 'irreducible';
  if (project && !row.uniform) {
    kind = 'uniform-projection';
  }
  const collected = terms.terms();
  const evaluation = torusEvaluation(
    collected,
    (size, k, j) => {
      domain.point(size, k, x.mark);
      c.point(size, j, y.mark);
    },
    affineColumn,
  );
  return Object.freeze({
    kind,
    characterMark: x.mark,
    classMark: y.mark,
    terms: collected,
    ...evaluation,
  });
}
