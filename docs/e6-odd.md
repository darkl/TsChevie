# E₆ and ²E₆ in odd characteristic

Choose a graph form and a residue modulo three. This determines the
branch of the character formula before choosing a prime power. The
full adjoint group, its simple image, the simply connected cover and
the regular embedding use the same underlying torus coordinates.

| `form`      | `qMod3` | Odd field sizes | Rational covering kernel |
| ----------- | ------- | --------------- | ------------------------ |
| `'split'`   | 1       | $q=1\pmod 6$    | 3                        |
| `'twisted'` | 2       | $q=5\pmod 6$    | 3                        |
| Either      | 0       | Powers of 3     | 1                        |
| `'split'`   | 2       | $q=5\pmod 6$    | 1                        |
| `'twisted'` | 1       | $q=1\pmod 6$    | 1                        |

Set `characteristic: 'odd'` in the field descriptor. Omitting it selects
[characteristic two](e6-adjoint-even.md).

## Evaluate a marked class

```ts
import { adjointE6JordanCatalog } from 'tschevie';

const field = { form: 'twisted', characteristic: 'odd', qMod3: 0 } as const;
const A = adjointE6JordanCatalog(field);
const row = A.characters.find((r) => r.label === 'χ29')!;
const column = A.classes.find((c) => c.regular === 1)!;
const value = row.expression(column);
console.log(value.terms[0].coefficient.toCanonical(3));
console.log(value.specialize(3).a.toString());
```

```text
[ [ 6, [ '1/3', '1' ] ] ]
Cyclotomic(3; 9, 27)
```

Each row and column represents one label per admissible parameter orbit.
Use `domain.id` to distinguish repeated local labels, and
`domain.multiplicity` to count these orbits in the adjoint catalog.
`adjointE6Catalog(field)` gives just the semisimple classes and dual series.
The [chart and phase rules](e6-adjoint-even.md#coordinates-and-phases)
apply in the same lattice bases. The Smith coordinates in `chart.thirds`
can be half-integral, so a value of $3/2$ there represents half a turn.
The affine column in the chart numerator includes the translation on
the free torus. Retain it in the phase pairing.

`value.terms` keeps all polynomial coefficients and torus exponents.
`polynomialValue(q, k, l)` specializes the phases only. Both this method
and `specialize` validate the field, the chart and the open-root conditions.
An orbit family can have zero multiplicity at an individual field size.

## Reading the rational marks

The ordinary labels χ1 through χ30 use the common Geck–Hetz order.
`adjointE6Green(form, 'good')` uses the 25 pure columns of E6n23 or
2E6n23. `adjointE6Green(form, 3)` uses 27 columns in E6p3 order.
In both cases `values` includes the ordinary restrictions, with
cyclotomic coefficients. In characteristic three the three regular
columns u24, u25, u26 have `regular` equal to 0, 1, 2. The origin is
the unique real class and the step is the image of its representative
in the component group. The two cubic almost characters are supported
there. Above characteristic three they use the isolated $A_2^3$
[determinant mark](e6-adjoint-even.md#rational-comparisons).

On an involution in the adjoint quotient of the Levi closure the relevant
partitions on the long chain are as follows. All remaining $A_1$ factors
must be regular. The catalog supplies both signs, written `+` and `-`
at the end of the class label.

| Connected type | Levi closure | `involution.partition` | Positive mark                                                |
| -------------- | ------------ | ---------------------- | ------------------------------------------------------------ |
| $A_1^4$        | $D_4$        | `'2'`                  | Pure class `3311(11)`, including triality                    |
| $A_3 A_1^2$    | $D_5$        | `'4'`, `'22'`          | Pure class `5311(11)`, `331111(11)` respectively             |
| $A_5 A_1$      | $E_6$        | `'6'`, `'42'`, `'222'` | Even pure χ26 value, except odd at `'6'` in the twisted form |

Read `involution.pureLabel` in the indicated D group. The negative
mark uses `(2)` there. In E₆ use `involution.parity`, the parity of
χ26 on the unipotent part alone. Equivalently choose
`involution.sign` directly. The evaluator transports the torus of each
rational intersection before applying the linear twist. The optional
`{ projection: 'uniform' }` on adjoint expressions isolates the torus sum.

## Central forms

```ts
import { cubicE6Catalog } from 'tschevie';

const field = { form: 'split', characteristic: 'odd', qMod3: 1 } as const;
const S = cubicE6Catalog(field, 'simply-connected');
const row = S.characters.find(
  (r) =>
    r.domain.type === 'D4' && r.centralExponent === 1 && r.indices[0] === 2 && r.constituent === 0,
)!;
const column = S.classes.find(
  (c) =>
    c.projected.involution?.partition === '6' &&
    c.projected.involution.sign === 1 &&
    c.translation === 0 &&
    c.lift === 1,
)!;
const value = row.expression(column);
console.log(value.kind, value.terms.length);
```

```text
irreducible 1
```

Use `'simple'` for the image or `'regular'` for CE₆ or ²CE₆. The
[central congruences, cyclic coordinates and twists](e6-cubic-even.md#coordinates-and-central-phases)
are common to both characteristics. Here use `multiplicity` on the row
or class itself. For a split parent the indices `constituent` and
`translation` use the common diagonal action, starting with the fixed
origin of graph after inversion. The semisimple central lift is independent.

In the cubic branches the pure splitting slots are 7, 10, 19, 20, 21,
23 and 24. On $A_5 A_1$ use the three translations at 6 and 33 with
either $A_1$ partition. At 6,2 each quadratic sign has its **own**
three translations. On the dual $A_1^4$ with a cubic component the
three rotated labels must agree to split. The fourth label is independent.

## References and checks

The [odd-characteristic paper](https://github.com/darkl/TsChevie/tree/c16b15188bd5554a2c5391d3e1e753c66236b177/papers/exceptional/e6-odd)
gives the intrinsic sign, rational induction and cubic descent rules in
Sections 2–4. The pure principal checks compare complete coefficient
vectors against [GenericCharacterTables.jl](https://github.com/oscar-system/GenericCharacterTables.jl/tree/7b4e6e01d00786141c33dd44b4b195c7f937d322/data/Greenfunctions).
The twisted characteristic-three check uses the proved substitution
$q\mapsto -q$ on E6p3. The degree distributions are compared with
[Lübeck's lists](https://www.math.rwth-aachen.de/~Frank.Luebeck/chev/DegMult/index.html?LANG=en)
on all six adjoint branches and both cubic branches for the simple and
simply connected groups. Entry checks use the ordered regular triple,
mixed involution formulas and signed Fourier differences. These checks
cover selected entries. Recognizing a matrix or converting an external
table number requires the corresponding torus and rational class marks.
