# E₈ in characteristic two

[Paper](even8.pdf) · [TeX](even8.tex) · [Marks](marks.tex) ·
[Regular systems](transfer.tex) · [Cubic placements](cubic.tex) ·
[Extension matrix](order.tex) · [Cuspidals](cusp.tex) ·
[Series](series.tex) · [Checks](checks.tex)

Use $q=2^f$ for every $f≥1$, $δ=+1$ for even $f$, $δ=-1$ for odd $f$,
$ω=\exp(2πi/3)$ and $ζ=\exp(2πi/5)$. The paper, the lists below,
[Lübeck](https://www.math.rwth-aachen.de/~Frank.Luebeck/chev/CentSSClasses/SemisimpleClassInfo_E8.txt)
and [CHEVIE](https://github.com/jmichel7/Chevie.jl/blob/main/src/tbl/weyle8.jl)
use **one-based** numbering. Malle columns and native arrays use zero-based
numbering. API names refer to the theory base `e3e88dd305fe`, which does
not have a native E₈ unipotent provider. This note gives mathematical inputs
for that provider and the ordinary evaluator.

## Dispatch

1. Use `rootdatum('E8')` on both sides. Keep the full lattice and the
   `connectedFrobenius` of [rationalSemisimpleClasses](../../../docs/root-data.md).
   Each stable odd-order orbit has one rational semisimple class.
   Append the marked unipotent class in $H=C_G(s)$ or a unipotent
   character in $D=C_{G^*}(x)$. The first Lübeck index describes a
   subsystem. Keep its actual embedding, return and point as well.
2. Compute (1) with $e_x=(-1)^{\mathrm{rank}_{\mathbb F_q}D}$,
   including central directions. In
   [deligneLusztigMixedValue](../../../docs/deligne-lusztig.md) on
   `mixedClasses(...)`, use `options.character` equal to the integral
   row $x(qφ_T-I)$ in transported bases. `point.evaluate` uses
   the same row for the linear phase. Keep each rational
   [torus transport](../../../docs/torus-intersection.md).
3. For products of type A finish at (1). On cycles of factors use
   the return field, graph sign and one partition per cycle. This
   includes dual types 5, 8, 17, 22 and 38.
4. On a Levi dual centralizer use its primal Levi $M$. Add
   Proposition 2.1 for each regular source it contains, then (9)
   for each cubic sign. Use $e_x$ once per term. For $M=G$ add
   the thirteen cuspidal coordinates times the corresponding rows
   of $S$ transposed. If also $s=1$, the pure algorithm alone suffices.
5. For isolated dual type 3 use Theorem 6.1. The point is the
   seventh fundamental coweight divided by three, with return $δI$.
   Use the common [E₆ labels](../e6-adjoint-even/handoff.md) times
   the three A₂ labels. In the three E₆ inductions the ambient
   positions in (5) are 1,2,5 for split and 6,3,4 for twisted.
   Combine the three outputs with $δ P^t\operatorname{diag}(1/6,1/2,1/3)$,
   with $P$ from §6. Either induce the full rows or combine only
   their corrections and add (1) once. Label the ambiguous pair
   by signed incidence in the last (3-cycle) induction.

## Pure data and row axes

Use CHEVIE `charparams`, `classnames` and family positions, with almost
rows $A=Sχ$, ordinary columns $χ$ and $P_G=W^t S_{1:112,*}$. In the
two exceptional families use §1, including minus signs on the last two
**columns**. Keep $\sqrt q$ positive. Use the characteristic-two
`springerSeries` and the open-support normalization of §1 with the
[ICC blocks](../../../src/unipotent/green/SpringerICC.ts). Keep the
extra classes in the prime-two branch. Match relative labels by
Springer pairs and eigenvalues, including the two A₁ series whose
`hc` field is zero in the cited file.

* Rows 1–112 are the ordinary Springer rows. For independent comparison
  use [GreenE8char2_1mod3.g](https://www.math.rwth-aachen.de/~Frank.Luebeck/chev/Green/GreenE8char2_1mod3.g)
  or [GreenE8char2_2mod3.g](https://www.math.rwth-aachen.de/~Frank.Luebeck/chev/Green/GreenE8char2_2mod3.g).
  On $D_8(a_3)$ row 84 has sign $δ$, row 13 is standard. The identity
  mark has trivial component action even when the positive Bruhat entry
  is the transposition. For $2A_4$ file positions 66–72 use cycle
  types 1,2,22,3,32,4,5. §7 gives the leading trace test.
* Use [Hetz](https://arxiv.org/abs/2309.09915) Definition 2.2 and
  Proposition 3.10 for all other origins and scalars. Mark elementary
  abelian components by their two D₄ systems, dihedral reflections by
  the ordered ordinary linear systems and cyclic fours by powers of
  $\bar u$. Only 114 distinct ordinary Green columns occur within the
  74 geometric fibres. When ordinary Green columns coincide, carry
  the component labels separately.
* The five pure cuspidals in slots 165,154,164,157,166 have supports
  $2A_4$, $E_7(a_2)+A_1$, $E_8(a_1)$ twice and $D_8(a_1)$ in
  Mizuno notation. Use sign, sign times the extra involution sign,
  $i,-i$ on the generator, and dihedral sign, respectively.
  Rows 142–153,155,156,158–163 vanish on pure classes.
* For proper factors use [greenTable and unipotentValues](../../../src/unipotent/green/ValueTables.ts)
  in their transported bases and the [E₇](../e7-even/handoff.md),
  [E₆](../e6-adjoint-even/handoff.md) and
  [cubic cover](../e6-cubic-even/handoff.md) conventions. On a
  central quotient take the image of the component cocycle before
  taking twisted conjugacy. Do not multiply independent lists of
  rational classes across a nontrivial central quotient.

## Transport

Use fixed double cosets in (3). Keep one term per fixed coset, with
its actual phase and return. For the cubic case replace the containment
test by the intersection of §3. If $φ_H wφ_L^{-1}=a w b'$ the returning
torus for $w^{-1}s$ has action $b'φ_L$. Retain this adjustment when
$s$ is noncentral in the returned Levi. Matrix columns below are
**induction** columns. Values of almost rows require inverse transpose.

* D₄ uses nodes 2–5. The [F₄ matrix](../../../src/unipotent/exceptional/F4WeylTable.ts)
  has long-to-short generators 8,7,6,1 here. Multiply its columns by
  its second row. The slot permutation is in §2. In D₅ through D₇
  use the signed cycles on the remaining orthogonal coordinates and
  Lemma 2.2. The sign is the parity of negative cycles, even for the
  twisted ambient group. Keep the total graph sign separately when
  identifying the D₄ source. Use the E₇ and E₆ handoffs inside those targets.
* E₇ uses the regular systems 76 and 75 in the smaller group, giving
  (115,116) and (113,114) respectively. In each pair the regular E₈ row
  is first. Use the two columns $(1,1)^t,(-1,1)^t$ for the two lines.
* For E₆ take slot 29 for $+$, 30 for $-$. Ambient rows in order
  are (142,143,144,145,152,153) and (148,149,150,151,146,147).
  Use (5), Theorem 4.1 and the six-by-six matrix of §7 as a check
  on type 3. The returned E₆ cover matrix uses positions 1,3,4,6,5,2
  in its own column order.
* Proposition 3.2 gives all placement counts. At type 38 use
  $δ\operatorname{sgn}(π)$ on the discriminant to distinguish the
  reflections. Type 17 uses a root reflection, types 22 and 8 the
  other reflection. At type 3 there is exactly one return per twist.
  Multiply each placement by $ω^{±j}$ and the linear phase before summing.

## Mixed marks

Use powers of $\bar s$ from the inverse-stable class on each cubic
triple. The displacement to the returned inverse is $j$. On the
quintic regular fibre divide that displacement by $-2$ modulo five.
Equations (6)–(7) specify the six cubic inductions on all five supports.

* Type 5, both regular, uses $q^4 ζ^{kj}$ in slots 163,162,161,160
  for $k=1,2,3,4$.
* Type 3 requires regular A₂. With $b=0,1$ on Malle $26+b$ use
  $δ(-1)^b q^4 ω^{±j}$ at 156,155. On $21+b$ use
  $δ(-1)^b q^7 ω^{±j}$ at 159,158. The involution at $21+b$ is
  independent of $\bar s$. The two columns have equal induced
  cubic values. Their difference fixes the cuspidal sign.
* These eight coordinates vanish everywhere else. Other type 3
  class marks can still enter through smaller Green values.

## Checks and limits

The [checks](checks.tex) separate Gram identities, ordinary entry tests
and class or row counts. The 146 pure positions of the minimal row at
two match [E82cl.g](https://www.math.rwth-aachen.de/~Frank.Luebeck/chev/E82cl.g).
That file supplies one ordinary character. Weight and value coincidences
on the mixed part do not identify a full external fusion. No matrix
recognition, runtime provider or odd-prime conclusion is part of this
handoff.
