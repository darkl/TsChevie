import { simpsonFrameSU3Reference } from './SimpsonFrameSU3.ts';

/** Published packet data and the separately marked Gelfand–Graev convention. */
export const su3SplitLabelReference = Object.freeze({
  source: simpsonFrameSU3Reference.source,
  sourcePDFSHA256: simpsonFrameSU3Reference.sourcePDFSHA256,
  characterColumn: 'Table 1b p.488, chi_(s*tPrime)^(u), u=0,1,2',
  conditions: 'q=2 mod 3, delta=-1, d=3',
  gelfandGraevSource: 'https://arxiv.org/pdf/math/0504078v1',
  gelfandGraevDefinition: '(14.2)-(14.3), inverse diagonal conjugation',
  rowDefinition: 'Corollary 15.11, Proposition 15.13, Corollary 15.14(b)',
  rowLabel: 'chi_(s,omegaHat_s^0(z_t)), z_t=sigma_G^T(diag(1,gamma^t,1))',
  determinantGroup: 'ker(Norm(F_(q^2)/F_q)), omega(gamma)=E(3)',
  hermitianFrame: 'antidiagonal(1,-1,1), J=I+X+c^q*X^2, Tr(c)=1',
  whittakerConvention: 'psi_t(u)=exp(2*pi*i*Tr_(q^2/p)(gamma^t*u12)/p)',
  printedRowPermutation: 'unassigned without a marked Hermitian C3 origin',
});

// Ascending numerators with common denominator three. These are literal
// delta=-1 entries of Table 1b, independent of the runtime GU/SU evaluator.
export const su3SplitDegreeNumerator = [-1, 2, -2, 1] as const;
export const su3SplitSubregularNumerator = [-1, 2] as const;

// This is the marked GGGR origin, not an assertion about printed u=0.
export const su3SplitAtMarkedOrigin = [
  [-1, 2],
  [-1, -1],
  [-1, -1],
] as const;
export const su3SplitTraceWeights = [
  [2, -1, -1],
  [-1, 2, -1],
  [-1, -1, 2],
] as const;
