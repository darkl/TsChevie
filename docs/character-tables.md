# Supplied ordinary character tables

Use `ordinaryCharacterTable` when you have ordered class data and ordinary
irreducible character values of a finite group. The synchronous
`tschevie/characters` entry contains the table operations and exact arithmetic.
It loads no group or character catalogs. The package root exposes the same API.
For computation from a Cartan diagram, see [ordinary Weyl tables](weyl-characters.md).

## Class and character axes

Supply every conjugacy class and any subset of the irreducible rows. Each
column has a label, element order, and either a class size or centralizer
order. Supplying both checks their product. Each row lists a value for every
column. The identity and the trivial character can appear in any positions.

Here the middle column is the identity of C₃. Let `z` be the primitive third
root with positive imaginary part. The two nontrivial rows are conjugate.

```ts
import { CyclotomicNumber as C, ordinaryCharacterTable } from 'tschevie/characters';

const z = C.rootOfUnity(3);
const T = ordinaryCharacterTable({
  name: 'C3',
  order: 3,
  columns: [
    { label: 'g²', order: 3, classSize: 1 },
    { label: '1', order: 1, centralizer: 3 },
    { label: 'g', order: 3, classSize: 1 },
  ],
  rows: [
    { label: 'lambda', values: [z.conjugate(), 1, z] },
    { label: 'one', values: [1, 1, 1] },
    { label: 'dual', values: [z, 1, z.conjugate()] },
  ],
});
const x = T.character('lambda');
console.log(T.identity, T.column('g').centralizer, T.row('dual').degree);
console.log(T.value('lambda', 'g').equals(z), T.power('g', -1));
console.log(x.scalarProduct(x.scale(z)).equals(z.conjugate()));
console.log(
  x
    .tensor(x)
    .decompose()
    .map((t) => t.label)
    .join(','),
);
```

```text
1n 3n 1n
true 0n
true
dual
```

`rows()` and `columns()` iterate immutable metadata in input order. Labels
are unique within each axis. Strings always select labels, including `'1'`.
Numeric positions start at zero. Indices, orders, sizes and degrees in the
metadata are `bigint`. Use safe integer numbers or bigints for integer input,
`Rational` for fractions and `CyclotomicNumber` for exact complex values.

Construction checks the class mass, unique identity, divisibilities, degrees,
algebraic integrality of character and central character values, membership
in the field of each element order, and orthonormality of the supplied rows.
`isComplete` means these rows span the supplied class axis. This is conditional
on the input. These tests cannot prove that a group realizes the data.

## Class functions and partial rows

`T.classFunction(values)` takes one value per column. Its degree is the
value at the identity. Combine functions on the same table object using
`add`, `sub`, `scale`, `tensor` (pointwise product) and `conjugate`.
The Hermitian scalar product is linear in the first argument.

$$
\langle f,h\rangle_G=\sum_{c} \frac{f(c)\overline{h(c)}}{|C_G(c)|}.
$$

`f.multiplicity(i)` is the exact coordinate against row `i`.
`f.coefficients()` lists the nonzero coordinates in row order, including
fractional or nonreal values. With partial rows this gives an orthogonal
projection. `f.decompose()` returns signed integral multiplicities only for
an exact expansion. It rejects a residual outside the supplied span by
comparing the norm with the sum of squared multiplicities.

## Restriction and induction

For an inclusion of H in G, give `ordinaryClassFusion(H, G, images)` one
target class label or index per source column. In A₄ the 3-cycles form
two distinct conjugacy classes. Sending the chosen generator of C₃ to
`3A` fixes which linear constituent appears in induction. The subgroup
table below supplies only one row.

```ts
import {
  CyclotomicNumber as C,
  ordinaryCharacterTable,
  ordinaryClassFusion,
} from 'tschevie/characters';

const z = C.rootOfUnity(3);
const H = ordinaryCharacterTable({
  order: 3,
  columns: [
    { label: 'e', order: 1, classSize: 1 },
    { label: 'g', order: 3, classSize: 1 },
    { label: 'g²', order: 3, classSize: 1 },
  ],
  rows: [{ label: 'lambda', values: [1, z, z.conjugate()] }],
});
const G = ordinaryCharacterTable({
  order: 12,
  columns: [
    { label: '1A', order: 1, classSize: 1 },
    { label: '2A', order: 2, classSize: 3 },
    { label: '3A', order: 3, classSize: 4 },
    { label: '3B', order: 3, classSize: 4 },
  ],
  rows: [
    { label: 'one', values: [1, 1, 1, 1] },
    { label: 'omega', values: [1, 1, z, z.conjugate()] },
    { label: 'bar', values: [1, 1, z.conjugate(), z] },
    { label: 'V', values: [3, -1, 0, 0] },
  ],
});
const F = ordinaryClassFusion(H, G, ['1A', '3A', '3B']);
const induced = F.induce(H.character('lambda'));
console.log(H.isComplete, G.isComplete, F.subgroupIndex);
console.log(
  induced
    .decompose()
    .map((term) => term.label)
    .join(' + '),
);
console.log(F.restrict(G.character('V')).multiplicity('lambda').toBigInt());
```

```text
false true 4n
omega + V
1n
```

Restriction pulls values back along the image list. Its adjoint at a
target class `d` sums over `F.preimages(d)`, including empty fibers.

$$
(\operatorname{Ind}_H^G f)(d)= |C_G(d)|\sum_{c\mapsto d}\frac{f(c)}{|C_H(c)|}.
$$

`F.inductionCoefficient(i, j)` uses source row `i` and target row `j`.
The map checks subgroup and centralizer divisibility, element orders, fiber
sizes, inversion and supplied powers where both images are determined,
and nonnegative integral restriction multiplicities against known rows.
A fusion can merge source classes. Passing these checks does not construct
or certify a group embedding. The caller supplies the inclusion and its
orientation. For certified Weyl embeddings see [word fusion](weyl-word-fusion.md).

## Power maps and practical limits

An optional `powerMaps` entry such as `{ exponent: 2, images: [0, 0, 3, 2] }`
gives the entire square map for A₄ in the order above. Exponents reduce
modulo each element order. The table checks orders, centralizers, determined
compositions and integrality of the supplied Adams operations against the
known rows. Coprime powers permute the classes of each order and apply
the corresponding Galois substitution to each character value.

`knownPower(c, k)` returns a supplied image, an elementary power (zero or
one modulo the element order), or the unique matching coprime image.
It returns `undefined` on ties and missing nonunit powers. `power` and
`powerMap` throw on undetermined entries. This interface does not search
for completions of partial power or fusion data.

The table stores a dense matrix of the supplied rows. Orthonormality costs
quadratic work in the row count per column. Power comparisons and branching
use the explicit axes. Cyclotomic arithmetic uses dense polynomials in the
represented fields and their common extensions. The group order alone never
triggers enumeration of group elements. Large tables or large combined
cyclotomic orders may be expensive.

The data and pairing conventions follow Chevie.jl's
[`CharTable`](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/Chars.jl#L1127-L1133),
[scalar product](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/Chars.jl#L1243-L1293)
and [induction table](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/Chars.jl#L1859-L1877).
Regression tests also use the [ATLAS A₅ table in GAP3](https://github.com/jmichel7/gap3-jm/blob/64365f30757f5374c86511b377d7d98eb15c1e02/tbl/ctoalter.tbl#L2407-L2415),
preserving the two order-five columns and the ordering of the degree-three rows.
