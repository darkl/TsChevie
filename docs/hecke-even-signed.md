# Type D Hecke representations

A generic row for $D_n$ is an unordered bipartition of $n$. When the
two partitions agree, their B module restricts to **two** D rows.
Both have the same degree and agree on every unsplit class. The choice
of fork in a split class word tells them apart.

For $n\ge4$ use `await heckeRepresentation(H, row)` in
[table order](hecke.md#type-d-character-tables), or choose a shape
directly with `evenSignedRepresentation(H, [lambda, mu], degeneracy)`.
Omit the last argument for unequal shapes. For equal shapes supply
`0` for `+` and `1` for `-`. The indexed model has `kind === 'evenSigned'`.
Both selections return the smaller partition first in the parameter.
The identified diagram determines the frame, even for a permuted
Cartan matrix. The dispatcher handles $D_2$ as $A_1\times A_1$ and
$D_3$ as $A_3$ using their own row orders.

## Two fork orientations

```ts
import { Coxeter } from 'tschevie/coxeter';
import { HeckeAlgebra } from 'tschevie/hecke/algebra';
import { evenSignedRepresentation, heckeRepresentation } from 'tschevie/hecke/representation';

const H = new HeckeAlgebra(new Coxeter('D', 4));
const plus = evenSignedRepresentation(H, [[2], [2]], 0);
const minus = await heckeRepresentation(H, 8);
for (const R of [plus, minus]) {
  console.log(R.label, R.dimension, String(R.trace([0, 3, 2])), String(R.trace([1, 3, 2])));
}
```

```text
2+ 3 q^3 -q^2
2- 3 -q^2 q^3
```

Here the two words lift `4+` and `4-`. In the identified frame the
positive class meets the chain $0,2,3,\ldots$ and the negative class
meets $1,2,3,\ldots$. Interchanging the fork generators interchanges
the split labels. The fork rule matters even when a singular parameter
makes both traces coincide.

## Domain and cost

The common ordered roots $(a,b)$ may be any elements of the parent
Laurent ring. They may coincide or vanish. No splitting root is needed.
The labels describe generic irreducibles. At singular parameters the
specialized matrices still satisfy the relations, but simplicity and
a direct-sum decomposition of the specialized B module need not follow.

Selection counts labels and indexes the parent [bitableaux](hecke-bipartitions.md#two-orders).
The full B dimension must fit a safe JavaScript integer. For unequal shapes
a column uses only the reached B columns. For equal shapes there are two
algorithms.

- If $a+b=0$, each column uses a direct fold of the group action.
  This uses its own basis, so the entries need not be literal specializations
  of the general basis. It includes the zero action when $a=b=0$.
- Otherwise the first generator action constructs a sparse polynomial
  basis of half the B dimension. Both signs share it for one parent.
  Intermediate vectors can become dense. Large generic split modules
  can be expensive even for a single column.

`column` and `trace` use the matrices throughout. A nonempty trace
visits every basis position. `character()` computes all the class traces,
then checks the ordered row. For an individual class value the
[split character formula](hecke.md#restriction-and-split-correction)
avoids constructing the module.

## Restriction and the sign

Use the [B action](hecke-bipartitions.md#the-generator-rule) with
special roots $(1,-1)$, special generator $U$ and chain $T_1,\ldots,T_{n-1}$
at $(a,b)$. Set

$$
 D_0=UT_1U,\qquad D_i=T_i\quad(1\le i<n).
$$

Since $U^2=1$, the quadratic for $D_0$ and the braid with $D_2$ follow
by conjugation. The B four-braid gives $D_0D_1=D_1D_0$. All other
commutations follow from those of $T_1$ and $U$. Conjugation by $U$
swaps the fork ends.

First take $(a,b)=(1,-1)$. The group module for $(\lambda,\mu)$
is induced from the two symmetric group modules with a specified
binary colouring. Twisting by the product of the coordinate signs
exchanges the two diagrams. For unequal shapes the restrictions are
irreducible and the two orders give the same row. Indeed, by induction
and restriction for an index-two subgroup, the intertwining dimension
on D is the sum of the two intertwining dimensions on B, with and
without that twist.

For $\lambda=\mu\vdash m$ the endomorphism dimension is two. The
involution $J$ complements the binary word and exchanges the two
standardized tableaux. It commutes with the chain and anticommutes
with $U$, which acts by the sign of the first colour. Thus its two
eigenspaces are the two constituents, exchanged by $U$. Each has degree
$\binom{2m}{m}(f^\lambda)^2/2$, where $f^\lambda$ counts standard
tableaux. For the positive eigenspace use the quotient identifying
each vector with its $J$-partner. The representatives are exactly the
words beginning in zero. Scaling each generator by $a$ gives the direct
fold at $(a,-a)$.

To identify the positive eigenspace, take $w=(12)(34)\cdots(2m-1,2m)$
in the chain beginning at $1$. This represents the **negative** split
class of cycle type $2^m$. A colouring contributes to
$\operatorname{tr}(Jw)$ exactly when each pair has opposite colours.
Those swaps preserve each internal order. The flip of the two tableau
factors has trace $f^\lambda$, so the trace is $2^m f^\lambda$.
On this class the [native difference](provenance.md#type-d-matrix-models)
$\chi_+-\chi_-$ is $-2^m f^\lambda$. Hence the positive eigenspace
gives the **minus** row. The plus row uses the swapped fork.

## A cyclic line for the generic split row

For indeterminate $q$ take $(a,b)=(q,-1)$. Complementing the colours
alone no longer intertwines the chain. We identify a line that deforms
inside the required constituent and generate its D module instead.

Divide the chain positions $1,\ldots,2m$ into consecutive blocks of
lengths $2\lambda_i$. Let $z$ be the sum of the shuffles with exactly
$\lambda_i$ of each colour in block $i$, using the row-filled tableau
in each component. Within a block, adjacent equal colours lie in one
tableau row. For unlike colours the sum of the two orders is a $q$
eigenvector by the shuffle rule. Thus $T_j z=qz$ for each adjacent
pair in a block.

This simultaneous eigenspace has dimension one. At $q=1$, the product
of the symmetric groups on the blocks has orbits on shuffles indexed
by the two colour counts $\alpha_i,\beta_i$ in each block. A fixed
vector on such an orbit is determined by its component at one word,
fixed by the two Young subgroups of those sizes. In a Specht factor,
averaging a polytabloid kills it if two letters of one block lie in
the same column, by column antisymmetry. Thus for every $r$ the first
$r$ blocks contribute at most $r$ entries per column, giving
$\sum_{i\le r}\alpha_i\le\sum_{i\le r}\lambda_i$ and likewise for
$\beta$. Since $\alpha_i+\beta_i=2\lambda_i$, both inequalities are
equalities throughout. Each column of height $h$ must contain one
entry from each of the first $h$ blocks. All such fillings differ by
block permutations and column permutations. The averaged polytabloids
therefore span at most one line. This argument applies in each ordinary
Specht factor, and $z$ supplies a nonzero fixed vector. Over
$\mathbb Q(q)$ the rank of the simultaneous equations can only rise
from the rank at $1$. Hence $z$ still spans the line.

To see that this line generates just one constituent, use the involution
$\sigma$ of the B algebra sending $U$ to $-U$ and fixing the chain.
Its fixed algebra is generated by the $D_i$. Indeed the fixed space
is spanned by words containing evenly many $U$'s, which can be paired
by conjugating intervening chain generators. Multiplication by $U$
exchanges the two eigenspaces of $\sigma$, so the fixed algebra has
half the B dimension, the full D dimension by the standard basis theorem.

Over $\mathbb Q(q)$ the B action on all bipartitions identifies the
algebra with the product of their matrix algebras by the
[group-specialization determinant argument](hecke-bipartitions.md#generic-labels-and-the-rank-two-convention).
It applies with special roots already fixed to $(1,-1)$. Twisting
permutes the factors by exchanging diagrams, since specialization of
their polynomial characters at $1$ distinguishes the factors.
Two unequal diagrams give a pair of exchanged matrix blocks whose
fixed algebra projects isomorphically to either block.

In an equal block choose a nonzero intertwiner $X$ to the twist.
Its entries can be scaled to be regular at $1$ with at least one
nonzero value there, by clearing denominators and cancelling common
factors $q-1$. It specializes to a nonzero multiple of $J$ by Schur's
lemma. Since $X$ commutes with the chain it acts by a scalar on $z$.
That scalar is regular and nonzero at $1$, because $Jz=z$ there and
one coordinate of $z$ is $1$. Normalize $Xz=z$, so $X(1)=J$. Then
$X^2$ is scalar and fixes $z$, hence is the identity. The fixed block
is the centralizer of $X$, the product of the full matrix algebras on
its two eigenspaces. They have equal dimension since $U$ interchanges
them. The cyclic D module of $z$ is therefore exactly the positive
eigenspace. The projector $(1+X)/2$ is regular at $1$, which identifies
its character with the minus row proved above.

## Polynomial columns at arbitrary roots

Construct a stable $\mathbb Q[q]$-lattice inside this cyclic module
before substituting any root values. For B basis position $i$ let $h_i$
be the sum of the inversion counts of its binary word and the two
tableau row words. Give a polynomial vector $x$ height

$$
 H(x)=\max_{x_i\ne0}(h_i+\deg x_i).
$$

A chain generator raises height by at most one. This follows from
the shuffle rule and the [scaled Specht action](hecke-representations.md#the-polynomial-specht-action),
where the power of $-b$ in the homogenization is always nonnegative.
The special generator preserves the bound without an increase. In its
correction $1u0\mapsto0u1$ the binary inversion count drops by $|u|+1$.
There are $|u|$ internal factors, each raising height by at most one,
and the remaining scalar has degree one. Consequently each $D_s$
raises height by at most one.

Use a leading row attaining $H$, breaking ties by the smallest index.
Starting with $z$, keep one pivot per leading row and process the
images of each new pivot under $D_s+1$. This gives the same stable
lattices as closure under $D_s$. To insert an image, cancel its leading
term if the stored pivot in that row has no greater height, using
a rational scalar times a nonnegative power of $q$. Otherwise take
the new vector as pivot and reinsert any displaced one. Common integer
and $q$ factors can be removed on insertion. This retains the former
span over $\mathbb Q[q]$ inside the new lattice and preserves the generic
span of the vectors being inserted.

Every cancellation lowers the ordered pair of height and negative
row index. Each replacement strictly lowers a stored height, so there
are finitely many insertions and the process terminates. Distinct
leading rows give independence and the predictable degree property.
In a polynomial combination of the pivots the largest shifted leading
term cannot cancel, since the maximal terms of different pivots have
different rows. Thus division by the pivots recovers exact coordinates
for every vector in the resulting stable lattice. Its generic span is
the cyclic module, so it has exactly half the parent rank.

Let $H_j$ be pivot $j$'s height. For a generator entry from $j$ to
$i$, a term $cq^k$ must satisfy $0\le k\le H_j+1-H_i$. Replace it by

$$
 c\,a^k(-b)^{H_j+1-H_i-k}.
$$

With $\delta=-b$ invertible this is substitution $q=a/\delta$,
multiplication of each generator by $\delta$ and passage to the basis
scaled by $\delta^{H_j}$. All entries are polynomials over $\mathbb Q$.
The relations and character identities therefore extend to $b=0$ by
injectivity of localization. Only rational constants are divided in
the final coordinates.

## Counting the rows

Start with the [ordered B pairs](hecke-bipartitions.md#two-orders).
For remaining total $N$ with parts at most $k$, let $C$ count all pairs
and $E$ the equal ones. The latter count is $p(N/2,k)$ for even $N$
and zero otherwise. Keeping one order for unequal pairs and doubling
equal pairs gives $(C+3E)/2$.

Higher part sizes have their colour counts varying fastest. Keep counts
$F$ of higher assignments already placing the first component strictly
before the second, and $L$ of tied assignments. The current block has
size $FC+L(C+3E)/2$. Initially $(F,L)=(0,1)$. On fixing $t$ copies
of the next size, each strictly ordered assignment admits $t+1$ choices,
and each tie has $\lceil t/2\rceil$ strictly ordered continuations plus
one tie if $t$ is even. This gives the counts to pass to smaller parts.
On return, scan the second component's multiplicities in increasing
order, using the comparison on smaller parts to resolve a tie. A final
tie visits `+` then `-`. This unranking needs no full character axis.
The B order is the same recursion starting with $(1,0)$.

See [the reference checks](oracles.md#indexed-d-models) for ordered
coefficient comparisons and independent relation tests.
