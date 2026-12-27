# E₈ at three and five

[Paper](odd8.pdf) · [TeX](odd8.tex) · [Coordinates](arguments.tex) ·
[Pure classes](pure.tex) · [Signed cycles](orthogonal.tex) ·
[Transport](transport.tex) · [Cuspidals](cuspidal.tex) ·
[Dual series](series.tex) · [Checks](checks.tex)

Take $q=p^f$ for $p=3,5$, $f\ge1$, with positive square roots.
Use $\omega=\exp(2\pi i/3)$, $\zeta=\exp(2\pi i/5)$, and at five
$\delta=(-1)^f$. Numbers in [Lübeck](https://www.math.rwth-aachen.de/~Frank.Luebeck/chev/CentSSClasses/SemisimpleClassInfo_E8.txt),
[CHEVIE](https://github.com/jmichel7/Chevie.jl/blob/main/src/tbl/weyle8.jl)
and the paper start at **one**. Native indices and the Malle E₆ columns
below start at **zero**. API names refer to the theory base `b1c2fc142c56`.

## Argument and row

1. Use `rootdatum('E8')` on both sides. Retain the full point, embedded
   vanishing roots and `connectedFrobenius` from
   [rationalSemisimpleClasses](../../../docs/root-data.md).
   Omit first indices 3,6,8,17,22,38 at three and 5 at five.
   Semisimple centralizers are connected. Append a rational unipotent
   mark in $H=C_G(s)$ or a unipotent character of $D=C_{G^*}(x)$.
2. In a central product quotient the covering component groups by the
   kernel image before twisted conjugacy. Retain the spin or central
   lift, reference class and Frobenius action. If the old reference
   equals $d u_0 d^{-1}$, its cocycle $a$ becomes $d^{-1}aF(d)$ at $u_0$.
3. Compute (1) by [deligneLusztigMixedValue](../../../docs/deligne-lusztig.md)
   on `mixedClasses(...)` with `options.character` the integral row
   $x(q\phi_T-I)$ in paired torus bases. Keep each
   [torus transport](../../../docs/torus-intersection.md) and use
   `point.evaluate` for the linear phase. Include central directions
   in $e_x=(-1)^{\mathrm{rank}_{\mathbb F_q}D}$. This suffices for
   products of type A on the dual side.
4. For a Levi dual centralizer add (4) for each available source.
   Matrices $V$ have induction **columns**. Use inverse transpose.
   The convention is $A=S\chi$, with the last two ordinary **columns**
   negated in each exceptional four by four family. Reuse the
   [even E₈](../e8-even/handoff.md) constant matrices,
   [odd E₇](../e7-odd/handoff.md), [odd E₆](../e6-odd/handoff.md)
   and [classical rules](../../../docs/green-algorithm.md) inside Levis.
   For $x=1$ add the thirteen cuspidal values times the transposed
   Fourier rows. The dimensions are $112+25+12+4+13=166$.

## Pure arguments in the unipotent series

Use [greenTable and unipotentValues](../../../src/unipotent/green/ValueTables.ts)
and [ICC](../../../src/unipotent/green/SpringerICC.ts) with §2's traces.
The three [Green files](https://www.math.rwth-aachen.de/~Frank.Luebeck/chev/Green/)
have only 113 distinct ordinary columns each.

* At three $D_8(a_3)$ has $C_2$ at 90–91 with rows 51,84 trivial and sign.
  Row 13 belongs to the extra class $(A_7)_3$ at 84. At five $D_8(a_3)$
  has $S_3$ at 87–89. Use row 13 standard and row 84 equal to $\delta$
  times sign. Keep the identity mark even when incidence is at a
  transposition. At 72–73 row 27 starts positive. Use the same convention
  for row 8 at 108–109 or 104–105, respectively.
* In both primes $2A_4$ uses cycle types 1,2,22,3,32,4,5 at 61–67,
  with slot 165 equal to $q^{20}\operatorname{sgn}$. At five add
  $q^4\zeta^{kj}$ in 163,162,161,160 for $k=1,2,3,4$ on regulars,
  starting at the Coxeter class and advancing by $\bar u$.
* At three use (5) times $\omega^{\pm j}$ in
  $I_+=(142,143,144,145,152,153)$ and $I_-=(148,149,150,151,146,147)$.
  Open dimensions are $0,1,9,12,3,4$ in this order. Use 143 at
  $E_8(a_1)$ and 144 at $E_6+A_1$. On $E_7+A_1$ use $a=z\bar u$
  with $z$ the involution, from the good class. Here $a^4=\bar u$.
  Add $q^7(-\omega^{\pm1})^j$ in **159,158**. The literal assignment to
  156,155 in the thesis conflicts with the element's twisting eigenvalue.
  On the other five triples use powers of $\bar u$ from the real class.
* All other nonprincipal almost rows vanish on pure arguments.
  For $x\ne1$ keep the dual-series calculation even at $s=1$.

## Evaluating an induction column

Take fixed Weyl double cosets in (8). If $\phi_H w\phi_L^{-1}=a w b'$
use $a^{-1}\phi_H$ on the intersection and $b'\phi_L$ for the phase.
Normalize the inducing trace to one at the standard regular $v$. In
a twist use $v_w$ in the **same finite** $H$-orbit. Record the mark
of $s'v'$ in the returned source after transport. In (9) include the
source value once. Use the preferred relative extension, Bonnafé's
character and the open traces of §4.

* D₄ requires nodes 0,2,5,7 in the target. Use the ambient
  [F₄ table](../../../src/unipotent/exceptional/F4WeylTable.ts) with arm
  sign in row 2 and the slot order of even E₈ §2. In the source,
  `3311(11)` and `3311(2)` give $+q^2,-q^2$. In type 2 retain the
  E₇ faithful lift with sign $(-1)^{(q-1)/2}$ on the final system of
  $D_6(a_1)+A_1$. Keep the spin block in orthogonal factors.
* E₇ slots 76,75 give (115,116),(113,114) with columns $(1,1)^t,(-1,1)^t$.
  Only 4,7,20 occur. The source value is $q^{7/2}i^{\pm j}$ from the
  Coxeter origin in the actual adjoint coset. The internal reflection
  has comparison $+1$ at 4 and $-1$ at 7. Use the spin and unitary
  extensions of §4.1. At 4 the partition 73 lies outside this induction.
* E₆ slots 29,30 use $I_\pm$ and (3) with returns $1,r,-r,-c,c,-1$.
  At three require containment in 1,2,10,11,27. Use §4.2 with $V^tB$
  at 1. At five require $A_2^3$ in 38,17,22,6,8,3. Use §4.3 with
  $V^tB$ at 3 on 7,10,19,20/21,23,24 of the E₆ Green file, repeating
  the fourth column. Use powers of $\bar s$ on each cubic triple from
  the inversion-fixed lift. At 6 multiply the 22 rule by the returning
  $A_1$ Green value.

## Individual mixed cuspidals

Apply the support table of §5 and set these coordinates to zero elsewhere.

* Type 5 at three uses the pure quintic formula with $\bar s$ from
  the real class. On the regular type 2 at three or 6 at five use
  $q^4(-\omega^{\pm1})^j$ in 156,155. Use powers of $\overline{su}$
  modulo six. The two nonprimitive Fourier coefficients of §5.1
  determine the Coxeter origin before either primitive entry is known.
* At five on type 3 with E₆ column $20+b$ and regular A₂ insert
  $\delta(-1)^b q^7\omega^{\pm j}$ in 159,158. The cubic induction
  does not distinguish the two columns. Retain the separate involution.
* Compute the partial ordinary row 53 with all inductions and no
  cuspidals. Use (10) on 2 at $E_7(a_5)$ and regular A₁ for slot 154,
  and on 9 at 7531 for slot 166. On 9 one may instead use the
  uniform part of 164 alone, as in §7. On 4 at 73 and regular A₃,
  take any origin and its shift by $\bar s$. Map both marks to 9 under
  $(s,u)\mapsto(s^2,u)$ by the spin block sum with reference
  displacement. Use (11) to obtain the ordered phases of 164,157.

## Non-Levi dual centralizers

Use Proposition 3.1 for 9, with the 20 signed-cycle columns of rank four.
On 2,3,4,13,24,25,41 use (12) with the full exceptional or D factor and
the returning tori of the A factors. Name equal torus columns at 3 by
incidence in the three-cycle induction, and at 2 by the split induction.
**No permutation is needed** for the other returns, including 76,75 on
the nonsplit line at 2. The comparison (14) uses the regular type 7
argument and its square in the semisimple coordinate. It requires no
additional test during evaluation.

Section 7 separates polynomial counts, degree identities, Green entries
and integrality tests. There is no full ordinary table comparison.
Recognizing arbitrary matrices and aligning external column numbers
still require the indicated rational transports.
