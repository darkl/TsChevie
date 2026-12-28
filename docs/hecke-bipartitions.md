# Polynomial B and C representations

The [indexed dispatcher](hecke-representations.md) accepts all the rows
of the [B/C table](hecke.md#type-b-unequal-parameter-character-tables).
For direct selection, pass an ordered bipartition of the rank to
`bipartitionRepresentation(H, [lambda, mu])`. Either partition can be
empty. The first component corresponds to the first special-node root $A$,
the second to $B$. The whole remaining chain has roots $(a,b)$. All
four roots can vary independently in the coefficient ring.

## An example with four variables

```ts
import { Coxeter } from 'tschevie/coxeter';
import { HeckeAlgebra, MultivariateLaurentPolynomial as P } from 'tschevie/hecke/algebra';
import { bipartitionRepresentation, heckeRepresentation } from 'tschevie/hecke/representation';

const A = P.variable('A'),
  B = P.variable('B');
const a = P.variable('a'),
  b = P.variable('b');
const H = new HeckeAlgebra(new Coxeter('B', 2), [
  [A, B],
  [a, b],
]);
const R = await heckeRepresentation(H, [1]);
const M = bipartitionRepresentation(H, [[1], [1]]);
console.log(R.kind, R.label, R.dimension);
console.log(JSON.stringify(M.bitableau(1)));
console.log(
  M.column([0], 1)
    .map((x) => x.row + '=' + x.coefficient)
    .join(', '),
);
console.log(R.character().values.map(String).join(', '));
```

```text
bipartition 1.1 2
[[[2]],[[1]]]
0=-B*a - B*b, 1=B
2, A + B, -2*A*B*a*b, a + b, 0
```

Both functions return the same action. The dispatcher adds the exact
flat index and the `kind` tag. Access `R.bitableau(j)` after narrowing
to `R.kind === 'bipartition'`. The parameter family for both types is
`'B'`. As in the table, the special generator comes first **in the
identified frame** `H.group.cartantype[0][1]`. In the standard C₂ input
that frame is `[1,0]`. Generator arguments always use ambient indices.
At rank one, `Coxeter` identifies A₁ and the dispatcher uses the
[Specht model](hecke-representations.md#the-polynomial-specht-action).
The two rows act by the second root and the first root, in that order.

The imprimitive model in [Chevie.jl](provenance.md#type-b-and-c-matrix-models)
uses quotients of contents. The following construction gives polynomial
matrices, including when a parameter vanishes or two contents coincide.
Both `trace` and every entry of `character().values` use these matrices.
The character method also checks every entry against the independently
computed hook recursion. Singular specialization preserves the relations
and the generic row label. Irreducibility can fail there.

## Two orders

**Character rows.** The CHEVIE order starts with the multiset of all
parts, in increasing lexicographic order of decreasing partitions. For
each size $k$ occurring $m$ times, choose how many of its copies belong
to the second diagram, from zero through $m$. The largest size varies
fastest. This follows by adjoining parts in increasing order and assigning
equal parts in nondecreasing component order. To skip whole blocks, let
$C(N,k)$ be the coefficient of $x^N$ in
$\prod_{i=1}^k(1-x^i)^{-2}$. At fixed largest part $k$ and multiplicity
$m$, there are $(m+1)C(N-mk,k-1)$ rows. Division with remainder by $m+1$
selects the smaller parts and the colour count of $k$. All counts and
flat positions here use exact integers.

**Basis columns.** For $(\lambda,\mu)$ of sizes $p,q$ with $p+q=n$, take
one copy of $S^\lambda\otimes S^\mu$ for each binary word containing $p$
zeros and $q$ ones. The letter at position $j$ specifies the component
containing entry $j$ of the bitableau, counting entries from one.
Order the words lexicographically, then the standardizations by the
[corner order](hecke-representations.md#indexing-and-orientation), second
tableau fastest. The degree is $\binom{n}{p}f^\lambda f^\mu$. At any
prefix the number of suffixes starting with a zero is given by the
binomial count after placing that zero. This permits direct column access,
subject to the safe integer bound on basis dimensions. A full trace
on a nonempty word still visits the entire basis.

## The generator rule

Write $h=a+b$ and $d=-ab$, so a chain generator satisfies
$T_i^2=hT_i+d$. Use $U$ for the special generator and number the chain
from $T_1$ through $T_{n-1}$. Let $X_i,Y_i$ denote the internal generators
of the two Specht modules, also numbered from one in the formulas below.

On positions $i,i+1$ of the word, $T_i$ exchanges $01$ for $10$, and
sends $10$ to $d$ times $01$ plus $h$ times $10$. For equal letters it
acts on those consecutive occurrences in the corresponding tableau.
These are the matrices induced from the parabolic algebra of the two
blocks. Indeed the minimal shuffles have length the inversion number of
the binary word. A rising exchange increases length by one, a falling
one uses the quadratic relation, and an equal-letter exchange factors
through the adjacent generator within the block. This proves all the
chain relations.

On a word beginning in zero, $U$ acts by $A$. On a word beginning in
one it acts by $B$ plus one term for each later zero. For a decomposition
$1u0v$ in which $u$ contains $r$ zeros and $s$ ones, the term has word
$0u1v$ and operator

$$
 -Bh\big((X_1-h)\cdots(X_r-h)\big)\otimes (Y_s\cdots Y_1).
$$

Empty products are identities and the rightmost operator acts first.
The correction always lands in the leading-zero block, so $(U-A)(U-B)=0$.

## Why the special generator works

A rotation of the entries explains both the correction and the four-term
braid. For the proof temporarily invert $d$. Set $P=T_{n-1}\cdots T_1$.
Define $\Omega$ by moving the first letter to the end and acting on its
own tableau by the corresponding rotation, namely the product of its
internal generators from highest down to first. Multiply by $A$ for a
leading zero and by $B d^p$ for a leading one. A rotation on a singleton
is the identity.

### Returning the first entry

We claim $U=P^{-1}\Omega$. For a leading zero, its forward crossings with
ones under $P$ are all rising. Thus $P$ itself performs the specified
rotation without the scalar $A$. For a leading one, start at the end
after rotating and use $T_i^{-1}=(T_i-h)/d$ from right to left.

When the travelling one passes another one, the inverse generator cancels
the corresponding internal rotation step. At a zero we have
$T_i^{-1}(01)=(10-h\,01)/d$. The first summand continues the return,
and using it throughout gives the diagonal term $B$. Taking the second
summand at the zero in $1u0v$ leaves the one at that position. A zero
now travels left across $u$. It passes ones by $T_i^{-1}(10)=01$,
and each earlier zero contributes $(X_i-h)/d$ on the appropriate
internal pair. There can be no further branching between colours.

This term has one denominator $d$ per zero, all cancelled by $d^p$.
The operations of the second tableau left uncancelled are its first $s$
rotation steps. The earlier zeros are encountered in descending occurrence
order, giving $X_1-h$ on the left of their product. Together with $-Bh$
this is exactly the polynomial correction above.

### Commutation and the four-braid

For $2\le j<n$, the chain braid relations give $P T_j=T_{j-1}P$.
The same identity holds for $\Omega$. For unlike letters their exchange
does not change the leading colour or the internal rotations. For like
letters of the leading colour the internal version of the identity for
$P$ applies. For the other colour its occurrence numbers stay unchanged.
Thus $U$ commutes with $T_j$ for $j\ge2$.

Also $P^2 T_1=T_{n-1}P^2$. Indeed moving the second string of generators
through $P$ gives $P^2=(T_{n-2}\cdots T_1)P T_1$. The corresponding
identity $\Omega^2 T_1=T_{n-1}\Omega^2$ follows by considering the
first two letters. When equal, use the same two-step identity on that
tableau. When distinct, either order rotates each tableau once with the
same total scalar $ABd^p$ and transports the ordered pair to the end.

Since $U$ commutes with $T_{n-1},\ldots,T_2$, we have

$$
 P^{-2}\Omega^2=P^{-1}UPU=T_1^{-1}UT_1U.
$$

The two-step identities say that this commutes with $T_1$. Multiplication
on the left by $T_1$ gives $UT_1UT_1=T_1UT_1U$. The computed matrices
have entries in $\mathbb Z[A,B,a,b]$, which embeds in its localization
at $d$. All the resulting identities therefore hold before localization,
including under substitutions with $ab=0$.

## Generic labels and the rank-two convention

Set both pairs to $(1,-1)$. The chain exchanges unlike letters and $U$
reads the sign of the first letter. Conjugating $U$ gives all coordinate
signs, with distinct joint characters for distinct binary words. For the
word $0^p1^q$ the permutation stabilizer acts by the ordinary Specht
modules of shapes $\lambda,\mu$. This is the signed permutation group
label $(\lambda,\mu)$, with the second component carrying the negative
signs. Each module is irreducible there since the stabilizer acts
irreducibly on its weight space and permutations act transitively on the
words. Different pairs have different sign orbits or stabilizer labels.
Conversely any irreducible has one sign orbit and an irreducible action
of the stabilizer on its weight space, so the list is complete.

In the standard Hecke basis the simultaneous action on all these modules
is a square matrix of polynomials, recording the maps to the direct sum
of the full matrix algebras. At the group specialization this map is an
isomorphism by the preceding classification and split semisimplicity.
Its determinant is therefore nonzero over the generic field. This proves
generic completeness, with the same specialization labels as the ordered
table. The argument uses no assumption of semisimplicity at other points.

For `1.1` the two matrices in the example are

$$
 U=\begin{pmatrix}A&-Bh\\0&B\end{pmatrix},\qquad
 T_1=\begin{pmatrix}0&d\\1&h\end{pmatrix}.
$$

The [pinned rank-two matrices](provenance.md#type-b-and-c-matrix-models)
are $U'=\left(\begin{matrix}A&0\\-1&B\end{matrix}\right)$
and $T'=\left(\begin{matrix}a&aA+bB\\0&b\end{matrix}\right)$.
With $C=\left(\begin{matrix}B-A&Bh\\1&b\end{matrix}\right)$
one checks $U'C=CU$ and $T'C=CT_1$. The determinant $-aB-bA$ is
generically nonzero. At its zeros the intertwining identities persist
but the change of basis need no longer be invertible.
