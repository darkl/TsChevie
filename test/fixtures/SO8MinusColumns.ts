/** Exact selected CTblLib data, queried before assigning printed class names.
 * Reproduce with scripts/oracles/nonsplit-so8-columns.g. This identifies
 * the permutation character, not individual TsChevie irreducible rows. */
export const so8MinusColumnReference = Object.freeze({
  source: 'https://sources.debian.org/src/gap-ctbllib/1.3.11-1/data/ctoorth3.tbl/#L2533',
  sourceSHA256: '736b8f34211dd8a20c51312015fa72c1bb0a4931db19b317ea436ac0e9644626',
  gapVersion: '4.14.0',
  ctbllibVersion: '1.3.11',
  table: 'O8-(3)',
  pointDegree: 1066,
  permutationConstituentDegrees: [1, 246, 819],
  permutationConstituentPositions: [1, 2, 8],
  externalCharacterLabelMatching: 'not assigned',
  determinantOrder: ['length-three multiplicity form', 'fixed two-space'],
  shojiSource: 'https://arxiv.org/pdf/math/0611415v1#page=15',
});

// These are the two supplied determinant-sign marks at q=3. The Witt
// signs include eta(-1)=-1. Coefficients ascend in q, and come from
// the independent fixed-line count, before evaluating the library.
export const so8MinusMarkedColumns = [
  {
    column: 10,
    printed: '3f',
    atlas: '3F',
    order: 3,
    centralizer: 52488,
    determinantSigns: [1, -1],
    wittSigns: [-1, 1],
    native: '3311(2)',
    polynomial: [1, 1, 2],
    fixedLines: 22,
  },
  {
    column: 11,
    printed: '3g',
    atlas: '3G',
    order: 3,
    centralizer: 52488,
    determinantSigns: [-1, 1],
    wittSigns: [1, -1],
    native: '3311(11)',
    polynomial: [1, 1],
    fixedLines: 4,
  },
] as const;
