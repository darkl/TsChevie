import { Coxeter } from './Coxeter.js';

/** One actual Cartan factor with its inclusion into the original root domain. */
export interface CoxeterRootComponent {
  readonly group: Coxeter;
  readonly frame: readonly number[];
  readonly rootImages: readonly number[];
}
/** Independent Weyl factors, without a Cartesian group or class enumeration.
 * Root coordinates are used only in the ambient simple-root frame. */
export function* coxeterRootComponents(
  W: Coxeter,
): Generator<CoxeterRootComponent, void, undefined> {
  const positions = new Map(W.roots.map((r, i) => [r.join(','), i]));
  for (const [, frame] of W.cartantype) {
    let group = W;
    if (frame.length !== W.rank.length || frame.some((s, i) => s !== i)) {
      group = new Coxeter(frame.map((s) => frame.map((t) => W.cartan[s][t])));
    }
    const rootImages = group.roots.map((root) => {
      const full = Array<number>(W.rank.length).fill(0);
      for (const [i, s] of frame.entries()) {
        full[s] = root[i];
      }
      const index = positions.get(full.join(','));
      if (index === undefined) {
        throw new Error('A Cartan component lost its ambient root inclusion');
      }
      return index;
    });
    yield Object.freeze({ group, frame, rootImages: Object.freeze(rootImages) });
  }
}
