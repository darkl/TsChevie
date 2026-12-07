/** Coordinates of the ambient standard basis in the one-variable weight convention. */
export type HeckeNormalization = 'standard' | 'normalized';

/** Explicit one-variable normalization used for the bar and C-prime basis. */
export interface KazhdanLusztigOptions {
  /** Laurent variable v, fixed by name; defaults to 'v'. Its bar is v^(-1). */
  readonly variable?: string;
  /**
   * 'standard' uses roots (v^(2L(s)),-1); 'normalized' uses
   * (v^L(s),-v^(-L(s))). Defaults to 'standard'.
   */
  readonly normalization?: HeckeNormalization;
}
