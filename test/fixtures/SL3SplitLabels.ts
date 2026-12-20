import { simpsonFrameSL3Reference } from './SimpsonFrameSL3.ts';

/** Public sources and explicit labels for the cubic split principal series of SL3. */
export const sl3SplitLabelReference = Object.freeze({
  gelfandGraevSource: 'https://arxiv.org/pdf/math/0504078',
  gelfandGraevDefinition: '(14.2)-(14.3), psi_z=psi composed with inverse conjugation',
  rowDefinition: 'Corollary 15.11, Proposition 15.13, Corollary 15.14(b)',
  rowLabel: 'chi_(s,omegaHat_s^0(z_t))',
  scalarClass: 'z_t=sigma_G^T(diag(gamma^t,1,1))',
  source: simpsonFrameSL3Reference.source,
  sourcePDFSHA256: simpsonFrameSL3Reference.sourcePDFSHA256,
  characterColumn: 'Table 1b p.488, chi_(s*tPrime)^(u), u=0,1,2',
  classOrigin: 'Table 1a p.487, C3^(0,0), lower regular Jordan block',
  conditions: 'q=1 mod 3, delta=1, d=3',
  dualSlots: ['0', '1/3', '2/3'],
  selfTwistPermutation: [1, 2, 0],
  matrixOriginPower: 0,
  determinantConvention: 'omega(gamma)=E(3), D_t=diag(gamma^t,1,1)',
  whittakerConvention: 'psi_t(u)=exp(2*pi*i*Tr(gamma^(-t)*u12+u23)/p)',
  externalZeroRow: 0,
  otherPrintedIndices: 'unresolved between u=1 and u=2',
});

// Exact ascending numerators over the common denominator 3.
// These mathematical entries are independent of the runtime SL/GL reduction.
export const sl3SplitDegreeNumerator = [1, 2, 2, 1] as const;
export const sl3SplitSubregularNumerator = [1, 2] as const;
export const sl3SplitAtPrintedOrigin = [
  [1, 2],
  [1, -1],
  [1, -1],
] as const;

// Bonnafe diagonal transport of the pinned origin column (H,L,L) fixes
// these Fourier weights in the independently defined GGGR row/class frame.
export const sl3SplitTraceWeights = [
  [2, -1, -1],
  [-1, 2, -1],
  [-1, -1, 2],
] as const;
