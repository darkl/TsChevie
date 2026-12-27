# Central fusion of marked Spin classes

To enumerate the marked classes over all vector spectra, use
[`spinClassCatalog`](spin-class-catalog.md).

Use `spinClassFusion(point, residue)` to pass from a proper vector class in
$\Omega$ to the classes of finite $\mathrm P\Omega$ and the two half-spin
images when available. The field size can remain symbolic. Choose its
odd residue modulo eight and supply the same Cayley partitions, primitive
determinants and SO end as for [one Spin fibre](spin-assembly.md#lifts-over-one-proper-vector-class).
On every free primary also give a symbolic eigenvalue on the chosen side.

For example, on the following very-even class the two half-spin kernels
give different fusions. The vector space is split of dimension eight.

```ts
import { spinClassFusion } from 'tschevie';

const a = { eigenvalue: 1, partition: [2, 2], signs: [] } as const;
const primary = [a, { ...a, eigenvalue: -1 }] as const;
const f = spinClassFusion({ primary, orientation: 'even' }, 5);
const [b] = f.branches;
console.log(b.kind);
console.log(b.projectiveOmega.stabilizer);
console.log(b.halfSpin[0].orbits);
console.log(b.halfSpin[1].orbits);
const x = { side: 0, spinor: 1, lift: 1 } as const;
console.log(b.classIndex(f.translate(x, 'V0')));
console.log(b.classIndex(f.translate(x, 'V1')));
```

```text
fixed
[ '1', 'V0' ]
[ [ 0 ], [ 1 ], [ 2 ], [ 3 ] ]
[ [ 0, 1 ], [ 2, 3 ] ]
0
1
```

Changing `orientation` to `'odd'` interchanges the two stabilizers.
The indices in `orbits` refer to `spinClasses` within this branch.
The indices `quotient` and `volumeIndex` have the same meanings as in
[the character kernel tests](spin-assembly.md#central-quotients-of-marked-packets).
These are class orbits under central multiplication. The diagonal
[orbits of **rows**](spin-character-catalog.md#the-two-actions) used for Clifford theory are a separate action.

## Two reference lifts

Write $H=\mathrm{SO}(V)^F$, $S=\mathrm{Spin}(V)^F$ and $z$ for the
nontrivial vector kernel element. In dimension $2n$ put
$V_\rho=(1/2)^n+\rho e_1$ modulo the $D_n$ coroot lattice. The two
volumes are rational precisely when $n(q-1)/2$ plus the nonsplit bit
is even. Then $V_1=zV_0$ and $V_0^2=z^n$. Otherwise, and in odd
dimension, only $1,z$ occur and the branch is `no-volume`.

Take a lift $x$ over $g$. Side 0 uses $x$ and side 1 uses $V_0x$ over
$-g$. The opposite projection exchanges the two fixed spaces, carrying
the primitive forms unchanged since the unipotent part is the same.
The side selected on a free return goes from $\alpha$ to $-\alpha$.
For degree $d$ and sign $s$ its quadratic mark is multiplied by
$(-1)^{(q^d-s)/2}=s\kappa_q(-1)^d$. The SO end is carried with the
frame. The two fixed spaces have even dimension, so exchanging their
positions is proper.

In these frames `translate` by $V_\rho$ changes side, keeps the spinor
mark and multiplies the covering mark by $(-1)^{\rho+n\,\mathrm{side}}$.
The optional third argument gives the marks of $V_0x$ relative to another
chosen reference on side 1. Multiply by this pair on each crossing.
An independent origin requires an actual comparison.

For the [ordinary evaluator](spin-assembly.md#faithful-gspin-rows-with-type-a-returns)
`oppositeLift` compares the two reduced half determinants. Its `sign` is
$(-1)^{\dim V_-/2+o}$ with $o=1$ on the odd SO end and zero otherwise.
Its `powers` give an additional factor, in turns,

$$
 \exp\left(\pi i\sum_{i,j} m_i
    \big(y_{ij}+1/2-\{y_{ij}+1/2\}\big)\right),
 \qquad y_{ij}=\log(\alpha_i^{q^j})\in[0,1),\quad 0\le j<d_i .
$$

Here $m_i$ is the partition size. Indeed each integral turn removed
from a torus coordinate changes the Spin lift by $z$. Every original
negative coordinate loses one turn. Reversing the proper end replaces
$V_0$ by $V_1$. This proves the comparison, which
`oppositeLift.specialize({ fieldSize, eigenvalues })` resolves to a sign.
It is independent of the optional change of reference.

For a selected Levi position `obstruction` carries the two bits
$(e,i)$ of [the Levi formula](spin-assembly.md#lifting-and-levi-obstructions).
Central translation preserves both. In $F(X)=v^eX$ the rational central
factor cancels. On an even-dimensional selected free space multiplication
by $-I$ preserves the determinant, hence also its corrected parity $i$.
The mark operation applies to the two geometric frames even at $e=1$.
`classIndex` requires a rational Spin lift. The full rational half-spin
group also acts by diagonal conjugation and has a nonlifting coset,
whose projections satisfy $F(g)=-g$. Use [`halfSpinFamilies`](half-spin-classes.md)
for the resulting full-group classes.

## When the proper classes coincide

The `conditions` require disjoint primitive reciprocal orbits away from
$\pm1$. The `orbits` retain their field, norm and quadratic assumptions.
For each free primary $i$ the row `matches[i]` lists the admissible tests

$$
  -\alpha_i=\alpha_k^{(-1)^t q^a},\qquad 0\le a<d_i .
$$

The degree, sign and partition must agree. At most one test in a row
holds. If every row matches, negation induces an involution. A singleton
either has order four or has linear return of even degree and
$a=d_i/2$, by squaring the matching relation. In the latter case
$\alpha_i^{q^a-(-1)^t}=-1$ fixes the quadratic character. There is at most
one order-four reciprocal pair. When negation exchanges the two quadratic
signs their counts must agree for each primary type.

The fixed spaces must also match in partition and every primitive
determinant. These tests suffice for an isometry by the
[primitive-space classification](classical-theory/spinor-kernel.md#the-class-record).
Count the reversed hyperbolic coordinates of the free part, including
multiplicity. For a start $a$ put $w=a$ on a unitary orbit and $w=0$
on a linear orbit. Exactly $w$ conjugates cross the unitary return.
Thus the contribution to the total $R$ is $m_iw$ for $t=0$ and
$m_i(d_i-w)$ for $t=1$. A matched pair contributes twice the same
count. Permuting whole planes is proper. An odd chain on a fixed
space allows a correcting reflection, otherwise $R$ must be even.

A `fixed` branch requires one true equality per row with $R$ modulo
four in `reversalResidues`. The `distinct` branch is the complement.
These are conditional formulas on the supplied variables. To resolve
all conditions at concrete eigenvalue phases in turns use
`f.specialize({ fieldSize, eigenvalues })`.

### Comparison within a fixed fibre

The following sign computation uses the
[spinor kernel theorem and the covering commutator](classical-theory/spinor-kernel.md#the-class-record).
The two frames have the same stabilizer of marks. Indeed on a proper
centralizer the two fixed-space determinants agree. We need the
marks of an isometry from $g$ to $-g$ only modulo that stabilizer.

If the matching fixed spaces have odd chains, reflections on equal
primitive lines on opposite spaces give the mark $(+1,-1)$. Thus
$z$ already fixes the Spin class. With or without odd chains the
transporter spinor sign matters only if the vector class splits in
$\Omega$. In that case every free chain has even length. The swap of
the matching fixed copies is proper, with spinor sign the determinant
sign of one copy. Its negative space has the doubled form in even
dimension. This sign is positive since $g\in\Omega$ and the free
multiplicities are even.

On the whole free space the transporter commutes with the skew Cayley
operator $L$. It preserves the maximal isotropic subspace
$\sum_{j\ge1}(\operatorname{im}L^j\cap\ker L^j)$, the bottom halves
of the even chains. Its determinant there is the product of the
primitive determinants to the powers $j/2$ for even lengths $j$,
by the chain filtration. Each primitive form is alternating, so the
determinant is one. The spinor sign on the stabilizer of a maximal
isotropic space in this split space is the quadratic character of
that determinant, by hyperbolic planes and the odd-order radical.
This proves that a positive spinor mark suffices.

Suppose now there are no odd fixed chains. In the even frame exchange
equal fixed copies without reversing a coordinate. Write $y$ for a
torus logarithm of the semisimple lift and $w$ for the matching signed
permutation. Then $wy-y-(1/2)^n$ is integral. Its coordinate sum
modulo two is the covering bit. The unique odd-order unipotent lift
contributes no sign. The induced involution on coordinate pairs has
fixed points only over order-four eigenvalues, all reversed. Thus
$n\equiv R\pmod2$ and both are even. In the sum
$-2\sum_{\mathrm{reversed}} y_i-n/2$, each reversed two-cycle
contributes one modulo two since the two logarithms sum to $1/2$
modulo one. Fixed reversed coordinates have one common marked
logarithm $\pm1/4$ and occur an even number of times, contributing
one per two coordinates. The odd frame exchanges the volumes.
Consequently $V_0$ acts on the fibre as

$$
                       z^{(n+R)/2+o}.
$$

## Centralizer orders

The free factors use the GL and unitary Jordan centralizers over
the return fields. At each fixed space take the full orthogonal
groups on the odd primitive spaces and symplectic groups on the even
ones. The determinant-one constraint divides the total by two exactly
when an odd fixed chain occurs. These factors and the chain filtration
are described in [the proof of the support tests](classical-theory/spinor-kernel.md#the-class-record).

For a fixed partition $\lambda$ the dimension of the Lie centralizer is
$(\sum_j(\lambda'_j)^2-\#\{\text{odd parts}\})/2$.
Indeed the algebra of endomorphisms commuting with $L$ has dimension
$\sum_{r,s}\min(\lambda_r,\lambda_s)=\sum_j(\lambda'_j)^2$.
Adjunction exchanges the maps between unequal lengths. On length $j$
it acts on the multiplicity endomorphisms by primitive adjunction,
times $(-1)^a$ on the power $L^a$ for $0\le a<j$. Even lengths cancel
in the difference of the two eigenspace dimensions and each odd chain
contributes one by symmetric adjunction. The negative eigenspace gives
the stated dimension. Subtract the reductive dimension to obtain
the exponent of $q$ for the radical. The Cayley map identifies the
skew part of the algebra radical with the isometries acting trivially
on all primitive spaces.

Finally let $A$ be the stabilizer from `spinClassFibre` and let $K$
be a central kernel. The preimage of $C_{S/K}(xK)$ consists of one
coset of $C_S(x)$ for each $k\in K$ with $kx$ conjugate to $x$. Hence

$$
 |C_S(x)|=\frac{2|C_H(g)|}{|A|},\qquad
 |C_{S/K}(xK)|=\frac{|C_S(x)|}{|K\cdot[x]|}.
$$

Every listed Spin class has the same central stabilizer, since proper
conjugation and central multiplication commute with $K$. The mass of
each image class therefore equals the sum of the masses of its lifts.
