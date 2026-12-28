# Ordinary characters of E₇ in characteristic two

For $q=2^f$, choose `qMod3: 2` when $f$ is odd and `qMod3: 1` when $f$
is even. This fixes the return on the cubic components. The field
size can stay symbolic throughout the calculation.

```ts
import { evenE7Catalog } from 'tschevie';

const g = evenE7Catalog({ qMod3: 2 });
const row = g.characters.find((r) => r.domain.type === 'E7' && r.label === 'χ72')!;
const column = g.classes.find((c) => c.domain.type === 'A2+A5' && c.label === '3,6@1')!;
const value = row.expression(column);
const polynomial = value.polynomialValue(2);
const entry = value.specialize(2); // 3 + 8ζ₃
console.log(polynomial.toCanonical(3), entry.a.toString());
```

```text
[ [ 0, [ '1/3', '0' ] ], [ 6, [ '1/3', '1' ] ] ] Cyclotomic(3; 3, 8)
```

On this branch the three regular marks of this centralizer have values
$(q^3(2\omega^j-\omega^{-j})+1)/3$, with
$\omega=\exp(2\pi i/3)$ and $j=0,1,2$.
The value at two above is the middle one. For marks with free torus
parameters, pass the **character tuple first** and the class tuple second.

## Choosing the parameters

The [ordinary selector](ordinary-selection.md#exceptional-torus-parameters)
offers all four central forms. The centre of simply connected E₇ is
$\mu_2$. In characteristic two its group of rational points is trivial
and its first flat cohomology is $\mathbb F_q^\times/(\mathbb F_q^\times)^2=1$.
Thus the simple image has the same points, and the regular group
$(E_{7,\mathrm{sc}}\times\mathbb G_m)/\mu_2$ on rational points
is the direct product with $\mathbb F_q^\times$. In this convention
use the scalar itself on the product before taking the quotient.
Multiply row and class multiplicities and centralizer orders by
$q-1$, leave degrees unchanged, and add $kj/(q-1)$ turns to each
phase. Here $k,j$ are the last character and class digits.
The regular unipotent value of $\chi_{76}$ at the positive Lang
generator, $-i q^{7/2}$ in the order of Hetz §5.11, acquires
exactly this scalar character.

The default `isogeny` is `'adjoint'`. Use `'simply-connected'` for the
other lattice. The central isogeny gives a bijection on points in
characteristic two. It exchanges the roles of the two integral lattices
in the pairing. Select both labels from the same catalog.

- `semisimple` and `series` each contain 356 families. Inspect the
  embedded `centralizer`, its `simpleRootIndices` and its normalized `F`.
  Use `id` to distinguish frames of the same geometric `type`.
- `classes` adds the unipotent marks and gives `classSize` and
  `centralizerOrder`. `characters` adds the local character labels
  and gives `degree`. Each entry represents `domain.multiplicity`
  classes or rows. A family may be empty at a small field size.
- Each `domain.charts` entry gives a column in turns. Multiply
  `numerator` by $(1,k)^t$ and divide by `denominator`. The tuple $k$
  has length `domain.dimension`, modulo the columns of `relations`.
  Every root in `exclusions` must evaluate nonintegrally. The matrices
  in `actions()` identify equivalent point columns modulo the lattice
  and can exchange charts.
- Set `characterChart` and `classChart` independently in the second
  argument of `expression`. Both default to zero. The call
  `domain.point(q, k, chart)` checks the field and the open conditions.
  The two evaluation methods check these conditions even on a zero sum.

## Rational marks

Unipotent rows use the split CHEVIE order, χ1 through χ76. The pure
classes in `evenE7Green().marks` follow Lübeck's column order. Outside
the signed fibres the origins are split. For a symmetric group of
degree three, the order is identity, transposition, three-cycle.

The suffix `yN@j` gives the Mizuno origin $y_N$ and the positive
Lang exponent for $h^{-1}F(h)$. On the regular fibre use `E7:y1@0`
through `E7:y1@3` in powers of the component of $y_1$. With positive
$\sqrt q$ and $i=\exp(2\pi i/4)$, χ76 on the second mark is
$-i q^{7/2}$. On each of the nine other signed fibres the two
marks have opposite D₄ contributions.

A proper centralizer uses one label per Frobenius cycle, in the
order of the first components. The integer arrays `indices` and
`columns` start at zero. Type A labels are partitions, type D uses
the [classical Green labels](green-values.md), and E₆ uses the
[common split and twisted order](e6-adjoint-even.md), including the
ordered final pair. The two degenerate D labels remain distinct.

On $A_2^3$ with every factor regular, and $A_2 A_5$ with partitions
$(3,6)$ or $(3,33)$, the suffix `@j` records the additional `cubic`
mark. Use the unique inverse-stable class as origin and twist by the
$j$th power of the component of the semisimple part. This choice is
independent of `classChart`. Identifying an external generator or
matrix with these labels requires its rational comparison mark.

## Reading the expression

Each member of `value.terms` contributes its `coefficient` times

$$
\exp\!\left(2\pi i\,(1,k)^t N (1,l)/d\right),
$$

where $N$ and $d$ are `theta.numerator` and `theta.denominator` and
both tuples are augmented by a leading one. The iterable streams
large Weyl orbits. Sum repeated terms with multiplicity.
`polynomialValue(q, k, l)` evaluates only the phases.
`specialize(q, k, l)` also evaluates the powers of $q$.

The ordinary value includes all signed D₄ placements, the two cubic
pairs and the order-four regular pair. To inspect the torus contribution
alone use `row.expression(column, { projection: 'uniform' })`.
The six equal-order pairs of Weyl classes are distinguished by the
cycle structures of $w$ and $-w$ on the 126 roots.

## Sources and checks

The [characteristic-two paper](https://github.com/darkl/TsChevie/tree/b40baa127b67f4c8d04c6b2beef44861e58dda5e/papers/exceptional/e7-even)
gives the mark conventions, signed induction matrices, and formulas for
the proper centralizers. The implementation uses the Weyl words,
character labels and Springer correspondence in
[Chevie.jl](https://github.com/jmichel7/Chevie.jl/blob/main/src/tbl/weyle7.jl).
It computes the Green polynomials by factorization and the ordinary
values by torus induction and Fourier transformation.

The exact coefficient checks cover all 4,320 entries and 72 class
lengths of [GreenE7char2.g](https://www.math.rwth-aachen.de/~Frank.Luebeck/chev/Green/GreenE7char2.g),
and all 1,647 distinct degree polynomials with their summed
multiplicities in both of [Lübeck's even branches](https://www.math.rwth-aachen.de/~Frank.Luebeck/chev/DegMult/index.html?LANG=en#E7ad).
The ten signed rows have identity Gram matrix with symbolic class
weights. The [E₇(2) lists](https://www.math.rwth-aachen.de/~Frank.Luebeck/chev/E72.html?LANG=en)
check 531 degrees and 531 centralizer orders as separate multisets.
The mixed ordinary entry checks use specific signed, cubic and torus
formulas. The published lists give no entrywise ordinary table.
