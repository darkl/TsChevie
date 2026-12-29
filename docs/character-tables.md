# Supplied ordinary character tables

Use `ordinaryCharacterTable` when you have ordered class data and ordinary
irreducible character values of a finite group. The synchronous
`tschevie/characters` entry contains the table operations and exact arithmetic.
It loads no group or character catalogs. The package root exposes the same API.
For computation from a Cartan diagram, see [ordinary Weyl tables](weyl-characters.md).
For the action of a single element, see [cyclic restriction and eigenvalue
multiplicities](cyclic-restriction.md). For symmetric, exterior and other
polynomial representations, see [Schur functors](schur-functors.md).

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
Each target irreducible restricts with nonnegative integral multiplicities.
The checks include the trivial character even if its row is missing. If G
has a full row axis, Frobenius reciprocity gives every induced coefficient.
With partial target rows the validator also tests induced characters
directly. After subtracting the known constituents, a residual character
of degree D has integral squared norm at most D², and norm zero exactly
when D is zero.

A fusion can merge source classes. The total size of each fiber cannot
exceed the size of its target class. The validator checks element orders,
group and centralizer divisibility, and the power constraints below. For an
embedding certified on Weyl group generators see [word fusion](weyl-word-fusion.md).

## Searching for compatible maps

`possibleOrdinaryClassFusions(H, G, options)` returns the maps that pass
the table checks, in deterministic search order. Each result has the same
restriction and induction operations as a supplied fusion. Distinct
class labels stay distinct even if an automorphism exchanges them.

For example, take the Klein four group in S₄. No character rows are
required for this example. If exactly t of the three involutions map to
transpositions, induction of the trivial character has values
`[6, t, 2(3−t), 0, 0]` in the order below. Its squared norm
`6 − 3t + 3t²/4` must be integral. The surviving cases are the normal
Klein four group and the three ways to choose which involution is the
product of two disjoint transpositions.

```ts
import { ordinaryCharacterTable, possibleOrdinaryClassFusions } from 'tschevie/characters';

const H = ordinaryCharacterTable({
  order: 4,
  columns: [1, 2, 2, 2].map((order, j) => ({ label: 'v' + j, order, classSize: 1 })),
  rows: [],
});
const G = ordinaryCharacterTable({
  order: 24,
  columns: [
    { label: 'e', order: 1, classSize: 1 },
    { label: 't', order: 2, classSize: 6 },
    { label: 'd', order: 2, classSize: 3 },
    { label: 'c', order: 3, classSize: 8 },
    { label: 'q', order: 4, classSize: 6 },
  ],
  rows: [],
});
const all = possibleOrdinaryClassFusions(H, G);
console.log(all.complete, all.fusions.length, G.isComplete);
for (const f of all.fusions) {
  console.log(f.images.map((j) => G.column(j).label).join(''));
}
const first = possibleOrdinaryClassFusions(H, G, {
  partial: [undefined, 't', ['t', 'd'], undefined],
  maxResults: 1,
});
console.log(first.complete, first.limit);
```

```text
true 4 false
ettd
etdt
edtt
eddd
false maxResults
```

An optional `partial` array uses source column order. Each entry is a
target label or index, an array of allowed alternatives, or `undefined`
for a free choice. An empty list forbids every image at that position.
Invalid labels and malformed bounds throw. Contradictory but well-formed
constraints yield no candidates if the search finishes.

The search groups candidates by element order, propagates forced fiber
sizes and powers, then branches on the smallest remaining set in native
column order. When the source rows are complete, each target linear
character must restrict to one source linear character. This further
eliminates choices before the final exact branching checks.

| Option       |   Default | Meaning                                                                                  |
| ------------ | --------: | ---------------------------------------------------------------------------------------- |
| `maxNodes`   |    10,000 | Search states including the initial state and rejected states                            |
| `maxResults` |       128 | Compatible maps retained                                                                 |
| `maxWork`    | 1,000,000 | Logical work units reserved for domain scans, power and row comparisons and final checks |

Bounds accept nonnegative safe integers or bigints. The counters `nodes`
and `work` are bigints. Work is charged in batches after reading the input
constraints. A logical unit can involve exact field arithmetic, so wall
time depends on the fields. If a limit prevents further exploration,
`complete` is false and `limit` names that option. Every returned map has
passed validation. An empty interrupted result is inconclusive.
Each table shares its index of classes by element order across operations.
Reusing the index preserves the traversal order and charges the same
logical work for scanning the axes.

Search completeness concerns the specified table constraints. It is
independent of `H.isComplete` and `G.isComplete`, which refer to character
rows. Even a unique compatible map does not certify that an embedding
exists. With few supplied rows, different candidates can simply describe
different ways to label the missing data.

## Power maps and practical limits

An optional `powerMaps` entry such as `{ exponent: 2, images: [0, 0, 3, 2] }`
gives the entire square map for A₄ in the order above. Exponents reduce
modulo each element order. The table checks orders, centralizers, determined
compositions and integrality of the supplied Adams operations against the
supplied rows. Coprime powers permute the classes of each order and apply
the corresponding Galois substitution to each character value.

Even with no character rows, the cycle lengths of this permutation are
constrained. Suppose powering by k returns the class of g after r steps.
Write n for the order of g and s for the class size. Conjugation then
realizes the exponent kʳ on ⟨g⟩. Its order divides the order of
`N(⟨g⟩)/C(g)`, which divides s. Hence `k^(rs) ≡ 1 mod n`.
For instance, squaring on the nonidentity classes of C₅
requires a four-cycle. Two disjoint transpositions would force 4 ≡ 1
modulo 5. Both the table constructor and the prime search check this
condition. Classes whose order drops can feed into a cycle and are
excluded from its length.

`knownPower(c, k)` returns a supplied image, an elementary power (zero or
one modulo the element order), or the unique matching coprime image.
It returns `undefined` on ties and missing nonunit powers. `power` and
`powerMap` throw on undetermined entries. Use the separate
[prime power search](#searching-for-prime-power-maps) to test possible
completions without changing the table.

[`ordinaryCyclicRestriction`](cyclic-restriction.md) composes supplied
maps on one cyclic subgroup and uses Galois conjugation to recover the
restricted character. This can determine eigenvalue multiplicities even
when some class labels remain ambiguous. [Schur functors](schur-functors.md#partial-powers-and-replay)
use the same power traces and can give a character even when a missing
trace cancels from the result.

Fusion compares all exponents supplied on either table, inversion and
generators of the unit actions visible on the character values. All
classes above one target must send their known powers to the same class.
Where just one power is known, the opposite axis must allow a counterpart.
These tests use orders, centralizers, Galois conjugation for unit powers,
and scalar eigenvalues for linear characters or central classes. They
leave any remaining ambiguity unresolved.

For the unit check, write N for the least common multiple of source
element orders. A value represented in `Q(ζ_m)` at a class of order n
belongs to `Q(ζ_gcd(m,n))`. For each prime p appearing in these periods,
take the largest p-power r required by either table at orders dividing N.
If s is the prime-to-p part of N, the integers `1 + js` for `0 ≤ j < r`
run through every residue modulo r and act trivially at all other prime
powers of N. Retain units that enlarge the generated subgroup. The Chinese
remainder theorem gives generators for the joint action without factoring
the group order or enumerating the units of N.

The table stores a dense matrix of the supplied rows. Orthonormality costs
quadratic work in the row count per column. Power comparisons and branching
use the explicit axes. Cyclotomic arithmetic uses dense polynomials in the
represented fields and their common extensions. The group order alone never
triggers enumeration of group elements. Large tables or large combined
cyclotomic orders may be expensive.

## Searching for prime power maps

`possibleOrdinaryPowerMaps(T, p, options)` searches for the map sending
each class of g to the class of gᵖ, for **one prime exponent** p. Pass a
number or bigint in the positive safe integer range. The table supplies all
class orders and sizes and may have partial or empty character rows. The
optional `partial` array and the [three search limits](#searching-for-compatible-maps)
work as in fusion search, with both axes in T's original column order.

For C₅ without character values, squaring cycles the four nonidentity
elements. Any of the six oriented four-cycles is possible on these labels.

```ts
import { ordinaryCharacterTable, possibleOrdinaryPowerMaps } from 'tschevie/characters';

const T = ordinaryCharacterTable({
  order: 5,
  columns: ['e', 'a', 'b', 'c', 'd'].map((label, i) => ({
    label,
    order: i === 0 ? 1 : 5,
    classSize: 1,
  })),
  rows: [],
});
const all = possibleOrdinaryPowerMaps(T, 2);
console.log(all.status, all.maps.length);
console.log(all.entry('e').forced, all.entry('a').images.join(','));
const first = possibleOrdinaryPowerMaps(T, 2, { maxResults: 1 });
console.log(first.status, first.limit, first.entry('a').forced);
```

```text
ambiguous 6
0n 2,3,4
incomplete maxResults undefined
```

`maps` contains whole compatible assignments of zero-based bigint column
indices. Keep the assignments together. Combining images from different
assignments can violate the power law.

| Search status  | Meaning for `entry(c)`                                                                                  |
| -------------- | ------------------------------------------------------------------------------------------------------- |
| `unique`       | A single map survived. Every entry is `forced`.                                                         |
| `ambiguous`    | Several maps survived. An entry is `forced` exactly where they all agree, otherwise `ambiguous`.        |
| `inconsistent` | The search finished with no compatible map. There is no forced image.                                   |
| `incomplete`   | A limit interrupted the search. `images` lists only observed alternatives and `forced` stays undefined. |

A forced entry follows from the supplied hypotheses **if they describe
an actual group and its characters**. Even a unique assignment cannot
prove realization. A full map already supplied for p fixes the choices
and still undergoes the prime-specific checks. These stronger checks run
only on request. Searching neither installs a map nor completes other
unknown exponents simultaneously.

### Necessary conditions

- For an element of order n the image order is n/gcd(n,p). Its centralizer
  contains the original one. When p is coprime to n the centralizers
  coincide, the power permutes the n-classes, and Galois conjugation gives
  each value exactly. Otherwise the eigenvalue sum gives
  `χ(gᵖ) ≡ χ(g)ᵖ mod p` in the cyclotomic integers. The search uses this
  congruence in a common integral power basis. Linear characters and
  central classes also give exact scalar powers.
- The locus `χ(g) = χ(1)` is a normal subgroup. Powers preserve this
  kernel. No new element enters it when p is coprime to the quotient
  order, and every element enters it when the quotient has order p.
- A reduced exponent can be a product of smaller supplied exponents.
  The search compares such factorizations, propagates known p² images
  and commutation, and checks pairwise compositions of the proposed,
  supplied, inverse and visible unit actions wherever determined. It
  follows p-power iterates to the first repeated class and checks
  the [cycle lengths](#power-maps-and-practical-limits) of the unit actions.
- Each class of roots x contributes `|C(y)|/|C(x)|` solutions to xᵖ = y
  for a fixed y, by equivariance. If p divides |C(y)|, the total must be
  divisible by p. When p divides the order of y, multiplication by a
  power of y of order p acts freely on the roots. Otherwise division by
  the unique root in ⟨y⟩ identifies them with solutions of zᵖ = 1 in C(y).
  These count the fixed points of cyclic rotation on the |C(y)|^(p−1)
  tuples of length p with product one. On the center, powering is a
  homomorphism, so every nonempty fiber has the size of its kernel.
- Set ψ(g) = χ(gᵖ). The Adams operation ψ is a virtual character. On the
  p-fold tensor power, each nonidentity cyclic shift coupled with g has
  trace ψ(g). Projecting to the shift eigenspaces gives genuine characters
  `(χᵖ − ψ)/p` and `(χᵖ + (p−1)ψ)/p`, with pointwise powers of χ.
  The search checks their nonnegative integral multiplicities on known
  rows including the trivial character, and tests the residual degree
  and squared norm when rows are missing. For linear characters or p
  coprime to the group order, ψ itself is irreducible and the search
  tests it directly. Otherwise it reserves work for coefficient growth
  before forming χᵖ.

### References

The data and pairing conventions follow Chevie.jl's
[`CharTable`](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/Chars.jl#L1127-L1133),
[scalar product](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/Chars.jl#L1243-L1293)
and [induction table](https://github.com/darkl/Chevie.jl/blob/a0a6890387c924be4e12cf6857c9ede87456be10/src/Chars.jl#L1859-L1877).
The fusion search uses the table constraints described in GAP3
[`InitFusion`](https://github.com/jmichel7/gap3-jm/blob/64365f30757f5374c86511b377d7d98eb15c1e02/lib/ctmapcon.g#L337-L349),
[`FusionsAllowedByRestrictions`](https://github.com/jmichel7/gap3-jm/blob/64365f30757f5374c86511b377d7d98eb15c1e02/lib/ctmapcon.g#L2477-L2503)
and [`SubgroupFusions`](https://github.com/jmichel7/gap3-jm/blob/64365f30757f5374c86511b377d7d98eb15c1e02/lib/ctmapcon.g#L2750-L2793).
For prime powers see GAP3
[`Powermap`](https://github.com/jmichel7/gap3-jm/blob/64365f30757f5374c86511b377d7d98eb15c1e02/lib/ctmapcon.g#L1840-L1878),
[initial order and centralizer tests](https://github.com/jmichel7/gap3-jm/blob/64365f30757f5374c86511b377d7d98eb15c1e02/lib/ctmapcon.g#L1022-L1037),
[congruences](https://github.com/jmichel7/gap3-jm/blob/64365f30757f5374c86511b377d7d98eb15c1e02/lib/ctmapcon.g#L1210-L1224),
[kernels](https://github.com/jmichel7/gap3-jm/blob/64365f30757f5374c86511b377d7d98eb15c1e02/lib/ctmapcon.g#L1322-L1344),
[smaller powers](https://github.com/jmichel7/gap3-jm/blob/64365f30757f5374c86511b377d7d98eb15c1e02/lib/ctmapcon.g#L1428-L1441)
and [symmetrizations](https://github.com/jmichel7/gap3-jm/blob/64365f30757f5374c86511b377d7d98eb15c1e02/lib/ctmapcon.g#L1558-L1578).
The bounds, traversal order and partial-row checks here are specific to
TsChevie.

Regression tests also use the [ATLAS A₅ table in GAP3](https://github.com/jmichel7/gap3-jm/blob/64365f30757f5374c86511b377d7d98eb15c1e02/tbl/ctoalter.tbl#L2407-L2415),
preserving the two order-five columns and the ordering of the degree-three rows.
