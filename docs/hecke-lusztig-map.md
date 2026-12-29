# Lusztig's map from H to J

Import `lusztigHomomorphism` and `AsymptoticLaurentElement` from
`tschevie/hecke/asymptotic`, `tschevie/hecke` or `tschevie`.
The target uses the integral [asymptotic ring](hecke-asymptotic.md)
with coefficients extended to Q[v,v^(-1)] in the existing weighted KL variable.

```ts
import { Coxeter } from 'tschevie/coxeter';
import { HeckeAlgebra, MultivariateLaurentPolynomial as P } from 'tschevie/hecke/algebra';
import { KazhdanLusztigCells } from 'tschevie/hecke';
import {
  KazhdanLusztigBasis,
  AsymptoticHeckeAlgebra,
  lusztigHomomorphism,
} from 'tschevie/hecke/asymptotic';

const v = P.variable('v');
const B = new KazhdanLusztigBasis(new HeckeAlgebra(new Coxeter('A', 1), v.pow(2)), [1]);
const J = new AsymptoticHeckeAlgebra(new KazhdanLusztigCells(B));
const phi = lusztigHomomorphism(J);
const x = phi.generatorImage(0);
console.log(x.coefficient([]).toString(), x.coefficient([0]).toString());
console.log(phi.one.coefficient([]).toString(), phi.one.coefficient([0]).toString());
console.log(phi.apply([0, 0]).equals(x.mul(x)), phi.basisImage([0, 0]).equals(phi.one));
```

```text
v^2 -1
1 1
true true
```

## Definition and normalization

Write `c_w=C′_w` for the bar-invariant basis with leading normalized
Hecke term `t_w`. Let dagger be the A-linear algebra involution
`t_s^dagger=−t_s^(-1)`, fixing v, and write
`c_x c_y=sum_z h_(x,y,z)c_z`.
The implemented normalization is

`phi(c_x^dagger)=sum_(d in D,z:a(d)=a(z)) h_(x,d,z) n_d t_z`.

Here D and n_d are the signed distinguished involutions already computed
by J; the symbols `t_z` on the right denote its ring basis.
The formula uses the **full Laurent h-coefficients**, while multiplication
in J uses their leading constants. The coefficient n_d is retained even
when negative. In particular `phi(1)=sum_d n_d t_d=1_J`.

This is the revised 2014 [Lusztig, Theorem 18.9](https://arxiv.org/abs/math/0208154v2)
normalization. [Geck, Theorem 2.9 and Remark 2.10](https://arxiv.org/abs/0711.2522v4)
gives this n_d formula and describes the diagonal sign involution relating
the earlier output-dependent hat-n convention.

The existing native `c` label in the KL facade is
`C_w=(−1)^length(w)(C′_w)^dagger`. Thus its image is the displayed
sum multiplied by that parity sign. The explicit `cprime-dagger` label
selects the displayed formula directly. The C/C′ conversions retain their
existing normalization.

For rank one of weight d, the normalized generator has image

`phi(t_s)=v^d t_identity−v^(−d)t_s`.

In standard mode `T_s=v^d t_s`, giving
`phi(T_s)=v^(2d)t_identity−t_s`.
These ordered coefficients anchor the dagger convention; a simple
interchange of the two singleton labels would change the map.

## Sparse computation from cell quotients

If `h_(x,d,z)` is nonzero, then `z≤_L d`.
P4 and P9 therefore identify the condition `a(z)=a(d)` with membership
in the left cell of d. The corresponding ordered left-ideal quotient
retains exactly those h-coefficients. This is a quotient construction;
no invariant complementary cell span is chosen.

For a general input h, let M_Gamma be the C′ cell quotient. Pulling it
back by dagger gives its existing sign-dual convention. Consequently

`phi(h)=sum_(d in D) n_d M_(Gamma(d))^sign-dual(h)e_d`,

where a coordinate at z is identified with the ring basis element t_z.
This is the defining formula above, not a separate approximation to it.
The implementation applies only the distinguished source column in each
quotient. Written products and general input sums use the existing
[sparse column interface](hecke-cells.md#sparse-columns).

The generator shift is `(a_s+b_s)I−M_s` for either ambient root pair.
It preserves standard/normalized parameters and transported generator frames.
Canonical inputs use the [projected recurrence](hecke-cells.md#canonical-basis-columns)
directly. For `cprime-dagger` the two daggers cancel, leaving the ordinary
C′ action. For `cprime` the quotient action is sign-dual. For `c` the
extra factor is the parity sign of the reduced length. These images
require no ambient standard-basis expansion. Target multiplication uses
the projected recurrence with the right factor as source and extracts
the leading coefficients allowed by P8.

## Public operations

The returned map has `source`, `basis`, `target`, `zero` and lazy `one`.

- `apply(h)` maps a same-parent Hecke element. A word passed to `apply`
  is a written T-product, in its original order.
- `basisImage(word, label)` first reduces the word as a group element.
  The default `standard` label selects the ambient T_w. Other labels
  are `normalized`, `cprime`, `c`, `d`, `dprime` and `cprime-dagger`.
- `generatorImage(s)` selects one ambient simple generator.
  Basis images are cached on request.

For example, `apply([s,s])` is the image of T_s squared,
whereas `basisImage([s,s])` is the image of the identity group label.

Each `AsymptoticLaurentElement` has immutable `terms`, `coefficient(word)`,
`add`, `sub`, `neg`, `scale`, `mul`, `equals` and `isZero`.
Its `algebra` is the integral J supplying the basis and multiplication;
`variable` names the coefficient variable. Construct one with
`new AsymptoticLaurentElement(J, terms)`.
Integral J elements lift by using their terms, and are accepted by Laurent
arithmetic. Scalars multiply the full signed unit. Coordinates require
the same parent J; coefficients involving another variable are rejected.
No additional polynomial denominators or parameter evaluations are introduced.

## Full F₄ example

The following uses weights (1,1,2,2) and the global signed unit.
The distinguished word (2,1,2) has coefficient −1. Generator 1 is a left
ascent there and generator 2 is a descent. Their image coordinates retain
the sign and the ordered quadratic roots. The braid comparison multiplies
actual elements of the Laurent extension of J.

```ts
import { Coxeter } from 'tschevie/coxeter';
import { HeckeAlgebra, MultivariateLaurentPolynomial as P } from 'tschevie/hecke/algebra';
import { KazhdanLusztigCells } from 'tschevie/hecke';
import {
  KazhdanLusztigBasis,
  AsymptoticHeckeAlgebra,
  lusztigHomomorphism,
} from 'tschevie/hecke/asymptotic';

const v = P.variable('v');
const weights = [1, 1, 2, 2];
const H = new HeckeAlgebra(
  new Coxeter('F', 4),
  weights.map((d) => [v.pow(2 * d), -1] as const),
);
const cells = new KazhdanLusztigCells(new KazhdanLusztigBasis(H, weights));
const J = new AsymptoticHeckeAlgebra(cells, { maximumProducts: 4096 });
const phi = lusztigHomomorphism(J, { maximumElements: 1152 });
const d = [2, 1, 2];
const s = phi.generatorImage(1),
  t = phi.generatorImage(2);
console.log(
  phi.one.coefficient(d).toString(),
  s.coefficient(d).toString(),
  t.coefficient(d).toString(),
);
console.log(t.sub(v.pow(4)).mul(t.add(1)).isZero);
console.log(s.mul(t).mul(s).mul(t).equals(t.mul(s).mul(t).mul(s)));
const longest = cells.words[cells.words.length - 1];
console.log(phi.basisImage(longest, 'cprime-dagger').terms.length);
```

```text
-1 -v^2 1
true
true
1
```

## Domain and computation bounds

The map uses the same certified P1–P15 domains as J: finite crystallographic
equal-weight components, positive dihedral and F₄ components, and their
products. Arbitrary connected unequal B_n remains outside that certificate.

The map requires **full parent cells and the full signed unit**.
P12's proper-parabolic shortcut for a-values and leading products does not
supply that unit. Even a simple generator image generally has components
outside its proper parabolic.

Before requesting cells, `maximumElements` checks the already enumerated
parent order, with default 100. This is a resource allowance, not a q bound
or an extra mathematical hypothesis. It can be raised explicitly.
The [allowance summary](hecke-asymptotic.md#computation-allowances) distinguishes
this limit from the cell engine's enumeration bound.
For F₄ set `maximumElements: 1152`. Construction of the
[cells and signed unit](hecke-asymptotic.md#full-f₄-cells) is lazy.

In one fresh Node 24 process the four generator images for this algebra
had 150, 136, 164 and 144 terms in node order. After building the
cells and unit, the four images took 23 ms and the quadratic and braid
checks took 364 ms. The C′ and dagger C′ images of the longest element took
165 ms together. These are individual measurements for weights (1,1,2,2).

Source images use sparse cell columns. They do not spend J's
`maximumProducts` allowance; multiplying target images uses the existing
leading-product allowance. Cell construction and polynomial support remain
separate costs. Basis images are cached as requested. In particular,
requesting every image may use much more memory than the generator set.
The dual labels `d` and `dprime` still use their general basis expansions.
No total runtime guarantee is inferred from either bound.

The result is a homomorphism over the Laurent ring. This API does not
assert invertibility or irreducibility after a singular specialization.
[J characters and rational indexed models](hecke-asymptotic-modules.md)
use the map at v=1 and record actual ordinary specializations. The
[cyclic left-cell construction](hecke-asymptotic-modules.md#factoring-the-inverse-through-left-cells)
recovers the action on each requested row from the generator formula below.
A generic inverse map and the right-hand variant of Lusztig's formula
remain separate work.

## Validation

The full F₄ tests use the equal wall (1,1), the wall (1,2) and the
open-chamber examples (2,3) and (1,3), each with generator weights
(a,a,b,b). Every case checks all four quadratic and six pair relations,
including commuting pairs, with a 4096-product allowance. The signed
columns are also checked on one basis vector in every left cell.

To see the latter identity, let $A_s$ act on J by the direct sum of
the C′ left-cell quotient matrices. In P15 restrict to a fixed a-value.
P4 forces every contributing intermediate term to have that same
a-value. Taking the leading coefficient in the right multiplication
variable then says that $A_s$ commutes with right J multiplication.
Consequently $A_s(t_y)=A_s(1_J)t_y=\phi((C'_s)^\dagger)t_y$.
In the standard realization, with $d=L(s)$, this gives

$$
\phi(T_s)t_y=v^{2d}t_y-v^d A_s(t_y).
$$

The longest element gives a second check. Its C′ element is the
trivial symmetrizer $v^{-L(w_0)}\sum_w T_w$. Hence its image has just
the identity coordinate, with value $\sum_w v^{2L(w)-L(w_0)}$.
Dagger gives the sign symmetrizer with that coefficient at $w_0$.
The two singleton supports and their exact factors are tested separately.

Finally each native J leading trace is applied to the image of each
of the 25 ordered minimal class lifts. [Tits deformation](https://arxiv.org/abs/0711.2522v4)
as stated at the beginning of Geck's §3 identifies
the pullback with the generic character having the same specialization
under the isomorphism at v=1. The resulting 625 Laurent polynomials
per weight pair agree with the pinned Chevie.jl table. This checks the
map independently of a rational matrix realization of J.

The [oracle inventory](oracles.md#lusztig-homomorphism-checks) distinguishes
published normalization, pinned literal KL actions and independent full
structure-coefficient calculations. These tests compare exact polynomial
coefficients. No fresh Julia execution or numerical q sampling is involved.

`npm run test:hecke-asymptotic-package` checks the installed facade,
public types, sparse images and lazy import boundaries.
