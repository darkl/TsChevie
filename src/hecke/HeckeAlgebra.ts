import type { Coxeter, Word } from '../coxeter/Coxeter.js';
import { MultivariateLaurentPolynomial as Polynomial } from '../algebra/MultivariateLaurentPolynomial.js';
import type { MultivariateInput } from '../algebra/MultivariateTypes.js';
import { HeckeElement } from './HeckeElement.js';
import type {
  HeckeAlgebraInput,
  HeckeParameterPair,
  HeckeParameters,
  HeckeTermInput,
} from './HeckeTypes.js';
import { heckeWord } from './StandardBasis.js';

function parameterList(value: HeckeAlgebraInput): value is readonly HeckeParameterPair[] {
  return Array.isArray(value);
}

/**
 * Exact standard-basis Iwahori--Hecke algebra of a finite crystallographic
 * Coxeter group. Coefficients lie in the rational multivariate Laurent ring.
 * Generator s satisfies (T_s-a_s)(T_s-b_s)=0. Parameters are constant on
 * reflection conjugacy classes, detected by odd edges of the Coxeter diagram.
 * Multiplication explores only the basis elements reached by the calculation.
 */
export class HeckeAlgebra {
  /** Original Coxeter group and its zero-based root frame. */
  readonly group: Coxeter;
  /** Immutable ordered quadratic roots, parallel to group.rank. */
  readonly parameters: HeckeParameters;

  /**
   * Construct with a uniform q parameter, meaning (q,-1), or one pair of
   * quadratic roots per generator. Omission uses the indeterminate q.
   * Independent variables give genuine unequal parameters; zero parameters
   * are allowed. Odd-edge-related generators must have identical root pairs.
   * @throws RangeError for a parameter-count mismatch or inconsistent odd-edge parameters.
   * @example new HeckeAlgebra(new Coxeter('A',1)).T([0,0]).coefficient([]).toString(); // "q"
   */
  constructor(group: Coxeter, input: HeckeAlgebraInput = Polynomial.variable('q')) {
    this.group = group;
    let pairs: readonly HeckeParameterPair[];
    if (parameterList(input)) {
      pairs = input;
    } else {
      pairs = group.rank.map(() => [input, -1] as const);
    }
    if (pairs.length !== group.rank.length) {
      throw new RangeError('Supply one parameter pair per simple generator');
    }
    this.parameters = Object.freeze(
      pairs.map((pair: HeckeParameterPair) => {
        if (!Array.isArray(pair) || pair.length !== 2) {
          throw new RangeError('Every Hecke parameter pair must have two roots');
        }
        return Object.freeze([Polynomial.of(pair[0]), Polynomial.of(pair[1])] as const);
      }),
    );
    for (let i = 0; i < group.rank.length; i++) {
      for (let j = 0; j < i; j++) {
        if (
          group.cartan[i][j] * group.cartan[j][i] === 1 &&
          !this.parameters[i].every((p, k) => p.equals(this.parameters[j][k]))
        ) {
          throw new RangeError('Parameters must agree across odd Coxeter edges');
        }
      }
    }
    Object.freeze(this);
  }

  /** Zero in this algebra, with empty standard-basis support. */
  get zero(): HeckeElement {
    return new HeckeElement(this, []);
  }

  /** Multiplicative identity T_1, at the empty group word. */
  get one(): HeckeElement {
    return this.scalar(1);
  }

  /** Embed an exact coefficient as a central multiple of T_1. */
  scalar(value: MultivariateInput): HeckeElement {
    return new HeckeElement(this, [{ word: [], coefficient: value }]);
  }

  /** Construct a sparse linear combination, reducing group words and collecting like terms. */
  element(terms: readonly HeckeTermInput[]): HeckeElement {
    return new HeckeElement(this, terms);
  }

  /**
   * Return T_w at the group element represented by word. The word is reduced
   * in W first, so basis([s,s]) is the identity.
   * @throws RangeError for an invalid simple-generator index.
   */
  basis(word: Word): HeckeElement {
    return new HeckeElement(this, [{ word, coefficient: 1 }]);
  }

  /** Return the standard generator T_s; indices use the original Coxeter frame. */
  generator(index: number): HeckeElement {
    return this.basis([index]);
  }

  /**
   * Multiply generators in written order, as CHEVIE Tbasis(H)(word) does.
   * Nonreduced words retain their quadratic reductions; T([]) is the identity.
   * @throws RangeError for an invalid generator index.
   */
  T(word: Word = []): HeckeElement {
    return new HeckeElement(this, heckeWord(this.group, this.parameters, word));
  }
}
