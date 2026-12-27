# Split F₄ on marked Jordan classes

[Paper](f4.pdf) · [TeX](f4.tex) · [Relative signs](relative.tex) ·
[Inversion](evaluation.tex) · [Mixed formula](mixed.tex) ·
[Cuspidal marks](fusion.tex) · [Dual series](dual.tex) ·
[Odd support](odd.tex) · [Classical kernels](local.tex) · [Checks](checks.tex)

The references below use TsChevie at `acde7de1`. This folder supplies
mathematics and conventions. No production API has been added.

## Frames and matrices

* Start from `rootdatum('F4')`, long, long, short, short. Use actual
  coroots for the dual. Section 1 gives the parameter and positive
  exponential torus pairing. With the native unscaled row pullback
  $F_T=B_w^t$ the integral character row is $((qB_w-I)\widehat x)^t$.
  Test `point.pullback(torus.F).pow(Q)` and evaluate
  `point.evaluate(character)` in this frame.
* Use zero-based character slots and the **one-based** Weyl fusion
  lists in the paper. Subtract one once for
  [F4WeylTable](../../../src/unipotent/exceptional/F4WeylTable.ts).
  This is Geck's AC convention. Changing to the opposite length
  convention interchanges the prime pairs at $(1,12),(2,4),(2,16)$,
  $(4,7),(8,3),(8,9),(9,6)$. On the product of the middle reflections
  slots 13 and 14 have values $-2,+2$ respectively.
* Assemble $S$ in `unipotentCharacters(G).families` using
  `characterIndices` and `fourier`. The equations are $A=S\chi$ and
  $\chi=S^t A$. Use the [actual family order](../../../src/unipotent/exceptional/F4UnipotentCharacters.ts).
  In particular $A_{32}$ has phase $+i$ and $A_{33}$ has phase
  $\omega=\exp(2\pi i/3)$.
* For `uc=unipotentClasses(G,p)` take
  `unipotentValues(uc,{exact:true}).scalar` as $U_G$ and
  `greenTable(uc,{exact:true})` for ordinary Green rows. Preserve
  `columnNames`. At $p=2$ use the full cyclotomic type. In
  [F4Green](../../../src/unipotent/exceptional/F4Green.ts) the raw
  `springerGreenBlock` gives $X$ and a separate shift. In
  `iccTable(uc,k)` the public matrix is $P$ with $X=\mathrm{diag}(q^b)P^t$
  in the same local order. Avoid applying the shift twice.
* The paper's $I_{G,L}$ has ambient **rows**.
  `lusztigInduction(H,roots,word).scalar` has ambient **columns**.
  Transpose it for the paper. The
  [existing provider](../../../src/unipotent/levi/lusztig/Lusztig.ts)
  handles classical targets. For an F₄ target form
  $I=S_G^t\mathrm{diag}(J,V)S_L$ with zero padding,
  (3)–(5). Middle roots are `[1,2]`, rank-three sets
  `[0,1,2]` and `[1,2,3]`. The degree sign of (2) stays outside $I$.

## Characteristic two

1. For a smaller proper Levi use the adjoint model. The doubled
   marks are `(11)` and `(2)` in that order in the characteristic-two
   symplectic model. Section 3 gives the three signed rows and
   determinant checks. At $p=2$ the ambient Springer blocks occupy
   `0..24 | 36 | 28,26,25,29,27 | 32,31,30,35`. On the regular $F_4$ class the order of the cyclic marks is
   `1,E4,-1,E4^3`, with positive fourth-root phase for slot 32.
   At $p=3$ they occupy
   `0..24 | 36 | 33,34` with order `1,E3,E3^2` and positive third-root
   phase for slot 33. For $p>3$ use `0..24 | 36`.
2. Solve $U_L K=I^t U_G$ exactly. A row of class values multiplies $K$
   on the right. Only the bare two-variable function needs division by
   the source class length and inversion of the source label. Use
   (9) and Proposition 3.1 for the second solve. Use $I$ itself at
   $x=1$. For evaluation use (10) directly when both centralizers are
   Levi subgroups, with one term per rational source class.
3. The remaining class-side type is $A_2\widetilde A_2$, Geck §3.3
   $h_3$ for $q\equiv1\pmod3$ and $h_{15}$ for $q\equiv-1\pmod3$.
   Outside the
   double regular class all values there are uniform. Otherwise add
   (11) only in the unipotent series. Use the real class as zero,
   the image of $s$ as generator and $h^{-1}F(h)$ for a conjugate
   by $h$. Formula (12) reads the mark from the two linear or unitary
   determinants. Use the actual central quotient. This rule also works
   for odd $p\ne3$. No $G_2$ centralizer occurs.

## Odd characteristic, including three

Keep the uniform projection for each row. Add only the corresponding
nonprincipal columns of $S_D^t$ times their almost values. The system
$D=C_{G^*}(x)$ belongs to the dual frame.

* For $x=1$ take the seven cuspidal coordinates on unipotents from
  $S_G U_G$. On mixed elements use Theorem 5.3. Native $F_4(a_3)$
  marks `1111,211,22,31,4` mean $x_{14},x_{16},x_{15},x_{18},x_{17}$.
  With $F$ acting by conjugation by $\gamma$ on the component group,
  write $c$ for the image of $s$. On the order-four support,
  $\gamma=c^j$ gives $A_{32}=(-1)^{(q-1)/2}q^2 i^j$ and $A_{31}$
  is its conjugate. The $531$ signs of $A_{35}/q^4$ in
  `rootdatum('spin',9)` order are `+,+,+,-,-`. Section 9.1 fixes
  the individual central lift over $x_{14}$ by parity and determines
  $A_{30}$ by integrality. In characteristic three $33,34$ have only
  unipotent support.
* For the other five slots, and for **all** nonprincipal slots of
  every proper dual centralizer, invert (19) using the relative
  columns (4), (20) and Theorem 6.1. The factor is
  $\epsilon_G\epsilon_D$ with the full central torus. As a check
  `lusztigInduction(rootdatum('so',9),[0,1],word)` in almost
  coordinates gives the five columns (20) with words
  $1,d,dtdt,t,dt$, where $d=[2,1,0,1,2]$, $t=[3]$ and juxtaposition
  concatenates words. For `so(7)` and `sp(6)` use $1,d$.
* Each induced term is $q\lambda_{x,w}(t)$ times the transported
  sign (23) or (24) times $D_w(u)$. Only a projective involution with
  two symplectic eigenplanes contributes, Proposition 7.1. Keep
  the actual root-group action on the intermediate short root.
  An unmarked Weyl class alone is insufficient. In particular the
  relative class in $D$, the ambient middle-Levi twist and the class
  in $H=C_G(s)$ have separate roles.

| Lübeck class-side record | Local calculation after transport |
| --- | --- |
| 2 | (27) and Proposition 8.2, in the two split-flag marks. The positive and negative lifts must be distinguished. [spinTarget](../../../src/unipotent/class-functions/irreducible/paired/PairedSpinGreen.ts) uses residual dimension 1, two planes and proper completion spinor signs. Its twist already includes the comparison character. |
| 3, 8 | (26) or [linearTarget](../../../src/unipotent/class-functions/irreducible/paired/PairedLinear.ts) at degree 1, times the projection sign. The actual permutation includes reversal in the unitary case. For 3 multiply by the extra torus Green row. |
| 5, 11 | (25) via [inducedLocalTraces](../../../src/unipotent/class-functions/irreducible/odd-symplectic/LocalTraces.ts) at $m=3,2$ respectively, height 1, all complementary cycles. Use the single returned entry and multiply by the external regular plane sign. The helper already applies $\nu$. |
| 12, 16 | Regular sign product or a single return over $q^2$. For 12 include the extra rank-one torus Green row. |

The local helpers are internal. Use the full central cover and coherent
transport of the source sign. These formulas do not assign orders in an
external ordinary character table or recognize an arbitrary matrix.
The next open comparison here is to express the split-flag mark in
fixed Clifford coordinates and recover the order-four exponent in the
standard linear and unitary determinant coordinates without an ambient
conjugator. This would give direct conversion from a specified external
class convention. Section 9.2 gives independent degree and count
checks, which cannot distinguish those choices.
