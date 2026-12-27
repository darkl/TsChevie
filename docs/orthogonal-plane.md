# Ordinary characters of an orthogonal plane

`orthogonalPlaneCatalog` describes both quadratic planes in every
characteristic. Choose `form: 'split'` or `form: 'nonsplit'` and the
group. For inversion or an image quotient, `qMod4` fixes the sizes
of the relevant two-torsion groups. Use 0, 1, 2 or 3 for the residue
of the field size. The formulas keep $q$ symbolic.

```ts
import { orthogonalPlaneCatalog } from 'tschevie';

const G = orthogonalPlaneCatalog({ group: 'O', form: 'split', qMod4: 1 });
const reflection = G.classFamily('outer');
const value = G.characterFamily('-').expression(reflection);
console.log(value.specialize(5, [1], [0]).toBigInt());
console.log(value.specialize(5, [1], [1]).toBigInt());
```

```text
-1n
1n
```

## Choose the torus

Write $n=q-1$ in the split case and $n=q+1$ in the nonsplit case,
$M=q-1$, $g=\gcd(2,n)$ and $b=\gcd(2,n/g)$. A full group in the
third column adjoins a rational involution $s$ to its torus $A$.

| Torus or image | $A$                 | Full group | Action of $s$ |
| -------------- | ------------------- | ---------- | ------------- |
| `SO`           | $C_n$               | `O`        | inversion     |
| `PSO`          | $C_n$               | `PGO`      | inversion     |
| `PSO-image`    | $C_{n/g}$           | `PO-image` | inversion     |
| split `GSO`    | $C_M\times C_M$     | `GO`       | swap          |
| nonsplit `GSO` | $C_{q^2-1}$         | `GO`       | $q$-th power  |
| `Spin`         | $C_n$               |            |               |
| `Omega`        | $C_{n/g}$           |            |               |
| `POmega`       | $C_{n/(gb)}$        |            |               |
| `GSpin`        | same units as `GSO` |            |               |

The rational scalar quotients `PSO` and `PGO` come from GSO and GO.
In split coordinates project by $(a,b)\mapsto a-b$ on exponents.
For nonsplit units project the exponent modulo $q+1$. The finite
images of SO and O divide out only rational scalar isometries. For
example, in a nonsplit plane over $\mathbf F_3$, PGO has order eight
and PO-image has order four.

The even Clifford algebra is the split or quadratic field algebra.
Its units give GSpin and the norm-one subgroup gives Spin. The map
from Spin to SO is squaring, so its finite image consists of rotations
with exponent a multiple of $g$. For the image use the corresponding
generator of this subgroup. Projecting once more divides by the
remaining scalar subgroup of order $b$.

## Characters and class digits

In a torus catalog select `torus` on both sides. Choose a generator
and its dual in each cyclic coordinate of modulus $d$. Use the same
generator in each factor of the split units. With character digits
$k$ and class digits $j$, the value is $\exp(2\pi i k^Tj/d)$.

In a full group let $h$ be the number of fixed points of $s$ on $A$.
The row labels `+` and `-` are the two extensions of each invariant
character. Their signs are the values on $s$, chosen as coordinate
exchange or quadratic conjugation, or its image. Each nonfixed
pair induces one row `induced` of degree two. On the torus it sums
the two character values, and on the outer coset it vanishes.

| Class   | Digits                          | Multiplicity | Class size |
| ------- | ------------------------------- | ------------ | ---------- |
| `fixed` | One digit modulo $h$            | $h$          | $1$        |
| `pair`  | Nonfixed torus tuple modulo $s$ | $(\#A-h)/2$  | $2$        |
| `outer` | One digit modulo $h$            | $h$          | $\#A/h$    |

Conjugating $xs$ by $y\in A$ changes the additive coordinate $x$ by
$(1-s)y$. Thus the outer digit is a coinvariant, even though it has
the same modulus as a fixed digit. For an inversion torus of order $d$,
$h=\gcd(2,d)$. In both unit models $h=M$. The lifts for a digit $a$ are

| Model          | Fixed class or invariant character | Torus part of the outer representative |
| -------------- | ---------------------------------- | -------------------------------------- |
| inversion      | $ad/h$                             | $a$                                    |
| split units    | $(a,a)$                            | $(a,0)$                                |
| nonsplit units | $(q+1)a$                           | $a$                                    |

For an extension use these lifts in the torus pairing and multiply
by its sign on the outer coset. The catalog supplies the resulting
matrices in `expression(column).terms`. Each term has an exact
coefficient and a phase $k^T N j/d$ in turns. `polynomialValue`
specializes the phases and `specialize` evaluates the whole sum.

Each family exposes `domain.moduli`, `domain.actions`, the optional
excluded kernel and `domain.multiplicity`. At a chosen field use
`domain.orbit(q, digits)` or `domain.representatives(q)`. If a
multiplicity vanishes, the iterator is empty. For a supplied matrix
the cyclic generators and the reference reflection still have to
be identified in the chosen model.
