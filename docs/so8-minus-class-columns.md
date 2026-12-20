# Two marked SO₈⁻(3) unipotent columns

This note aligns exactly two rational classes of shape (3,3,1,1).
The matrix marks are fixed before comparing any character values.
The result is a column correspondence; no individual external
irreducible-row labels or further class strata are identified.

## The matrix marks

Work first over any odd field F_q with quadratic character η. On each
length-three chain use an upper nilpotent shift X and Gram matrix

$$
 B_a=\begin{pmatrix}0&0&a\\0&-a&0\\a&0&0\end{pmatrix}.
$$

Take two such chains with a=1,b, and two fixed lines of norms 1,c.
The ambient Gram matrix is diag(B₁,B_b,1,c), with determinant b³c.
It is a nonsplit eight-space when η(bc)=−1. Put

$$
 u=I+X+X^2/2.
$$

Since X³=0 and X is skew-adjoint, u preserves the form. This is also
the Cayley expression (I+X/2)(I−X/2)⁻¹, so it remains valid at p=3.

The two primitive multiplicity forms have determinant signs η(b),η(c),
in **length-three, length-one** order. Their Witt signs are instead

$$
 (\epsilon_3,\epsilon_1)=(\eta(-b),\eta(-c))
                        =\eta(-1)(\eta(b),\eta(c)).             \tag{1}
$$

For a binary form, Witt sign + means split and − means anisotropic.
Thus at q=3 the determinant and Witt signs are opposite. Equal natural
Jordan partitions or equal centralizer orders do not fix these marks.

There is no additional choice of SO orientation here. All these ambient
forms have the same nonsplit Witt type. Two isometries to a fixed
ambient model differ by an O isometry. The centralizer of u contains
an isometry of determinant −1, obtained by negating one odd chain.
Consequently changing that identification does not introduce a second
SO orbit.

## Independent fixed-line polynomial

The kernel of u−1 has dimension four. Its two bottom-chain vectors span
the radical R of the restricted form, and its nondegenerate quotient
is the fixed binary form diag(1,c). An invariant line of a unipotent is
fixed pointwise. The lines in R contribute q+1. Each singular line in
the quotient has exactly q² lifts outside R, one for each affine
choice in R. A binary form of determinant c has 1+η(−c) singular lines.
Therefore the number of invariant singular lines is

$$
 \pi(u)=q+1+q^2(1+\epsilon_1).                              \tag{2}
$$

This proves the polynomial identity without a numerical character table.

For the native origin use
[Shoji, section 2.9, (2.9.1), and (2.10.1)](https://arxiv.org/pdf/math/0611415v1#page=15).
In increasing chain order (1,1,3,3), the primitive coefficients of the
split construction are 1,−1 on the one-chains and −1,1 on the three-chains.
Both binary primitive determinants are −1, so both Witt signs are +.
The nonsplit origin twists one smallest odd chain, as prescribed in
(2.10.1). Thus the origin has Witt signs (+,−). The other component
mark changes both primitive Witt signs. This gives

| Native label | Witt signs (ε₃,ε₁) | Exact line-action polynomial |
| ------------ | ------------------ | ---------------------------- |
| `3311(11)`   | (+,−)              | q+1                          |
| `3311(2)`    | (−,+)              | 2q²+q+1                      |

The tests construct the same permutation character by rational
Harish–Chandra induction of the trivial character from the vector-line
parabolic. In the native D₄ root frame its Levi roots are [0,1,2].
They evaluate this sum through `orthogonalCharacterExpression` and
compare its exact coefficients with (2). No identification of the
individual summands with external character rows is needed.

## Confirmed CTblLib names at q=3

The independent query uses GAP 4.14.0 and CTblLib 1.3.11,
[`ctoorth3.tbl`, entry `O8-(3)`](https://sources.debian.org/src/gap-ctbllib/1.3.11-1/data/ctoorth3.tbl/#L2533).
The source file hash is recorded in the fixture and checked against
the decompressed installed package data. The query script is
`scripts/oracles/nonsplit-so8-columns.g`.

GAP `ClassNames` and the printed header give `3f`, `3g` at positions
10 and 11; `AtlasClassNames` gives `3F`, `3G`. Both columns have order
three and centralizer order 52,488. The actual selected display is:

```text
        1a 3f 3g
X.1      1  1  1
X.2    246 12 -6
X.8    819  9  9
```

The isotropic action has degree 1+246+819=1066, so these two column
values are 22 and 4 in that order. Over all order-three columns, at
positions 5 through 11, the action values are 94,121,121,13,13,22,4.
The query verifies that 22 and 4 each occur only once. Thus the
order-three marked matrices identify the columns uniquely, rather
than merely choosing an order inside a presumed pair.

Its geometric degree is

$$
 (q^4+1)(q^2+q+1).
$$

For an independent check of which permutation character is used, the
singular-point graph at q=3 has 1066 vertices and valency 336. The
common-neighbor counts are 92 for adjacent vertices and 112 otherwise.
Indeed the perpendicular quotient at a point has 112 singular points;
at a singular two-space its quotient has 10, yielding 2+9·10=92.
The adjacency eigenvalues are 8,−28, of multiplicities 819,246.
The rank-three action is therefore the sum of the trivial character
and the unique CTblLib irreducibles of these degrees. This determines
the permutation character, without assigning native irreducible names.

Combining the marked matrices, (1) and (2) fixes the ordered dictionary:

| Determinant signs at q=3 | Witt signs | Fixed lines | CTblLib position and names | Native label |
| ------------------------ | ---------- | ----------- | -------------------------- | ------------ |
| (+,−)                    | (−,+)      | 22          | 10: `3f` / `3F`            | `3311(2)`    |
| (−,+)                    | (+,−)      | 4           | 11: `3g` / `3G`            | `3311(11)`   |

This ordering was not chosen from an unordered character-value match.
The independent fixed-line count distinguishes the actual matrix marks.

## The group quotient

CTblLib's `O8-(3)` denotes the simple projective Ω group, rather than
the full matrix SO group used by the root datum. By
[Cameron, Propositions 6.4–6.5](https://webspace.maths.qmul.ac.uk/p.j.cameron/class_gps/cg.pdf#page=74),
the spinor norm has kernel Ω, of index two in SO. In dimension eight
of nonsplit type, −I has nontrivial spinor norm, so

$$
 \mathrm{SO}_8^-(3)=\Omega_8^-(3)\times\langle-I\rangle.
$$

The Ω factor has trivial center here and is its own projective image.
Every unipotent lies in Ω, and the extra central factor changes no
conjugacy class. The singular-line action kills −I. Thus both the
matrix-column correspondence and the permutation values descend
without a multiplicity factor. This concerns the central image of SO;
it does not equate that image with the full rational adjoint group. The native SO centralizer order is
104,976, exactly twice the table centralizer; that normalization
check alone would not order the two columns.

## Verification and limits

The regression constructs both Gram matrices over F₃, checks the
isometry and order-three conditions, enumerates all singular projective
points, and obtains total degree 1066 and fixed counts 22,4.
The q=5 and q=9 controls test the determinant/Witt conversion and (2)
without extending the external table correspondence beyond q=3.

The runtime evaluator and default labels are unchanged. Only these
two printed external class names are pinned. No external irreducible
row labels, other ordinary series or broader matrix-label matcher
is inferred.
