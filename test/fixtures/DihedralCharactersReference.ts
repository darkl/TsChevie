// Normalized dihedral characters from reflection eigenvalues and Cayley-Hamilton.
// Native G2 root grammar: pinned MIT Chevie.jl weylg2.jl:60-96.
// B2 uses the standard bipartition order, with rotation trace zero in degree two.
import assert from 'node:assert/strict';
import { MultivariateLaurentPolynomial as P } from '../../src/algebra/MultivariateLaurentPolynomial.js';
import type { Word } from '../../src/coxeter/Coxeter.js';

/** Independent traces on all reduced alternating words. Schur elements are
 * reconstructed from normalized-basis orthogonality, not a Schur provider. */
export function dihedralCharactersReference(
  family: 'B' | 'G',
  weights: readonly number[],
  words: readonly Word[],
  normalized: boolean = false,
  variable: string = 'v',
) {
  const v = P.variable(variable),
    m = words.length / 2;
  const eigen = weights.map((d) => [v.pow(d), v.pow(-d).neg()] as const);
  const labels =
    family === 'B'
      ? ['11.', '1.1', '.11', '2.', '.2']
      : [
          '\\phi_{1,0}',
          '\\phi_{1,6}',
          "\\phi_{1,3}'",
          "\\phi_{1,3}''",
          '\\phi_{2,1}',
          '\\phi_{2,2}',
        ];
  const choices: readonly (readonly number[] | undefined)[] =
    family === 'B'
      ? [[0, 1], undefined, [1, 1], [0, 0], [1, 0]]
      : [[0, 0], [1, 1], [1, 0], [0, 1], undefined, undefined];
  // Standard determinants are -v^(2L); normalized determinants are both -1.
  // Source equal/cubic preferences precede the positive monomial fallback.
  const rootSign =
    normalized ||
    weights[0] === weights[1] ||
    weights[0] === 3 * weights[1] ||
    weights[1] === 3 * weights[0]
      ? -1
      : 1;
  function trace(row: number, word: Word): P {
    const choice = choices[row];
    if (choice !== undefined) {
      return word.reduce((p, s) => p.mul(eigen[s][choice[s]]), P.of(1));
    }
    let rotation = 0;
    if (family === 'G') {
      rotation = (row === 4 ? -1 : 1) * rootSign;
    }
    if (word.length % 2 === 0) {
      let previous = P.of(2),
        current = P.of(rotation);
      const k = word.length / 2;
      if (k === 0) {
        return previous;
      }
      for (let j = 2; j <= k; j++) {
        const next = current.mul(rotation).sub(previous);
        previous = current;
        current = next;
      }
      return current;
    }
    const s = word[0],
      other = 1 - s;
    let previous = eigen[s][0].add(eigen[s][1]);
    if (word.length === 1) {
      return previous;
    }
    // tr((ST)S)=tr(TS^2)=(v^Ls-v^-Ls)tr(ST)+tr(T).
    let current = previous.mul(rotation).add(eigen[other][0]).add(eigen[other][1]);
    for (let j = 2; j <= (word.length - 1) / 2; j++) {
      const next = current.mul(rotation).sub(previous);
      previous = current;
      current = next;
    }
    return current;
  }
  const total = (m / 2) * (weights[0] + weights[1]);
  const rows = labels.map((label, i) => {
    const dimension = choices[i] === undefined ? 2 : 1;
    const schur = words
      .reduce((p, w) => p.add(trace(i, w).mul(trace(i, [...w].reverse()))), P.of(0))
      .mul(P.of(dimension).pow(-1));
    const exponents = schur.terms.map((t) => t.powers[0]?.[1] ?? 0);
    const minimum = Math.min(...exponents),
      maximum = Math.max(...exponents);
    assert(minimum % 2 === 0 && maximum % 2 === 0);
    return {
      label,
      dimension,
      schur,
      a: 0 - minimum / 2,
      A: total - maximum / 2,
      initial: schur.coefficient([[variable, minimum]]),
    };
  });
  function vector(word: Word, kind: 'a' | 'A'): readonly bigint[] {
    return rows.map((r, i) => {
      let value = trace(i, word);
      if (kind === 'a' && word.length % 2 !== 0) {
        value = value.neg();
      }
      const exponent = kind === 'a' ? -r.a : total - r.A;
      return value.coefficient([[variable, exponent]]).toBigInt();
    });
  }
  return { rows, trace, vector, rootSign };
}
