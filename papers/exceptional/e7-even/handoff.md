# E₇ in characteristic two

[Paper](even.pdf) · [TeX](even.tex) · [Coordinates](coordinates.tex) ·
[Relative induction](induction.tex) · [Cubic marks](cubic.tex) ·
[Evaluation](evaluate.tex) · [Checks and odd inventory](checks.tex)

The formulas use $q=2^f$, $f\ge1$, including 2. Adjoint and simply
connected points are isomorphic via the central isogeny. The two root
data retain different integral lattices. The API references use the
theory checkout at `c16b15188bd5`. At this revision the classical providers
exist and the ambient E₇ unipotent provider is still to be supplied.
The paper and CHEVIE numbers start at **one**. Native arrays start at zero.

## Sequence for a row and a column

1. Use `rootdatum('E7')` and the paired `rootdatum('E7sc')` for
   the dual, or transport across the isogeny. Use odd-order torus
   points in stable geometric Weyl orbits. In
   [rationalSemisimpleClasses](../../../docs/root-data.md)
   there is a single member per stable orbit. Keep its
   `connectedFrobenius` in the original bases. Append the connected
   rational unipotent mark on the class side, and a unipotent row
   of the dual centralizer on the parameter side.
2. Compute (7), including the rank sign $e_x$ of the **full** centralizer.
   In [deligneLusztigMixedValue](../../../docs/deligne-lusztig.md)
   use the integral row $x(qF_T-I)$ in `options.character` for the
   transported dual point. Use the same pairing with `point.evaluate`
   for a linear twist. Each [torus-intersection](../../../docs/torus-intersection.md)
   transport counts once. Torus order polynomials alone conflate
   Weyl pairs 3/5, 10/13, 20/21, 33/35, 40/43, 50/51.
3. Every dual product of A types finishes at (7), including the two
   cubic types. Use the return permutations on cycles of factors.
   For a D or E Levi series label the rows on the corresponding primal Levi $M$.
   Match D labels by permuting the torus rows of $P$ and matching its
   distinct columns. Preserve the two degenerate orientations. In E₆
   use the [common split and twisted order](../e6-adjoint-even/handoff.md)
   with its explicit final pair, even if the centre is nonsplit.
4. Add (8)–(9) for the D₄ block when present. For a proper E₆ series
   also add (10), using the two E₆ Fourier rows 29 and 30. For $x=1$
   add the transpose of rows 71–74 times (5) and rows 76,75 times
   the two regular functions below. The rank sign multiplies every
   correction exactly once. Avoid applying the uniform term a second time.

## E₇ inputs

Use [weyle7.jl](https://github.com/jmichel7/Chevie.jl/blob/main/src/tbl/weyle7.jl)
in its `charparams` and `classnames` order. The exact family matrix $S$
is in §1, with ordinary columns. In order 60,59,76,75 use $H$ with
the last two **columns** negated. Then $P=W^tS_{1:60,*}$, where the
Weyl table has characters by classes. The ordinary Green rows are in
[Lübeck’s GreenE7char2.g](https://www.math.rwth-aachen.de/~Frank.Luebeck/chev/Green/GreenE7char2.g).
They are also obtained by the ordinary Springer algorithm with split
local systems. In the file `classInfo` is a geometric name and a
counter. Outside the ten fibres below, the counters are split first,
then the nonidentity component for $C_2$, or transposition then 3-cycle
for $S_3$. Section 1 gives the matching Springer trace tests.

For the ten fibres ordinary Green values are constant within the fibre.
Use Hetz [dissertation](https://doi.org/10.18419/opus-12932) Table 4.9
in its printed order. Write its rows into slots

    70  63  68  65  69  62  66  64  67  61

The corresponding base columns in the Green file and the positive
Mizuno indices of Hetz 4.2.23 are

    file     69  67  65  61  57  52  50  45  31  24
    Mizuno    1  10  13  21  28  41  38  52  77  85

Negate the entire ten-row column on the second mark for each pair.
For the regular element $y_1=x_1(1)\cdots x_7(1)$ the four marks are
$j=0,1,2,3$ in powers of its own component, with cocycle $h^{-1}F(h)$.
Use $q^2(-1)^j$ in slot 70. Slots 76 and 75 are $q^{7/2}i^j$ and
$q^{7/2}(-i)^j$ respectively, zero off this fibre. Use positive
$\sqrt q$ with $i=\exp(2\pi i/4)$. Within an equal-column fibre
assign marks intrinsically. The file counter cannot be used to infer
a word in root subgroups.

## Relative D₄ calculation

Use `unipotentClasses(K,2)`, `greenTable(uc)`, `unipotentValues(uc)`
and `unipotentCharacters(K)` as in the
[E₆ handoff](../e6-adjoint-even/handoff.md). Place each `family.fourier`
at its `characterIndices` on both axes. The following **zero-based**
indices select $C_K$ and the initial ordinary Green row count.

| $K$ | Rows of $C_K$ | Ordinary count |
|---|---|---:|
| `coxgroup('D',4)` | `[13]` | 13 |
| `rootdatum('2D',4)` | `[0]` | 9 |
| `rootdatum('3D4')` | `[7]` | 7 |
| `coxgroup('D',5)` | `[18,19]` | 18 |
| `rootdatum('2D',5)` | `[5,0]` | 18 |
| `coxgroup('D',6)` | `[37,38,39,40,41]` | 37 |
| E₆ or ²E₆ in common order | `[25,27,26]` | 25 |
| E₇ | `[60,...,69]` | 60 |

For classical pure values take $B_K=C_KU$. The positive D₆ columns in
§2 are `621111(11)`, `8211(11)`, `6222(11)`, `[10]2(11)`, `84(11)`.
Their partners end in `(2)`. For each D group the initial Green
matrix times the inverse of $U$ is the constant $P$. With an extra
A₁ tensor rows by trivial and Steinberg and columns by split and
nonsplit, A₁ index varying fastest.

Use $V_K$ in Theorem 2.1. For (11) work modulo the target relative
normalizer on the left of the 48 signed permutations of the three
perpendicular lines to nodes 2,3,4,5. Test Frobenius on the quotient.
A rational placement contributes once with its own phase. For a
D₆ target convert its two perpendicular root lines $e_5+e_6,e_5-e_6$
to the last two standard coordinates **before** classifying the
signed cycles. The recorded action on character roots and the
permutation on root subgroups are inverse conventions. Keep actual
return maps when placing triality. For $x=1$ the shortcut after
(11) avoids a phase sum.

## Cubic classes

In [Lübeck’s centralizer types](https://www.math.rwth-aachen.de/~Frank.Luebeck/chev/CentSSClasses/)
only type 12 with all three A₂ factors regular and type 3 with
$(6,3)$ or $((3,3),3)$ require the cubic mark. The notation $(6,3)$
here denotes one partition per factor. Use (3), including on a cycle
of three A₂ factors. Return the inverse of $su$ over $s$, measure
the relative Lang element from $u$ to this returned unipotent part,
and express its component in powers of $s$. This gives $j$.
Equivalently start at the unique real class and twist by $s^j$.
The order on phases is $\omega,\omega^{-1}$ with
$\omega=\exp(2\pi i/3)$.

In type 12 read $\delta_s$ from the central line. Subtypes
1,3,5 have sign $+$ and 2,4,6 have sign $-$. At $q=2$ only 4
survives. In (4) include both returning maps for type 12 with matching
line and one for each E₆ form in type 3. In a proper E₆ series replace
2 by the two-phase sum of Theorem 4.1 only in type 12. A useful
ordinary check at $q=2$ is the ordered row 72 triple
$3,3+8\omega,3+8\omega^2$ at both regular fibres. For row 71 the
triple vanishes in type 3 and is the negative in type 12.

The full checks, external table limits and separate odd-characteristic
questions are in [§5](checks.tex). No odd-characteristic sign or
twofold restriction is implied by the even formulas.
