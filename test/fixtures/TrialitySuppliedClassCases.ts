import * as a from '../../src/index.js';
import { trialityA2EvenLabels, trialityA2OddLabels } from './TrialityA2SeriesOracle.ts';
import { trialityRegularUnipotentColumns } from './TrialityRegularUnipotentOracle.ts';

/** One supplied representative family, carrying its independent published column mark. */
export interface TrialitySuppliedClassCase {
  readonly published: readonly [number, number];
  readonly parameter: a.TrialityOrdinaryClass;
}

/** Fixed symbolic representatives of all published strata in the default adjoint root frame.
 * This is a test inventory; finite-field class enumeration is not used. */
export function trialitySuppliedClassCases(characteristic: number): {
  readonly input: a.RootDatumCoset;
  readonly cases: readonly TrialitySuppliedClassCase[];
} {
  const input = a.rootdatum('3D4');
  const labels = characteristic === 2 ? trialityA2EvenLabels : trialityA2OddLabels;
  const cases: TrialitySuppliedClassCase[] = labels.map((label, j) => ({
    published: [1, j],
    parameter: { kind: 'unipotent', characteristic, label },
  }));
  if (characteristic !== 2) {
    for (const cl of a.trialityInvolutionClasses(input)) {
      cases.push({ published: cl.publishedClass, parameter: cl });
    }
  }
  const one = a.symbolicConstant(1);
  const W = new a.Coxeter(input.W.cartan);
  for (const nonsplit of [false, true]) {
    const torus = a.subspets(input, [], nonsplit ? W.permtoword(a.longestperm(W)) : []);
    const y = a.symbolicElement('y', nonsplit ? { fieldDegree: 2, norm: one } : { fieldDegree: 1 });
    for (const [j, label] of ['11,11,11', '2,2,2'].entries()) {
      cases.push({
        published: [nonsplit ? 7 : 3, j],
        parameter: a.trialityJordanClass(input, {
          torus,
          coordinates: [one, one, y, one],
          centralizerRoots: [0, 1, 3],
          characteristic,
          label,
        }),
      });
    }
    const x = a.symbolicElement(
      'x',
      nonsplit ? { fieldDegree: 6, norm: one, normToDegree: 3 } : { fieldDegree: 3 },
    );
    const coordinates = [
      x,
      a.symbolicFrobenius(x, 2),
      one,
      a.symbolicFrobenius(x, nonsplit ? 4 : 1),
    ];
    for (const [j, label] of ['111', '21', '3'].entries()) {
      cases.push({
        published: [nonsplit ? 9 : 4, j],
        parameter: a.trialityJordanClass(input, {
          torus,
          coordinates,
          centralizerRoots: [2, 10],
          characteristic,
          label,
        }),
      });
    }
    for (const [j, label] of ['11', '2'].entries()) {
      cases.push({
        published: [nonsplit ? 10 : 5, j],
        parameter: a.trialityJordanClass(input, {
          torus,
          coordinates,
          centralizerRoots: [2],
          characteristic,
          label,
        }),
      });
    }
  }
  for (const column of trialityRegularUnipotentColumns) {
    cases.push({
      published: [column.family, 0],
      parameter: {
        kind: 'regular-semisimple',
        torus: a.subspets(input, [], column.word),
        coordinates: [0, 1, 2, 3].map((i) => a.symbolicElement('r' + i, { fieldDegree: 12 })),
      },
    });
  }
  cases.sort(
    (left, right) =>
      left.published[0] - right.published[0] || left.published[1] - right.published[1],
  );
  return { input, cases };
}
