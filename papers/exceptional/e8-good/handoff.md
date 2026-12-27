# Ordinary E₈ values in good characteristic

[Paper](good8.pdf) · [TeX](good8.tex) · [Arguments](arguments.tex) ·
[Order five](fifths.tex) · [Induction](induction.tex) ·
[Cuspidals](cuspidal.tex) · [Non-Levi series](series.tex) ·
[Checks](checks.tex) · [Scope of the full collection](scope.md)

Take $q=p^f$, $p\ge7$, $f\ge1$. Set $\delta=1,-1$ according to
$q\equiv1,-1\bmod3$, $\tau=(-1)^{(q-1)/2}$ and
$\omega=\exp(2\pi i/3)$, $\zeta=\exp(2\pi i/5)$. Use positive square
roots. Keep the actual residues of $q$. Extension parity alone
does not determine them.

API references use the theory checkout at `3e8151542f12` and describe
the mathematical inputs to the providers. [Lübeck](https://www.math.rwth-aachen.de/~Frank.Luebeck/chev/CentSSClasses/SemisimpleClassInfo_E8.txt),
[CHEVIE](https://github.com/jmichel7/Chevie.jl/blob/main/src/tbl/weyle8.jl)
and the paper use one-based indices unless specified. Use zero-based
indices in native arrays and in the Malle E₆ columns below.

## Arguments and dispatch

1. Use `rootdatum('E8')` on each side. From
   [rationalSemisimpleClasses](../../../docs/root-data.md) keep the
   point, vanishing subsystem, embedding and `connectedFrobenius`.
   A stable Weyl orbit gives one rational semisimple class. All 67
   first indices are possible. Drop empty types after specialization.
2. Supply a marked unipotent class in $H=C_G(s)$ and an ordered
   unipotent row in $D=C_{G^*}(x)$. On $h u_0 h^{-1}$ use $h^{-1}F(h)$
   modulo twisted conjugacy. Divide the component group by the image
   of the central kernel **before** taking twisted classes. In a cycle
   of factors use the return field. If the image reference equals
   $d v_0 d^{-1}$, replace its cocycle $a$ by $d^{-1}aF(d)$ at $v_0$.
3. Compute (1) with [deligneLusztigMixedValue](../../../docs/deligne-lusztig.md)
   on `mixedClasses(...)`. Put the integral row $x(q\phi_T-I)$ in
   `options.character`. Use `point.evaluate` in the same paired bases
   for each linear twist. Retain all [torus placements](../../../docs/torus-intersection.md).
   Use the split rank of the **full** $D$ in $e_x$. This finishes
   products of type A in the dual, including type 5.
4. For a Levi $D$ add (4) per source. Use $A=S\chi$, with minus
   signs on the final two **ordinary columns** in each exceptional
   four by four family. Use inverse transpose on the induction columns
   of $V$. For $x=1$ add also the thirteen individual almost values
   times the transposed Fourier rows. The count is $112+25+12+4+13=166$.
5. At dual 9 use (4) in the symbol coordinates of D₈ with 20 signed
   cycles on the complement of D₄. At dual 2,3,4,13,24,25,41 use (11)
   with the E or D factor and the returning tori of the A factors.
   Either compute (11) in full or use only its corrections after (1).
   At 2 name repeated pairs by the split induction. At 3 name 29,30
   by signed incidence in the 3-cycle induction. No exchange occurs
   on the other returns. The comparison (12) is a proof, with no
   per-value test required.

## Pure columns and phases

Use [greenTable and unipotentValues](../../../src/unipotent/green/ValueTables.ts)
and [Springer ICC](../../../src/unipotent/green/SpringerICC.ts).
The two records in [GreenE8good.g](https://www.math.rwth-aachen.de/~Frank.Luebeck/chev/Green/GreenE8good.g)
are selected by $\delta$. Only rows 1–112 are torus rows. Apply
the file differences at 87–89 for $\delta=-1$. Row 113 is the
cuspidal sign on $2A_4$ and must enter just once.

* At $x=1$ all other nonprincipal coordinates vanish on pure arguments.
  At $x\ne1$ keep the dual-series dispatch even for $s=1$.
  Use split origins where available. At 72–73 and 104–105 the leading
  traces of 27 and 8, respectively, start positive.
* On $D_8(a_3)$ take the origin with trivial Frobenius on $S_3$,
  even when the Bruhat incidence singles out a transposition.
  For 87–89 use $1,2,3$ in cycle notation. Leading traces of 51,13,84
  are trivial, standard and $\delta$ times sign. Ordinary 13
  distinguishes all three by §6.
* At 61–67 on $2A_4$ take $1,2,22,3,32,4,5$ on $S_5$ with
  $A_{165}=q^{20}\mathrm{sgn}$. In [Hetz](https://doi.org/10.18419/opus-12932)
  §4.5.1 the thirteen $x_i$ correspond to
  `165 154 159 158 164 157 163 162 161 160 156 155 166`.

## Each induction column

Use the fixed double cosets (6). When $\phi_H w\phi_L^{-1}=a w b'$
use $a^{-1}\phi_H$ on the intersection and $b'\phi_L$ on the
returning torus, including when $s'$ is noncentral in the source.
For (7) transport the regular seed to the **same finite** $H$-orbit
in the twisted Levi. Use the preferred relative extensions and the
comparison character in §3.1. Normalize the inducing trace to one,
then include the value of the transported source exactly once.

| Source | Induction coordinates and mixed support |
| --- | --- |
| D₄, nodes 2–5 | [F₄ matrix](../../../src/unipotent/exceptional/F4WeylTable.ts) in [even E₈ §2](../e8-even/transfer.tex) order times the arm sign in its second row. Require nodes 0,2,5,7. The returned pure marks `3311(11)` and `3311(2)` give $q^2,-q^2$ in every twist. In D type retain the spin lift. At 2 use $\tau$ for the last faithful system of $D_6(a_1)+A_1$ in E₇. |
| E₇, 76 then 75 | Slots 115,116 then 113,114 with columns $(1,1)^t,(-1,1)^t$. Types 4,7,20 only. Use $q^{7/2} i^{\pm j}$ from the Coxeter class in the actual adjoint coset. Internal signs at 4,7 are $+,-$. At 4 the block misses 73. |
| E₆, 29 then 30 | Slots 142,143,144,145,152,153 then 148,149,150,151,146,147. Use (5) with $1,r,-r,-c,c,-1$. Require the triple system of §3.2 in types 38,17,22,6,8,3. Use powers of $\bar s$ from the inversion-fixed cubic lift. At 3 use $V^t B$ on Malle columns 7,10,19,20/21,23,24 with regular A₂. Repeat column four. At 6 multiply the 22 formula by the returning A₁ Green entry. |

Inside proper Levis use [odd E₇](../e7-odd/handoff.md),
[odd E₆](../e6-odd/handoff.md) and the [signed cycle rule](../e8-odd-bad/orthogonal.tex).
The rule for an unused A factor is the returning torus column.

## Individual mixed coordinates at $x=1$

Set all unlisted entries to zero. Upper signs go to the first slots.

* Type 5 requires two regular blocks. Third indices 1,2,3,4 match
  $q\equiv1,4,2,3\bmod5$. Invert the displayed root permutation on
  cocharacters. In powers of $\bar s$ from the real class, the
  displacement to the returned inverse equals $-2j$. In slots
  163,162,161,160 the almost values are $q^4\zeta^{kj}$,
  $k=1,2,3,4$. The **ordinary** entries use $j^{-1}$ for nonzero
  $j$, with the separate constant in (2).
* On regular type 6 use (8) to anchor the six lifts using only the
  tori and induced coordinates. From that Coxeter origin use
  $q^4(-\omega^{\pm1})^j$ in 156,155.
* At 3 on $20+b$ and regular A₂ add
  $\delta(-1)^b q^7\omega^{\pm j}$ in 159,158. The involution
  is independent of $\bar s$. The six-column induced part agrees
  on the two projected columns.
* Let $B$ be ordinary 53 with all inductions and no individual
  cuspidals. For 2 at $E_7(a_5)$ with regular A₁, and 9 at 7531,
  take $(i,N,d)=(154,11,12),(166,10,8)$ respectively.
  Use $A_i=q^N\sigma$ with $\sigma\in\{1,-1\}$ equal to
  $-q^{-N}dB\bmod4$. Alternatively on 9 use
  $U_{1,164}-q^{10}\sigma/4\in\mathbb Z$.
* On 4 at 73 and regular A₃ take any origin and its translate
  by $\bar s$. Transport each to 9 under $(s,u)\mapsto(s^2,u)$
  by the spin block sum with reference displacement. Take
  $a_j=4q^{-5}(\chi_{53}(s^2u_j)-B(su_j))\bmod8$ in $0,2,-2$
  for $j=0,1$. In slots 164,157 use
  $q^5(a_0\mp i a_1)i^{\pm j}/2$ on the four lifts. In both
  residue tests clear denominators before reducing as in §4.

Section 6 separates exact entry tests, all 32 unit residues modulo 120,
induction norms, and degree and class counts. No full independent
ordinary table is used.
