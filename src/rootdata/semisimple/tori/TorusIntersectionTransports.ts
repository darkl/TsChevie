import {
  equalMatrices,
  freezeMatrix,
  integerInverse,
  multiply,
  type Matrix,
} from '../../../algebra/Matrix.js';
import type { RootDatum } from '../../RootDatum.js';
import type { Word } from '../../../coxeter/Coxeter.js';
import { rootRowPermutation } from '../../RootActions.js';
import { subspets, type RootDatumSubcoset } from '../../RootDatumSubcoset.js';
import type { RationalSemisimpleClasses } from '../rational/RationalSemisimpleClasses.js';
import type { RationalSemisimpleClass } from '../rational/RationalSemisimpleTypes.js';
import { preservePositiveBase, reducedWord, wordMatrix } from '../geometric/SemisimpleWeyl.js';
import type { SemisimpleTorusTransport } from './TorusIntersectionTypes.js';

/** Test connected descent in the ambient action and express the resulting
 * torus in the embedded root basis. When traversing an already known
 * rational intersection the difference must normalize the centralizer. */
export function connectedTransport(
  ambient: RootDatum,
  target: { readonly connected: RootDatum; readonly simpleRootIndices: readonly number[] },
  weylMatrix: Matrix,
  torus: Matrix,
  targetInverse: Matrix,
  components?: ReadonlyMap<string, number>,
): { readonly B: Matrix; readonly relativeWord: Word } | undefined {
  const B = multiply(multiply(weylMatrix, torus), integerInverse(weylMatrix));
  const difference = multiply(B, targetInverse);
  const action = rootRowPermutation(
    ambient.roots,
    difference,
    'A torus transport difference left the ambient root system',
  );
  const positive = preservePositiveBase(ambient, target.simpleRootIndices, action);
  if (components !== undefined && !components.has(positive.join(','))) {
    throw new Error('The transported cocycle left the geometric semisimple centralizer');
  }
  if (!positive.every((image, i) => image === i)) {
    return;
  }
  const permutation = rootRowPermutation(
    target.connected.roots,
    difference,
    'A connected transport difference left its embedded root subsystem',
  );
  return { B, relativeWord: reducedWord(target.connected, permutation) };
}

/** Finite component descent for one fixed target rational class and embedded ambient torus. */
export class CentralizerTorusTransports {
  private readonly targetInverse: Matrix;
  private readonly componentPositions: ReadonlyMap<string, number>;

  /** Cache only root/lattice correspondences; no Green or character data is requested. */
  constructor(
    private readonly semisimple: RationalSemisimpleClasses,
    private readonly selected: RationalSemisimpleClass,
    private readonly torus: RootDatumSubcoset,
  ) {
    this.targetInverse = integerInverse(selected.connectedFrobenius.F);
    this.componentPositions = new Map(
      semisimple.centralizer.componentRepresentatives.map((a, i) => [
        a.rootPermutation.join(','),
        i,
      ]),
    );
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
      const match = connectedTransport(
        owner.W,
        owner.centralizer,
        weylMatrix,
        this.torus.F,
        this.targetInverse,
        this.componentPositions,
      );
      if (match === undefined) {
        continue;
      }
      const { B, relativeWord } = match;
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
