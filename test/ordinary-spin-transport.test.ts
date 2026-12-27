import { it, expect } from 'vitest';
import {
  spinCayleyClass,
  spinorNorm,
  spinMaximalFamily,
  spinCliffordTransport,
  spinDeterminantSign,
  ordinaryCharacterSelector,
  ordinaryF4SpinClass,
} from '../src/index.js';

const gram = [
  [1, 0],
  [0, 2],
];
const matrix = [
  [-1, 0],
  [0, -1],
];
const plane = { fieldSize: 5, gram, matrix };

it('computes the proper spinor norm with singular 1+g and with extension-field trace forms', () => {
  expect(spinorNorm(plane)).toBe(-1);
  expect(
    spinorNorm({
      ...plane,
      matrix: [
        [1, 0],
        [0, 1],
      ],
    }),
  ).toBe(1);
  expect(() =>
    spinorNorm({
      ...plane,
      matrix: [
        [-1, 0],
        [0, 1],
      ],
    }),
  ).toThrow(/proper/);
  expect(() =>
    spinorNorm({
      ...plane,
      matrix: [
        [2, 0],
        [0, 2],
      ],
    }),
  ).toThrow(/isometry/);
  // F₉=F₃[u], u²=−1. Norm(1+u) = 2. Multiplication in (1,u)
  // has determinant 2 and the trace form of (1+u)x² is [[2,1],[1,1]].
  const trace = [
    [2, 0, 0, 0],
    [0, 1, 0, 0],
    [0, 0, 2, 1],
    [0, 0, 1, 1],
  ];
  const minus = Array.from({ length: 4 }, (_, i) =>
    Array.from({ length: 4 }, (_, j) => -Number(i === j)),
  );
  expect(spinorNorm({ fieldSize: 9, gram: trace, matrix: minus })).toBe(-1);
  expect(
    spinDeterminantSign({
      fieldSize: 9,
      matrix: [
        [1, -1],
        [1, 1],
      ],
    }),
  ).toBe(-1);
  expect(
    spinCayleyClass({
      fieldSize: 9,
      gram: [
        [2, 1],
        [1, 1],
      ],
      cayley: [
        [0, 0],
        [0, 0],
      ],
    }),
  ).toEqual({ partition: [1], signs: [-1] });
});

it('derives the primitive forms and maximal-isotropic family from the actual bases', () => {
  const x = {
    fieldSize: 5,
    gram: [
      [0, 0, 2, 0],
      [0, -2, 0, 0],
      [2, 0, 0, 0],
      [0, 0, 0, 1],
    ],
    cayley: [
      [0, 0, 0, 0],
      [1, 0, 0, 0],
      [0, 1, 0, 0],
      [0, 0, 0, 0],
    ],
  };
  expect(spinCayleyClass(x)).toEqual({ partition: [3, 1], signs: [-1, 1] });
  expect(
    spinCayleyClass({
      fieldSize: 5,
      gram: x.gram,
      unipotent: [
        [1, 0, 0, 0],
        [2, 1, 0, 0],
        [2, 2, 1, 0],
        [0, 0, 0, 1],
      ],
    }),
  ).toEqual({ partition: [3, 1], signs: [-1, 1] });
  expect(() => spinCayleyClass({ ...x, cayley: x.gram })).toThrow(/skew/);
  const y = {
    fieldSize: 5,
    gram: [
      [0, 1],
      [1, 0],
    ],
    reference: [[1, 0]],
  };
  expect(spinMaximalFamily({ ...y, image: [[2, 0]] })).toBe(1);
  expect(spinMaximalFamily({ ...y, image: [[0, 1]] })).toBe(-1);
  expect(() => spinMaximalFamily({ ...y, image: [[1, 1]] })).toThrow(/isotropic/);
});

it('takes the quadratic determinant in the unitary group for a Hermitian cut', () => {
  // Multiplication by i on the first line of U₂(3) has determinant i,
  // a generator of the norm-one group. Its F₃ determinant is 1.
  const gram = Array.from({ length: 4 }, (_, i) =>
    Array.from({ length: 4 }, (_, j) => Number(i === j)),
  );
  const m = { fieldSize: 3, matrix: [[0, -1, 0, 0], [1, 0, 0, 0], gram[2], gram[3]] };
  expect(spinDeterminantSign(m)).toBe(1);
  expect(spinDeterminantSign({ ...m, gram })).toBe(-1);
  expect(
    spinDeterminantSign({ ...m, gram, matrix: [[-1, 0, 0, 0], [0, -1, 0, 0], gram[2], gram[3]] }),
  ).toBe(1);
});

it('compares normalized Clifford words after the proper conjugator, including repeated nonorthogonal reflections', () => {
  const e = [1, 0],
    f = [0, 1],
    v = [1, 1];
  const reference = { vectors: [e, f] };
  const transported = { vectors: [v, v, e, f], scalar: 2 }; // 2 Q(v) = 1 in F₅.
  expect(spinCliffordTransport({ ...plane, reference, actual: transported })).toEqual({
    spinor: -1,
    lift: 1,
  });
  expect(spinCliffordTransport({ ...plane, reference, actual: { vectors: [f, e] } })).toEqual({
    spinor: -1,
    lift: -1,
  });
  expect(() => spinCliffordTransport({ ...plane, reference, actual: { vectors: [e, e] } })).toThrow(
    /projection/,
  );
  expect(() =>
    spinCliffordTransport({ ...plane, reference, actual: { vectors: [e, f], scalar: 2 } }),
  ).toThrow(/normalization/);
});

it('selects the other Spin₉ flag at a nonsquare proper transport from a positive reference', () => {
  const s = ordinaryCharacterSelector({ kind: 'f4', qMod12: 5 });
  const diagonal = (v: readonly number[]) => v.map((x, i) => v.map((_, j) => x * Number(i === j)));
  const frame = {
    fieldSize: 5,
    gram: diagonal([1, 2, 1, 1, 1, 1, 1, 1, 1]),
    matrix: diagonal([-1, -1, 1, 1, 1, 1, 1, 1, 1]),
  };
  expect(ordinaryF4SpinClass(s, [5, 3, 1], frame).label).toBe('531(z)');
  expect(ordinaryF4SpinClass(s, [4, 4, 1], frame).label).toBe('441(z)');
}, 30000);

it('uses multiplication matrices for a Clifford product over a quadratic extension', () => {
  // F₉ = F₃[u]/(u²+1). The trace Gram matrix represents
  // Q(x,y) = x²+(1+u)y². Each vector is paired with its u-multiple.
  const matrix = Array.from({ length: 4 }, (_, i) =>
    Array.from({ length: 4 }, (_, j) => Number(i === j)),
  );
  const space = {
    fieldSize: 9,
    matrix,
    traceGram: [
      [2, 0],
      [0, 1],
    ],
    gram: [
      [2, 0, 0, 0],
      [0, 1, 0, 0],
      [0, 0, 2, 1],
      [0, 0, 1, 1],
    ],
  };
  const reference = { vectors: matrix };
  const v = [
    [1, 0, 1, 0],
    [0, 1, 0, 1],
  ];
  // Q(1,1)=2+u. The inverse is 1+u.
  const actual = {
    vectors: [...v, ...v, ...matrix],
    scalar: [
      [1, -1],
      [1, 1],
    ],
  };
  expect(spinCliffordTransport({ ...space, reference, actual })).toEqual({ spinor: 1, lift: 1 });
  const reversed = { vectors: [...matrix.slice(2), ...matrix.slice(0, 2)] };
  expect(spinCliffordTransport({ ...space, reference, actual: reversed })).toEqual({
    spinor: 1,
    lift: -1,
  });
  expect(() =>
    spinCliffordTransport({ ...space, reference, actual: { ...actual, scalar: 1 } }),
  ).toThrow(/normalization/);
});
