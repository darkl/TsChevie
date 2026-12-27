# Ordinary values for ²F₄(Q)

[Paper](ree-f4.pdf) · [TeX](ree-f4.tex) · [Uniform projections](series.tex) ·
[Mixed marks](mixed.tex) · [Suzuki differences](difference.tex) · [Q = 2](boundary.tex)

Use the **full fixed group** for $Q=2^{2m+1}$, $m\ge0$. This is a formula map to the
providers at `3bcb1825`. No new ordinary table or evaluator is needed to read it.

## Coordinates

* Set $t=2^m$, $v=\sqrt Q$, $r=\sqrt{2Q}=2t$, $d_0=Q-1$, $d_\pm=Q\pm r+1$,
  $b=Q+1$, $c=Q^2-Q+1$. Choose $\zeta_k=\exp(2\pi i/k)$, $\omega=\zeta_3$,
  $\sqrt2=\zeta_8+\zeta_8^{-1}$. Use [CyclotomicHalfPolynomial](../../../src/algebra/CyclotomicHalfPolynomial.ts)
  with `valuation + j/2` as the exponent of **Q** in coefficient `j`.
  For symbolic checks put $v=\sqrt2\,t$. Order 24 suffices for the fixed
  unipotent coefficients. Keep variable torus phases separately.
* [ReeFrobenius](../../../src/rootdata/ReeFrobenius.ts) gives `G = rootdatum('2F4')`,
  `G.W`, `G.J`, `G.phi`, `G.rootMultipliers` and `G.pullback(Q)`. On character
  rows `M = w * (tJ)` in the transported frame of
  [ReeF4Characters](../../../src/unipotent/exceptional/ReeF4Characters.ts).
  Use paired bases. For $D=M-I$ the torus column $y$ and dual row $x$
  satisfy $Dy,xD$ integral, modulo the two integral lattices. Pair by
  $\exp(2\pi i xDy)$. Transport $x$ and $y$ to the same torus before evaluation.
* Index by geometric Weyl orbits stable under Frobenius. Use roots for $y$,
  coroots for $x$. The predicates, centralizers and regular-torus orbit groups
  are in Section 1 of the paper. Only **regular** fixed points can be enumerated
  independently in each torus. Type 5 has the opposite choice of root bases
  on the two sides for a given $t\bmod3$. The coherent alternative is to
  compute the two vanishing subsystems in their actual lattices.

## Provider order and marks

All indices here are zero-based unless explicitly designated ATLAS.
Use `uc = unipotentClasses(G,2)`, `V = unipotentValues(uc,{exact:true})`,
`R = greenTable(uc,{exact:true})`, `U = unipotentCharacters(G)`.
Tables below refer to `.scalar`. Preserve the rational order of
[ReeF4Provider](../../../src/unipotent/exceptional/ReeF4Provider.ts).

| Pure classes in generic order | Provider columns and marks |
| --- | --- |
| $u_0,u_1,u_2$ | 0,1,2 |
| $u_3,u_4$ | 17,18 on `(B2)2` |
| $u_5,u_6$ | 3,4 |
| $u_7,u_8,u_9$ | 5,6,7 on `F4(a3)`, marks identity, transposition, 3-cycle |
| $u_{10},u_{11},u_{12}$ | 8,9,10 on `F4(a2)`, twisted $D_8$ classes `''`, `1`, `121` |
| $u_{13},u_{14}$ | 11,12 on `F4(a1)` |
| $u_{15},\dots,u_{18}$ | 13 through 16 on regular `F4`, component $1,i,-1,-i$ |

The $D_8$ twisted sizes are `[4,2,2]` with full geometric stable character
indices `[3,2,1]`. Use `U.families` to place `family.fourier[i][j]` at
`S[family.characterIndices[i]][family.characterIndices[j]]`. Then $A=S\chi$
and $\chi=S^{\mathsf t}A$. The unipotent matrix is already phased.
[ReeF4Values](../../../src/unipotent/exceptional/ReeF4Values.ts) uses the
seven Springer blocks with comparison phases $1,1,i,\zeta_8^{-1},\zeta_8,1,1$,
one scalar per block. Do not reapply them to `V`. The first 21 generic
character rows have the following destinations in `U`.

```
0 11 8 3 2 18 19 7 10 6 13 14 16 15 5 17 20 4 12 9 1
```

## Evaluation

1. For any torus character use (1) with ordinary `R[0..10]` at $s=1$ and
   the smaller Green functions in Section 1 elsewhere. The following regular type
   numbers from Himstedt–Huang B.2, B.6 and B.9 also identify ambient
   tori in the singular series. Match the symbolic type before substituting $Q$.

   | Type | 4 | 7 | 9 | 11 | 12 | 13 | 14 | 15 | 16 | 17 | 18 |
   | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
   | Native torus index | 0 | 2 | 5 | 1 | 6 | 10 | 9 | 8 | 7 | 4 | 3 |
   | Sign of regular induction | + | − | − | − | + | + | + | + | + | + | + |

   | Centralizer type | Factor torus order | Ambient indices in that order |
   | --- | --- | --- |
   | 2, 8, 10 | $d_0,d_-,d_+$ | `0,5,1` / `5,10,6` / `1,6,9` |
   | 3, 6 | $d_0,b$ | `0,2` / `2,8` |
   | 5 | $d_0 b,b^2,c$ | `2,8,7` |

2. For the unipotent series return `V` directly on pure classes. Otherwise
   start with the eleven principal slots `U.almostHarishChandraSeries[0].characterIndices`
   in (2). Use `reeF4CharacterData(4)`, `classWords` and weights
   `classSizes/1152`. Multiply each *row* of `characters` by the positive
   square root of `characterNorms[i]`. Class names alone repeat.
   Fill all other slots with zero except for the following two cases.
   Finally multiply by $S^{\mathsf t}$.

   * Types 2, 8, 10 correspond in order to $a=0,-,+$. For Suzuki regular
     $u$, put $\sigma=+1$ at fusion $u_3$ and $-1$ at $u_4$.
     Set $B=\sigma i v$. The slots `[11,12,14]` are $B$ times
     $(1,1,0),(-1,1,\sqrt2),(-1,1,-\sqrt2)$ respectively. In both Julia
     files local `u_2` is positive. With the conventions of Himstedt A.1
     and $\varepsilon_4=i$, Himstedt–Huang B.8 `c(2,2)` is **negative**.
     Use fusion when importing representatives.
   * Type 5 and regular $u$ in $\mathrm{SU}_3(Q)$ give slots `[5,17]`
     equal to $Q(\omega^j,\omega^{-j})$. The mark is zero at the unique
     real class of $su$. In the single-factor model transport $u$ to
     $n u^{-1} n^{-1}$ by a full unitary conjugator of determinant $D'$,
     where $n$ carries $s^{-1}$ to $s$. Read $s_1^{2j}=(D')^{(Q+1)/3}I$
     using the actual image of $s$. Use the ambient Lang cocycle $s^j$.
     Its return on one factor measures $2j$ modulo 3. This gives the
     CHEVIE `sh` order for pullback by positive displacement. In the Julia
     comparison local `u_2,u_3,u_4` have marks 0,1,2. Exchanging the two
     nonzero marks together with the two conjugate row labels gives
     the same table. A raw external generator requires its own comparison.

3. For proper series take the linear combinations at the end of Section 1,
   with $\epsilon=+1$ for types 2,3 and $-1$ for 5,6,8,10. In a Suzuki
   series the difference of the two ordered cuspidal rows is (4).
   On pure classes **use one existing relative Green row**.
   [ReeF4Green](../../../src/unipotent/exceptional/ReeF4Green.ts) puts
   `rowSeries == 2` at `R[12..14]`, words `[]`, `[0]`, `[0,1,0]`
   in order $0,-,+$. Multiply it by $i\sqrt2\,\epsilon$.
   On mixed classes only the matching Suzuki type at regular $u$ contributes
   $2it\sigma\sum_{\nu}\lambda_x(s^\nu)$, with $\nu=\pm1$ for $a=0$
   and $\nu=\pm1,\pm Q$ for $a=\pm$. Do **not** attach $\epsilon$ again.
   The first row has positive imaginary difference at $u_3$.
   The pair is the mean plus or minus half the difference.

## Checks and scope

* [GenericCharacterTables.jl](https://github.com/oscar-system/GenericCharacterTables.jl/tree/7b4e6e01d00786141c33dd44b4b195c7f937d322/data/Tables/2F4)
  uses `q0 = t`. File `2F4.1` covers $t\equiv1\bmod3$ ($Q=2,32$),
  `2F4.2` covers $t\equiv-1\bmod3$ ($Q=8$). Both omit types 8,10,13,14.
  [Himstedt–Huang, Appendix B](https://arxiv.org/abs/1003.1337)
  supplies all ten missing families for $m>0$. See also
  [Himstedt, Tables A.1 and A.2](https://arxiv.org/abs/0910.1991).
* Exact comparisons in each branch covered the $21\times51$ unipotent
  entries and the remaining $20\times19$ pure restrictions. The three
  Suzuki differences agree on all 19 pure columns with the split pair and
  B.11. Their mixed orbit exponents are given in Section 3. These comparisons
  do not require choosing generators for the unrelated regular series.
  No entrywise equivalence of all external torus-coordinate systems is asserted.
* At $Q=2$ keep only types 1,5,10,18. Section 4 gives the two permutations
  verifying all $29^2$ entries against GAP CTblLib 1.3.11 `2F4(2)'.2`.
  The Tits subgroup `2F4(2)'` requires the extra split marks in that section.
  Its 22 rows follow by restriction and five differences. Never specialize
  a full-group label directly as a Tits-group irreducible.
