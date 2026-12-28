# Browser bundles and ordinary characters

For a group picker, import `tschevie/ordinary`. Calling
`ordinarySelectionGroups()` lists the supported group templates, field
conditions and sizes. It needs no character tables. Call
`loadOrdinaryCharacterSelector(group, options)` when the user chooses a
group. The promise resolves to the same synchronous selector used in the
[ordinary character guide](ordinary-selection.md). Group and field validation,
replay IDs, marks, paging and exact coefficients follow that guide.

## Open a family on demand

In a bundled application, keep ESM imports and enable code splitting.
Use a recent browser with BigInt, private class fields, dynamic import and
`structuredClone`. The loader takes a snapshot of the plain group data
before waiting for the module. A provider can reject a field or mark after
loading. Fetch failures also reject the promise.

```ts
import { ordinarySelectionGroups, loadOrdinaryCharacterSelector } from 'tschevie/ordinary';

const choice = ordinarySelectionGroups().find(({ group }) => group.kind === 'gl');
if (choice?.group.kind !== 'gl') {
  throw new Error('Missing GL template');
}

// In an application, call this part from the selection handler.
const gl = await loadOrdinaryCharacterSelector({ ...choice.group, dimension: 2 });
const pair = {
  characterId: gl.characters({ limit: 1 }).items[0].id,
  classId: gl.classes({ limit: 1 }).items[0].id,
};
const { value } = gl.expression(pair);
if (value.kind === 'generic') {
  console.log(value.terms.items.map((term) => term.phase.kind).join(', '));
}
const point = { fieldSize: 5, character: [0, 2], eigenvalues: { x1: 0, x2: '1/2' } };
console.log(gl.specialize(pair, point).a.coefficients.join(', '));
```

```text
eigenvalues, eigenvalues
2
```

The first GL₂ principal series has two ordered eigenvalue phases. On the
diagonal class with eigenvalues 1 and −1, the trivial and quadratic
characters of the split torus contribute 1 in each order over the field
of size 5. The call to `expression` works before choosing the field.

For determinant families, call `await loadOrdinaryTypeABranches(request)`
after resizing or changing the central presentation. Choose one of the
returned groups, including its new `fieldIndex`. This operation loads the
determinant code. An application that only displays group choices can use
`tschevie/ordinary/groups` without including any provider imports.

Use `tschevie/green` for Green tables, unipotent classes and unipotent
values, `tschevie/hecke/algebra` for arithmetic in the standard basis and
`tschevie/rootdata` for root data. The synchronous
`ordinaryCharacterSelector` on `tschevie` and `tschevie/unipotent`
continues to support all groups in one module graph. Loading it on the
same page as the picker can load all its providers immediately. Native
browsers follow static imports even if the page reads only one named export.

## Build without an application bundler

Run the following commands in a source checkout.

```sh
npm ci
npm run build:browser
```

The second command rebuilds the normal ESM and declarations in `dist/`
and writes a separate minified ES2022 build of `tschevie/ordinary` in
`browser-dist/`. Each build replaces this generated directory. Deploy
`picker.js` with its entire `chunks/` directory and the accompanying
`LICENSE`, `LICENSES/` and `NOTICE`. Retain the relative paths and serve
JavaScript with a module-compatible MIME type over HTTP or HTTPS. For a
deployment under `/vendor/tschevie/`, place the following import map
before the first module script. The example above then uses the same
specifier in a browser.

```html
<script type="importmap">
  {
    "imports": {
      "tschevie/ordinary": "/vendor/tschevie/picker.js"
    }
  }
</script>
```

A direct import of `/vendor/tschevie/picker.js` also works. Keep cached
entry files and their referenced chunks available together during updates.
The hashed chunks can be cached across selections. Avoid preloading the
whole directory. The npm package includes the source, ESM, declarations
and documentation, with no second copy of the browser build.

## Measure transfer costs

`npm run build:browser` prints the initial and additional byte counts and
writes `browser-dist/sizes.json`. The `initial` entry includes every
static dependency of `picker.js`. Each `lazy` row includes the selected
provider and its static dependencies after subtracting the initial set.
The `chunks` map gives individual file sizes. To price two selections,
take the union of their file lists with the initial list, counting each
file once. Compressed sizes are estimates per JavaScript response using
gzip level 9 and Brotli quality 9. They exclude HTTP headers and depend
on the compressor and bundler versions.

The following cold loads include the picker. The measurements use the
installed package, esbuild 0.28.2, ESM, ES2022, minification and tree
shaking. Each row starts with an empty browser cache.

| Selection          | JS requests |   Bytes |    gzip |  Brotli |
| ------------------ | ----------: | ------: | ------: | ------: |
| Picker only        |           2 |  15,970 |   5,494 |   5,270 |
| Orthogonal plane   |           8 |  57,236 |  19,268 |  18,442 |
| Suzuki             |          12 |  69,871 |  24,607 |  23,494 |
| Rational torus     |          12 |  74,511 |  26,217 |  25,066 |
| GL or GU           |          19 | 135,755 |  49,334 |  47,241 |
| Ree F₄             |          18 | 153,997 |  51,858 |  49,738 |
| Determinant family |          27 | 191,859 |  71,840 |  69,128 |
| E₈                 |          33 | 432,035 | 145,778 | 138,999 |
| Spin               |          47 | 966,324 | 323,426 | 305,961 |

The split points separate ordinary group providers. A selector still
loads the mathematics needed for its whole family. Several families
share a general Green or unipotent-character dispatcher, which includes
additional lower-level tables. Spin restrictions also reuse orthogonal
and reciprocal selectors. Switching between related groups can reuse
many files. Opening every provider eventually costs more than a single
synchronous bundle.

After `npm run build`, run `npm run test:bundle` for installed-package size
limits and import checks. Use `npm run test:browser:bundle` for a separate
[Chromium check](testing.md#packed-browser-check) of actual module requests,
exact GL₂ and torus values, and cache reuse.
