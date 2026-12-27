const good = [1, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 49, 53, 59] as const;
export const oddResidues = [3, 9, 27, 21, 5, 25, ...good] as const;

/** Odd prime powers. The residue fixes the rational returns of orders 3, 4 and 5. */
export interface OddE8Field {
  readonly qMod60: (typeof oddResidues)[number];
}

/** Characteristic cases of the Springer correspondence with distinct component groups. */
export type OddE8Prime = 3 | 5 | 'good';

/** Select the Springer series independently of the Frobenius sign on D₈(a₃). */
export function oddPrime({ qMod60 }: OddE8Field): OddE8Prime {
  if (!oddResidues.includes(qMod60)) {
    throw new RangeError('Expected the residue of an odd prime power modulo sixty');
  }
  if (qMod60 % 3 === 0) {
    return 3;
  }
  if (qMod60 % 5 === 0) {
    return 5;
  }
  return 'good';
}
