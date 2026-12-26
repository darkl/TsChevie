# Central descent in type A and triality

In both calculations the supplied class includes a rational mark. In type A the
mark orders the constituents of a restriction. In triality the two exceptional
classes are distinguished by the centralizer of the square. A separate choice
of roots of unity can affect the names of torus generators.

## Intermediate type A groups

Start with a [GL or GU character expression](type-a-character-values.md#what-to-supply)
on the full matrix $g$. Use `intermediateTypeACharacter` for
$(T\times\mathrm{SL}_n)/D$ with split or unitary Frobenius. The cyclic kernel
has generator $(b/m,1/m)$ in additive coordinates, with $m\mid n$.
Set `kernelOrder` to $m$ and `kernelCoordinates` to the vector $b$.
Omitting the central torus gives the quotient by $\mu_m$, including $m=1$
and the full adjoint group at $m=n$.

Use `centralConditions` to inspect the two weight congruences before
choosing a field. Then `restriction` gives the number of constituents
and their individual degree. To call `values`, supply the phase of
the correcting scalar, the determinant origin and the relative class
label in that same frame. The relative label defaults to zero.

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
the gcd of $\ell$ and all block lengths. These are marks before central
fusion. For enumeration identify kernel translates and take the source
row modulo determinant twists trivial on the available determinants.

## Triality with a central torus

`trialityCentralTransport` accepts either triality orientation, including
`rootdatum('3gpin8')`. Build the [ordinary expression](triality-character-values.md#supported-rows-and-supplied-classes)
on `frame.derived`. The central point is in the basis of `frame.centralBasis`,
and `weight` is in its dual. The ordinary expression keeps its own torus
parameters in `character` and `eigenvalues`.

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
