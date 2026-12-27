import type {
  CyclotomicHalfPolynomial,
  CyclotomicRadicalValue,
} from '../../../../algebra/CyclotomicHalfPolynomial.js';
import {
  equalMatrices,
  fractions,
  integerInverse,
  rationalMultiply,
  transpose,
  type Matrix,
} from '../../../../algebra/Matrix.js';
import type { Rational } from '../../../../algebra/Rational.js';
import type { ValuePolynomial } from '../../../../algebra/RationalLaurentPolynomial.js';
import type { Permutation } from '../../../../coxeter/Coxeter.js';
import { composePermutation } from '../../../../coxeter/WeylEnumeration.js';
import { RootDatum } from '../../../../rootdata/RootDatum.js';
import { spets, type RootDatumCoset } from '../../../../rootdata/RootDatumCoset.js';
import { subspets, type RootDatumSubcoset } from '../../../../rootdata/RootDatumSubcoset.js';
import { rootSubsystem } from '../../../../rootdata/RootSubsystem.js';
import {
  identityPermutation,
  preservePositiveBase,
  reducedWord,
  wordMatrix,
} from '../../../../rootdata/semisimple/geometric/SemisimpleWeyl.js';
import {
  enumerationBudget,
  pairing,
} from '../../../../rootdata/semisimple/geometric/TorsionCoordinates.js';
import { connectedTransport } from '../../../../rootdata/semisimple/tori/TorusIntersectionTransports.js';
import { familySymbolicOrdinaryGreenRow } from '../../../green/ClassProviders.js';
import { unipotentClasses } from '../../../green/UnipotentClasses.js';
import { greenTable } from '../../../green/ValueTables.js';
import { uniqueColumn } from '../../DeligneLusztigContributions.js';
import type { DeligneLusztigUnipotentClassIndex } from '../../DeligneLusztigMixedTypes.js';
import {
  centralTorusExpression,
  type CentralTorusExpression,
} from '../../symbolic/CentralExpression.js';
import {
  freezePolynomialMatrix,
  torusEvaluation,
  torusPhaseNumerator,
  TorusSum,
} from '../../symbolic/TorusPhase.js';
import { fibreDegree } from '../spin/FaithfulSpinCharacter.js';
import { spinExtensionPresentation } from '../spin/SpinExtension.js';
import { spinFrame, spinTorusWeight } from '../spin/SpinFrame.js';
import {
  connectedActions,
  uniformCoefficients,
  type SpinTorusData,
} from '../spin/SpinUniformity.js';

/** An individual uniform row in Proposition 34.3 on the two-centre lattice.
 * Both centralizers are connected. Mark their embedded subsystems and the
 * rational torus returns in the original ambient bases. */
export interface RegularSpinUniformInput {
  readonly kind: 'uniform';
  /** The full gpin or gpin− datum, including the two central coordinates. */
  readonly group: RootDatum | RootDatumCoset;
  /** Optional ordered central cocharacters as in spinExtensionPresentation. */
  readonly centralBasis?: Matrix;
  /** Generators of the vanishing roots in group.dual(), indexed from zero. */
  readonly dualRoots: readonly number[];
  /** All connected torus classes, including zero coefficients. The first gives the dual chart. */
  readonly tori: readonly SpinTorusData[];
  readonly column: {
    /** Generators of the vanishing roots of the class in the ambient basis. */
    readonly roots: readonly number[];
    /** Ambient word preceding F on the connected centralizer. Defaults to the empty word. */
    readonly word?: readonly number[];
    /** Connected Green column in the indicated embedded root basis. */
    readonly unipotent: string | DeligneLusztigUnipotentClassIndex;
  };
  /** Limit on geometric positions W(C)\\W. Defaults to 100000. */
  readonly maximumTerms?: number;
}

/** Integral digits in the original lattice bases. No central quotient is taken. */
export interface RegularSpinUniformSpecialization {
  readonly fieldSize: number | bigint;
  /** Full weight on the first dual torus, with odd scalar coordinate. */
  readonly character: readonly (number | bigint)[];
  /** Point in the Frobenius quotient of the marked class centralizer. */
  readonly digits: readonly (number | bigint)[];
}

/** A sum of marked rational torus terms, with the exact uniformity and degree tests applied. */
export interface RegularSpinUniformExpression {
  readonly kind: 'uniform';
  readonly rank: number;
  readonly form: 'split' | 'nonsplit';
  /** Cocharacters of the chosen scalar and second central direction. */
  readonly centralBasis: Matrix;
  readonly degree: ValuePolynomial;
  /** Chart for the full dual logarithm, including the nonsquare multiplier. */
  readonly dual: CentralTorusExpression;
  /** The full semisimple point in the cocharacter basis. */
  readonly point: CentralTorusExpression;
  /** Exactly these roots must pair integrally with their respective points. */
  readonly conditions: {
    readonly dualRoots: readonly number[];
    readonly roots: readonly number[];
    readonly coveringSign: -1;
  };
  /** Each entry contributes coefficient times exp(2πi characterᵀ theta digits). */
  readonly terms: readonly {
    readonly coefficient: CyclotomicHalfPolynomial;
    readonly theta: CentralTorusExpression['theta'];
  }[];
  /** Resolve the paired weights, leaving Green coefficients formal. */
  polynomialValue(options: RegularSpinUniformSpecialization): CyclotomicHalfPolynomial;
  /** Evaluate the polynomial at the same odd field size. */
  specialize(options: RegularSpinUniformSpecialization): CyclotomicRadicalValue;
}

// There is one geometric position per left coset W(C)w. The root
// subsystem can be nonstandard. Descend in its own positive base
// after each right step, without enumerating the ambient Weyl group.
function* positions(target: RootDatumSubcoset, limit: number): Generator<Matrix, void, undefined> {
  const group = target.parent.W;
  const start = identityPermutation(group);
  const queue: Permutation[] = [start];
  const seen = new Set([start.join()]);
  for (const w of queue) {
    yield wordMatrix(group, reducedWord(group, w));
    for (const s of group.generators) {
      const next = preservePositiveBase(group, target.simpleRootIndices, composePermutation(w, s));
      const key = next.join();
      if (seen.has(key)) {
        continue;
      }
      if (seen.size >= limit) {
        throw new RangeError('The class positions exceed maximumTerms');
      }
      seen.add(key);
      queue.push(next);
    }
  }
}

function checkRoots(group: RootDatum, roots: readonly number[], phases: readonly Rational[]) {
  const expected = new Set(roots);
  if (
    group.roots.some((root, i) => (pairing(root, phases).denominator === 1n) !== expected.has(i))
  ) {
    throw new RangeError('The digits must have exactly the marked centralizer roots');
  }
}

type Chart = CentralTorusExpression['theta'];

function theta(x: Chart, y: Chart, action: Matrix, transport: Matrix, initial: boolean): Chart {
  const matrix = torusPhaseNumerator(x.numerator, y.numerator, action, transport);
  if (initial) {
    // k is itself the integral weight in this chart.
    const numerator = matrix.map((row) => row.map((v) => v.divExact(x.denominator)));
    return { numerator: freezePolynomialMatrix(numerator), denominator: y.denominator };
  }
  return {
    numerator: freezePolynomialMatrix(matrix),
    denominator: x.denominator.mul(y.denominator),
  };
}

/** Full-lattice torus projection in the negative sector, with an individual orbit norm. */
export function regularUniformExpression(
  input: RegularSpinUniformInput,
): RegularSpinUniformExpression {
  const { group, tori: entries, column } = input;
  let ambient: RootDatumCoset;
  if (group instanceof RootDatum) {
    ambient = spets(group);
  } else {
    ambient = group;
  }
  const W = ambient.W;
  if (W.rank !== W.semisimpleRank + 2 || W.semisimpleRank < 2) {
    throw new RangeError('Use the full even-dimensional two-centre datum');
  }
  const presentation = spinExtensionPresentation(ambient, input.centralBasis);
  const { form, centralBasis } = presentation;
  const limit = enumerationBudget(input.maximumTerms ?? 100000, 'maximumTerms');
  const dualGroup = W.dual();
  const dualCentralizer = rootSubsystem(dualGroup, input.dualRoots);
  const tori = entries.map(({ word }) => subspets(ambient, [], word));
  const { rankSign } = connectedActions(ambient, dualCentralizer.W, tori, entries);
  const row = uniformCoefficients(entries, { rankSign, componentOrder: 1 }, true);
  if (row.kind !== 'individual') {
    throw new RangeError('Use an individual uniform character in the two-centre datum');
  }
  const sources = row.coefficients.map(({ index, coefficient }) => ({
    torus: tori[index],
    coefficient,
  }));
  const degree = fibreDegree({ ambient, group: W }, sources);
  const target = subspets(ambient, column.roots, column.word ?? []);
  const uc = unipotentClasses(target, 0);
  const table = greenTable(uc, { exact: true });
  const j = uniqueColumn(table.classes, table.columnNames, column.unipotent);
  const dual = centralTorusExpression(transpose(tori[0].F));
  const point = centralTorusExpression(target.F);
  const sum = new TorusSum();
  const inverse = integerInverse(target.F);
  const connected = { connected: target.W, simpleRootIndices: target.simpleRootIndices };
  for (const w of positions(target, limit)) {
    const transport = integerInverse(w);
    for (const { torus, coefficient } of sources) {
      const match = connectedTransport(W, connected, w, torus.F, inverse);
      if (match === undefined) {
        continue;
      }
      const line = familySymbolicOrdinaryGreenRow(uc, match.relativeWord);
      const value = table.scalar[line][j].scale(coefficient);
      if (!value.isZero) {
        const phase = theta(
          dual.theta,
          point.theta,
          torus.F,
          transport,
          equalMatrices(torus.F, tori[0].F),
        );
        sum.add(value, Object.freeze(phase));
      }
    }
  }
  const conditions = Object.freeze({
    dualRoots: dualCentralizer.rootInclusion,
    roots: target.rootInclusion,
    coveringSign: -1 as const,
  });
  const terms = sum.terms();
  const evaluation = torusEvaluation(terms, (size, character, digits) => {
    const logarithm = dual.point(size, character);
    const physical = rationalMultiply([logarithm], fractions(presentation.inverse))[0];
    const frame = spinFrame(ambient, size, physical, -1, centralBasis);
    checkRoots(dualGroup, conditions.dualRoots, logarithm);
    checkRoots(W, conditions.roots, point.point(size, digits));
    for (const torus of tori) {
      spinTorusWeight(frame, torus.F);
    }
  });
  return Object.freeze({
    kind: 'uniform',
    rank: W.semisimpleRank,
    form,
    centralBasis,
    degree,
    dual,
    point,
    terms,
    conditions,
    polynomialValue({
      fieldSize,
      character,
      digits,
    }: RegularSpinUniformSpecialization): CyclotomicHalfPolynomial {
      return evaluation.polynomialValue(fieldSize, character, digits);
    },
    specialize({
      fieldSize,
      character,
      digits,
    }: RegularSpinUniformSpecialization): CyclotomicRadicalValue {
      return evaluation.specialize(fieldSize, character, digits);
    },
  });
}
