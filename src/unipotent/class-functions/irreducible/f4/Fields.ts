import type { PrimeBranch } from './Factors.js';

export const f4Residues = [1, 2, 3, 4, 5, 7, 8, 9, 11] as const;

/** Residues attained by prime powers. This determines the characteristic whenever it is 2 or 3. */
export interface SplitF4Field {
  readonly qMod12: (typeof f4Residues)[number];
}

/** Bad-prime branch of the split group, with zero denoting p>3. */
export function f4Characteristic(field: SplitF4Field): PrimeBranch {
  if (field.qMod12 % 2 === 0) {
    return 2;
  }
  if (field.qMod12 % 3 === 0) {
    return 3;
  }
  return 0;
}
