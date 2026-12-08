import {
  equalMatrices,
  freezeMatrix,
  integerInverse,
  multiply,
  type Matrix,
} from '../../../algebra/Matrix.js';
import type { Word } from '../../../coxeter/Coxeter.js';
import { subspets, type RootDatumSubcoset } from '../../RootDatumSubcoset.js';
import type { RationalSemisimpleClasses } from '../rational/RationalSemisimpleClasses.js';
import type { RationalSemisimpleClass } from '../rational/RationalSemisimpleTypes.js';
import { preservePositiveBase, reducedWord, wordMatrix } from '../geometric/SemisimpleWeyl.js';
import type { SemisimpleTorusTransport } from './TorusIntersectionTypes.js';

/** Finite component descent for one fixed target rational class and embedded ambient torus. */
export class CentralizerTorusTransports {
  private readonly targetInverse: Matrix;
  private readonly ambientRoots: ReadonlyMap<string, number>;
  private readonly connectedRoots: ReadonlyMap<string, number>;
  private readonly componentPositions: ReadonlyMap<string, number>;

  /** Cache only root/lattice correspondences; no Green or character data is requested. */
  constructor(
    private readonly semisimple: RationalSemisimpleClasses,
    private readonly selected: RationalSemisimpleClass,
    private readonly torus: RootDatumSubcoset,
  ) {
    this.targetInverse = integerInverse(selected.connectedFrobenius.F);
    this.ambientRoots = new Map(semisimple.W.roots.map((root, i) => [root.join(','), i]));
    this.connectedRoots = new Map(
      semisimple.centralizer.connected.roots.map((root, i) => [root.join(','), i]),
    );
    this.componentPositions = new Map(
      semisimple.centralizer.componentRepresentatives.map((a, i) => [
        a.rootPermutation.join(','),
        i,
      ]),
    );
  }

  private ambientPermutation(matrix: Matrix): readonly number[] {
    return multiply(this.semisimple.W.roots, matrix).map((root) => {
      const index = this.ambientRoots.get(root.join(','));
      if (index === undefined) {
        throw new Error('A torus transport difference left the ambient root system');
      }
      return index;
    });
  }

  private connectedWord(matrix: Matrix): Word {
    const connected = this.semisimple.centralizer.connected;
    const permutation = multiply(connected.roots, matrix).map((root) => {
      const index = this.connectedRoots.get(root.join(','));
      if (index === undefined) {
        throw new Error('A connected transport difference left its embedded root subsystem');
      }
      return index;
    });
    return reducedWord(connected, permutation);
  }

  /**
   * Try every geometric component b. For u=b*u0, B=u*F_T*u^-1 has the selected
   * rational class exactly when D=B*F_s^-1 lies in W(C^0). Equivalently, its
   * component cocycle is trivial. Removing connected left descents tests this
   * in the FULL ambient root action, including a root-free centralizer's A(s).
   * The solutions form an A(s)^F torsor. Keep every b, even if their B agree.
   */
  forPoint(geometricTransporter: Word): readonly SemisimpleTorusTransport[] {
    const owner = this.semisimple;
    const base = wordMatrix(owner.W, geometricTransporter);
    const transports: SemisimpleTorusTransport[] = [];
    for (const [
      componentIndex,
      component,
    ] of owner.centralizer.componentRepresentatives.entries()) {
      const weylMatrix = freezeMatrix(multiply(component.matrix, base));
      const B = multiply(multiply(weylMatrix, this.torus.F), integerInverse(weylMatrix));
      const difference = multiply(B, this.targetInverse);
      const positive = preservePositiveBase(
        owner.W,
        owner.centralizer.simpleRootIndices,
        this.ambientPermutation(difference),
      );
      if (!this.componentPositions.has(positive.join(','))) {
        throw new Error('The transported cocycle left the geometric semisimple centralizer');
      }
      if (!positive.every((image, i) => image === i)) {
        continue;
      }

      const relativeWord = this.connectedWord(difference);
      const centralizerTorus = subspets(this.selected.connectedFrobenius, [], relativeWord);
      if (!equalMatrices(centralizerTorus.F, B)) {
        throw new Error('Connected torus descent must preserve the full ambient Frobenius');
      }
      transports.push(
        Object.freeze({
          index: transports.length,
          componentIndex,
          component,
          weylWord: Object.freeze([...component.word, ...geometricTransporter]),
          weylMatrix,
          relativeWord,
          centralizerTorus,
        }),
      );
    }
    if (
      transports.length !== 0 &&
      BigInt(transports.length) !== this.selected.componentCentralizerOrder
    ) {
      throw new Error('A matching point must retain every rational component transport');
    }
    return Object.freeze(transports);
  }
}
