/**
 * Compare Shoji's normalized characteristic-two Green block with the ordered
 * nonsplit almost character. The XSP(4,0) defect m gives source rank m²
 * and almost defect 2m. The elliptic flag trace fixes (-1)^(m/2-1) at
 * that source, and positive one-hook restriction preserves the sign.
 * Defect zero already uses the preferred torus extension.
 * See docs/even-twisted-d-normalization.md.
 */
export function twistedDComparisonSign(defect: number): 1 | -1 {
  if (!Number.isSafeInteger(defect) || defect < 0 || defect % 2 !== 0) {
    throw new RangeError('A twisted D Springer defect must be a nonnegative even integer');
  }
  if (defect > 0 && defect % 4 === 0) {
    return -1;
  }
  return 1;
}
