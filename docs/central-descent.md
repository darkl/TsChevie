# Central descent in type A and triality

In both calculations the supplied class includes a rational mark. In type A the
mark orders the constituents of a restriction. In triality the two exceptional
classes are distinguished by the centralizer of the square. A separate choice
of roots of unity can affect the names of torus generators.

## Intermediate type A groups

Start [from a based root datum](#from-a-based-root-datum) or supply an
explicit central presentation. Use `intermediateTypeACatalog` to construct
the families, or
`intermediateTypeACharacter` to descend an existing
[GL or GU expression](type-a-character-values.md#what-to-supply)
on a full matrix $g$. Both apply to
$(T\times\mathrm{SL}_n)/D$ with split or unitary Frobenius. The cyclic kernel
has generator $(b/m,1/m)$ in additive coordinates, with $m\mid n$.
Set `kernelOrder` to $m$ and `kernelCoordinates` to the vector $b$.
Omitting the central torus gives the quotient by $\mu_m$, including $m=1$
and the full adjoint group at $m=n$.

On a supplied GL or GU lift, use `centralConditions` to inspect the two
weight congruences before choosing a field. Then `restriction` gives the number of constituents
and their individual degree. To call `values`, supply the phase of
the correcting scalar, the determinant origin and the relative class
label in that same frame. The relative label defaults to zero.

### From a based root datum

`intermediateTypeAPresentation` accepts a `RootDatum`, a `RootDatumCoset`
or their explicit product with tori. Use the returned `catalog` directly,
or pass the presentation as the second argument of `intermediateTypeACharacter`
for a GL or GU expression in the same dimension and form. The construction
uses both paired lattices and the full finite Frobenius. It applies to a
single A-chain with any connected central torus, including the empty chain
for a torus alone.

```ts
import { intermediateTypeAPresentation, rootdatum } from 'tschevie';

const frame = intermediateTypeAPresentation(rootdatum('u', 5));
console.log(frame.form, frame.kernelOrder, frame.kernelCoordinates);
const restricted = frame.restrictWeight([1, 0, 0, 0, 0]);
console.log(restricted.central, restricted.derived);
console.log(frame.liftWeight(restricted));

const branch = frame.catalog.branch(5); // gcd(10, q+1) = 5
console.log(branch.obstructionCount, String(frame.catalog.centralOrder));
```

```text
unitary 5 [ 4n ]
[ 1n ] [ 1n, 0n, 0n, 0n ]
[ 1n, 0n, 0n, 0n, 0n ]
5 q + 1
```

The kernel here identifies inverse scalars on the two factors.
The attachment matters even for equal order polynomials. For the first
fundamental weight of $\mathrm{SL}_5$, the central weight $w$ must solve
$bw+1\equiv0\pmod5$. In the default basis `rootdatum('gl', 5)` has
$b=4$, so $w=1$ works. For `rootdatum('tgl', 5, 2)` the coefficient is
$b=2$ and $w=2$ works instead. The same distinction holds for the
unitary pair obtained by composing the split Frobenius with inversion.
In each pair `liftWeight` checks the congruence directly.

For `rootdatum('slmod', n, k)` the coweight index is $k$ and the
kernel order is $n/k$.

**Conventions.** The chain starts at the lower numbered endpoint in the
input. `firstRoot` selects the other orientation when desired. Reversal
dualizes the defining weights and negates $b$ modulo $m$. The default
`centralBasis` consists of the Hermite basis rows of the saturated central
cocharacter lattice. An alternative integral basis must span exactly this
lattice. In dimension at least three the root permutation determines the
linear or unitary form. On an empty chain or a single node these actions
coincide. The default is linear and `form: 'unitary'` selects unitary
labels. Either choice retains the actual central action.

**Certificate.** Let $Y$ be the ambient cocharacter lattice. Write $C$
for the columns of the central basis and $H$ for the simple coroot
columns in chain order. Then `coveringMatrix` is $B=[C\ H]$. It sends
product cocharacter columns to $Y$ and restricts character rows by right
multiplication. If $F$ is the finite matrix on ambient character rows,
then $FB=B\,\mathrm{diag}(M,P)$ where $P$ is the identity or reversal
on the chain. The central block $M$ is returned as `frobenius`.

The kernel of $B$ on turns projects injectively into the derived factor
because $C$ is saturated. Every simple root vanishes on the projection,
so it lies in the cyclic scalar centre of $\mathrm{SL}_n$. Its order $m$
is the index of $B$. Equivalently, pairing $Y$ with the simple roots
identifies $Y/\operatorname{im}C$ with a sublattice of $\mathbb Z^{n-1}$ of index
$|\operatorname{tors}(X/Q_{\rm root})|$ by Smith reduction. The image of
$H$ is the Cartan lattice of index $n$. Hence
$m=n/|\operatorname{tors}(X/Q_{\rm root})|$.

For $UBV=\mathrm{diag}(1,\ldots,1,m)$ with $m>1$, the last column of
$V$ divided by $m$ generates the kernel. Its first derived entry is a
unit modulo $m$ before division, since the first diagonal entry determines
the whole scalar. Normalizing this entry to one gives the generator
$(b,1,2,\ldots,n-1)/m$. This determines both the sign and the central
coordinates. A product weight $(w,\lambda)$ lifts integrally exactly when
$b\cdot w+\sum i\lambda_i=0\bmod m$. The test uses the entire lattice
index, including in defining characteristic.

**Points and rational marks.** `combine` maps a pair of points in turns
to a `SemisimpleElement` in the original datum. `split(x, p)` selects a
geometric lift with order prime to $p$. Omitting $p$ works in $\mathbb Q/\mathbb Z$.
For $u$ the prime-to-$p$ part of $m$, the first derived coordinate is
chosen in $[0,1/u)$. Indeed, if $m$ times this coordinate is $a/d$ in
lowest terms, divide the least residue of $a(m/u)^{-1}\bmod d$ by $ud$.
The change from $B^{-1}x$ is a kernel shift. Any remaining $p$-part would
be in the kernel with zero first derived coordinate, hence trivial.
Thus `combine(split(x, p))` recovers $x$. A geometric lift can have
nontrivial Frobenius discrepancy. The [catalog](#quotient-families-and-representatives)
retains this obstruction on rational classes.

The lattice provides the cyclic orders and actions. A particular matrix
requires its rational primary orbits, Jordan lengths and the determinant
comparison to the reference Jordan basis or Hermitian cut. Translating
external labels also requires the chosen cyclic generators and compatible
root-of-unity convention. The intrinsic catalog can be used throughout
without external table numbers.

### Quotient families and representatives

For a worker or JSON client, [select a determinant branch](ordinary-selection.md#special-projective-and-intermediate-type-a)
with `ordinaryTypeABranches`. The selector also distinguishes PSL and PSU
from the full rational adjoint groups.

The catalog includes the full rational quotient. The `obstruction` is
zero on the image of the covering group and nonzero on every other coset. For example, this selects the
three constituents of a linear principal series on a nonlifting class
with two Jordan chains.

```ts
import { intermediateTypeACatalog } from 'tschevie';

const catalog = intermediateTypeACatalog(6, 'linear', { kernelOrder: 2 });
const branch = catalog.branch(6); // gcd(12, q−1) = 6
const pair = (length: number) =>
  Array.from({ length: 2 }, () => ({ degree: 1, partition: [length], residue: 0 }));
const rows = [...branch.rowFamilies({ order: 3, primary: pair(1) })];
const classes = [...branch.classFamilies({ order: 1, primary: pair(3) })];
const column = classes.find((c) => c.obstruction === 1 && c.labelPower === 0)!;
const expressions = rows.map((row) => row.expression(column));

console.log(rows[0].permutation, column.markCount);
const values = expressions.map((x) =>
  x.polynomialValue(19, { starts: [3, 15] }, { starts: [0, 1] }),
);
console.log(...values.map((x) => x.evaluate(19).toBigInt()));
```

```text
[ 1, 2, 0, 4, 5, 3 ] 3
241n -120n -120n
```

The dual starts 3 and 15 describe two triples of translates. They give the
[same row as the full lift below](#a-nonlifting-class) after a determinant
twist of exponent $-1$. Changing `'linear'` to `'unitary'` and both
occurrences of 19 to 17 gives $-193,96,96$.

For the degree distribution on a branch, use `rowFamilies()` without a
primary filter. Group the rows by their exact `degree` and sum their
`multiplicity`. The [published A₅ comparison](oracles.md#intermediate-groups-of-type-a)
uses both intermediate kernels in the split and unitary forms.

- `fieldIndices` lists the divisors $I$ of $2n$. On `branch(I)` require
  $\gcd(2n,q-\epsilon)=I$. If `requiredPrimePart` exceeds one, it must
  be a power of the characteristic. These conditions and the positivity
  of `multiplicity` describe when a family occurs.
- Omit the profile to stream every family. Each `multiplicity` counts the
  orbits for **one** determinant label or constituent index, including
  the central torus. Classes give `centralizerOrder` and `classSize`.
  Rows give `degree`. All are exact polynomials with rational coefficients.
- `row.expression(column).formula` is the [ordered projector](#one-row-before-choosing-a-field)
  on expanded slots. Both sets of `coordinates` supply the symbolic
  substitutions from compressed starts. Only `polynomialValue` needs
  a field, the two tuples of starts and any central coordinates.
- `catalog.at(q).classes()` and `.rows()` stream individual representatives.
  Pass `reduceClass` or `reduceRow` the full GL or GU primary list and
  cyclic `exponents`, together with the [scalar and torus data](#central-characters-and-rational-marks).
  Compare `key` inside one catalog and field. Use `row.value(column)`
  for the exact value with powers of $\sqrt q$ retained.

The catalog uses the fixed Jordan basis or Hermitian cut and a common
Whittaker normalization. In an outside frame, `reduceClass` adds
`originPower` to the relative `labelPower` before reduction. An alternative
reference for the whole family can be specified on `expression` or `value`.
Apply the origin change once. The [origin comparison](type-a-character-values.md#what-to-supply)
requires an actual transporter or a specified convention. Partitions alone
cannot name an external matrix class in a split fibre.

### One row before choosing a field

Supply the order $h$ of the **full rational** GL or GU determinant
self-twist group and its permutation of the expanded dual slots under
translation by $1/h$. Use the same ordering as for
[SL and SU](type-a-character-values.md#what-to-supply). With $\epsilon=1$
for GL and $-1$ for GU, the determinant subgroup of the quotient has index
$\ell=\gcd(q-\epsilon,n/m)$. Since $h\mid q-\epsilon$ on this domain,

$$
h_0=\gcd(h,\ell)=\gcd(h,n/m).
$$

Thus `orderedConstituent` can take the $h/h_0$ power of the supplied
permutation immediately. Choose `index` from zero to $h_0-1$ in the
order of this power of the normalized intertwiner. For example, an
order-four self-twist in dimension four gives two rows for $m=2$.
Its generator and inverse have the same square. Specialization checks
the original order and translation so that a wrong generator is detected
even in this case.

Read `components` for the compressed GL or GU expressions and their dual
coordinates. The flattened `terms` include the Fourier coefficients
for the chosen index, the class origin and the relative mark, together
with the formal Gauss or unitary factors. Multiply their sum by the
single `centralFactor` described below. The class and dual conditions
are separate. The relative mark must be less than `classIndex` at the
chosen field. The method `polynomialValue` checks these conditions and
the central relations, resolves the phases and keeps the powers of $q$
and $\sqrt q$ exact.

To evaluate all constituents at one point, `packet.values` recovers
the full order and permutation from the residues. It computes the
compressed traces once, then applies the Fourier weights for each
index. Both routes use the same determinant origin and additive character.

### A nonlifting class

In $(\mathrm{SL}_6/\mu_2)(19)$ take a scalar $\xi$ of order $36$ and the
matrix $g=J_3\oplus \xi^2 J_3$ with two regular unipotent blocks.
The determinant of $g$ is a cube in the base field. A rational scalar cannot
make it one, since its exponent is three modulo six. The class is represented
by $\xi^{-1}g$, whose Frobenius discrepancy is $-1$.

```ts
import {
  generalLinearCharacterExpression,
  intermediateTypeACharacter,
  Rational,
  rootdatum,
  symbolicConstant,
  symbolicElement,
} from 'tschevie';

const factors = ['a', 'b', 'c', 'd', 'e', 'f'].map((character) => ({
  degree: 1,
  partition: [1],
  character,
}));
const lift = generalLinearCharacterExpression(rootdatum('gl', 6), { factors }, [
  { degree: 1, partition: [3], element: symbolicConstant(1) },
  { degree: 1, partition: [3], element: symbolicElement('x', { fieldDegree: 1 }) },
]);
const packet = intermediateTypeACharacter(lift, { kernelOrder: 2 });
const row = packet.orderedConstituent({
  order: 3,
  determinantPermutation: [1, 2, 0, 4, 5, 3],
  originPower: 0,
  index: 0,
});
console.log(row.order, row.stride, String(row.centralFactor.scalarDiscrepancy));
for (const part of row.components) {
  console.log(part.order, String(part.coefficient));
}

const point = {
  fieldSize: 19,
  character: [0, 6, 12, 2, 8, 14],
  scalarWeight: -6,
  scalar: new Rational(1, 36),
  eigenvalues: { x: new Rational(1, 18) },
  originPower: 0,
};
console.log(row.polynomialValue(point).evaluate(19).toBigInt());
console.log(...packet.values(point).map((v) => v.evaluate(19).toBigInt()));
```

```text
3 1 -q + 1
1 (1)/3
3 (2)/3
241n
241n -120n -120n
```

The polynomials are $(1+2q^2)/3,(1-q^2)/3,(1-q^2)/3$. Setting `labelPower`
to one when constructing the expression moves the first value to the
second position. For `packet.values`, give that mark on the point. In the unitary example
at $q=17$, take `unitaryCharacterExpression` with `rootdatum('u',6)` and
the two norm-one eigenvalues of the same phases. All three polynomials
acquire a minus sign.

### Central characters and rational marks

Write $\epsilon=1$ for GL and $-1$ for GU, and let $m'$ be the prime-to-characteristic
part of $m$. Points below are fractions of a turn. The finite Frobenius matrix
`frobenius` acts on central columns by $M$ with $Mb=\epsilon b\bmod m'$.
The identity matrix is the default. For a class represented by $(t,\xi^{-1}g)$
give `torus` and `scalar` satisfying

$$
n\xi=\det(g),\qquad c=(1-\epsilon q)\xi,\qquad m'c=0,\qquad (qM-I)t=b c.
$$

Here $\det(g)$ denotes its phase. For a source with partitions $\lambda_i$
and character exponents $k_i$, set $e=\sum_i |\lambda_i|k_i$.
The two congruences in `centralConditions` for `torusWeight` $w$ and
`scalarWeight` $s$ are

$$
s+e=0\bmod(q-\epsilon),\qquad b\cdot w-s=0\bmod m'.
$$

The first cancels the rational scalar action and the second kills the
geometric kernel. The default $s$ adds the least nonnegative multiple of
$q-\epsilon$ to $-e$ that satisfies both. The multiplier on the ordered
values is $\exp(2\pi i(w\cdot t+s\xi))$.

`determinantIndex` is $\ell=\gcd(q-\epsilon,n/m)$. For a full determinant
self-twist group of order $h$, `restriction` gives $h_0=\gcd(h,\ell)$ and
the stride $h/h_0$. The entries from `values` are ordered by the eigenvalues
$\zeta_{h_0}^j$ of the normalized intertwiner raised to that stride, starting
at $j=0$. Supply `originPower` in the same Jordan basis or Hermitian cut
as for [SL and SU](type-a-character-values.md). The relative transporter
`labelPower` runs from zero to `classIndex` minus one, with `classIndex`
the gcd of $\ell$ and all block lengths. The [catalog](#quotient-families-and-representatives)
reduces both the scalar translates and the dual twists.

### Orbit reduction and counts

The fibre product in Theorem 35.2 of the manuscript gives the following
description of the two orbit sets. Put $Q=q-\epsilon$, $B_e=q^e-\epsilon^e$,
$D_0=\gcd(n,Q)$, $g_0=\gcd(m,Q)$, $u=m'$ and
$b_0=\gcd(g_0,b_1,\ldots,b_r)$. Write $A=\det(qI-M)=|T^F|$.
The characteristic condition above is $Mb=\epsilon b\bmod u$.
The branch fixes the gcds with $Q$ of all divisors of $n$.

**Common spectrum.** Attach a partition to each orbit under
$F:x\mapsto\epsilon q x$. In degree $e$ the cyclic exponent $k\bmod B_e$
represents $\epsilon^{e-1}k/B_e$ turns. Thus the orbit sum is $k/Q$ in
either form. Let $h$ be the order of the entire rational translation
group preserving the decorated spectrum. It divides $D_0$, since a
translation preserving the spectrum preserves its determinant.
Multiplication of the phases by $h$ gives the profile of size $n/h$.

A compressed start $k$ must have the indicated `residue` modulo $h$.
Its orbit must have exact degree $e$, disjoint from the others.
There can be no further symmetry by $1/f$ on the compressed spectrum
for a prime $f\mid D_0/h$, since its preimage would give order $hf$.
These tests are sufficient by cyclicity. To see the expansion, divide
the start phase by $h$. After $e$ Frobenius steps this lift has moved
by $\epsilon k/h$. Hence $c=\gcd(k,h)$ distinct copies have period
$d=eh/c$. For $0\le j<c$ their cyclic starts are

$$
 \underbrace{\epsilon^{d-e}\frac{B_d}{hB_e}}_{\text{slope}} k
 +\underbrace{\epsilon^{d-1}\frac{B_d}{h}}_{\text{stride}} j
 \pmod {B_d}.
$$

Translation by $1/h$ advances one copy. From the last copy to the first
it also rotates by $e(\epsilon k/c)^{-1}\bmod d$, taking the inverse
modulo $h/c$ and rotation zero if $c=h$. This fixes the generator even
when the entire action is internal to one Frobenius orbit.

**Classes.** A lift with torus point $t$, scalar $\xi$ and full spectrum
$x$ has the equivalent lifts

$$
 (t+b a/u,\ \xi+z/Q-a/u,\ x+z/Q),\qquad a,z\in\mathbb Z.
$$

The obstruction is $j=mQ\xi\bmod g_0$. The shifts of $uQ\xi$ generate
$g_0\mathbb Z$ modulo $uQ$, so each orbit has a lift with
$uQ\xi=j(m/u)^{-1}\bmod uQ$. Its determinant exponent is $(n/m)j\bmod Q$.
The residual action has order $g_0$ and adds $(b/g_0,1/g_0)$ to $(t,x)$.
Its stabilizer has size $s_0=\gcd(b_0,h)$.

The determinant image of the full centralizer is generated by the powers
given by the Jordan lengths. Indeed, on each multiplicity space of
length $a$ the determinant contributes the $a$th power of a surjective
norm, and the unipotent radical contributes one. The same description
applies to the centralizer of the unipotent part alone. Thus the number
of marks is $r_0=\gcd(\ell,\text{all lengths})$. A conjugator carrying
the matrix to a scalar multiple centralizes its unipotent part. It
therefore shifts the determinant mark by zero modulo $r_0$ in the common
reference. All $r_0$ labels survive. In the subgroup of allowed
determinants each class has size $|J|/(Cr_0)$, where $J$ denotes GL
or GU and $C$ is the centralizer order there. Projection identifies
$s_0$ elements of this class at a time. As the quotient group has order
$A|J|/Q$, the quotient centralizer has order $ACr_0s_0/Q$.

**Rows.** Write $L=qM-I$. Smith reduction $ULV=\Delta$ with digit vector
$v$ modulo $\Delta$ gives the class points
$V\Delta^{-1}(v+Ub(1-\epsilon q)\xi)$ and dual representatives
$V^{-t}v$. Adding $L^t y$ to a weight $w$ changes $w\cdot t$ by
$-\epsilon Q(y\cdot b)\xi$, so add $\epsilon Q(y\cdot b)$ to $s$.
A determinant twist of exponent $k$ translates the full spectrum by
$k/Q$ and sends $s$ to $s-nk$ modulo $uQ$. Since
$\gcd(n,uQ)=u\ell$ and $m/u$ is coprime to $\ell$, take

$$
 s=b\cdot w+m l,\qquad 0\le l<\ell,\qquad s+e=0\bmod Q.
$$

This leaves translations by $1/\ell$, with stabilizer
$h_0=\gcd(h,\ell)$. They preserve the normalized intertwiner since
determinant twists are trivial on the unipotent subgroup used for the
Whittaker normalization. Each orbit gives $h_0$ ordered rows.

**Multiplicity.** Let $N_z$ count decorated full spectra of the given
profile with exponent $z\bmod D_0$. For exact symmetry order $h$, sum
the counts for symmetry of order $hf$ with coefficient $\mu(f)$ over
$f\mid D_0/h$. In the spectrum compressed by $hf$, the supply of degree
$a$ orbits of exponent $k\bmod D_0$ is

$$
 \frac1{aD_0}\sum_{\substack{d\mid a\\ \gcd(a/d,D_0)\mid k}}
 \mu(a/d)\gcd(a/d,D_0) B_d .
$$

Indeed passing from a period dividing $d$ to $a$ multiplies the exponent
by $a/d$. Möbius inversion removes shorter periods and division by $a$
removes the choice of start. On undoing the extra factor $f$, such an
orbit yields $c=\gcd(f,k)$ copies of degree $af/c$ with residue
$k/c\bmod h$ by the expansion above and $\epsilon q=1\bmod hf$.
All copies carry the same partition. Choose distinct orbits from each
supply by multinomial coefficients, retaining exactly the requested
profile. Each chosen orbit with partition $\lambda$ contributes
$|\lambda|k$ to $z$, with a single further shift
$(n/(hf))(hf-1)Q/2$ for the sum of the $hf$ roots over each phase.
The factor two in the branch index fixes this shift modulo $D_0$.

Translation by $1/Q$ distributes $N_z$ uniformly among the $Q/D_0$
exact exponents. For one class label with obstruction $j$, there are $A$
torus choices and orbit length $g_0/s_0$. The multiplicity is therefore

$$
 \frac{A D_0 s_0}{g_0 Q} N_{(n/m)j\bmod D_0}.
$$

On the dual side $b\cdot w\bmod g_0$ takes each multiple of $b_0$
exactly $A b_0/g_0$ times. The map is well defined by Frobenius
stability, and its image is generated by the coordinates of $b$.
As $l$ varies, $ml\bmod D_0$ takes each multiple of $g_0$ exactly
$\ell g_0/D_0$ times. Dividing by the residual orbit length $\ell/h_0$
gives the multiplicity for **each** ordered row index,

$$
 \frac{A b_0 h_0}{Q} \sum_{b_0\mid z}N_z .
$$

## Triality with a central torus

`trialityCentralTransport` accepts either triality orientation, including
`rootdatum('3gpin8')`. Build the [ordinary expression](triality-character-values.md#supported-rows-and-supplied-classes)
on `frame.derived`. The central point is in the basis of `frame.centralBasis`,
and `weight` is in its dual. The ordinary expression keeps its own torus
parameters in `character` and `eigenvalues`.

Before choosing a field, use `frame.expression(row)`. The derived
expression stays in `source`. For the central action $F$ on columns,
`central.theta` records $N/d=(qF-I)^{-1}$. An integral point digit
column $j$ represents $Nj/d$ modulo the lattice. Its pairing with weight
$w$ is $w^tNj/d$ turns. Adding $(qF-I)b$ to $j$ or $(qF-I)^t a$ to
$w$ changes the result by an integer. `central.digits` and `central.point`
convert between the two descriptions at specialization. Pass the weight
and digits together in `central: { weight, digits }`.

Use `frame.exceptionalFamily(2, 'split')` for instance to obtain the
marked column and square centralizer polynomial in characteristic two.
For a class known to lie on the exceptional pair, give the **ambient**
centralizer order of the square. It is
$|T^F|\,2q^8(q^2+\delta q+1)$, where $\delta=\pm1$ gives the value
$\delta q^2$ of the nonuniform almost character. Equivalently, supply
`plane: 'split'` for the positive sign or `'nonsplit'` for the negative one,
using the nonsingular plane of $g^2$ over the cubic field after removing
the central part. This selects the two regular-by-regular involution classes
in odd characteristic and the two regular unipotent classes in characteristic two.

```ts
import {
  CyclotomicNumber,
  Rational,
  rootdatum,
  trialityCentralTransport,
  trialityJordanUnipotentValue,
} from 'tschevie';

const frame = trialityCentralTransport(rootdatum('3gpin8'));
const mark = frame.exceptional(3, { squareCentralizer: 13n * 170586n });
const row = trialityJordanUnipotentValue(frame.derived, 'phi2,2', mark);
const value = frame.value(row, {
  fieldSize: 3,
  eigenvalues: {},
  central: [new Rational(2, 13), new Rational(1, 13)],
  weight: [0, 1],
});
console.log(frame.centralOrder.toString(), row.value.toString());
console.log(value.evaluate(3).a.equals(CyclotomicNumber.rootOfUnity(13).mul(-4)));
```

```text
q^2 + q + 1 (-q^2 + 1)/2
true
```

For an embedded rational torus `S`, `frame.torus(S).split(q, point)`
recovers the unique rational central and simply connected components.
`combine` multiplies them back, and `frame.restrictWeight` pulls back an
ambient weight. `liftWeight` gives an integral representative in the other
direction on the rational torus, including the Weyl twist of `S`.

To see why the lift is unique, form the basis matrix from the central
cocharacters and simple coroots. Its finite kernel is killed by two.
On that kernel and the dual lattice obstruction, $F=qw\phi$ vanishes for
even $q$. For odd $q$, triality permutes the three nonzero central elements
and the Weyl group fixes them, so $1+F+F^2=0$. Thus $(1-F)^{-1}$ is the
identity or $F$, respectively. Apply it to the discrepancy $Fv-v$ of a
geometric lift $v$ and add the correction. For a rational weight lift $x$
use the dual action to solve $(1-F)z=x$ modulo the ambient lattice. Then
$x+(F-1)z$ is integral and has the prescribed pairing on fixed points.

### Which generator choices remain

`trialityPowerChoices` uses a common power on points and its inverse on
dual residues. Coordinates alone fix a literal tuple. For a regular point
in the derived lattice, supply its torus to compare normalizer orbits.
For a product chart or a mixed class supply `orbit` explicitly, retaining
only the images preserving the local unipotent mark.

```ts
import { Rational, rootdatum, subspets, trialityPowerChoices } from 'tschevie';

const torus = subspets(rootdatum('3D4sc'), [], [0, 2]);
const coordinates = [1, 4, 9, 2].map((i) => new Rational(i, 13));
const target = { torus, coordinates };
const free = trialityPowerChoices(2, target);
console.log(...free.representativePowers());
console.log(free.transport(2).dualPower);
console.log(...trialityPowerChoices(2, target, [target]).representativePowers());
```

```text
1n 2n 4n
7n
1n
```

At $q=2$ the normalizer acts by $\{\pm1,\pm5\}$ modulo $13$. The three
origins give the same power maps. Anchoring that orbit leaves one class
choice. `accepts` tests individual powers without listing representatives.
The proof and conventions are in §§15 and 35 of the manuscript and
`docs/classical-theory/triality-marks.md` in the source distribution.
