# Cubic descent for E₆ and ²E₆ in characteristic two

[Paper](cubic.pdf) · [TeX](cubic.tex) · [Parent and restriction](embedding.tex) ·
[Marks](classes.tex) · [Induction](induce.tex) · [Dual matching](fold.tex) ·
[Green functions](values.tex) · [Projection](finish.tex) · [Checks](checks.tex)

This supplements [the adjoint formulas](../e6-adjoint-even/handoff.md)
at `77f2eac4dc2b`. Use $q=2^f$, $f≥1$, $δ=1,-1$, $N=q-δ$,
$d=(3,N)$. The matrix slots below are **zero based**. CTblLib positions
are **one based**. Equations refer to [the paper](cubic.pdf).

## Parent values and orbits

* Keep $A$ (adjoint), $P$ (simple), $S$ (simply connected) and $C$
  (regular embedding) distinct. With $d=1$, use the isomorphism
  $S=P=A$ and $C=S×Z(C)$. The rules below concern $d=3$.
* Use `rootdatum('CE6')` or `rootdatum('2CE6')` from
  [split](../../../src/rootdata/SplitRootData.ts) and
  [twisted](../../../src/rootdata/TwistedRootData.ts) root data.
  Put $v=(1,0,-1,0,1,-1)^t$. On point columns take
  $j(a)=(-av,3a)$, $z=j(-1/3)$, $ν(y,b)=b$ and adjoint
  projection $Ky+bv$ for Cartan matrix $K$. On dual rows drop the
  last coordinate to obtain the adjoint dual of $S$.
* Apply the adjoint handoff to the **connected** centralizers of
  the regular embedding. At each transported torus use the full
  $D_T=qF_T-I$ and character $(x,r)D_T$ with `point.evaluate`
  and `deligneLusztigMixedValue`. The same transported character
  gives the central twists in the D corrections. Project to $A$
  for inflated unipotent values, including the isolated mark.
  The central weight is $b=δN(3r-xv)$ mod $N$. On $z$ the character
  ratio is $ω^{-b}$, $ω=\exp(2πi/3)$.
* Quotient twists $k$ translate $r$ by $δk/N$, and $b$ by $3k$.
  Retain one parent per twist orbit. For $P$ require $3\mid b$.
  Stabilization requires translation by $δ/3$ **and** invariance of
  the transported label. The other parents restrict irreducibly.
  Compare [type A](../../../docs/type-a-character-values.md) and
  [central fusion](../../../docs/spin-class-fusion.md) for the
  separation of row and column actions. Here the row origin is
  defined by graph after inversion, independently of any Whittaker
  ordering in the type-A provider.
* Lift an $A$ class to $C$, require $ν\in3B$ for $B=(1/N)ℤ/ℤ$,
  remove a central lift of $ν$, and keep its three possible $z$
  translates. Split classes as below. Quotient $S$ classes by
  multiplication by $z$ for $P$, and $C$ classes by $j(B)$ for
  $A$. Always transport the unipotent label when returning to
  a chosen semisimple representative.

## Cubic columns and rows

Choose $t$ with $ν(t)=1/N$. The action $Δ$ on columns is
conjugation by $t$, adding $z^δ$ to the Lang cocycle. The convention
for $g'=hgh^{-1}$ is $h^{-1}F(h)$. The operation $ι(g)=γ(g^{-1})$
uses pinned graph $γ$. On the split rows label its fixed constituent
0 and the others by $χ_j(g)=χ_0(t^{-j}gt^j)$. On a column triple
fixed as a set take the unique $ι$-fixed lift as origin.

* The active pure slots in Malle order are
  `7 10 19 (21 22) 25 (26 27)` over each central point. Keep both
  members of every pair. Proper Levi supports require both $A_2$
  factors regular in $2A_2$ or $2A_2+A_1$, or partition 6 or 33
  in $A_5$. The remaining proper columns do not split.
* For $A_2^3$ use the ordered inner/outer pairs (3,1), (5,6),
  (2,negative highest root) in Bourbaki notation. The scalar
  axes are (inner coroot + twice outer coroot)/3. Take their
  additive coordinates mod 3 modulo the diagonal and the axes
  of all nonregular factors. $z=[-1,1,0]$. There is splitting
  exactly when at least two factors are regular. For all regular,
  keep nine marks, project mod $z$ for the adjoint mark and
  **negate both coordinates** under $ι$. Return $zs$ to $s$ by
  an arm rotation, permuting the axes. Formula (10) in the paper
  gives an explicit phase check on this case.
* For a split parent compute $D_i$, then return
  $(χ+ω^{-j}D_i+ω^j D_i\circ ι)/3$. On nonsplit columns $D_i=0$.
  Conjugating the entire value would change a faithful central
  character.

## Computing $D_i$

1. In the adjoint dual use the actual frame of
   `rationalSemisimpleClasses`, including its `connectedFrobenius`
   and component action. For each cubic component use [Section 5](fold.tex).
   Find a Weyl element $r$ carrying the lifted dual parameter to
   the $δ/3$ translate, of order three with rank$(1-r)=4$.
   Its moving roots are the inducing $2A_2$. Use a single $r$
   up to connected Weyl conjugacy. Enumerate $h$ in the connected
   Frobenius coset commuting with $r$ up to $B_r=C_{W_D}(r)$,
   with denominator $|C_{B_r}(h)|$. Keep the torus and Levi in
   paired frames. Restrict the full torus character to the inducing
   Levi centre to get $θ$.
2. The coefficient column times the inducing sign $e_L$ is the
   integral lift of $ε_C ε_D P_D(T,i)$ on invariant labels.
   Use the rank signs including the full central torus.
   For types empty, $A_1$, $A_1^3$, $A_2^3$ take the unique
   orthogonal lift described in Section 5. For $D_4$ and
   triality the rank product is +1. Use the smaller
   `greenTable` ordinary block times the inverse of
   `unipotentValues` as in the adjoint handoff to obtain $P_D$.

| Type | Labels | Torus rows | I | II |
|---|---|---|---|---|
| D₄ | 2 3 4 5 9 10 12 13 | 0 2 3 5 9 10 | 5,9 | 4,13 |
| ³D₄ | 0 1 2 3 4 5 6 7 | 1 2 3 0 5 6 | 2,6 | 3,7 |

   Use balanced residues mod 3 except that the pair I entries in
   the first torus column are +2 and pair II entries in the second
   are −2. Relative order is identity, negative identity, reflection
   from node 2, reflection from adjoining 4, order 3, order 6.
   Denominators are `12 12 4 4 6 6`.

3. Use [Section 6](values.tex) to form the induced values on
   rational mixed classes. As in the adjoint algorithm take
   Frobenius-fixed **double cosets** of compatible embeddings,
   including the normalizer multiplicities. Use $θ(w^{-1}s)$
   and the given smaller Green value. On two active $A_2$
   factors use $q^2ω^k$ times the ordinary Green function of
   any unused factor, killing its axis when reading $k$.
   On $A_5$ use $q^2$ or $q^4+tq^5$ with $t$ the actual
   relative line action. On pure columns use $X^tT$ in (6),
   repeating paired columns. Multiply by the mark phase.
   Sum coefficient times value divided by denominator. The two
   $e_L$ signs cancel. There is no further sign from the
   ambient diagram involution.
4. The result is $D_i$ except on the indicated pairs, where it
   is their average. On central multiples of the paired pure
   supports form $V_0$ with $±q^3$ on 26,27 and $V_3$ with
   $±q^6$ on 21,22. Multiply by the central and mark phases.
   The differences I,II are $V_0+V_3,-V_0+V_3$ for split D₄
   and $-V_0-V_3,-V_0+V_3$ for triality. Add half the difference
   on the first slot and subtract it on the second.

## Independent comparisons

For twisted $q=2$ use CTblLib 1.3.11 `2E6(2)` and the list of
projective characters headed `3.2E6(2)` on that simple table.
A record $n/abc$ gives the initial one-based row of three and
their respective constituent labels. Omitted permutations are
012. Columns within each triple have order 012. This fixes one
consistent orientation up to simultaneous relabelling.

| Family | Simple rows | Projective rows for one central character |
|---|---|---|
| D₄ or ³D₄ in invariant slot order | 71 79 53 60 46 27 9 21 | 3 84 43/201 20/021 14 70/201 37/201 29/021 |
| Three A₂, partitions 3,21,111 | 17 35 100 | 8/021 33/021 75 |
| A₁, trivial and Steinberg | 84 97 | 48/021 64 |
| Torus | 89 | 56 |

The pure triples start at `11 16 39 46 43 88 94 91` in the order
above. All these 3 by 3 blocks matched. For the product of three
A₂ factors in the dual use the three unitary factors for the simple
rows and the return over $q^3$ for the projectives. The relative
classes for the identity, transposition and 3-cycle are negative
identity, node 2 and order 6. For A₁ use the centre orders
$Φ_2 Φ_6^2$ and $Φ_2^3 Φ_6$ respectively, with relative classes
from node 4 and negative identity. For the regular torus use
$Φ_1^2 Φ_2^2 Φ_3$ and $Φ_3^2 Φ_6$, with relative order 3.
At this field there is no split family of type $A_1^3$.

On the D₄ and triality rows also checked the differences on
the six mixed triples starting at `64 67 75 78 114 117`.
For an ordered phase check take $e=1$, $s$ the third axis.
Projective rows 3–5 give $4(ω^2,ω,1)$ on 81 and the conjugate
on 82, corresponding to $(j,l)=(1,1),(-1,-1)$ for these choices
of central lifts. Projective 70–72 give $-4(1,ω^2,ω)$ on 81.
These comparisons fix a table convention. Matrix recognition
still requires the Lang marks. Section 8 gives symbolic checks against
Lübeck and the scope of the split $q=4$ test. No full library
build or ordinary table reconstruction is required.
