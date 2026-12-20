/** External matrix conventions, independent of the ordinary-character evaluator. */
export const splitSO4ClassReference = Object.freeze({
  prasad: 'https://arxiv.org/pdf/0712.4051v1',
  prasadLocation: 'Theorem 2.11, Exercise 2.13 and Table 2; section 2.5',
  prasadPDFSHA256: '237037329d128c31b7360a23594e1c9ec7f2a0926a087e72b1cd2358d2972f67',
  cameron: 'https://webspace.maths.qmul.ac.uk/p.j.cameron/class_gps/cg.pdf',
  cameronLocation: 'section 6.1, n=4 r=2, p.69; Exercise 6.3',
  cameronPDFSHA256: '8360419b1125abc11bccbe5af37bceda276dfa34c8ba74b4a2994ac606447a71',
  shoji: 'https://arxiv.org/pdf/math/0611415v1',
  shojiLocation: 'section 2.9, (2.9.1)-(2.9.3)',
  shojiPDFSHA256: 'c91dfe8a627a022efd1b44f9e2aa80cf2c6042450e3ea562eeaafe6cebf3d92e',
  ladisch: 'https://arxiv.org/pdf/2303.09676v1',
  ladischLocation: 'Theorems A-B, odd-order elements and the even central projection',
  ladischPDFSHA256: 'f093520ea03766b0aa8725ac4e2a4bcca612cbbf2d21e47411deddb9e4c110bb',
  quadraticForm: 'Q(X)=det(X), B is half its polar form',
  tensorAction: '(A,B): X -> A*X*transpose(B)',
  cameronTranslation: 'rho(A^-1,transpose(B))',
  rootOrder: ['e1+e2', '-e1+e2'],
  basisWeights: ['e2', 'e1', '-e1', '-e2'],
  externalNumbering: 'no ATLAS or unmarked database row/column numbering assigned',
});

// Exact coefficients, written before any finite-field control. The symbols
// t1 and tepsilon are Prasad's marked upper transvections; epsilon is nonsquare.
export const splitSO4MarkedClasses = [
  { name: 'I tensor t1', native: '11,2', left: false, right: true, steinberg: [[0, 1], []] },
  { name: 't1 tensor I', native: '2,11', left: true, right: false, steinberg: [[], [0, 1]] },
] as const;

export const splitSO4RegularClasses = [
  { name: 't1 tensor t1', native: '2,2(11)', primitiveSign: 1 },
  { name: 't1 tensor tepsilon', native: '2,2(2)', primitiveSign: -1 },
] as const;

// The nonscalar part is multiplied by kappa(-1) and the primitiveSign.
// Its sign changes between the equal-sign and unequal-sign tensor pairs.
export const splitSO4RegularNumerators = [[1], [0, 1]] as const;
