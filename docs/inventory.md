# Initial inventory

The initial public checkout contained only its MIT LICENSE; it had no package,
public entry point, tests, CI, or runtime code.

The supplied legacy port was inventoried without modification:

| Area                          | Runtime modules | Test files | TypeScript lines including tests |
| ----------------------------- | --------------: | ---------: | -------------------------------: |
| Algebra and combinatorics     |               8 |          3 |                            4,603 |
| Reflection groups             |              12 |          8 |                           11,017 |
| Characters and Hecke algebras |              13 |         13 |                           20,096 |
| Kazhdan–Lusztig theory        |               1 |          1 |                            1,446 |
| Unipotent theory              |              38 |         94 |                           93,886 |
| Arithmetic dispatch           |               1 |          0 |             separate root module |

There are 107 JSON fixtures beneath these areas, plus root-level JSON files.
The reference has a Vitest 4 lockfile but no root license, TypeScript build,
export map, or installed-package tests. Some tests exercise a copied UI helper.

Baseline execution uses an isolated copy, Node 24.22.3, the existing lockfile,
and `npm test -- --run --maxWorkers=2 --reporter=dot`. Nothing is installed,
written, formatted, committed, or pushed in the reference checkout.

Root datum behavior in the reference is incomplete and is not the specification.
Chevie.jl is the primary specification for the new root datum implementation.
The baseline result and milestone coverage are recorded in [coverage.md](coverage.md).
