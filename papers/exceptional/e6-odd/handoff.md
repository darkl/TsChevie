# E₆ and ²E₆ in odd characteristic

[Paper](odd.pdf) · [TeX](odd.tex) · [Principal and cuspidal](parent.tex) ·
[Parity theorem](marks.tex) · [Transport](transport.tex) ·
[Cubic descent](descent.tex) · [Checks](checks.tex)

Use the [adjoint conventions](../e6-adjoint-even/handoff.md) and
[regular embedding](../e6-cubic-even/handoff.md). Keep the paired
lattice, quotient twists, central character and common Fourier slots.
Use prime-to-$p$ turns. The following are the changes. Provider and
Green file slots are zero based. Common ambient Fourier slots are
one based.

## Central series

* Work in `CE6` or `2CE6` throughout. Adjoint rows have weight
  zero modulo $N=q-δ$. At $d=1$ the simply connected map is an
  isomorphism on fixed points, including characteristic three.
* Use the odd principal Green matrix. The GenericCharacterTables.jl
  files at `7b4e6e01d007` are `E6n23`, `2E6n23` and `E6p3`.
  Match rows by $\det(qI-δ w)$. The good-prime files differ by
  $q↦-q$. At 3, exchange slots 18 and 19 of the good-prime order and
  replace the last regular slot by three identical principal columns.
  The twisted form uses the same substitution on this matrix with
  compatible split marks. See Section 1 for the intrinsic Green inputs.
* For $p>3$ use the adjoint isolated mark for almost slots 29 and
  30. For $p=3$ their support is instead the regular unipotent triple
  in the adjoint projection. Use the unique real class as origin
  $u_0$ and read $j$ from the Lang cocycle $\bar u_0^j$ in the
  component group. Slots 29 and 30 give $q^3ω^j,q^3ω^{-j}$.
  Section 1 cites Hetz for both forms including 3.
* The three other nonprincipal rows vanish on all unipotents.
  The D₄ and D₅ corrections now require mixed involution marks.
  All other proper dual types are uniform for parents.

## A twofold mark without an extension choice

For $H=C_G(s)$ in the regular embedding take its Levi closure
$M=C_G(Z^\circ H)$. Use the following table only at the indicated
types. Require all unused A₁ factors regular. On other arguments
the D correction vanishes. The listed vector is for the **local**
group $M$, in the order of the adjoint paper, before the embedding sum.

| $H$ | $M$ | Partition on the long chain | Positive vector |
|---|---|---|---|
| A₁⁴ | D₄ | 2 | $q^2$ |
| A₃A₁² | D₅ | 4 | $(q^2,0)$ |
| A₃A₁² | D₅ | 22 | $(q^3,q^4)$ |
| A₅A₁ | E₆ | 6 | $(q^2,0,0)$ |
| A₅A₁ | E₆ | 42 | $(q^3,δq^4,0)$ |
| A₅A₁ | E₆ | 222 | $(q^5,δq^6+q^7,δq^8)$ |

Negate the entire vector for the second mark. Here are equivalent
ways to read its sign.

* For D₄ use the pure class of $u$ **in the Levi closure**.
  `3311(11)` gives plus and `3311(2)` minus, in all three forms.
  For the triality [involution convention](../../odd/isometries/triality.tex)
  this equals $κ_3(-b_3)κ_1(b_1)$. For D₅ the corresponding pure
  classes are `5311(11)` and `331111(11)` for plus, and `(2)` for
  minus. Pure data here use `unipotentClasses(K,p)` and
  `unipotentValues` in the [D providers](../../../docs/unipotent-data.md).
* For E₆ use the parity $m$ of the **pure** value of common ordinary
  slot 26 on $u$. Compute using the principal rows only. Multiply
  the positive vector by $δ(-1)^m$ at 6 and $(-1)^m$ at 42 and
  222. This bit can itself be stored as a rational mark. The proof
  shows that the two lifts always give different bits.
* For a new provider ordering use (3) with the pure and mixed
  uniform projections from (2). Test slots for the current D₄
  providers are 13, 0, 7 in split, diagram and triality forms.
  Use D₅ slots 18,19 or twisted 5,0. In the three E₆ coordinates
  use common ordinary slots 26,18,27. Read the sign on any odd
  coordinate. Computing these marks from arbitrary matrix
  representatives still needs ordinary unipotent class recognition.

## Relative induction and phases

Use (5) of the [paper](odd.pdf) in place of the even D sum.
Keep every Frobenius-fixed double coset with
$Φ_H∩wΦ_L$ of type A₁⁴, taking fixed points after the Weyl quotient.
Use the full central dual linear character restricted to $L$ at
$w^{-1}s$. The point can be noncentral in $L$. It is central
in the intersection. Compute the torus pairing on a rational
torus of the intersection in the actual transported frame.
Each summand multiplies that phase by the scalar product of
the relevant column of $V_M$ with the local vector above.
For $M$ itself of type D₄ this factor is the single value.

The V matrices are as in the adjoint paper. Take the inverse
transpose for the **target** group, then the transpose of its
Fourier rows and the rank sign. For a proper D series the target
is its inducing Levi, with the twist just described. For ambient
unipotent characters take trivial twist. Apply the separate
central phase to a central series. The connected calculation in
the embedding covers the disconnected adjoint type A₁⁴.3 too.

## Cubic descent at $d=3$

Use Section 4 in conjunction with the earlier cubic handoff.
The changes for odd $q$ are as follows.

1. The pure slots are `7 10 19 (20 21) 23 24`. Only 20,21
   contribute a paired pure difference. Add A₅A₁ with partition
   6 or 33 on A₅, arbitrary A₁. At 6,2 keep the twofold and
   threefold marks separately. The induced $2A_2$ value on
   this stratum uses the A₅ rule times the ordinary A₁ Green
   value. It ignores the twofold mark.
2. Add A₁⁴.3 on the dual side. Require equal partitions on the
   three cycled factors and keep the fourth. Use the four
   columns of the folded group $C_2×C_2$, with the ordinary
   torus multiplicities on invariant slots. No new residual
   direction occurs. All other matching and projection rules
   stay the same.
3. $V_3$ has values $+q^6,-q^6$ over 20,21. $V_0$ moves to
   the involution $s_2$ with centralizer A₅A₁ at 6,2. Its
   value at the fixed cubic lift is $δq^3$ times the sign
   of the first local coordinate, equivalently $(-1)^m q^3$.
   Extend by the central and cubic phases. Use the two previous
   residual matrices without modification. The new Gauss sum
   argument in Section 4 is required to prove integral signs for
   primes congruent to 1 modulo 4.

## Checks

The principal comparisons are polynomial identities. Section 5
also records exact agreement with Lübeck's degree multiplicity
sums on all odd residues for the adjoint groups and both cubic
branches for the covers and simple images. Counts $(P,A,S)$
are $(47010,140470,140886)$ at split 7 and $(7090,20934,21182)$
at twisted 5. At 3 all three counts coincide, with 1269 split
and 1389 twisted. The ordinary entry checks use the two cited
local tables. There was no full odd E₆ ordinary table comparison.
