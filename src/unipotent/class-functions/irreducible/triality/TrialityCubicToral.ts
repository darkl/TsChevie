import { characteristicPolynomial } from '../../../../algebra/CharacteristicPolynomial.js';
import { LaurentPolynomial, q } from '../../../../algebra/LaurentPolynomial.js';
import {
  equalMatrices,
  fractions,
  freezeMatrix,
  integerInverse,
  inverse,
  multiply,
  rationalMultiply,
  type Matrix,
} from '../../../../algebra/Matrix.js';
import { integer, safeNumber } from '../../../../algebra/Rational.js';
import type { RootDatumCoset } from '../../../../rootdata/RootDatumCoset.js';
import { subspets, type RootDatumSubcoset } from '../../../../rootdata/RootDatumSubcoset.js';
import { reflectionWord } from '../../../../rootdata/semisimple/geometric/SemisimpleWeyl.js';
import type { CyclicTorusCharacterParameter } from '../../symbolic/CyclicTorusCharacters.js';
import type {
  DeligneLusztigExpressionSpecialization,
  DeligneLusztigExpressionTerm,
} from '../../symbolic/ExpressionTypes.js';
import { thetaExpression } from '../../symbolic/SymbolicElementArithmetic.js';
import type { SymbolicClassCondition } from '../../symbolic/SymbolicElementTypes.js';
import type {
  TrialityOrdinaryClass,
  TrialityJordanContribution,
} from './classes/TrialityClassTypes.js';
import {
  certifyRationalComponents,
  trialityDomainInput,
  trialityFixedCentralNode,
  trialityNegativeTwist,
  trialityWeightValue,
  trialityWeylActions,
} from './TrialityInput.js';
import { TrialityRegularTorusCharacterExpression } from './TrialityRegularTorus.js';
import type { SpecializedTrialityToralCharacter } from './TrialityToralTypes.js';

/** Formal character of the cyclic cubic torus in ordinary family [8,0] or [11,0]. */
export interface TrialityCubicToralCharacter {
  readonly name: string;
}

/** One cyclic exponent modulo the selected cubic torus order, in a degree-six eigenvalue chart. */
export interface TrialityCubicToralCharacterCoordinate extends CyclicTorusCharacterParameter {
  readonly degree: 6;
}

/** Typed regularity exclusions, independent of class availability or a zero character value. */
export type TrialityCubicToralCharacterCondition =
  | { readonly kind: 'not-divisible'; readonly coordinate: 0; readonly divisor: LaurentPolynomial }
  | {
      readonly kind: 'not-self-inverse';
      readonly coordinate: 0;
      readonly modulus: LaurentPolynomial;
    };

interface CubicToralDomain {
  readonly cubicSign: 1 | -1;
  readonly torus: RootDatumSubcoset;
  readonly modulus: LaurentPolynomial;
  readonly weight: readonly number[];
  readonly normalizer: readonly Matrix[];
  readonly powers: readonly LaurentPolynomial[];
}

const domains = {
  8: new WeakMap<RootDatumCoset, CubicToralDomain>(),
  11: new WeakMap<RootDatumCoset, CubicToralDomain>(),
};

/** Certify the cyclic pairing in the root lattice and its complete rational normalizer.
 * The simply connected to adjoint central isogeny is bijective on triality fixed points:
 * its center has neither fixed points nor H1, also for the Weyl twist used here.
 * Thus the same root character is primitive in both finite character modules. */
function cubicToralDomain(input: RootDatumCoset, family: 8 | 11): CubicToralDomain {
  trialityDomainInput(input);
  const cache = domains[family];
  const prior = cache.get(input);
  if (prior !== undefined) {
    return prior;
  }
  certifyRationalComponents(input);
  const fixed = trialityFixedCentralNode(
    input,
    'The cubic toral family needs the fixed triality node',
  );
  const outer = [0, 1, 2, 3].find((i) => i !== fixed);
  if (outer === undefined) {
    throw new RangeError('Missing triality arm');
  }
  const W = input.W;
  // beta = alpha_0+alpha_1+2 alpha_2+alpha_3 in the standard CHEVIE frame.
  const beta = W.simpleroots[fixed].map((_, j) =>
    W.simpleroots.reduce((sum, root, i) => sum + root[j] * (i === fixed ? 2 : 1), 0),
  );
  const root = W.roots.findIndex((candidate) => candidate.every((x, i) => x === beta[i]));
  if (root < 0 || input.phi[root] !== root) {
    throw new RangeError('No fixed highest-root reflection in this triality frame');
  }
  const twist = [...reflectionWord(W, root)];
  let cubicSign: 1 | -1 = 1;
  if (family === 11) {
    cubicSign = -1;
    twist.push(...trialityNegativeTwist(input));
  }
  const torus = subspets(input, [], twist);
  const modulus = q.pow(3).sub(cubicSign).mul(q.add(cubicSign));
  if (!characteristicPolynomial(torus.F).equals(modulus)) {
    throw new RangeError('The marked cubic torus must retain its full qF-I order');
  }
  const weight = Object.freeze(W.simpleroots[fixed].map((x, i) => 0 - x - W.simpleroots[outer][i]));
  const toRoots = inverse(fractions(W.simpleroots));
  function rootCoordinates(rows: Matrix): Matrix {
    return rationalMultiply(fractions(rows), toRoots).map((row) =>
      row.map((x) => {
        if (x.denominator !== 1n) {
          throw new RangeError('The cyclic certificate must stay in the actual root lattice');
        }
        return safeNumber(x.numerator);
      }),
    );
  }
  const step = integerInverse(torus.F);
  const basis: number[][] = [];
  let row = [...weight];
  for (let j = 0; j < 4; j++) {
    basis.push(row);
    row = multiply([row], step)[0];
  }
  // A unimodular root-lattice basis lambda F^-j identifies its quotient with Z/N.
  const inverseBasis = integerInverse(rootCoordinates(basis));
  const normalizer = trialityWeylActions(W)
    .filter((A) => equalMatrices(multiply(torus.F, A), multiply(A, torus.F)))
    .map(freezeMatrix);
  const powers = normalizer.map(
    (A) => new LaurentPolynomial(multiply(rootCoordinates(multiply([weight], A)), inverseBasis)[0]),
  );
  const expected = [LaurentPolynomial.of(1), LaurentPolynomial.of(-1), q.pow(3), q.pow(3).neg()];
  if (powers.length !== 4 || expected.some((p) => !powers.some((actual) => actual.equals(p)))) {
    throw new RangeError('The cubic torus requires the four certified actions ±1 and ±q^3');
  }
  const result = Object.freeze({
    cubicSign,
    torus,
    modulus,
    weight,
    normalizer: Object.freeze(normalizer),
    powers: Object.freeze(powers),
  });
  cache.set(input, result);
  return result;
}

/**
 * Shared actual triality irreducibles [8,0]/[11,0] on the two signed cubic tori.
 * The positive-degree row is -R_T(theta). The original lattice toral engine supplies
 * every rational transport and Green coefficient; only theta's chart is compressed.
 * Character labels are modulo N and identified under ±1, ±q^3.
 */
class TrialityCyclicCubicCharacterExpression<
  Parameter extends TrialityOrdinaryClass,
  Family extends 8 | 11,
> {
  readonly coset: RootDatumCoset;
  readonly torus: RootDatumSubcoset;
  readonly character: TrialityCubicToralCharacter;
  readonly parameter: Parameter;
  readonly publishedCharacter: readonly [Family, 0];
  readonly degree: LaurentPolynomial;
  readonly sign: -1;
  /** Primitive character lambda in the caller's original X basis. */
  readonly characterWeight: readonly number[];
  readonly characterCoordinates: readonly TrialityCubicToralCharacterCoordinate[];
  readonly characterConditions: readonly TrialityCubicToralCharacterCondition[];
  /** Original-X relation rows qF_T-I, also used for exact stabilizer validation. */
  readonly characterRelations: readonly (readonly LaurentPolynomial[])[];
  /** The complete rational normalizer, with original-X actions matched to normalizerPowers. */
  readonly normalizerActions: readonly Matrix[];
  readonly normalizerPowers: readonly LaurentPolynomial[];
  /** Individual original-X transports, before the single-coordinate character evaluation. */
  readonly contributions: readonly TrialityJordanContribution[];
  readonly terms: readonly DeligneLusztigExpressionTerm[];
  readonly #base: TrialityRegularTorusCharacterExpression<Parameter>;

  /** Construct the q-free row on native unipotent, owned regular, or certified marked mixed input.
   * @throws RangeError for invalid owners, names, unsupported class data or an uncertified lattice. */
  constructor(
    input: RootDatumCoset,
    character: TrialityCubicToralCharacter,
    parameter: Parameter,
    family: Family,
  ) {
    const domain = cubicToralDomain(input, family);
    const base = new TrialityRegularTorusCharacterExpression(
      input,
      { ...character, torus: domain.torus },
      parameter,
    );
    if (base.sign !== -1) {
      throw new RangeError('The cubic toral ordinary row requires the negative DL sign');
    }
    this.#base = base;
    this.coset = input;
    this.torus = domain.torus;
    this.character = Object.freeze({ name: character.name });
    this.parameter = base.parameter;
    this.publishedCharacter = Object.freeze([family, 0] as const);
    this.degree = base.degree;
    this.sign = -1;
    this.characterWeight = domain.weight;
    this.characterRelations = base.characterRelations;
    this.characterCoordinates = Object.freeze([
      Object.freeze({ name: character.name, coordinate: 0, degree: 6, modulus: domain.modulus }),
    ]);
    this.characterConditions = Object.freeze([
      Object.freeze({
        kind: 'not-divisible' as const,
        coordinate: 0 as const,
        divisor: q.add(domain.cubicSign),
      }),
      Object.freeze({
        kind: 'not-divisible' as const,
        coordinate: 0 as const,
        divisor: q.pow(3).sub(domain.cubicSign),
      }),
      Object.freeze({
        kind: 'not-self-inverse' as const,
        coordinate: 0 as const,
        modulus: domain.modulus,
      }),
    ]);
    this.normalizerActions = domain.normalizer;
    this.normalizerPowers = domain.powers;
    this.contributions = base.contributions;
    this.terms = Object.freeze(
      base.contributions.map((c) =>
        Object.freeze({
          coefficient: c.coefficient.neg(),
          theta: thetaExpression([trialityWeightValue(domain.weight, c.point).expression]),
        }),
      ),
    );
    Object.freeze(this);
  }

  /** Class-existence predicates, separate from the regular-character exclusions and value. */
  get conditions(): readonly SymbolicClassCondition[] {
    return this.#base.conditions;
  }

  /** Pull the cyclic exponent back to the original integral character lattice.
   * @throws RangeError for a nonintegral or unsafe numeric exponent. */
  ambientCharacter(exponent: number | bigint): readonly bigint[] {
    const k = integer(exponent);
    return Object.freeze(this.characterWeight.map((x) => BigInt(x) * k));
  }

  /** Validate the class and the full lattice normalizer before exact specialization.
   * Supply one exponent k; the typed divisibility and self-inverse exclusions are separate.
   * @throws RangeError for invalid classes, fields, character shape or nonregular residues. */
  specialize(options: DeligneLusztigExpressionSpecialization): SpecializedTrialityToralCharacter {
    if (options.character?.length !== 1) {
      throw new RangeError('The cubic toral family needs one cyclic character exponent');
    }
    return this.#base.specialize({
      ...options,
      character: this.ambientCharacter(options.character[0]),
    });
  }
}

/** Actual regular toral family [8,0], with cyclic order (q^3-1)(q+1) and row -R_T(theta).
 * Labels k are identified under ±1, ±q^3 and exclude multiples of q+1 or q^3-1. */
export class TrialityCubicToralCharacterExpression<
  Parameter extends TrialityOrdinaryClass,
> extends TrialityCyclicCubicCharacterExpression<Parameter, 8> {
  /** Construct the q-free ordinary row on a supported native, regular or marked class.
   * @throws RangeError for invalid names, owners, unsupported class data or an uncertified lattice. */
  constructor(input: RootDatumCoset, character: TrialityCubicToralCharacter, parameter: Parameter) {
    super(input, character, parameter, 8);
  }
}

/** Actual regular toral family [11,0], with cyclic order (q^3+1)(q-1) and row -R_T(theta).
 * The full source Frobenius is -r_beta F. Labels exclude multiples of q-1 or q^3+1
 * and self-inverse residues, and are identified under ±1, ±q^3. At q=2 none are admissible. */
export class TrialityNonsplitCubicToralCharacterExpression<
  Parameter extends TrialityOrdinaryClass,
> extends TrialityCyclicCubicCharacterExpression<Parameter, 11> {
  /** Construct the q-free ordinary row, preserving rational class labels and the original lattice.
   * @throws RangeError for invalid names, owners, unsupported class data or an uncertified lattice. */
  constructor(input: RootDatumCoset, character: TrialityCubicToralCharacter, parameter: Parameter) {
    super(input, character, parameter, 11);
  }
}

/** Evaluate the regular cyclic ordinary family [8,0] on a supplied rational triality class.
 * @throws RangeError outside the documented class, lattice or regular-character domain.
 * @example
 * const f = trialityCubicToralCharacterExpression(rootdatum('3D4'), {name:'theta'},
 *   {kind:'unipotent', characteristic:0, label:'71'});
 * f.terms[0].coefficient.toString(); // "-1"
 */
export function trialityCubicToralCharacterExpression<Parameter extends TrialityOrdinaryClass>(
  input: RootDatumCoset,
  character: TrialityCubicToralCharacter,
  parameter: Parameter,
): TrialityCubicToralCharacterExpression<Parameter> {
  return new TrialityCubicToralCharacterExpression(input, character, parameter);
}

/** Evaluate regular toral ordinary family [11,0] on a supplied rational triality class.
 * Class existence, torus misses and excluded character labels remain separate conditions.
 * @throws RangeError outside the documented class, lattice or regular-character domain.
 * @example
 * const f = trialityNonsplitCubicToralCharacterExpression(rootdatum('3D4'), {name:'theta'},
 *   {kind:'unipotent', characteristic:0, label:'71'});
 * f.publishedCharacter.join(','); // "11,0"
 */
export function trialityNonsplitCubicToralCharacterExpression<
  Parameter extends TrialityOrdinaryClass,
>(
  input: RootDatumCoset,
  character: TrialityCubicToralCharacter,
  parameter: Parameter,
): TrialityNonsplitCubicToralCharacterExpression<Parameter> {
  return new TrialityNonsplitCubicToralCharacterExpression(input, character, parameter);
}
