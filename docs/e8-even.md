# Ordinary characters of E₈ in characteristic two

For $q=2^f$ with $f\ge 1$, `evenE8Catalog` gives ordinary characters and
rational Jordan classes in the self-dual lattice. Choose the residue of
$q$ modulo 15 to fix the actions at both the cubic and quintic fibres.

| $f$ modulo 4 | 1   | 2   | 3   | 0   |
| ------------ | --- | --- | --- | --- |
| `qMod15`     | 2   | 4   | 8   | 1   |
| $\delta$     | −1  | +1  | −1  | +1  |

The following example keeps $q$ formal. In the isolated centralizer
$E_6 A_2$, the class with regular $A_2$ and Malle column 21 belongs to
a triple. Its involution partner is column 22.

```ts
import { evenE8Catalog, evenE8FromInverse } from 'tschevie';

const g = evenE8Catalog({ qMod15: 2 });
const row = g.characters.find((r) => r.domain.record === 1 && r.label === 'χ68')!;
const origin = g.classes.find((c) => c.domain.record === 3 && c.label === 'u21,3@0')!;
const column = evenE8FromInverse(origin, 1);
const expression = row.expression(column);
const terms = [...expression.terms]; // one term with coefficient q − q²
console.log(expression.specialize(2).toBigInt().toString());
```

```text
-2
```

On the partner the answer is $q+q^2$. Character 159 distinguishes
the three cubic marks on each member. To see just the contribution from
maximal tori, use `row.expression(column, { projection: 'uniform' })`.
The default includes the nonprincipal contributions.

## Choosing a family

- `semisimple` and `series` use the embedded bases in
  [Lübeck's classification](https://www.math.rwth-aachen.de/~Frank.Luebeck/chev/CentSSClasses/SemisimpleClassInfo_E8.txt).
  The first index is `domain.record`. The suffix of `domain.id` specifies
  a native chamber return. Use the embedded `centralizer`, including
  its lattice action, to compare rational forms.
- `classes` adds the unipotent column on each first return and any
  additional component mark. `classSize` and `centralizerOrder` refer to
  a single rational class. On `characters`, `indices` selects local
  unipotent rows and `degree` is the ordinary degree. Sum
  `domain.multiplicity` once per label to count the rows or classes.
- `domain.charts` contains the fixed translates. Apply the numerator
  matrix to $(1,k)$ and divide by the denominator in turns. The integer
  tuple $k$ is taken modulo the columns of `relations`. Each root in
  `exclusions` must be nonintegral on the point. The matrices from
  `actions()` identify equivalent labels modulo the lattice, possibly on
  different translates. A zero multiplicity at a particular field means
  that the open conditions have no solution there.
- Choose `characterChart` and `classChart` independently in the expression
  options. Both default to zero. The terms contain a coefficient in
  $\sqrt q$ and roots of unity, and a bilinear phase in turns. For a term
  with numerator $N$ and denominator $d$ the exponent is
  $(1,k)^t N (1,j)/d$. Use `polynomialValue(q, k, j)` to evaluate just
  the phases or `specialize(q, k, j)` for the exact value. Both check
  the field and both points. Use empty tuples for isolated points.

The first catalog computation constructs the Weyl and Green data and
caches them for reuse. With free torus parameters the terms form a
replayable iterator. A generic split torus can have a very large orbit.
Iteration keeps the individual phases available without storing that orbit.

## Rational marks

On the pure support `evenE8Green({ qMod3: 1 })` or
`evenE8Green({ qMod3: 2 })` gives the 112 ordinary Green rows, all 166
almost rows, the ordinary unipotent values and 146 rational marks.
Use the named component on the mark. Several ordinary Green columns
coincide. On $D_8(a_3)$ the identity mark has trivial Frobenius action
on the component group even when the positive Bruhat entry moves to the
transposition. On $2A_4$ the cycle order is $1,2,22,3,32,4,5$.

For records 38, 17, 22, 8 and 3, `cubic` is the exponent of the
semisimple component from the origin fixed by returning inversion. On
the regular fibre of record 5, `quintic` has the analogous meaning.
Given the displacement $d$ from a class to its returned inverse, the
mark is $d$ modulo three or $2d$ modulo five. `evenE8FromInverse`
preserves the projected column, including the independent involution
in record 3. The labels of the 90 dual rows of record 3 use the common
[E₆ order](e6-adjoint-even.md) and the $A_2$ partitions. The two E₆
labels indistinguishable on tori are ordered by signed incidence in
the induction for the 3-cycle.

## Calculation and checks

The [paper and handoff](https://github.com/darkl/TsChevie/tree/b1c2fc142c5664f8fdb1e3a356c13bd5591f07ae/papers/exceptional/e8-even)
give the normalization and the proofs. The catalog counts open centres
by subtracting the contributions of larger stabilizers. For each such
stabilizer it averages the number of fixed subsystem embeddings over
the returning Weyl coset. The six nonsaturated bases have prime index.
Their zero translate vanishes on the saturated span. On a nonzero
translate each extra root in that span is nonintegral, so only parabolic
copies in the larger stabilizer contribute.

The evaluator pairs the weight and point in the integral E₈ lattice.
In the cubic induction it retains the inner Weyl correction to the
return on the torus. The correction matters because the projected
semisimple point can be noncentral in the inducing E₆. For two isolated
vertices equal constant and linear coefficients of a phase can be
collected independently of $q$.

The tests compare both [Green files](https://www.math.rwth-aachen.de/~Frank.Luebeck/chev/Green/)
and all three even [degree and multiplicity files](https://www.math.rwth-aachen.de/~Frank.Luebeck/chev/DegMult/index.html?LANG=en)
coefficient by coefficient. The row and class counts agree with
$q^8+q^7+2q^6+3q^5+9q^4+14q^3+32q^2+47q+70$.
At two, [E82deg.g](https://www.math.rwth-aachen.de/~Frank.Luebeck/chev/E82deg.g)
checks all 1,156 degrees. [E82cl.g](https://www.math.rwth-aachen.de/~Frank.Luebeck/chev/E82cl.g)
gives one ordinary character of degree 545925250. The 146 pure entries
are compared in file order. On mixed classes the tests use individual
anchors where the centralizer identifies a unique column, and multisets
of centralizer orders paired with values for ambiguous positions.
The public selector test pairs columns 147, 247, 258 (one-based) with
their next mixed columns. The respective smallest-character values are
$(1936,1940)$, $(0,0)$ and $(-170,86)$. The Steinberg formula gives
$-q^{39}$, $q^{20}$ and $q^{36}$ on those semisimple classes, and zero
on all three mixed classes. This tests signs and exponents symbolically.
These comparisons leave external generator choices and recognition
from matrices to a separate identification step.
