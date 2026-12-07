// Generated from committed exact oracle structures; regenerate with scripts/generate-fixture-types.ts.
// Numeric coefficients remain in the oracle JSON files with their recorded MIT provenance.
import type { JsonSchema } from './JsonSchema.ts';
import type { OracleFixtureMap } from './OracleFixtureTypes.ts';
const schema0: JsonSchema = { kind: 'number' };
const schema1: JsonSchema = { kind: 'array', element: schema0 };
const schema2: JsonSchema = { kind: 'array', element: schema1 };
const schema3: JsonSchema = { kind: 'string' };
const schema4: JsonSchema = { kind: 'tuple', elements: [schema0, schema3, schema3] };
const schema5: JsonSchema = { kind: 'array', element: schema4 };
const schema6: JsonSchema = { kind: 'array', element: schema5 };
const schema7: JsonSchema = { kind: 'array', element: schema3 };
const schema8: JsonSchema = { kind: 'boolean' };
const schema9: JsonSchema = { kind: 'literal', value: 'spin' };
const schema10: JsonSchema = { kind: 'literal', value: 'sp' };
const schema11: JsonSchema = { kind: 'literal', value: 'psp' };
const schema12: JsonSchema = { kind: 'literal', value: 'csp' };
const schema13: JsonSchema = {
  kind: 'union',
  alternatives: [schema9, schema10, schema11, schema12],
};
const schema14: JsonSchema = { kind: 'array', element: schema7 };
const schema15: JsonSchema = {
  kind: 'record',
  fields: {
    componentCharacterNames: { optional: false, schema: schema7 },
    componentCharacters: { optional: false, schema: schema14 },
    componentClassNames: { optional: false, schema: schema7 },
    componentGroupOrder: { optional: false, schema: schema0 },
    dimBu: { optional: false, schema: schema0 },
    dimension: { optional: false, schema: schema0 },
    epsilonZeroParts: { optional: false, schema: schema1 },
    name: { optional: false, schema: schema3 },
    partition: { optional: false, schema: schema1 },
    weights: { optional: false, schema: schema7 },
  },
};
const schema16: JsonSchema = { kind: 'array', element: schema15 };
const schema17: JsonSchema = { kind: 'array', element: schema6 };
const schema18: JsonSchema = { kind: 'tuple', elements: [schema0, schema0] };
const schema19: JsonSchema = { kind: 'array', element: schema18 };
const schema20: JsonSchema = {
  kind: 'record',
  fields: {
    exponent: { optional: false, schema: schema0 },
    order: { optional: false, schema: schema0 },
  },
};
const schema21: JsonSchema = { kind: 'array', element: schema20 };
const schema22: JsonSchema = { kind: 'null' };
const schema23: JsonSchema = { kind: 'union', alternatives: [schema0, schema22] };
const schema24: JsonSchema = {
  kind: 'record',
  fields: {
    L: { optional: false, schema: schema17 },
    blocks: { optional: false, schema: schema2 },
    centralCharacter: { optional: false, schema: schema21 },
    columnNames: { optional: false, schema: schema7 },
    dimBu: { optional: false, schema: schema1 },
    harishChandraSeries: { optional: false, schema: schema23 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    omega: { optional: false, schema: schema17 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeRank: { optional: false, schema: schema0 },
    rowNames: { optional: false, schema: schema7 },
    scalar: { optional: false, schema: schema17 },
    series: { optional: false, schema: schema0 },
    sourceRelativeCartan: { optional: false, schema: schema2 },
    sourceRelativeFrame: { optional: false, schema: schema1 },
  },
};
const schema25: JsonSchema = { kind: 'array', element: schema24 };
const schema26: JsonSchema = {
  kind: 'record',
  fields: {
    centralizerOrders: { optional: false, schema: schema7 },
    classSizes: { optional: false, schema: schema7 },
    fieldSize: { optional: false, schema: schema0 },
    groupOrder: { optional: false, schema: schema3 },
  },
};
const schema27: JsonSchema = { kind: 'array', element: schema26 };
const schema28: JsonSchema = { kind: 'literal', value: 'spin-torus' };
const schema29: JsonSchema = { kind: 'literal', value: 'spin-torus-identity' };
const schema30: JsonSchema = { kind: 'literal', value: 'spin-torus-inverse' };
const schema31: JsonSchema = { kind: 'literal', value: 'spin-torus-shear' };
const schema32: JsonSchema = { kind: 'literal', value: 'sp-identity' };
const schema33: JsonSchema = { kind: 'literal', value: 'psp-identity' };
const schema34: JsonSchema = { kind: 'literal', value: 'csp-identity' };
const schema35: JsonSchema = { kind: 'literal', value: 'csp-inverse' };
const schema36: JsonSchema = {
  kind: 'union',
  alternatives: [schema28, schema29, schema30, schema31, schema32, schema33, schema34, schema35],
};
const schema37: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    characteristic: { optional: false, schema: schema0 },
    classSizes: { optional: false, schema: schema6 },
    closureCovers: { optional: false, schema: schema2 },
    columnNames: { optional: false, schema: schema7 },
    coset: { optional: false, schema: schema8 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema13 },
    fieldBranch: { optional: false, schema: schema0 },
    geometricClasses: { optional: false, schema: schema16 },
    green: { optional: false, schema: schema17 },
    greenRowNames: { optional: false, schema: schema7 },
    localGreen: { optional: false, schema: schema17 },
    localSystemNames: { optional: false, schema: schema7 },
    localSystems: { optional: false, schema: schema19 },
    localUnipotent: { optional: false, schema: schema17 },
    permutation: { optional: false, schema: schema1 },
    rationalClasses: { optional: false, schema: schema19 },
    rootRank: { optional: false, schema: schema0 },
    series: { optional: false, schema: schema25 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    specializations: { optional: false, schema: schema27 },
    unipotent: { optional: false, schema: schema17 },
    unipotentRowNames: { optional: false, schema: schema7 },
    variant: { optional: false, schema: schema36 },
  },
};
const schema38: JsonSchema = { kind: 'array', element: schema37 };
const schema39: JsonSchema = { kind: 'literal', value: 'chevie-exact-half-laurent-v1' };
const schema40: JsonSchema = { kind: 'literal', value: 'chevie-bc-extensions-v1' };
const schema41: JsonSchema = {
  kind: 'record',
  fields: {
    file: { optional: false, schema: schema3 },
    sha256: { optional: false, schema: schema3 },
  },
};
const schema42: JsonSchema = {
  kind: 'record',
  fields: {
    license: { optional: false, schema: schema3 },
    notice: { optional: false, schema: schema3 },
    patch: { optional: false, schema: schema41 },
    project: { optional: false, schema: schema3 },
    revision: { optional: false, schema: schema3 },
    url: { optional: false, schema: schema3 },
  },
};
const schema43: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema38 },
    coefficientBasis: { optional: false, schema: schema7 },
    conventions: { optional: false, schema: schema3 },
    fieldSizeRelation: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema39 },
    polynomialVariable: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema40 },
    source: { optional: false, schema: schema42 },
  },
};
const schema44: JsonSchema = { kind: 'union', alternatives: [schema5, schema3] };
const schema45: JsonSchema = { kind: 'array', element: schema44 };
const schema46: JsonSchema = { kind: 'literal', value: 'pso' };
const schema47: JsonSchema = { kind: 'union', alternatives: [schema46, schema11] };
const schema48: JsonSchema = { kind: 'array', element: schema45 };
const schema49: JsonSchema = { kind: 'union', alternatives: [schema1, schema0] };
const schema50: JsonSchema = { kind: 'array', element: schema49 };
const schema51: JsonSchema = { kind: 'array', element: schema50 };
const schema52: JsonSchema = { kind: 'array', element: schema51 };
const schema53: JsonSchema = { kind: 'array', element: schema52 };
const schema54: JsonSchema = { kind: 'array', element: schema2 };
const schema55: JsonSchema = {
  kind: 'record',
  fields: {
    classNames: { optional: false, schema: schema7 },
    classPartitions: { optional: false, schema: schema2 },
    classSizes: { optional: false, schema: schema45 },
    columnNames: { optional: false, schema: schema7 },
    componentGroupOrders: { optional: false, schema: schema1 },
    dimBu: { optional: false, schema: schema1 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema47 },
    fieldSize: { optional: false, schema: schema3 },
    green: { optional: false, schema: schema48 },
    greenRows: { optional: false, schema: schema0 },
    rationalClasses: { optional: false, schema: schema19 },
    torusBipartitions: { optional: false, schema: schema53 },
    unipotent: { optional: false, schema: schema48 },
    unipotentRows: { optional: false, schema: schema0 },
    unipotentSymbols: { optional: false, schema: schema54 },
  },
};
const schema56: JsonSchema = { kind: 'array', element: schema55 };
const schema57: JsonSchema = { kind: 'literal', value: 'Q' };
const schema58: JsonSchema = { kind: 'literal', value: 'chevie-exact-laurent-v1' };
const schema59: JsonSchema = {
  kind: 'record',
  fields: {
    license: { optional: false, schema: schema3 },
    notice: { optional: false, schema: schema3 },
    project: { optional: false, schema: schema3 },
    revision: { optional: false, schema: schema3 },
    url: { optional: false, schema: schema3 },
  },
};
const schema60: JsonSchema = {
  kind: 'record',
  fields: {
    basis: { optional: false, schema: schema7 },
    cases: { optional: false, schema: schema56 },
    coefficientDomain: { optional: false, schema: schema57 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialEncoding: { optional: false, schema: schema3 },
    relation: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema58 },
    source: { optional: false, schema: schema59 },
  },
};
const schema61: JsonSchema = { kind: 'union', alternatives: [schema46, schema11, schema12] };
const schema62: JsonSchema = {
  kind: 'record',
  fields: {
    classNames: { optional: false, schema: schema7 },
    classPartitions: { optional: false, schema: schema2 },
    classSizes: { optional: false, schema: schema45 },
    columnNames: { optional: false, schema: schema7 },
    componentGroupOrders: { optional: false, schema: schema1 },
    dimBu: { optional: false, schema: schema1 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema61 },
    fieldSize: { optional: false, schema: schema3 },
    green: { optional: false, schema: schema48 },
    greenRows: { optional: false, schema: schema0 },
    rationalClasses: { optional: false, schema: schema19 },
    torusBipartitions: { optional: false, schema: schema53 },
    unipotent: { optional: false, schema: schema48 },
    unipotentRows: { optional: false, schema: schema0 },
    unipotentSymbols: { optional: false, schema: schema54 },
  },
};
const schema63: JsonSchema = { kind: 'array', element: schema62 };
const schema64: JsonSchema = {
  kind: 'record',
  fields: {
    basis: { optional: false, schema: schema7 },
    cases: { optional: false, schema: schema63 },
    coefficientDomain: { optional: false, schema: schema57 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialEncoding: { optional: false, schema: schema3 },
    relation: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema58 },
    source: { optional: false, schema: schema59 },
  },
};
const schema65: JsonSchema = { kind: 'literal', value: 'sl' };
const schema66: JsonSchema = { kind: 'literal', value: 'pgl' };
const schema67: JsonSchema = { kind: 'literal', value: 'gl' };
const schema68: JsonSchema = { kind: 'literal', value: 'so' };
const schema69: JsonSchema = { kind: 'literal', value: 'gpin' };
const schema70: JsonSchema = { kind: 'literal', value: 'cso' };
const schema71: JsonSchema = { kind: 'literal', value: 'halfspin' };
const schema72: JsonSchema = {
  kind: 'union',
  alternatives: [
    schema10,
    schema11,
    schema12,
    schema65,
    schema66,
    schema67,
    schema46,
    schema68,
    schema9,
    schema69,
    schema70,
    schema71,
  ],
};
const schema73: JsonSchema = {
  kind: 'record',
  fields: {
    componentCharacterNames: { optional: false, schema: schema7 },
    componentCharacters: { optional: false, schema: schema2 },
    componentClassNames: { optional: false, schema: schema7 },
    dimBu: { optional: false, schema: schema0 },
    epsilonZeroParts: { optional: false, schema: schema1 },
    name: { optional: false, schema: schema3 },
    partition: { optional: false, schema: schema1 },
  },
};
const schema74: JsonSchema = { kind: 'array', element: schema73 };
const schema75: JsonSchema = { kind: 'union', alternatives: [schema22, schema0] };
const schema76: JsonSchema = { kind: 'array', element: schema75 };
const schema77: JsonSchema = { kind: 'union', alternatives: [schema0, schema1] };
const schema78: JsonSchema = { kind: 'array', element: schema77 };
const schema79: JsonSchema = { kind: 'array', element: schema78 };
const schema80: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema0 },
    classSizes: { optional: false, schema: schema7 },
    fieldSize: { optional: false, schema: schema3 },
    frobeniusPower: { optional: false, schema: schema0 },
    green: { optional: false, schema: schema14 },
    unipotent: { optional: false, schema: schema14 },
  },
};
const schema81: JsonSchema = { kind: 'array', element: schema80 };
const schema82: JsonSchema = {
  kind: 'record',
  fields: {
    almostCharacterRows: { optional: false, schema: schema1 },
    defect: { optional: false, schema: schema75 },
    hc: { optional: false, schema: schema0 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    relativeRank: { optional: false, schema: schema0 },
    scalars: { optional: false, schema: schema1 },
  },
};
const schema83: JsonSchema = { kind: 'array', element: schema82 };
const schema84: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema0 },
    classSizes: { optional: false, schema: schema6 },
    columnNames: { optional: false, schema: schema7 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema72 },
    geometricClasses: { optional: false, schema: schema74 },
    green: { optional: false, schema: schema17 },
    greenRowNames: { optional: false, schema: schema7 },
    localGreen: { optional: false, schema: schema17 },
    localSystemNames: { optional: false, schema: schema7 },
    localSystems: { optional: false, schema: schema19 },
    localUnipotent: { optional: false, schema: schema17 },
    rank: { optional: false, schema: schema0 },
    rationalClasses: { optional: false, schema: schema19 },
    rootRank: { optional: false, schema: schema0 },
    rowDegeneracies: { optional: false, schema: schema76 },
    rowParameters: { optional: false, schema: schema79 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceGreenClassNames: { optional: false, schema: schema14 },
    sourceUnipotentNames: { optional: false, schema: schema7 },
    specializations: { optional: false, schema: schema81 },
    springerSeries: { optional: false, schema: schema83 },
    symbolDegeneracies: { optional: false, schema: schema76 },
    type: { optional: false, schema: schema3 },
    unipotent: { optional: false, schema: schema17 },
    unipotentPartitions: { optional: false, schema: schema2 },
    unipotentRowNames: { optional: false, schema: schema7 },
    unipotentSymbols: { optional: false, schema: schema54 },
  },
};
const schema85: JsonSchema = { kind: 'array', element: schema84 };
const schema86: JsonSchema = { kind: 'literal', value: 'D' };
const schema87: JsonSchema = {
  kind: 'record',
  fields: {
    actual: { optional: false, schema: schema3 },
    api: { optional: false, schema: schema3 },
    characteristic: { optional: false, schema: schema0 },
    difference: { optional: false, schema: schema3 },
    expected: { optional: false, schema: schema3 },
    family: { optional: false, schema: schema86 },
    fieldSize: { optional: false, schema: schema3 },
    observedEntry: { optional: false, schema: schema3 },
    observedForm: { optional: false, schema: schema3 },
    rank: { optional: false, schema: schema0 },
    reason: { optional: false, schema: schema3 },
    sourceScalarType: { optional: false, schema: schema3 },
  },
};
const schema88: JsonSchema = { kind: 'array', element: schema87 };
const schema89: JsonSchema = { kind: 'literal', value: 'chevie-classical-p2-values-v1' };
const schema90: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema85 },
    coefficientBasis: { optional: false, schema: schema7 },
    conventions: { optional: false, schema: schema3 },
    fieldSizeRelation: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    oracleLimitations: { optional: false, schema: schema88 },
    polynomialSchema: { optional: false, schema: schema39 },
    polynomialVariable: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema89 },
    source: { optional: false, schema: schema59 },
    status: { optional: false, schema: schema3 },
  },
};
const schema91: JsonSchema = {
  kind: 'record',
  fields: {
    componentCharacterNames: { optional: false, schema: schema7 },
    componentClassNames: { optional: false, schema: schema7 },
    componentGroupOrder: { optional: false, schema: schema0 },
    dimBu: { optional: false, schema: schema0 },
    dimension: { optional: false, schema: schema0 },
    epsilonZeroParts: { optional: true, schema: schema1 },
    name: { optional: false, schema: schema3 },
    partition: { optional: false, schema: schema1 },
  },
};
const schema92: JsonSchema = { kind: 'array', element: schema91 };
const schema93: JsonSchema = {
  kind: 'union',
  alternatives: [
    schema46,
    schema68,
    schema9,
    schema69,
    schema10,
    schema11,
    schema12,
    schema70,
    schema71,
  ],
};
const schema94: JsonSchema = {
  kind: 'record',
  fields: {
    centralCharacter: { optional: false, schema: schema21 },
    defect: { optional: false, schema: schema0 },
    harishChandraSeries: { optional: false, schema: schema23 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeRank: { optional: false, schema: schema0 },
  },
};
const schema95: JsonSchema = { kind: 'array', element: schema94 };
const schema96: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema0 },
    classes: { optional: false, schema: schema92 },
    closureCovers: { optional: false, schema: schema2 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema93 },
    fieldSize: { optional: false, schema: schema0 },
    rootRank: { optional: false, schema: schema0 },
    semisimpleRank: { optional: false, schema: schema0 },
    springerSeries: { optional: false, schema: schema95 },
  },
};
const schema97: JsonSchema = { kind: 'array', element: schema96 };
const schema98: JsonSchema = { kind: 'literal', value: 'chevie-classical-class-metadata-v1' };
const schema99: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema97 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema98 },
    source: { optional: false, schema: schema59 },
  },
};
const schema100: JsonSchema = {
  kind: 'union',
  alternatives: [schema46, schema68, schema9, schema70, schema69, schema71],
};
const schema101: JsonSchema = {
  kind: 'record',
  fields: {
    almostCharacterRows: { optional: false, schema: schema1 },
    defect: { optional: false, schema: schema0 },
    hc: { optional: false, schema: schema0 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    relativeRank: { optional: false, schema: schema0 },
    scalars: { optional: false, schema: schema1 },
  },
};
const schema102: JsonSchema = { kind: 'array', element: schema101 };
const schema103: JsonSchema = { kind: 'array', element: schema23 };
const schema104: JsonSchema = { kind: 'never' };
const schema105: JsonSchema = { kind: 'array', element: schema104 };
const schema106: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema0 },
    classSizes: { optional: false, schema: schema6 },
    columnNames: { optional: false, schema: schema7 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema100 },
    geometricClasses: { optional: false, schema: schema74 },
    green: { optional: false, schema: schema17 },
    greenRowNames: { optional: false, schema: schema7 },
    localGreen: { optional: false, schema: schema17 },
    localSystemNames: { optional: false, schema: schema7 },
    localSystems: { optional: false, schema: schema19 },
    localUnipotent: { optional: false, schema: schema17 },
    rank: { optional: false, schema: schema0 },
    rationalClasses: { optional: false, schema: schema19 },
    rootRank: { optional: false, schema: schema0 },
    rowDegeneracies: { optional: false, schema: schema76 },
    rowParameters: { optional: false, schema: schema54 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceGreenClassNames: { optional: false, schema: schema14 },
    sourceUnipotentNames: { optional: false, schema: schema7 },
    specializations: { optional: false, schema: schema81 },
    springerSeries: { optional: false, schema: schema102 },
    symbolDegeneracies: { optional: false, schema: schema103 },
    type: { optional: false, schema: schema3 },
    unipotent: { optional: false, schema: schema17 },
    unipotentPartitions: { optional: false, schema: schema105 },
    unipotentRowNames: { optional: false, schema: schema7 },
    unipotentSymbols: { optional: false, schema: schema54 },
  },
};
const schema107: JsonSchema = { kind: 'array', element: schema106 };
const schema108: JsonSchema = {
  kind: 'record',
  fields: {
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema46 },
    sha256: { optional: false, schema: schema3 },
  },
};
const schema109: JsonSchema = { kind: 'array', element: schema108 };
const schema110: JsonSchema = {
  kind: 'record',
  fields: {
    column: { optional: false, schema: schema0 },
    difference: { optional: false, schema: schema3 },
    dimension: { optional: false, schema: schema0 },
    expected: { optional: false, schema: schema3 },
    family: { optional: false, schema: schema100 },
    fieldSize: { optional: false, schema: schema3 },
    iccBlocks: { optional: false, schema: schema0 },
    legacy: { optional: false, schema: schema3 },
    legacyReproduction: { optional: false, schema: schema3 },
    legacyScalarType: { optional: false, schema: schema3 },
    patched: { optional: false, schema: schema3 },
    patchedScalarType: { optional: false, schema: schema3 },
    reflectionDegrees: { optional: false, schema: schema1 },
    row: { optional: false, schema: schema0 },
  },
};
const schema111: JsonSchema = { kind: 'array', element: schema110 };
const schema112: JsonSchema = { kind: 'literal', value: 'chevie-split-d-eight-p2-v1' };
const schema113: JsonSchema = {
  kind: 'record',
  fields: {
    file: { optional: false, schema: schema3 },
    patchedSourceSha256: { optional: false, schema: schema3 },
    sha256: { optional: false, schema: schema3 },
  },
};
const schema114: JsonSchema = {
  kind: 'record',
  fields: {
    license: { optional: false, schema: schema3 },
    notice: { optional: false, schema: schema3 },
    patch: { optional: false, schema: schema113 },
    project: { optional: false, schema: schema3 },
    revision: { optional: false, schema: schema3 },
    url: { optional: false, schema: schema3 },
  },
};
const schema115: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema107 },
    coefficientBasis: { optional: false, schema: schema7 },
    controls: { optional: false, schema: schema109 },
    conventions: { optional: false, schema: schema3 },
    fieldSizeRelation: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema39 },
    polynomialVariable: { optional: false, schema: schema3 },
    regressions: { optional: false, schema: schema111 },
    schema: { optional: false, schema: schema112 },
    source: { optional: false, schema: schema114 },
    status: { optional: false, schema: schema3 },
  },
};
const schema116: JsonSchema = { kind: 'union', alternatives: [schema46, schema70] };
const schema117: JsonSchema = {
  kind: 'record',
  fields: {
    defect: { optional: false, schema: schema0 },
    localSystems: { optional: false, schema: schema19 },
    relativeRank: { optional: false, schema: schema0 },
  },
};
const schema118: JsonSchema = { kind: 'array', element: schema117 };
const schema119: JsonSchema = {
  kind: 'record',
  fields: {
    classNames: { optional: false, schema: schema7 },
    classPartitions: { optional: false, schema: schema2 },
    classSizes: { optional: false, schema: schema45 },
    columnNames: { optional: false, schema: schema7 },
    componentGroupOrders: { optional: false, schema: schema1 },
    dimBu: { optional: false, schema: schema1 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema116 },
    fieldSize: { optional: false, schema: schema3 },
    green: { optional: false, schema: schema48 },
    greenRows: { optional: false, schema: schema0 },
    rationalClasses: { optional: false, schema: schema19 },
    springerSeries: { optional: false, schema: schema118 },
    symbolDegeneracies: { optional: false, schema: schema103 },
    torusBipartitions: { optional: false, schema: schema54 },
    torusDegeneracies: { optional: false, schema: schema76 },
    unipotent: { optional: false, schema: schema48 },
    unipotentRows: { optional: false, schema: schema0 },
    unipotentSymbols: { optional: false, schema: schema54 },
  },
};
const schema120: JsonSchema = { kind: 'array', element: schema119 };
const schema121: JsonSchema = {
  kind: 'record',
  fields: {
    basis: { optional: false, schema: schema7 },
    cases: { optional: false, schema: schema120 },
    coefficientDomain: { optional: false, schema: schema57 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialEncoding: { optional: false, schema: schema3 },
    relation: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema58 },
    source: { optional: false, schema: schema59 },
  },
};
const schema122: JsonSchema = { kind: 'literal', value: 'so-' };
const schema123: JsonSchema = { kind: 'literal', value: 'pso-' };
const schema124: JsonSchema = { kind: 'literal', value: 'so-torus' };
const schema125: JsonSchema = { kind: 'literal', value: 'sp-reordered' };
const schema126: JsonSchema = { kind: 'literal', value: 'so-shear' };
const schema127: JsonSchema = {
  kind: 'union',
  alternatives: [
    schema10,
    schema11,
    schema12,
    schema68,
    schema46,
    schema122,
    schema123,
    schema32,
    schema35,
    schema124,
    schema125,
    schema126,
    schema9,
    schema71,
  ],
};
const schema128: JsonSchema = {
  kind: 'record',
  fields: {
    componentCharacterNames: { optional: false, schema: schema7 },
    componentClassNames: { optional: false, schema: schema7 },
    componentGroupOrder: { optional: false, schema: schema0 },
    dimBu: { optional: false, schema: schema0 },
    dimension: { optional: false, schema: schema0 },
    epsilonZeroParts: { optional: false, schema: schema1 },
    name: { optional: false, schema: schema3 },
    partition: { optional: false, schema: schema1 },
  },
};
const schema129: JsonSchema = { kind: 'array', element: schema128 };
const schema130: JsonSchema = {
  kind: 'record',
  fields: {
    centralCharacter: { optional: false, schema: schema21 },
    defect: { optional: false, schema: schema0 },
    harishChandraSeries: { optional: false, schema: schema23 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeFrobenius: { optional: true, schema: schema1 },
    relativeRank: { optional: false, schema: schema0 },
    sourceRelativeCartan: { optional: false, schema: schema2 },
    sourceRelativeFrame: { optional: false, schema: schema1 },
  },
};
const schema131: JsonSchema = { kind: 'array', element: schema130 };
const schema132: JsonSchema = {
  kind: 'record',
  fields: {
    classes: { optional: false, schema: schema129 },
    closureCovers: { optional: false, schema: schema2 },
    fieldSize: { optional: false, schema: schema0 },
    rationalClassCounts: { optional: false, schema: schema1 },
    rationalClassNames: { optional: false, schema: schema7 },
    rationalClasses: { optional: false, schema: schema19 },
    springerSeries: { optional: false, schema: schema131 },
  },
};
const schema133: JsonSchema = { kind: 'array', element: schema132 };
const schema134: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    characteristic: { optional: false, schema: schema0 },
    coset: { optional: false, schema: schema8 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema127 },
    fields: { optional: false, schema: schema133 },
    formal: { optional: false, schema: schema132 },
    rootRank: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
  },
};
const schema135: JsonSchema = { kind: 'array', element: schema134 };
const schema136: JsonSchema = { kind: 'literal', value: 'chevie-classical-fields-v1' };
const schema137: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema135 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema136 },
    source: { optional: false, schema: schema59 },
  },
};
const schema138: JsonSchema = { kind: 'union', alternatives: [schema10, schema11, schema12] };
const schema139: JsonSchema = {
  kind: 'record',
  fields: {
    componentCharacterNames: { optional: false, schema: schema7 },
    componentCharacters: { optional: false, schema: schema2 },
    componentClassNames: { optional: false, schema: schema7 },
    name: { optional: false, schema: schema3 },
    partition: { optional: false, schema: schema1 },
  },
};
const schema140: JsonSchema = { kind: 'array', element: schema139 };
const schema141: JsonSchema = {
  kind: 'record',
  fields: {
    a: { optional: false, schema: schema3 },
    b: { optional: false, schema: schema3 },
    radicand: { optional: false, schema: schema3 },
  },
};
const schema142: JsonSchema = { kind: 'array', element: schema141 };
const schema143: JsonSchema = { kind: 'array', element: schema142 };
const schema144: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema0 },
    classSizes: { optional: false, schema: schema7 },
    fieldSize: { optional: false, schema: schema3 },
    frobeniusPower: { optional: false, schema: schema0 },
    green: { optional: false, schema: schema143 },
    unipotent: { optional: false, schema: schema143 },
  },
};
const schema145: JsonSchema = { kind: 'array', element: schema144 };
const schema146: JsonSchema = {
  kind: 'record',
  fields: {
    hc: { optional: false, schema: schema0 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    relativeRank: { optional: false, schema: schema0 },
  },
};
const schema147: JsonSchema = { kind: 'array', element: schema146 };
const schema148: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema0 },
    classSizes: { optional: false, schema: schema6 },
    columnNames: { optional: false, schema: schema7 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema138 },
    geometricClasses: { optional: false, schema: schema140 },
    green: { optional: false, schema: schema17 },
    greenRowNames: { optional: false, schema: schema7 },
    localGreen: { optional: false, schema: schema17 },
    localSystemNames: { optional: false, schema: schema7 },
    localSystems: { optional: false, schema: schema19 },
    localUnipotent: { optional: false, schema: schema17 },
    rationalClasses: { optional: false, schema: schema19 },
    rootRank: { optional: false, schema: schema0 },
    rowBipartitions: { optional: false, schema: schema54 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceGreenClassNames: { optional: false, schema: schema14 },
    sourceUnipotentNames: { optional: false, schema: schema7 },
    specializations: { optional: false, schema: schema145 },
    springerSeries: { optional: false, schema: schema147 },
    unipotent: { optional: false, schema: schema17 },
    unipotentRowNames: { optional: false, schema: schema7 },
    unipotentSymbols: { optional: false, schema: schema54 },
  },
};
const schema149: JsonSchema = { kind: 'array', element: schema148 };
const schema150: JsonSchema = { kind: 'literal', value: 'chevie-symplectic-values-v1' };
const schema151: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema149 },
    coefficientBasis: { optional: false, schema: schema7 },
    conventions: { optional: false, schema: schema3 },
    fieldSizeRelation: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema39 },
    polynomialVariable: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema150 },
    source: { optional: false, schema: schema59 },
    status: { optional: false, schema: schema3 },
  },
};
const schema152: JsonSchema = { kind: 'tuple', elements: [schema0, schema7] };
const schema153: JsonSchema = { kind: 'array', element: schema152 };
const schema154: JsonSchema = { kind: 'array', element: schema153 };
const schema155: JsonSchema = {
  kind: 'record',
  fields: {
    degree: { optional: false, schema: schema0 },
    partition: { optional: false, schema: schema1 },
  },
};
const schema156: JsonSchema = { kind: 'array', element: schema155 };
const schema157: JsonSchema = {
  kind: 'record',
  fields: {
    centralizer: { optional: false, schema: schema153 },
    centralizerValues: { optional: false, schema: schema154 },
    classSize: { optional: false, schema: schema153 },
    leviFrobenius: { optional: false, schema: schema2 },
    leviSimpleRoots: { optional: false, schema: schema1 },
    multiplicity: { optional: false, schema: schema153 },
    parameter: { optional: false, schema: schema156 },
    restriction: { optional: false, schema: schema2 },
    twistWord: { optional: false, schema: schema1 },
    values: { optional: false, schema: schema154 },
  },
};
const schema158: JsonSchema = { kind: 'array', element: schema157 };
const schema159: JsonSchema = {
  kind: 'record',
  fields: {
    characterNames: { optional: false, schema: schema7 },
    characterPartitions: { optional: false, schema: schema2 },
    classes: { optional: false, schema: schema158 },
    completeTypes: { optional: false, schema: schema8 },
    decomposition: { optional: false, schema: schema2 },
    degrees: { optional: false, schema: schema154 },
    dimension: { optional: false, schema: schema0 },
    groupOrder: { optional: false, schema: schema153 },
    torusPartitions: { optional: false, schema: schema2 },
    torusWords: { optional: false, schema: schema2 },
  },
};
const schema160: JsonSchema = { kind: 'array', element: schema159 };
const schema161: JsonSchema = { kind: 'literal', value: 'chevie-deligne-lusztig-gl-v1' };
const schema162: JsonSchema = {
  kind: 'record',
  fields: {
    path: { optional: false, schema: schema3 },
    sha256: { optional: false, schema: schema3 },
  },
};
const schema163: JsonSchema = { kind: 'array', element: schema162 };
const schema164: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema160 },
    characterFormula: { optional: false, schema: schema3 },
    conventions: { optional: false, schema: schema3 },
    cyclotomicOrder: { optional: false, schema: schema0 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema39 },
    polynomialVariable: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema161 },
    source: { optional: false, schema: schema59 },
    sourceFiles: { optional: false, schema: schema163 },
    sourceOverlay: { optional: false, schema: schema162 },
  },
};
const schema165: JsonSchema = {
  kind: 'record',
  fields: {
    expandedWord: { optional: false, schema: schema1 },
    foldedWord: { optional: false, schema: schema1 },
    heckeClass: { optional: false, schema: schema0 },
    negative: { optional: false, schema: schema105 },
    positive: { optional: false, schema: schema5 },
    rationalClass: { optional: false, schema: schema0 },
  },
};
const schema166: JsonSchema = { kind: 'literal', value: 'spin-' };
const schema167: JsonSchema = { kind: 'literal', value: 'cso-' };
const schema168: JsonSchema = { kind: 'literal', value: 'gpin-' };
const schema169: JsonSchema = {
  kind: 'union',
  alternatives: [schema123, schema122, schema166, schema167, schema168],
};
const schema170: JsonSchema = {
  kind: 'record',
  fields: {
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema169 },
    frobenius: { optional: false, schema: schema2 },
    rootRank: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
  },
};
const schema171: JsonSchema = { kind: 'array', element: schema170 };
const schema172: JsonSchema = {
  kind: 'record',
  fields: {
    heckeClass: { optional: false, schema: schema0 },
    mask: { optional: false, schema: schema0 },
    polynomial: { optional: false, schema: schema5 },
    rationalClass: { optional: false, schema: schema0 },
    shiftedPolynomial: { optional: false, schema: schema5 },
    signs: { optional: false, schema: schema1 },
  },
};
const schema173: JsonSchema = { kind: 'array', element: schema172 };
const schema174: JsonSchema = {
  kind: 'record',
  fields: {
    canonicalRegularCell: { optional: false, schema: schema165 },
    characteristic: { optional: false, schema: schema0 },
    columnNames: { optional: false, schema: schema7 },
    controls: { optional: false, schema: schema171 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema123 },
    freeCoefficients: { optional: false, schema: schema14 },
    harishChandraCharacterNumbers: { optional: false, schema: schema1 },
    heckeCharacterParameters: { optional: false, schema: schema54 },
    heckeCharacters: { optional: false, schema: schema17 },
    heckeParameters: { optional: false, schema: schema1 },
    heckeWords: { optional: false, schema: schema2 },
    localNonuniform: { optional: false, schema: schema17 },
    localSystemNames: { optional: false, schema: schema7 },
    localSystems: { optional: false, schema: schema19 },
    localUniformUnipotent: { optional: false, schema: schema17 },
    localUnipotent: { optional: false, schema: schema17 },
    negativeWitnesses: { optional: false, schema: schema173 },
    nonuniform: { optional: false, schema: schema17 },
    nonuniformAlmostSymbols: { optional: false, schema: schema54 },
    nonuniformDecomposition: { optional: false, schema: schema14 },
    nonuniformIndices: { optional: false, schema: schema1 },
    nonuniformNames: { optional: false, schema: schema7 },
    ordinaryDecomposition: { optional: false, schema: schema14 },
    rank: { optional: false, schema: schema0 },
    rationalClasses: { optional: false, schema: schema19 },
    relativeCharacters: { optional: false, schema: schema14 },
    sourceErrors: { optional: false, schema: schema7 },
    uniformUnipotent: { optional: false, schema: schema17 },
    unipotent: { optional: false, schema: schema17 },
    unipotentRowNames: { optional: false, schema: schema7 },
    unipotentSymbols: { optional: false, schema: schema54 },
  },
};
const schema175: JsonSchema = { kind: 'array', element: schema174 };
const schema176: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema0 },
    classSizes: { optional: false, schema: schema7 },
    fieldSize: { optional: false, schema: schema3 },
    frobeniusPower: { optional: false, schema: schema0 },
    green: { optional: false, schema: schema143 },
    unipotentError: { optional: false, schema: schema3 },
  },
};
const schema177: JsonSchema = { kind: 'array', element: schema176 };
const schema178: JsonSchema = {
  kind: 'record',
  fields: {
    almostCharacterRows: { optional: false, schema: schema1 },
    hc: { optional: false, schema: schema0 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    relativeRank: { optional: false, schema: schema0 },
    scalars: { optional: false, schema: schema1 },
  },
};
const schema179: JsonSchema = { kind: 'array', element: schema178 };
const schema180: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema0 },
    classSizes: { optional: false, schema: schema6 },
    columnNames: { optional: false, schema: schema7 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema123 },
    frobenius: { optional: false, schema: schema2 },
    geometricClasses: { optional: false, schema: schema74 },
    green: { optional: false, schema: schema17 },
    greenRowNames: { optional: false, schema: schema7 },
    localGreen: { optional: false, schema: schema17 },
    localSystemNames: { optional: false, schema: schema7 },
    localSystems: { optional: false, schema: schema19 },
    rank: { optional: false, schema: schema0 },
    rationalClasses: { optional: false, schema: schema19 },
    rootRank: { optional: false, schema: schema0 },
    rowBipartitions: { optional: false, schema: schema54 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceGreenClassNames: { optional: false, schema: schema14 },
    sourceUnipotentNames: { optional: false, schema: schema7 },
    specializations: { optional: false, schema: schema177 },
    springerSeries: { optional: false, schema: schema179 },
    unipotentErrors: { optional: false, schema: schema7 },
    unipotentRowNames: { optional: false, schema: schema7 },
    unipotentSymbols: { optional: false, schema: schema54 },
  },
};
const schema181: JsonSchema = { kind: 'array', element: schema180 };
const schema182: JsonSchema = {
  kind: 'record',
  fields: {
    result: { optional: false, schema: schema3 },
    url: { optional: false, schema: schema3 },
  },
};
const schema183: JsonSchema = { kind: 'array', element: schema182 };
const schema184: JsonSchema = { kind: 'literal', value: 'chevie-even-twisted-d-higher-v1' };
const schema185: JsonSchema = {
  kind: 'record',
  fields: {
    almostSeries: { optional: false, schema: schema2 },
    almostSymbols: { optional: false, schema: schema54 },
    fourier: { optional: false, schema: schema14 },
    rank: { optional: false, schema: schema0 },
    symbols: { optional: false, schema: schema54 },
    weylCharacterParameters: { optional: false, schema: schema54 },
    weylCharacters: { optional: false, schema: schema14 },
    weylClassParameters: { optional: false, schema: schema54 },
    weylClassSizes: { optional: false, schema: schema7 },
  },
};
const schema186: JsonSchema = { kind: 'array', element: schema185 };
const schema187: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema175 },
    coefficientBasis: { optional: false, schema: schema7 },
    conventions: { optional: false, schema: schema3 },
    fieldSizeRelation: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    greenInputs: { optional: false, schema: schema181 },
    greenSource: { optional: false, schema: schema59 },
    mathematicalSources: { optional: false, schema: schema183 },
    polynomialSchema: { optional: false, schema: schema39 },
    polynomialVariable: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema184 },
    status: { optional: false, schema: schema3 },
    symbolInputs: { optional: false, schema: schema186 },
  },
};
const schema188: JsonSchema = { kind: 'literal', value: 'chevie-affine-sign-chain-v1' };
const schema189: JsonSchema = { kind: 'literal', value: -1 };
const schema190: JsonSchema = { kind: 'literal', value: 1 };
const schema191: JsonSchema = { kind: 'union', alternatives: [schema189, schema190] };
const schema192: JsonSchema = {
  kind: 'record',
  fields: {
    index: { optional: false, schema: schema0 },
    orientation: { optional: false, schema: schema191 },
    shiftedBound: { optional: false, schema: schema5 },
    tracePair: { optional: false, schema: schema0 },
  },
};
const schema193: JsonSchema = { kind: 'array', element: schema192 };
const schema194: JsonSchema = {
  kind: 'record',
  fields: {
    columns: { optional: false, schema: schema1 },
    heckeClass: { optional: false, schema: schema0 },
  },
};
const schema195: JsonSchema = { kind: 'array', element: schema194 };
const schema196: JsonSchema = {
  kind: 'record',
  fields: {
    anchor: { optional: false, schema: schema0 },
    kind: { optional: false, schema: schema188 },
    steps: { optional: false, schema: schema193 },
    tracePairs: { optional: false, schema: schema195 },
    width: { optional: false, schema: schema0 },
  },
};
const schema197: JsonSchema = {
  kind: 'record',
  fields: {
    canonicalRegularCell: { optional: false, schema: schema165 },
    characteristic: { optional: false, schema: schema0 },
    columnNames: { optional: false, schema: schema7 },
    comparisonCertificate: { optional: false, schema: schema196 },
    controls: { optional: false, schema: schema171 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema123 },
    freeCoefficients: { optional: false, schema: schema14 },
    harishChandraCharacterNumbers: { optional: false, schema: schema1 },
    heckeCharacterParameters: { optional: false, schema: schema54 },
    heckeCharacters: { optional: false, schema: schema17 },
    heckeParameters: { optional: false, schema: schema1 },
    heckeWords: { optional: false, schema: schema2 },
    localNonuniform: { optional: false, schema: schema17 },
    localSystemNames: { optional: false, schema: schema7 },
    localSystems: { optional: false, schema: schema19 },
    localUniformUnipotent: { optional: false, schema: schema17 },
    localUnipotent: { optional: false, schema: schema17 },
    nonuniform: { optional: false, schema: schema17 },
    nonuniformAlmostSymbols: { optional: false, schema: schema54 },
    nonuniformDecomposition: { optional: false, schema: schema14 },
    nonuniformIndices: { optional: false, schema: schema1 },
    nonuniformNames: { optional: false, schema: schema7 },
    ordinaryDecomposition: { optional: false, schema: schema14 },
    rank: { optional: false, schema: schema0 },
    rationalClasses: { optional: false, schema: schema19 },
    relativeCharacters: { optional: false, schema: schema14 },
    sourceErrors: { optional: false, schema: schema7 },
    uniformUnipotent: { optional: false, schema: schema17 },
    unipotent: { optional: false, schema: schema17 },
    unipotentRowNames: { optional: false, schema: schema7 },
    unipotentSymbols: { optional: false, schema: schema54 },
  },
};
const schema198: JsonSchema = { kind: 'array', element: schema197 };
const schema199: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema198 },
    certificateRelation: { optional: false, schema: schema3 },
    certificateVariable: { optional: false, schema: schema3 },
    coefficientBasis: { optional: false, schema: schema7 },
    conventions: { optional: false, schema: schema3 },
    fieldSizeRelation: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    greenInputs: { optional: false, schema: schema181 },
    greenSource: { optional: false, schema: schema59 },
    mathematicalSources: { optional: false, schema: schema183 },
    polynomialSchema: { optional: false, schema: schema39 },
    polynomialVariable: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema184 },
    status: { optional: false, schema: schema3 },
    symbolInputs: { optional: false, schema: schema105 },
  },
};
const schema200: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema0 },
    columnNames: { optional: false, schema: schema7 },
    controls: { optional: false, schema: schema171 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema123 },
    localNonuniform: { optional: false, schema: schema17 },
    localSystemNames: { optional: false, schema: schema7 },
    localSystems: { optional: false, schema: schema19 },
    localUnipotent: { optional: false, schema: schema17 },
    nonuniform: { optional: false, schema: schema17 },
    nonuniformDecomposition: { optional: false, schema: schema14 },
    nonuniformNames: { optional: false, schema: schema7 },
    ordinaryDecomposition: { optional: false, schema: schema14 },
    rank: { optional: false, schema: schema0 },
    rationalClasses: { optional: false, schema: schema19 },
    unipotent: { optional: false, schema: schema17 },
    unipotentRowNames: { optional: false, schema: schema7 },
    unipotentSymbols: { optional: false, schema: schema54 },
  },
};
const schema201: JsonSchema = { kind: 'array', element: schema200 };
const schema202: JsonSchema = {
  kind: 'record',
  fields: {
    authors: { optional: false, schema: schema3 },
    result: { optional: false, schema: schema3 },
    url: { optional: false, schema: schema3 },
  },
};
const schema203: JsonSchema = { kind: 'array', element: schema202 };
const schema204: JsonSchema = { kind: 'literal', value: 'chevie-even-twisted-d-reconstruction-v1' };
const schema205: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema201 },
    coefficientBasis: { optional: false, schema: schema7 },
    conventions: { optional: false, schema: schema3 },
    fieldSizeRelation: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    greenSource: { optional: false, schema: schema59 },
    mathematicalSources: { optional: false, schema: schema203 },
    polynomialSchema: { optional: false, schema: schema39 },
    polynomialVariable: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema204 },
    status: { optional: false, schema: schema3 },
  },
};
const schema206: JsonSchema = {
  kind: 'record',
  fields: {
    componentCharacterNames: { optional: false, schema: schema7 },
    componentClassNames: { optional: false, schema: schema7 },
    componentGroupCenterInvariantFactors: { optional: false, schema: schema1 },
    componentGroupInvariantFactors: { optional: true, schema: schema1 },
    componentGroupIsAbelian: { optional: false, schema: schema8 },
    componentGroupOrder: { optional: false, schema: schema0 },
    dimBu: { optional: false, schema: schema0 },
    dimension: { optional: false, schema: schema0 },
    name: { optional: false, schema: schema3 },
    partition: { optional: false, schema: schema1 },
  },
};
const schema207: JsonSchema = { kind: 'array', element: schema206 };
const schema208: JsonSchema = { kind: 'array', element: schema14 };
const schema209: JsonSchema = {
  kind: 'record',
  fields: {
    characters: { optional: false, schema: schema208 },
    classSizes: { optional: false, schema: schema1 },
    elementOrderCounts: { optional: false, schema: schema2 },
    generatorPowers: { optional: true, schema: schema1 },
    identityClass: { optional: false, schema: schema0 },
    trivialCharacter: { optional: false, schema: schema0 },
  },
};
const schema210: JsonSchema = { kind: 'array', element: schema209 };
const schema211: JsonSchema = {
  kind: 'record',
  fields: {
    centralCharacter: { optional: false, schema: schema105 },
    characterNames: { optional: false, schema: schema7 },
    defect: { optional: false, schema: schema0 },
    harishChandraSeries: { optional: false, schema: schema0 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeRank: { optional: false, schema: schema0 },
  },
};
const schema212: JsonSchema = { kind: 'array', element: schema211 };
const schema213: JsonSchema = {
  kind: 'record',
  fields: {
    closureCovers: { optional: false, schema: schema2 },
    rationalClassCounts: { optional: false, schema: schema1 },
    rationalClassNames: { optional: false, schema: schema7 },
    rationalClasses: { optional: false, schema: schema19 },
    springerSeries: { optional: false, schema: schema212 },
  },
};
const schema214: JsonSchema = {
  kind: 'record',
  fields: {
    fieldSize: { optional: false, schema: schema0 },
    metadata: { optional: false, schema: schema213 },
  },
};
const schema215: JsonSchema = { kind: 'array', element: schema214 };
const schema216: JsonSchema = { kind: 'union', alternatives: [schema1, schema22] };
const schema217: JsonSchema = { kind: 'array', element: schema216 };
const schema218: JsonSchema = {
  kind: 'record',
  fields: {
    carter: { optional: false, schema: schema3 },
    degree: { optional: false, schema: schema0 },
    kondo: { optional: false, schema: schema3 },
    simpleReflectionTraces: { optional: false, schema: schema7 },
  },
};
const schema219: JsonSchema = { kind: 'array', element: schema218 };
const schema220: JsonSchema = {
  kind: 'record',
  fields: {
    canonicalRoots: { optional: false, schema: schema1 },
    characteristic: { optional: false, schema: schema0 },
    classes: { optional: false, schema: schema207 },
    coefficientModulus: { optional: false, schema: schema7 },
    coefficientOrder: { optional: false, schema: schema0 },
    components: { optional: false, schema: schema210 },
    fields: { optional: false, schema: schema215 },
    frame: { optional: false, schema: schema3 },
    metadata: { optional: false, schema: schema213 },
    permutation: { optional: false, schema: schema1 },
    rootRank: { optional: false, schema: schema0 },
    semisimpleRank: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceClassNames: { optional: false, schema: schema7 },
    weightedDynkin: { optional: false, schema: schema217 },
    weylCharacters: { optional: false, schema: schema219 },
  },
};
const schema221: JsonSchema = { kind: 'array', element: schema220 };
const schema222: JsonSchema = {
  kind: 'record',
  fields: {
    check: { optional: false, schema: schema3 },
    title: { optional: false, schema: schema3 },
    url: { optional: false, schema: schema3 },
  },
};
const schema223: JsonSchema = { kind: 'array', element: schema222 };
const schema224: JsonSchema = { kind: 'literal', value: 'chevie-f4-bad-class-metadata-v1' };
const schema225: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema221 },
    coefficientBasis: { optional: false, schema: schema3 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    independentReferences: { optional: false, schema: schema223 },
    schema: { optional: false, schema: schema224 },
    source: { optional: false, schema: schema59 },
  },
};
const schema226: JsonSchema = {
  kind: 'record',
  fields: {
    characters: { optional: false, schema: schema208 },
    classSizes: { optional: false, schema: schema1 },
    identityClass: { optional: false, schema: schema0 },
    trivialCharacter: { optional: false, schema: schema0 },
  },
};
const schema227: JsonSchema = { kind: 'array', element: schema226 };
const schema228: JsonSchema = {
  kind: 'record',
  fields: {
    L: { optional: false, schema: schema14 },
    fieldSize: { optional: false, schema: schema0 },
    omega: { optional: false, schema: schema14 },
    scalar: { optional: false, schema: schema14 },
  },
};
const schema229: JsonSchema = { kind: 'array', element: schema228 };
const schema230: JsonSchema = {
  kind: 'record',
  fields: {
    L: { optional: false, schema: schema17 },
    blocks: { optional: false, schema: schema2 },
    centralCharacter: { optional: false, schema: schema105 },
    columnNames: { optional: false, schema: schema7 },
    dimBu: { optional: false, schema: schema1 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    omega: { optional: false, schema: schema17 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeRank: { optional: false, schema: schema0 },
    rowNames: { optional: false, schema: schema7 },
    scalar: { optional: false, schema: schema17 },
    series: { optional: false, schema: schema0 },
    specializations: { optional: false, schema: schema229 },
  },
};
const schema231: JsonSchema = { kind: 'array', element: schema230 };
const schema232: JsonSchema = {
  kind: 'record',
  fields: {
    classSizes: { optional: false, schema: schema7 },
    fieldSize: { optional: false, schema: schema0 },
    green: { optional: false, schema: schema208 },
  },
};
const schema233: JsonSchema = { kind: 'array', element: schema232 };
const schema234: JsonSchema = {
  kind: 'record',
  fields: {
    canonicalRoots: { optional: false, schema: schema1 },
    characteristic: { optional: false, schema: schema0 },
    classSizes: { optional: false, schema: schema6 },
    classes: { optional: false, schema: schema207 },
    coefficientModulus: { optional: false, schema: schema7 },
    coefficientOrder: { optional: false, schema: schema0 },
    columnNames: { optional: false, schema: schema7 },
    components: { optional: false, schema: schema227 },
    frame: { optional: false, schema: schema3 },
    green: { optional: false, schema: schema17 },
    icc: { optional: false, schema: schema231 },
    localGreen: { optional: false, schema: schema17 },
    localSystems: { optional: false, schema: schema19 },
    permutation: { optional: false, schema: schema1 },
    rationalClasses: { optional: false, schema: schema19 },
    rootRank: { optional: false, schema: schema0 },
    rowNames: { optional: false, schema: schema7 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    specializations: { optional: false, schema: schema233 },
    springerSeries: { optional: false, schema: schema212 },
  },
};
const schema235: JsonSchema = { kind: 'array', element: schema234 };
const schema236: JsonSchema = { kind: 'literal', value: 'chevie-exact-cyclotomic-laurent-v1' };
const schema237: JsonSchema = { kind: 'literal', value: 'chevie-f4-bad-green-icc-v1' };
const schema238: JsonSchema = {
  kind: 'record',
  fields: {
    path: { optional: false, schema: schema3 },
    sha256: { optional: false, schema: schema3 },
    uclSha256: { optional: false, schema: schema3 },
  },
};
const schema239: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema235 },
    coefficientBasis: { optional: false, schema: schema3 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema236 },
    schema: { optional: false, schema: schema237 },
    source: { optional: false, schema: schema59 },
    sourceOverlay: { optional: false, schema: schema238 },
  },
};
const schema240: JsonSchema = {
  kind: 'record',
  fields: {
    classSizes: { optional: false, schema: schema7 },
    fieldSize: { optional: false, schema: schema0 },
    localUnipotent: { optional: false, schema: schema208 },
    unipotent: { optional: false, schema: schema208 },
  },
};
const schema241: JsonSchema = { kind: 'array', element: schema240 };
const schema242: JsonSchema = {
  kind: 'record',
  fields: {
    canonicalRoots: { optional: false, schema: schema1 },
    characteristic: { optional: false, schema: schema0 },
    classSizes: { optional: false, schema: schema6 },
    classes: { optional: false, schema: schema207 },
    coefficientModulus: { optional: false, schema: schema7 },
    coefficientOrder: { optional: false, schema: schema0 },
    columnNames: { optional: false, schema: schema7 },
    components: { optional: false, schema: schema227 },
    frame: { optional: false, schema: schema3 },
    localSystems: { optional: false, schema: schema19 },
    localUnipotent: { optional: false, schema: schema17 },
    permutation: { optional: false, schema: schema1 },
    rationalClasses: { optional: false, schema: schema19 },
    regularComponentColumns: { optional: false, schema: schema1 },
    rootRank: { optional: false, schema: schema0 },
    rowNames: { optional: false, schema: schema7 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    specializations: { optional: false, schema: schema241 },
    springerAlmostCharacterRows: { optional: false, schema: schema2 },
    springerSeries: { optional: false, schema: schema212 },
    unipotent: { optional: false, schema: schema17 },
  },
};
const schema243: JsonSchema = { kind: 'array', element: schema242 };
const schema244: JsonSchema = { kind: 'literal', value: 'chevie-f4-bad-unipotent-values-v1' };
const schema245: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema243 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema236 },
    schema: { optional: false, schema: schema244 },
    source: { optional: false, schema: schema59 },
    sourceOverlay: { optional: false, schema: schema238 },
  },
};
const schema246: JsonSchema = {
  kind: 'record',
  fields: {
    characters: { optional: false, schema: schema14 },
    classSizes: { optional: false, schema: schema1 },
    identityClass: { optional: false, schema: schema0 },
    trivialCharacter: { optional: false, schema: schema0 },
  },
};
const schema247: JsonSchema = { kind: 'array', element: schema246 };
const schema248: JsonSchema = {
  kind: 'record',
  fields: {
    centralCharacter: { optional: false, schema: schema105 },
    characterNames: { optional: false, schema: schema7 },
    defect: { optional: false, schema: schema0 },
    harishChandraSeries: { optional: false, schema: schema0 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    relativeCartan: { optional: false, schema: schema1 },
    relativeRank: { optional: false, schema: schema0 },
  },
};
const schema249: JsonSchema = { kind: 'tuple', elements: [schema211, schema248] };
const schema250: JsonSchema = {
  kind: 'record',
  fields: {
    closureCovers: { optional: false, schema: schema2 },
    rationalClassCounts: { optional: false, schema: schema1 },
    rationalClassNames: { optional: false, schema: schema7 },
    rationalClasses: { optional: false, schema: schema19 },
    springerSeries: { optional: false, schema: schema249 },
  },
};
const schema251: JsonSchema = {
  kind: 'record',
  fields: {
    fieldSize: { optional: false, schema: schema0 },
    metadata: { optional: false, schema: schema250 },
  },
};
const schema252: JsonSchema = { kind: 'array', element: schema251 };
const schema253: JsonSchema = {
  kind: 'record',
  fields: {
    canonicalRoots: { optional: false, schema: schema1 },
    characteristic: { optional: false, schema: schema0 },
    classes: { optional: false, schema: schema207 },
    components: { optional: false, schema: schema247 },
    fields: { optional: false, schema: schema252 },
    frame: { optional: false, schema: schema3 },
    metadata: { optional: false, schema: schema250 },
    permutation: { optional: false, schema: schema1 },
    rootRank: { optional: false, schema: schema0 },
    semisimpleRank: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceClassNames: { optional: false, schema: schema7 },
    weightedDynkin: { optional: false, schema: schema2 },
    weylCharacters: { optional: false, schema: schema219 },
  },
};
const schema254: JsonSchema = { kind: 'array', element: schema253 };
const schema255: JsonSchema = { kind: 'literal', value: 'chevie-f4-class-metadata-v1' };
const schema256: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema254 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema255 },
    source: { optional: false, schema: schema59 },
  },
};
const schema257: JsonSchema = {
  kind: 'record',
  fields: {
    L: { optional: false, schema: schema17 },
    blocks: { optional: false, schema: schema2 },
    centralCharacter: { optional: false, schema: schema105 },
    columnNames: { optional: false, schema: schema7 },
    dimBu: { optional: false, schema: schema1 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    omega: { optional: false, schema: schema17 },
    relativeCartan: { optional: false, schema: schema1 },
    relativeRank: { optional: false, schema: schema0 },
    rowNames: { optional: false, schema: schema7 },
    scalar: { optional: false, schema: schema17 },
    series: { optional: false, schema: schema0 },
    specializations: { optional: false, schema: schema229 },
  },
};
const schema258: JsonSchema = { kind: 'tuple', elements: [schema230, schema257] };
const schema259: JsonSchema = {
  kind: 'record',
  fields: {
    classSizes: { optional: false, schema: schema7 },
    fieldSize: { optional: false, schema: schema0 },
    green: { optional: false, schema: schema14 },
  },
};
const schema260: JsonSchema = { kind: 'array', element: schema259 };
const schema261: JsonSchema = {
  kind: 'record',
  fields: {
    canonicalRoots: { optional: false, schema: schema1 },
    characteristic: { optional: false, schema: schema0 },
    classSizes: { optional: false, schema: schema6 },
    classes: { optional: false, schema: schema207 },
    columnNames: { optional: false, schema: schema7 },
    components: { optional: false, schema: schema247 },
    frame: { optional: false, schema: schema3 },
    green: { optional: false, schema: schema17 },
    icc: { optional: false, schema: schema258 },
    localGreen: { optional: false, schema: schema17 },
    localSystems: { optional: false, schema: schema19 },
    permutation: { optional: false, schema: schema1 },
    rationalClasses: { optional: false, schema: schema19 },
    rootRank: { optional: false, schema: schema0 },
    rowNames: { optional: false, schema: schema7 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    specializations: { optional: false, schema: schema260 },
    springerSeries: { optional: false, schema: schema249 },
  },
};
const schema262: JsonSchema = { kind: 'array', element: schema261 };
const schema263: JsonSchema = { kind: 'literal', value: 'chevie-f4-green-icc-v1' };
const schema264: JsonSchema = {
  kind: 'record',
  fields: {
    characterNames: { optional: false, schema: schema7 },
    characters: { optional: false, schema: schema14 },
    classNames: { optional: false, schema: schema7 },
    classSizes: { optional: false, schema: schema7 },
    determinantIndex: { optional: false, schema: schema0 },
    fakeDegrees: { optional: false, schema: schema6 },
    kondoNames: { optional: false, schema: schema7 },
    order: { optional: false, schema: schema3 },
  },
};
const schema265: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema262 },
    coefficientBasis: { optional: false, schema: schema7 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema58 },
    schema: { optional: false, schema: schema263 },
    source: { optional: false, schema: schema59 },
    sourceOverlay: { optional: false, schema: schema238 },
    weyl: { optional: false, schema: schema264 },
  },
};
const schema266: JsonSchema = {
  kind: 'record',
  fields: {
    characterIndices: { optional: false, schema: schema1 },
    cuspidalName: { optional: false, schema: schema3 },
    frobeniusEigenvalue: { optional: false, schema: schema20 },
    levi: { optional: false, schema: schema1 },
    parameterExponents: { optional: false, schema: schema105 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeRank: { optional: false, schema: schema0 },
  },
};
const schema267: JsonSchema = { kind: 'array', element: schema266 };
const schema268: JsonSchema = { kind: 'literal', value: 'harishChandra' };
const schema269: JsonSchema = {
  kind: 'record',
  fields: {
    cuspidalName: { optional: false, schema: schema3 },
    kind: { optional: false, schema: schema268 },
    relativeParameter: { optional: false, schema: schema1 },
  },
};
const schema270: JsonSchema = { kind: 'literal', value: 'harishChandraBipartition' };
const schema271: JsonSchema = {
  kind: 'record',
  fields: {
    cuspidalName: { optional: false, schema: schema3 },
    kind: { optional: false, schema: schema270 },
    relativeParameter: { optional: false, schema: schema2 },
  },
};
const schema272: JsonSchema = { kind: 'union', alternatives: [schema269, schema271] };
const schema273: JsonSchema = {
  kind: 'record',
  fields: {
    A: { optional: false, schema: schema0 },
    a: { optional: false, schema: schema0 },
    degree: { optional: false, schema: schema5 },
    fakeDegree: { optional: false, schema: schema5 },
    frobeniusEigenvalue: { optional: false, schema: schema20 },
    name: { optional: false, schema: schema3 },
    parameter: { optional: false, schema: schema272 },
  },
};
const schema274: JsonSchema = { kind: 'array', element: schema273 };
const schema275: JsonSchema = {
  kind: 'record',
  fields: {
    degrees: { optional: false, schema: schema7 },
    fieldSize: { optional: false, schema: schema0 },
  },
};
const schema276: JsonSchema = { kind: 'array', element: schema275 };
const schema277: JsonSchema = {
  kind: 'record',
  fields: { a: { optional: false, schema: schema3 }, b: { optional: false, schema: schema3 } },
};
const schema278: JsonSchema = { kind: 'array', element: schema277 };
const schema279: JsonSchema = { kind: 'array', element: schema278 };
const schema280: JsonSchema = {
  kind: 'record',
  fields: {
    characterIndices: { optional: false, schema: schema1 },
    cospecialCharacter: { optional: false, schema: schema0 },
    fourier: { optional: false, schema: schema279 },
    labels: { optional: false, schema: schema7 },
    name: { optional: false, schema: schema3 },
    specialCharacter: { optional: false, schema: schema0 },
  },
};
const schema281: JsonSchema = { kind: 'array', element: schema280 };
const schema282: JsonSchema = { kind: 'literal', value: 'F4' };
const schema283: JsonSchema = {
  kind: 'record',
  fields: {
    characterIndices: { optional: false, schema: schema1 },
    cuspidalName: { optional: false, schema: schema3 },
    frobeniusEigenvalue: { optional: false, schema: schema20 },
    levi: { optional: false, schema: schema1 },
    parameterExponents: { optional: false, schema: schema1 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeRank: { optional: false, schema: schema0 },
  },
};
const schema284: JsonSchema = { kind: 'array', element: schema283 };
const schema285: JsonSchema = {
  kind: 'record',
  fields: {
    almostHarishChandraSeries: { optional: false, schema: schema267 },
    canonicalRoots: { optional: false, schema: schema1 },
    characters: { optional: false, schema: schema274 },
    degreeSpecializations: { optional: false, schema: schema276 },
    families: { optional: false, schema: schema281 },
    family: { optional: false, schema: schema282 },
    frame: { optional: false, schema: schema3 },
    harishChandraSeries: { optional: false, schema: schema284 },
    parameters: { optional: false, schema: schema105 },
    permutation: { optional: false, schema: schema1 },
    rootRank: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceFamilyOrder: { optional: false, schema: schema2 },
  },
};
const schema286: JsonSchema = { kind: 'array', element: schema285 };
const schema287: JsonSchema = { kind: 'literal', value: 'chevie-f4-unipotent-v1' };
const schema288: JsonSchema = {
  kind: 'record',
  fields: {
    classSizes: { optional: false, schema: schema7 },
    fieldSize: { optional: false, schema: schema0 },
    localUnipotent: { optional: false, schema: schema14 },
    unipotent: { optional: false, schema: schema14 },
  },
};
const schema289: JsonSchema = { kind: 'array', element: schema288 };
const schema290: JsonSchema = {
  kind: 'record',
  fields: {
    canonicalRoots: { optional: false, schema: schema1 },
    characteristic: { optional: false, schema: schema0 },
    classSizes: { optional: false, schema: schema6 },
    classes: { optional: false, schema: schema207 },
    columnNames: { optional: false, schema: schema7 },
    components: { optional: false, schema: schema247 },
    frame: { optional: false, schema: schema3 },
    localSystems: { optional: false, schema: schema19 },
    localUnipotent: { optional: false, schema: schema17 },
    permutation: { optional: false, schema: schema1 },
    rationalClasses: { optional: false, schema: schema19 },
    rootRank: { optional: false, schema: schema0 },
    rowNames: { optional: false, schema: schema7 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    specializations: { optional: false, schema: schema289 },
    springerAlmostCharacterRows: { optional: false, schema: schema2 },
    springerSeries: { optional: false, schema: schema249 },
    unipotent: { optional: false, schema: schema17 },
  },
};
const schema291: JsonSchema = { kind: 'array', element: schema290 };
const schema292: JsonSchema = {
  kind: 'record',
  fields: {
    characters: { optional: false, schema: schema286 },
    coefficientBasis: { optional: false, schema: schema7 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema58 },
    schema: { optional: false, schema: schema287 },
    source: { optional: false, schema: schema59 },
    sourceOverlay: { optional: false, schema: schema238 },
    status: { optional: false, schema: schema3 },
    values: { optional: false, schema: schema291 },
  },
};
const schema293: JsonSchema = { kind: 'literal', value: true };
const schema294: JsonSchema = { kind: 'union', alternatives: [schema17, schema22] };
const schema295: JsonSchema = { kind: 'tuple', elements: [schema3, schema78] };
const schema296: JsonSchema = { kind: 'array', element: schema295 };
const schema297: JsonSchema = {
  kind: 'record',
  fields: {
    A: { optional: false, schema: schema0 },
    a: { optional: false, schema: schema0 },
    degree: { optional: false, schema: schema5 },
    fakeDegree: { optional: false, schema: schema5 },
    frobeniusEigenvalue: { optional: false, schema: schema20 },
    name: { optional: false, schema: schema3 },
    parameterTuple: { optional: false, schema: schema296 },
  },
};
const schema298: JsonSchema = { kind: 'array', element: schema297 };
const schema299: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    coset: { optional: false, schema: schema8 },
    degreeIndex: { optional: false, schema: schema5 },
    inducedDegrees: { optional: false, schema: schema6 },
    induction: { optional: false, schema: schema17 },
    leviCoroots: { optional: false, schema: schema2 },
    leviFrobenius: { optional: false, schema: schema2 },
    leviRoots: { optional: false, schema: schema2 },
    leviSimpleRoots: { optional: false, schema: schema1 },
    nativeLeviFrobenius: { optional: false, schema: schema2 },
    principalSourceIndices: { optional: false, schema: schema1 },
    principalTargetIndices: { optional: false, schema: schema1 },
    principalWeylInduction: { optional: false, schema: schema294 },
    rank: { optional: false, schema: schema0 },
    restriction: { optional: false, schema: schema17 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceCharacters: { optional: false, schema: schema298 },
    targetCharacters: { optional: false, schema: schema298 },
    twistWord: { optional: false, schema: schema105 },
    verifiedInduction: { optional: false, schema: schema17 },
  },
};
const schema300: JsonSchema = {
  kind: 'record',
  fields: {
    extensionDegree: { optional: false, schema: schema0 },
    reference: { optional: false, schema: schema299 },
    returnFrobenius: { optional: false, schema: schema2 },
    returnWord: { optional: false, schema: schema105 },
    rootCycle: { optional: false, schema: schema2 },
  },
};
const schema301: JsonSchema = { kind: 'array', element: schema300 };
const schema302: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    coset: { optional: false, schema: schema293 },
    degreeIndex: { optional: false, schema: schema5 },
    degreeIndexAtField: { optional: false, schema: schema3 },
    fieldSize: { optional: false, schema: schema0 },
    frame: { optional: false, schema: schema3 },
    inducedDegrees: { optional: false, schema: schema6 },
    induction: { optional: false, schema: schema17 },
    kind: { optional: false, schema: schema268 },
    leviCoroots: { optional: false, schema: schema2 },
    leviFrobenius: { optional: false, schema: schema2 },
    leviRoots: { optional: false, schema: schema2 },
    leviSimpleRoots: { optional: false, schema: schema1 },
    name: { optional: false, schema: schema3 },
    nativeLeviFrobenius: { optional: false, schema: schema2 },
    orbitData: { optional: false, schema: schema301 },
    principalSourceIndices: { optional: false, schema: schema105 },
    principalTargetIndices: { optional: false, schema: schema105 },
    principalWeylInduction: { optional: false, schema: schema22 },
    rank: { optional: false, schema: schema0 },
    restriction: { optional: false, schema: schema17 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceCharacters: { optional: false, schema: schema298 },
    sourceOrbitOrder: { optional: false, schema: schema1 },
    targetCharacters: { optional: false, schema: schema298 },
    targetDegreesAtField: { optional: false, schema: schema7 },
    targetOrbitOrder: { optional: false, schema: schema1 },
    twistWord: { optional: false, schema: schema105 },
    verifiedInduction: { optional: false, schema: schema17 },
  },
};
const schema303: JsonSchema = { kind: 'literal', value: 'lusztig' };
const schema304: JsonSchema = { kind: 'tuple', elements: [schema3, schema1] };
const schema305: JsonSchema = { kind: 'array', element: schema304 };
const schema306: JsonSchema = {
  kind: 'record',
  fields: {
    A: { optional: false, schema: schema0 },
    a: { optional: false, schema: schema0 },
    degree: { optional: false, schema: schema5 },
    fakeDegree: { optional: false, schema: schema5 },
    frobeniusEigenvalue: { optional: false, schema: schema20 },
    name: { optional: false, schema: schema3 },
    parameterTuple: { optional: false, schema: schema305 },
  },
};
const schema307: JsonSchema = { kind: 'array', element: schema306 };
const schema308: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    coset: { optional: false, schema: schema8 },
    degreeIndex: { optional: false, schema: schema5 },
    inducedDegrees: { optional: false, schema: schema6 },
    induction: { optional: false, schema: schema17 },
    leviCoroots: { optional: false, schema: schema2 },
    leviFrobenius: { optional: false, schema: schema2 },
    leviRoots: { optional: false, schema: schema2 },
    leviSimpleRoots: { optional: false, schema: schema1 },
    nativeLeviFrobenius: { optional: false, schema: schema2 },
    principalSourceIndices: { optional: false, schema: schema105 },
    principalTargetIndices: { optional: false, schema: schema105 },
    principalWeylInduction: { optional: false, schema: schema22 },
    rank: { optional: false, schema: schema0 },
    restriction: { optional: false, schema: schema17 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceCharacters: { optional: false, schema: schema307 },
    targetCharacters: { optional: false, schema: schema298 },
    twistWord: { optional: false, schema: schema1 },
    verifiedInduction: { optional: false, schema: schema17 },
  },
};
const schema309: JsonSchema = {
  kind: 'record',
  fields: {
    extensionDegree: { optional: false, schema: schema0 },
    reference: { optional: false, schema: schema308 },
    returnFrobenius: { optional: false, schema: schema2 },
    returnWord: { optional: false, schema: schema1 },
    rootCycle: { optional: false, schema: schema2 },
  },
};
const schema310: JsonSchema = { kind: 'array', element: schema309 };
const schema311: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    coset: { optional: false, schema: schema293 },
    degreeIndex: { optional: false, schema: schema5 },
    degreeIndexAtField: { optional: false, schema: schema3 },
    fieldSize: { optional: false, schema: schema0 },
    frame: { optional: false, schema: schema3 },
    inducedDegrees: { optional: false, schema: schema6 },
    induction: { optional: false, schema: schema17 },
    kind: { optional: false, schema: schema303 },
    leviCoroots: { optional: false, schema: schema2 },
    leviFrobenius: { optional: false, schema: schema2 },
    leviRoots: { optional: false, schema: schema2 },
    leviSimpleRoots: { optional: false, schema: schema1 },
    name: { optional: false, schema: schema3 },
    nativeLeviFrobenius: { optional: false, schema: schema2 },
    orbitData: { optional: false, schema: schema310 },
    principalSourceIndices: { optional: false, schema: schema105 },
    principalTargetIndices: { optional: false, schema: schema105 },
    principalWeylInduction: { optional: false, schema: schema22 },
    rank: { optional: false, schema: schema0 },
    restriction: { optional: false, schema: schema17 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceCharacters: { optional: false, schema: schema307 },
    sourceOrbitOrder: { optional: false, schema: schema1 },
    targetCharacters: { optional: false, schema: schema298 },
    targetDegreesAtField: { optional: false, schema: schema7 },
    targetOrbitOrder: { optional: false, schema: schema1 },
    twistWord: { optional: false, schema: schema1 },
    verifiedInduction: { optional: false, schema: schema17 },
  },
};
const schema312: JsonSchema = { kind: 'union', alternatives: [schema302, schema311] };
const schema313: JsonSchema = { kind: 'array', element: schema312 };
const schema314: JsonSchema = { kind: 'literal', value: 'chevie-factor-cycle-levi-v1' };
const schema315: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema313 },
    coefficientDomain: { optional: false, schema: schema57 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema58 },
    schema: { optional: false, schema: schema314 },
    source: { optional: false, schema: schema59 },
    sourceFiles: { optional: false, schema: schema163 },
  },
};
const schema316: JsonSchema = {
  kind: 'record',
  fields: {
    characterIndices: { optional: false, schema: schema1 },
    cuspidalName: { optional: false, schema: schema3 },
    frobeniusEigenvalue: { optional: false, schema: schema20 },
    levi: { optional: false, schema: schema1 },
    parameterExponents: { optional: false, schema: schema105 },
    relativeCartan: { optional: false, schema: schema208 },
    relativeRank: { optional: false, schema: schema0 },
  },
};
const schema317: JsonSchema = { kind: 'array', element: schema316 };
const schema318: JsonSchema = { kind: 'literal', value: 'partition' };
const schema319: JsonSchema = {
  kind: 'record',
  fields: {
    kind: { optional: false, schema: schema318 },
    parts: { optional: false, schema: schema1 },
  },
};
const schema320: JsonSchema = {
  kind: 'record',
  fields: {
    ATwice: { optional: false, schema: schema0 },
    aTwice: { optional: false, schema: schema0 },
    degree: { optional: false, schema: schema153 },
    fakeDegree: { optional: false, schema: schema153 },
    frobeniusEigenvalue: { optional: false, schema: schema20 },
    name: { optional: false, schema: schema3 },
    parameter: { optional: false, schema: schema319 },
  },
};
const schema321: JsonSchema = { kind: 'array', element: schema320 };
const schema322: JsonSchema = {
  kind: 'record',
  fields: {
    characterIndices: { optional: false, schema: schema1 },
    cospecialCharacter: { optional: false, schema: schema0 },
    fourier: { optional: false, schema: schema208 },
    labels: { optional: false, schema: schema7 },
    name: { optional: false, schema: schema3 },
    specialCharacter: { optional: false, schema: schema0 },
  },
};
const schema323: JsonSchema = { kind: 'array', element: schema322 };
const schema324: JsonSchema = {
  kind: 'record',
  fields: {
    characterIndices: { optional: false, schema: schema1 },
    cuspidalName: { optional: false, schema: schema3 },
    frobeniusEigenvalue: { optional: false, schema: schema20 },
    levi: { optional: false, schema: schema1 },
    parameterExponents: { optional: false, schema: schema1 },
    relativeCartan: { optional: false, schema: schema208 },
    relativeRank: { optional: false, schema: schema0 },
  },
};
const schema325: JsonSchema = { kind: 'array', element: schema324 };
const schema326: JsonSchema = {
  kind: 'record',
  fields: {
    almostHarishChandraSeries: { optional: false, schema: schema317 },
    characters: { optional: false, schema: schema321 },
    families: { optional: false, schema: schema323 },
    harishChandraSeries: { optional: false, schema: schema325 },
  },
};
const schema327: JsonSchema = {
  kind: 'record',
  fields: {
    characters: { optional: false, schema: schema208 },
    componentCharacterNames: { optional: false, schema: schema7 },
    componentClassNames: { optional: false, schema: schema7 },
    componentClassSizes: { optional: false, schema: schema1 },
    componentGroupOrder: { optional: false, schema: schema0 },
    dimBu: { optional: false, schema: schema0 },
    dimension: { optional: false, schema: schema0 },
    name: { optional: false, schema: schema3 },
    partition: { optional: false, schema: schema1 },
  },
};
const schema328: JsonSchema = { kind: 'array', element: schema327 };
const schema329: JsonSchema = { kind: 'array', element: schema154 };
const schema330: JsonSchema = { kind: 'literal', value: false };
const schema331: JsonSchema = {
  kind: 'record',
  fields: {
    L: { optional: false, schema: schema329 },
    dimBu: { optional: false, schema: schema1 },
    omega: { optional: false, schema: schema329 },
    scalar: { optional: false, schema: schema329 },
  },
};
const schema332: JsonSchema = {
  kind: 'record',
  fields: {
    centralCharacter: { optional: false, schema: schema21 },
    greenClassNames: { optional: false, schema: schema7 },
    greenWords: { optional: false, schema: schema2 },
    hc: { optional: false, schema: schema0 },
    icc: { optional: false, schema: schema331 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeRank: { optional: false, schema: schema0 },
  },
};
const schema333: JsonSchema = { kind: 'array', element: schema332 };
const schema334: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    catalog: { optional: false, schema: schema326 },
    classSizes: { optional: false, schema: schema154 },
    classes: { optional: false, schema: schema328 },
    closure: { optional: false, schema: schema2 },
    green: { optional: false, schema: schema329 },
    localGreen: { optional: false, schema: schema329 },
    localSystems: { optional: false, schema: schema19 },
    localUnipotent: { optional: false, schema: schema329 },
    rank: { optional: false, schema: schema0 },
    rationalClasses: { optional: false, schema: schema19 },
    ree: { optional: false, schema: schema330 },
    series: { optional: false, schema: schema333 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    unipotent: { optional: false, schema: schema329 },
  },
};
const schema335: JsonSchema = { kind: 'union', alternatives: [schema22, schema334] };
const schema336: JsonSchema = {
  kind: 'record',
  fields: {
    centralCharacter: { optional: false, schema: schema21 },
    localSystems: { optional: false, schema: schema19 },
  },
};
const schema337: JsonSchema = { kind: 'array', element: schema336 };
const schema338: JsonSchema = {
  kind: 'record',
  fields: {
    closure: { optional: false, schema: schema2 },
    componentOrders: { optional: false, schema: schema1 },
    dimBu: { optional: false, schema: schema1 },
    names: { optional: false, schema: schema7 },
    series: { optional: false, schema: schema337 },
  },
};
const schema339: JsonSchema = {
  kind: 'record',
  fields: {
    A: { optional: false, schema: schema1 },
    a: { optional: false, schema: schema1 },
    degrees: { optional: false, schema: schema154 },
    fakeDegrees: { optional: false, schema: schema154 },
    names: { optional: false, schema: schema7 },
    parameters: { optional: false, schema: schema54 },
    phases: { optional: false, schema: schema21 },
  },
};
const schema340: JsonSchema = { kind: 'array', element: schema208 };
const schema341: JsonSchema = {
  kind: 'record',
  fields: {
    L: { optional: false, schema: schema329 },
    centralCharacter: { optional: false, schema: schema21 },
    dimBu: { optional: false, schema: schema1 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    omega: { optional: false, schema: schema329 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeFrobenius: { optional: false, schema: schema1 },
    relativeRank: { optional: false, schema: schema0 },
    scalar: { optional: false, schema: schema329 },
  },
};
const schema342: JsonSchema = { kind: 'array', element: schema341 };
const schema343: JsonSchema = {
  kind: 'record',
  fields: {
    catalog: { optional: false, schema: schema339 },
    classNames: { optional: false, schema: schema7 },
    classSizes: { optional: false, schema: schema154 },
    componentCharacters: { optional: false, schema: schema340 },
    componentNames: { optional: false, schema: schema14 },
    green: { optional: false, schema: schema329 },
    greenWords: { optional: false, schema: schema54 },
    localGreen: { optional: false, schema: schema329 },
    localSystems: { optional: false, schema: schema19 },
    localUnipotent: { optional: false, schema: schema329 },
    rationalClasses: { optional: false, schema: schema19 },
    series: { optional: false, schema: schema342 },
    unipotent: { optional: false, schema: schema329 },
    zeroCentralSeries: { optional: false, schema: schema1 },
  },
};
const schema344: JsonSchema = {
  kind: 'record',
  fields: {
    characterIndices: { optional: false, schema: schema1 },
    cuspidalName: { optional: false, schema: schema3 },
    frobeniusEigenvalue: { optional: false, schema: schema20 },
    levi: { optional: false, schema: schema1 },
    parameterExponents: { optional: false, schema: schema1 },
    relativeCartan: { optional: false, schema: schema208 },
    relativeFrobenius: { optional: true, schema: schema1 },
    relativeRank: { optional: false, schema: schema0 },
  },
};
const schema345: JsonSchema = { kind: 'array', element: schema344 };
const schema346: JsonSchema = {
  kind: 'record',
  fields: {
    almostHarishChandraSeries: { optional: false, schema: schema345 },
    characters: { optional: false, schema: schema321 },
    families: { optional: false, schema: schema323 },
    harishChandraSeries: { optional: false, schema: schema325 },
  },
};
const schema347: JsonSchema = {
  kind: 'record',
  fields: {
    centralCharacter: { optional: false, schema: schema21 },
    greenClassNames: { optional: false, schema: schema7 },
    greenWords: { optional: false, schema: schema2 },
    hc: { optional: false, schema: schema0 },
    icc: { optional: false, schema: schema331 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeFrobenius: { optional: false, schema: schema1 },
    relativeRank: { optional: false, schema: schema0 },
  },
};
const schema348: JsonSchema = { kind: 'array', element: schema347 };
const schema349: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    catalog: { optional: false, schema: schema346 },
    classSizes: { optional: false, schema: schema154 },
    classes: { optional: false, schema: schema328 },
    closure: { optional: false, schema: schema2 },
    green: { optional: false, schema: schema329 },
    localGreen: { optional: false, schema: schema329 },
    localSystems: { optional: false, schema: schema19 },
    localUnipotent: { optional: false, schema: schema329 },
    rank: { optional: false, schema: schema0 },
    rationalClasses: { optional: false, schema: schema19 },
    ree: { optional: false, schema: schema330 },
    series: { optional: false, schema: schema348 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    unipotent: { optional: false, schema: schema329 },
  },
};
const schema350: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    characteristic: { optional: false, schema: schema0 },
    dimension: { optional: false, schema: schema0 },
    extensionDegree: { optional: false, schema: schema0 },
    fieldSize: { optional: false, schema: schema0 },
    fixedReference: { optional: false, schema: schema335 },
    geometric: { optional: false, schema: schema338 },
    name: { optional: false, schema: schema3 },
    native: { optional: false, schema: schema343 },
    rank: { optional: false, schema: schema0 },
    reference: { optional: false, schema: schema349 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
  },
};
const schema351: JsonSchema = { kind: 'array', element: schema350 };
const schema352: JsonSchema = { kind: 'literal', value: 'chevie-factor-cycle-tables-v1' };
const schema353: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema351 },
    conventions: { optional: false, schema: schema3 },
    cyclotomicOrder: { optional: false, schema: schema0 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema39 },
    polynomialVariable: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema352 },
    source: { optional: false, schema: schema59 },
    sourceFiles: { optional: false, schema: schema163 },
    sourceOverlay: { optional: false, schema: schema162 },
  },
};
const schema354: JsonSchema = {
  kind: 'record',
  fields: {
    componentGroupOrder: { optional: false, schema: schema0 },
    dimBu: { optional: false, schema: schema0 },
    dimension: { optional: false, schema: schema0 },
    name: { optional: false, schema: schema3 },
  },
};
const schema355: JsonSchema = { kind: 'array', element: schema354 };
const schema356: JsonSchema = { kind: 'literal', value: 2 };
const schema357: JsonSchema = { kind: 'union', alternatives: [schema190, schema356] };
const schema358: JsonSchema = {
  kind: 'record',
  fields: {
    localSystems: { optional: false, schema: schema19 },
    relativeRank: { optional: false, schema: schema0 },
  },
};
const schema359: JsonSchema = { kind: 'array', element: schema358 };
const schema360: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema0 },
    classSizes: { optional: false, schema: schema45 },
    classes: { optional: false, schema: schema2 },
    columnNames: { optional: false, schema: schema7 },
    fieldSize: { optional: false, schema: schema3 },
    fourierRows: { optional: false, schema: schema2 },
    geometricClasses: { optional: false, schema: schema355 },
    green: { optional: false, schema: schema48 },
    normalization: { optional: false, schema: schema3 },
    qMod3: { optional: false, schema: schema357 },
    springerSeries: { optional: false, schema: schema359 },
    unipotent: { optional: false, schema: schema48 },
    weylClassNames: { optional: false, schema: schema7 },
  },
};
const schema361: JsonSchema = { kind: 'array', element: schema360 };
const schema362: JsonSchema = {
  kind: 'record',
  fields: {
    basis: { optional: false, schema: schema7 },
    cases: { optional: false, schema: schema361 },
    coefficientDomain: { optional: false, schema: schema57 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialEncoding: { optional: false, schema: schema3 },
    relation: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema58 },
    source: { optional: false, schema: schema59 },
  },
};
const schema363: JsonSchema = { kind: 'union', alternatives: [schema5, schema277] };
const schema364: JsonSchema = { kind: 'array', element: schema363 };
const schema365: JsonSchema = { kind: 'array', element: schema364 };
const schema366: JsonSchema = {
  kind: 'record',
  fields: {
    basis: { optional: false, schema: schema7 },
    characteristic: { optional: false, schema: schema0 },
    classSizes: { optional: false, schema: schema364 },
    classes: { optional: false, schema: schema2 },
    columnNames: { optional: false, schema: schema7 },
    fieldSize: { optional: false, schema: schema3 },
    geometricClasses: { optional: false, schema: schema355 },
    green: { optional: false, schema: schema365 },
    relation: { optional: false, schema: schema3 },
    springerSeries: { optional: false, schema: schema359 },
    unipotent: { optional: false, schema: schema365 },
  },
};
const schema367: JsonSchema = { kind: 'array', element: schema366 };
const schema368: JsonSchema = { kind: 'literal', value: 'Q(zeta3)' };
const schema369: JsonSchema = {
  kind: 'record',
  fields: {
    basis: { optional: false, schema: schema7 },
    cases: { optional: false, schema: schema367 },
    coefficientDomain: { optional: false, schema: schema368 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialEncoding: { optional: false, schema: schema3 },
    relation: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema58 },
    source: { optional: false, schema: schema59 },
  },
};
const schema370: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema0 },
    classSizes: { optional: false, schema: schema45 },
    classes: { optional: false, schema: schema2 },
    columnNames: { optional: false, schema: schema7 },
    fieldSize: { optional: false, schema: schema3 },
    geometricClasses: { optional: false, schema: schema355 },
    green: { optional: false, schema: schema48 },
    normalization: { optional: false, schema: schema3 },
    qMod3: { optional: false, schema: schema357 },
    unipotent: { optional: false, schema: schema48 },
    weylClassNames: { optional: false, schema: schema7 },
  },
};
const schema371: JsonSchema = { kind: 'array', element: schema370 };
const schema372: JsonSchema = {
  kind: 'record',
  fields: {
    basis: { optional: false, schema: schema7 },
    cases: { optional: false, schema: schema371 },
    coefficientDomain: { optional: false, schema: schema57 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialEncoding: { optional: false, schema: schema3 },
    relation: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema58 },
    source: { optional: false, schema: schema59 },
  },
};
const schema373: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    coroots: { optional: false, schema: schema2 },
    roots: { optional: false, schema: schema2 },
    transport: { optional: false, schema: schema2 },
  },
};
const schema374: JsonSchema = { kind: 'union', alternatives: [schema373, schema22] };
const schema375: JsonSchema = { kind: 'literal', value: 'gspin' };
const schema376: JsonSchema = { kind: 'literal', value: 'gspin-' };
const schema377: JsonSchema = {
  kind: 'union',
  alternatives: [schema375, schema69, schema376, schema168],
};
const schema378: JsonSchema = { kind: 'literal', value: 0 };
const schema379: JsonSchema = { kind: 'union', alternatives: [schema378, schema190] };
const schema380: JsonSchema = { kind: 'literal', value: 'symbol' };
const schema381: JsonSchema = {
  kind: 'record',
  fields: {
    degeneracy: { optional: true, schema: schema379 },
    kind: { optional: false, schema: schema380 },
    symbol: { optional: false, schema: schema2 },
  },
};
const schema382: JsonSchema = { kind: 'tuple', elements: [schema381, schema319] };
const schema383: JsonSchema = { kind: 'literal', value: 'product' };
const schema384: JsonSchema = {
  kind: 'record',
  fields: {
    factors: { optional: false, schema: schema382 },
    kind: { optional: false, schema: schema383 },
  },
};
const schema385: JsonSchema = { kind: 'union', alternatives: [schema319, schema381, schema384] };
const schema386: JsonSchema = {
  kind: 'record',
  fields: {
    A: { optional: false, schema: schema0 },
    a: { optional: false, schema: schema0 },
    degree: { optional: false, schema: schema5 },
    fakeDegree: { optional: false, schema: schema5 },
    frobeniusEigenvalue: { optional: false, schema: schema20 },
    name: { optional: false, schema: schema3 },
    parameter: { optional: false, schema: schema385 },
  },
};
const schema387: JsonSchema = { kind: 'array', element: schema386 };
const schema388: JsonSchema = {
  kind: 'record',
  fields: {
    A: { optional: false, schema: schema0 },
    a: { optional: false, schema: schema0 },
    degree: { optional: false, schema: schema5 },
    fakeDegree: { optional: false, schema: schema5 },
    frobeniusEigenvalue: { optional: false, schema: schema20 },
    name: { optional: false, schema: schema3 },
    parameter: { optional: false, schema: schema381 },
  },
};
const schema389: JsonSchema = { kind: 'array', element: schema388 };
const schema390: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    cliffordBasis: { optional: false, schema: schema374 },
    coset: { optional: false, schema: schema8 },
    degreeIndex: { optional: false, schema: schema5 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema377 },
    inducedDegrees: { optional: false, schema: schema6 },
    induction: { optional: false, schema: schema17 },
    invertCenter: { optional: false, schema: schema8 },
    kind: { optional: false, schema: schema268 },
    leviCoroots: { optional: false, schema: schema2 },
    leviFrobenius: { optional: false, schema: schema2 },
    leviRoots: { optional: false, schema: schema2 },
    leviSimpleRoots: { optional: false, schema: schema1 },
    nativeLeviFrobenius: { optional: false, schema: schema2 },
    principalSourceIndices: { optional: false, schema: schema1 },
    principalTargetIndices: { optional: false, schema: schema1 },
    principalWeylInduction: { optional: false, schema: schema294 },
    quotientCoroots: { optional: false, schema: schema2 },
    quotientCoset: { optional: false, schema: schema8 },
    quotientF: { optional: false, schema: schema2 },
    quotientFamily: { optional: false, schema: schema3 },
    quotientLeviFrobenius: { optional: false, schema: schema2 },
    quotientRank: { optional: false, schema: schema0 },
    quotientRoots: { optional: false, schema: schema2 },
    rank: { optional: false, schema: schema0 },
    restriction: { optional: false, schema: schema17 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceCharacters: { optional: false, schema: schema387 },
    targetCharacters: { optional: false, schema: schema389 },
    twistWord: { optional: false, schema: schema105 },
    verifiedInduction: { optional: false, schema: schema17 },
  },
};
const schema391: JsonSchema = { kind: 'union', alternatives: [schema381, schema319] };
const schema392: JsonSchema = { kind: 'tuple', elements: [schema391, schema319] };
const schema393: JsonSchema = {
  kind: 'record',
  fields: {
    factors: { optional: false, schema: schema392 },
    kind: { optional: false, schema: schema383 },
  },
};
const schema394: JsonSchema = { kind: 'union', alternatives: [schema319, schema381, schema393] };
const schema395: JsonSchema = {
  kind: 'record',
  fields: {
    A: { optional: false, schema: schema0 },
    a: { optional: false, schema: schema0 },
    degree: { optional: false, schema: schema5 },
    fakeDegree: { optional: false, schema: schema5 },
    frobeniusEigenvalue: { optional: false, schema: schema20 },
    name: { optional: false, schema: schema3 },
    parameter: { optional: false, schema: schema394 },
  },
};
const schema396: JsonSchema = { kind: 'array', element: schema395 };
const schema397: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    cliffordBasis: { optional: false, schema: schema374 },
    coset: { optional: false, schema: schema8 },
    degreeIndex: { optional: false, schema: schema5 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema377 },
    inducedDegrees: { optional: false, schema: schema6 },
    induction: { optional: false, schema: schema17 },
    invertCenter: { optional: false, schema: schema8 },
    kind: { optional: false, schema: schema303 },
    leviCoroots: { optional: false, schema: schema2 },
    leviFrobenius: { optional: false, schema: schema2 },
    leviRoots: { optional: false, schema: schema2 },
    leviSimpleRoots: { optional: false, schema: schema1 },
    nativeLeviFrobenius: { optional: false, schema: schema2 },
    principalSourceIndices: { optional: false, schema: schema105 },
    principalTargetIndices: { optional: false, schema: schema105 },
    principalWeylInduction: { optional: false, schema: schema22 },
    quotientCoroots: { optional: false, schema: schema2 },
    quotientCoset: { optional: false, schema: schema8 },
    quotientF: { optional: false, schema: schema2 },
    quotientFamily: { optional: false, schema: schema3 },
    quotientLeviFrobenius: { optional: false, schema: schema2 },
    quotientRank: { optional: false, schema: schema0 },
    quotientRoots: { optional: false, schema: schema2 },
    rank: { optional: false, schema: schema0 },
    restriction: { optional: false, schema: schema17 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceCharacters: { optional: false, schema: schema396 },
    targetCharacters: { optional: false, schema: schema389 },
    twistWord: { optional: false, schema: schema1 },
    verifiedInduction: { optional: false, schema: schema17 },
  },
};
const schema398: JsonSchema = { kind: 'union', alternatives: [schema390, schema397] };
const schema399: JsonSchema = { kind: 'array', element: schema398 };
const schema400: JsonSchema = {
  kind: 'record',
  fields: {
    lattices: { optional: false, schema: schema3 },
    quotients: { optional: false, schema: schema3 },
    rows: { optional: false, schema: schema3 },
    scalars: { optional: false, schema: schema3 },
  },
};
const schema401: JsonSchema = {
  kind: 'record',
  fields: {
    title: { optional: false, schema: schema3 },
    url: { optional: false, schema: schema3 },
  },
};
const schema402: JsonSchema = { kind: 'literal', value: 'chevie-gspin-levi-v1' };
const schema403: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema399 },
    conventions: { optional: false, schema: schema400 },
    nativeGSpinConstructor: { optional: false, schema: schema330 },
    polynomialSchema: { optional: false, schema: schema58 },
    rootDatumReference: { optional: false, schema: schema401 },
    schema: { optional: false, schema: schema402 },
    source: { optional: false, schema: schema59 },
    sourceFiles: { optional: false, schema: schema163 },
  },
};
const schema404: JsonSchema = {
  kind: 'record',
  fields: {
    componentCharacterNames: { optional: false, schema: schema7 },
    componentCharacters: { optional: false, schema: schema2 },
    componentClassNames: { optional: false, schema: schema7 },
    componentOrder: { optional: false, schema: schema0 },
    dimBu: { optional: false, schema: schema0 },
    epsilonZeroParts: { optional: false, schema: schema1 },
    name: { optional: false, schema: schema3 },
    partition: { optional: false, schema: schema1 },
  },
};
const schema405: JsonSchema = { kind: 'array', element: schema404 };
const schema406: JsonSchema = {
  kind: 'record',
  fields: {
    classSizes: { optional: false, schema: schema7 },
    fieldSize: { optional: false, schema: schema3 },
    groupOrder: { optional: false, schema: schema3 },
    regularCentralizers: { optional: false, schema: schema7 },
  },
};
const schema407: JsonSchema = { kind: 'array', element: schema406 };
const schema408: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema0 },
    classSizes: { optional: false, schema: schema6 },
    columnNames: { optional: false, schema: schema7 },
    dimension: { optional: false, schema: schema0 },
    frobenius: { optional: false, schema: schema2 },
    geometricClasses: { optional: false, schema: schema405 },
    green: { optional: false, schema: schema17 },
    greenRowNames: { optional: false, schema: schema7 },
    invertCenter: { optional: false, schema: schema8 },
    localGreen: { optional: false, schema: schema17 },
    localSystemNames: { optional: false, schema: schema7 },
    localSystems: { optional: false, schema: schema19 },
    localUnipotent: { optional: true, schema: schema17 },
    rank: { optional: false, schema: schema0 },
    rationalClasses: { optional: false, schema: schema19 },
    rootRank: { optional: false, schema: schema0 },
    rowBipartitions: { optional: false, schema: schema54 },
    rowDegeneracies: { optional: false, schema: schema76 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    specializations: { optional: false, schema: schema407 },
    symbolDegeneracies: { optional: false, schema: schema103 },
    twisted: { optional: false, schema: schema8 },
    unipotent: { optional: true, schema: schema17 },
    unipotentErrors: { optional: true, schema: schema7 },
    unipotentRowNames: { optional: false, schema: schema7 },
    unipotentSymbols: { optional: false, schema: schema54 },
  },
};
const schema409: JsonSchema = { kind: 'array', element: schema408 };
const schema410: JsonSchema = {
  kind: 'record',
  fields: {
    fieldSize: { optional: false, schema: schema3 },
    invertedCase: { optional: false, schema: schema0 },
    invertedRegularCentralizers: { optional: false, schema: schema7 },
    splitCase: { optional: false, schema: schema0 },
    splitRegularCentralizers: { optional: false, schema: schema7 },
  },
};
const schema411: JsonSchema = { kind: 'literal', value: 'chevie-gspin-values-v1' };
const schema412: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema409 },
    centralInversionControl: { optional: false, schema: schema410 },
    coefficientBasis: { optional: false, schema: schema7 },
    conventions: { optional: false, schema: schema3 },
    fieldSizeRelation: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema39 },
    polynomialVariable: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema411 },
    source: { optional: false, schema: schema42 },
  },
};
const schema413: JsonSchema = {
  kind: 'record',
  fields: {
    corootCoordinates: { optional: false, schema: schema7 },
    phase: { optional: false, schema: schema0 },
    weightLatticeImage: { optional: false, schema: schema2 },
    word: { optional: false, schema: schema1 },
  },
};
const schema414: JsonSchema = {
  kind: 'record',
  fields: {
    activeCharacters: { optional: false, schema: schema1 },
    componentCharacterNames: { optional: false, schema: schema7 },
    componentCharacters: { optional: false, schema: schema208 },
    componentClassNames: { optional: false, schema: schema7 },
    componentClassSizes: { optional: false, schema: schema1 },
    componentOrder: { optional: false, schema: schema0 },
    covered: { optional: false, schema: schema8 },
    dimBu: { optional: false, schema: schema0 },
    dynkin: { optional: false, schema: schema1 },
    name: { optional: false, schema: schema3 },
    partition: { optional: false, schema: schema1 },
    retainedClasses: { optional: false, schema: schema1 },
    weights: { optional: false, schema: schema7 },
  },
};
const schema415: JsonSchema = { kind: 'array', element: schema414 };
const schema416: JsonSchema = {
  kind: 'record',
  fields: {
    api: { optional: false, schema: schema3 },
    classes: { optional: false, schema: schema8 },
    error: { optional: false, schema: schema3 },
    status: { optional: false, schema: schema3 },
  },
};
const schema417: JsonSchema = { kind: 'array', element: schema416 };
const schema418: JsonSchema = {
  kind: 'record',
  fields: {
    faithful: { optional: false, schema: schema8 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    phase: { optional: false, schema: schema3 },
    relativeRank: { optional: false, schema: schema0 },
    rowNames: { optional: false, schema: schema7 },
    sourceCentralCharacter: { optional: false, schema: schema1 },
  },
};
const schema419: JsonSchema = { kind: 'array', element: schema418 };
const schema420: JsonSchema = {
  kind: 'record',
  fields: {
    certificate: { optional: false, schema: schema3 },
    frobenius: { optional: false, schema: schema2 },
    normalizedCoroots: { optional: false, schema: schema2 },
    normalizedRoots: { optional: false, schema: schema2 },
    rootPermutation: { optional: false, schema: schema1 },
  },
};
const schema421: JsonSchema = { kind: 'union', alternatives: [schema22, schema420] };
const schema422: JsonSchema = {
  kind: 'record',
  fields: {
    adjointColumnNames: { optional: false, schema: schema7 },
    adjointFusion: { optional: false, schema: schema1 },
    centralKernel: { optional: false, schema: schema413 },
    characteristic: { optional: false, schema: schema0 },
    classSizes: { optional: false, schema: schema154 },
    columnNames: { optional: false, schema: schema7 },
    cyclotomicModulus: { optional: false, schema: schema7 },
    cyclotomicOrder: { optional: false, schema: schema0 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema71 },
    fieldBranch: { optional: false, schema: schema0 },
    fieldControls: { optional: false, schema: schema1 },
    frobenius: { optional: false, schema: schema2 },
    geometricClasses: { optional: false, schema: schema415 },
    green: { optional: false, schema: schema329 },
    greenRowNames: { optional: false, schema: schema7 },
    localGreen: { optional: false, schema: schema329 },
    localSystemNames: { optional: false, schema: schema7 },
    localSystems: { optional: false, schema: schema19 },
    localUnipotent: { optional: false, schema: schema329 },
    nativeObservations: { optional: false, schema: schema417 },
    ordinaryDecomposition: { optional: false, schema: schema14 },
    orientation: { optional: false, schema: schema379 },
    rank: { optional: false, schema: schema0 },
    rationalClasses: { optional: false, schema: schema19 },
    regularClass: { optional: false, schema: schema0 },
    rowBipartitions: { optional: false, schema: schema54 },
    rowDegeneracies: { optional: false, schema: schema76 },
    simpleCoroots: { optional: false, schema: schema2 },
    simplePermutation: { optional: false, schema: schema1 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceComparison: { optional: false, schema: schema3 },
    springerSeries: { optional: false, schema: schema419 },
    symbolDegeneracies: { optional: false, schema: schema103 },
    transport: { optional: false, schema: schema421 },
    twisted: { optional: false, schema: schema8 },
    unipotent: { optional: false, schema: schema329 },
    unipotentRowNames: { optional: false, schema: schema7 },
    unipotentSymbols: { optional: false, schema: schema54 },
  },
};
const schema423: JsonSchema = { kind: 'array', element: schema422 };
const schema424: JsonSchema = {
  kind: 'record',
  fields: {
    levi: { optional: false, schema: schema1 },
    relativeRank: { optional: false, schema: schema0 },
    supports: { optional: false, schema: schema7 },
  },
};
const schema425: JsonSchema = { kind: 'array', element: schema424 };
const schema426: JsonSchema = {
  kind: 'record',
  fields: {
    active: { optional: false, schema: schema1 },
    centralKernel: { optional: false, schema: schema413 },
    characterNames: { optional: false, schema: schema7 },
    characters: { optional: false, schema: schema208 },
    classNames: { optional: false, schema: schema7 },
    classSizes: { optional: false, schema: schema1 },
    faithfulSeries: { optional: false, schema: schema425 },
    order: { optional: false, schema: schema0 },
    orientation: { optional: false, schema: schema378 },
    partition: { optional: false, schema: schema1 },
    rank: { optional: false, schema: schema0 },
    rawElementOrders: { optional: false, schema: schema2 },
    retained: { optional: false, schema: schema1 },
    weights: { optional: false, schema: schema7 },
  },
};
const schema427: JsonSchema = {
  kind: 'record',
  fields: {
    active: { optional: false, schema: schema1 },
    centralKernel: { optional: false, schema: schema413 },
    characterNames: { optional: false, schema: schema7 },
    characters: { optional: false, schema: schema208 },
    classNames: { optional: false, schema: schema7 },
    classSizes: { optional: false, schema: schema1 },
    faithfulSeries: { optional: false, schema: schema425 },
    order: { optional: false, schema: schema0 },
    orientation: { optional: false, schema: schema190 },
    partition: { optional: false, schema: schema1 },
    rank: { optional: false, schema: schema0 },
    rawElementOrders: { optional: false, schema: schema2 },
    retained: { optional: false, schema: schema1 },
    weights: { optional: false, schema: schema7 },
  },
};
const schema428: JsonSchema = { kind: 'tuple', elements: [schema426, schema427] };
const schema429: JsonSchema = { kind: 'literal', value: 'chevie-cyclotomic-half-laurent-v1' };
const schema430: JsonSchema = {
  kind: 'record',
  fields: {
    dimension: { optional: false, schema: schema0 },
    frobenius: { optional: false, schema: schema14 },
    kernelAction: { optional: false, schema: schema3 },
    oddFieldControls: { optional: false, schema: schema1 },
    orientation: { optional: false, schema: schema379 },
    rank: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simplePermutation: { optional: false, schema: schema1 },
    simpleRoots: { optional: false, schema: schema2 },
  },
};
const schema431: JsonSchema = { kind: 'array', element: schema430 };
const schema432: JsonSchema = { kind: 'literal', value: 'chevie-half-spin-values-v1' };
const schema433: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema423 },
    coefficientBasis: { optional: false, schema: schema7 },
    componentCases: { optional: false, schema: schema428 },
    conventions: { optional: false, schema: schema3 },
    fieldSizeRelation: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    mathematicalSource: { optional: false, schema: schema182 },
    polynomialSchema: { optional: false, schema: schema429 },
    polynomialVariable: { optional: false, schema: schema3 },
    rejectionCases: { optional: false, schema: schema431 },
    schema: { optional: false, schema: schema432 },
    source: { optional: false, schema: schema59 },
  },
};
const schema434: JsonSchema = {
  kind: 'record',
  fields: {
    degree: { optional: false, schema: schema5 },
    name: { optional: false, schema: schema3 },
    parts: { optional: false, schema: schema1 },
  },
};
const schema435: JsonSchema = { kind: 'array', element: schema434 };
const schema436: JsonSchema = { kind: 'array', element: schema435 };
const schema437: JsonSchema = { kind: 'literal', value: 'slmod' };
const schema438: JsonSchema = { kind: 'literal', value: 'tgl' };
const schema439: JsonSchema = {
  kind: 'union',
  alternatives: [schema67, schema65, schema66, schema437, schema438],
};
const schema440: JsonSchema = { kind: 'union', alternatives: [schema22, schema1] };
const schema441: JsonSchema = {
  kind: 'record',
  fields: {
    blockCharacters: { optional: false, schema: schema436 },
    blockRoots: { optional: false, schema: schema2 },
    blockSizes: { optional: false, schema: schema1 },
    chain: { optional: false, schema: schema1 },
    family: { optional: false, schema: schema439 },
    groupCharacters: { optional: false, schema: schema435 },
    inducedDegrees: { optional: false, schema: schema6 },
    induction: { optional: false, schema: schema17 },
    leviCoroots: { optional: false, schema: schema2 },
    leviDegrees: { optional: false, schema: schema6 },
    leviPartitions: { optional: false, schema: schema54 },
    leviRoots: { optional: false, schema: schema2 },
    leviSimpleRoots: { optional: false, schema: schema1 },
    nativeLeviNames: { optional: false, schema: schema7 },
    nativeSubgroupDegrees: { optional: false, schema: schema6 },
    parabolicIndex: { optional: false, schema: schema5 },
    parameters: { optional: false, schema: schema1 },
    permutation: { optional: false, schema: schema440 },
    rank: { optional: false, schema: schema0 },
    restriction: { optional: false, schema: schema17 },
    restrictionWrapperError: { optional: false, schema: schema3 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
  },
};
const schema442: JsonSchema = { kind: 'array', element: schema441 };
const schema443: JsonSchema = { kind: 'literal', value: 'chevie-harish-chandra-a-v1' };
const schema444: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema442 },
    coefficientDomain: { optional: false, schema: schema57 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema58 },
    schema: { optional: false, schema: schema443 },
    source: { optional: false, schema: schema59 },
    sourceFiles: { optional: false, schema: schema163 },
  },
};
const schema445: JsonSchema = {
  kind: 'record',
  fields: {
    kind: { optional: false, schema: schema380 },
    symbol: { optional: false, schema: schema2 },
  },
};
const schema446: JsonSchema = { kind: 'union', alternatives: [schema319, schema445] };
const schema447: JsonSchema = {
  kind: 'record',
  fields: {
    degree: { optional: false, schema: schema5 },
    fakeDegree: { optional: false, schema: schema5 },
    name: { optional: false, schema: schema3 },
    parameter: { optional: false, schema: schema446 },
  },
};
const schema448: JsonSchema = { kind: 'array', element: schema447 };
const schema449: JsonSchema = { kind: 'array', element: schema448 };
const schema450: JsonSchema = {
  kind: 'union',
  alternatives: [schema68, schema9, schema10, schema11, schema12, schema46],
};
const schema451: JsonSchema = {
  kind: 'record',
  fields: {
    degree: { optional: false, schema: schema5 },
    fakeDegree: { optional: false, schema: schema5 },
    name: { optional: false, schema: schema3 },
    parameter: { optional: false, schema: schema445 },
  },
};
const schema452: JsonSchema = { kind: 'array', element: schema451 };
const schema453: JsonSchema = { kind: 'array', element: schema446 };
const schema454: JsonSchema = { kind: 'array', element: schema453 };
const schema455: JsonSchema = {
  kind: 'record',
  fields: {
    blockRoots: { optional: false, schema: schema2 },
    blockSizes: { optional: false, schema: schema1 },
    chain: { optional: false, schema: schema1 },
    classicalRank: { optional: false, schema: schema0 },
    classicalRoots: { optional: false, schema: schema1 },
    factorCharacters: { optional: false, schema: schema449 },
    family: { optional: false, schema: schema450 },
    groupCharacters: { optional: false, schema: schema452 },
    inducedDegrees: { optional: false, schema: schema6 },
    induction: { optional: false, schema: schema17 },
    leviCoroots: { optional: false, schema: schema2 },
    leviDegrees: { optional: false, schema: schema6 },
    leviFakeDegrees: { optional: false, schema: schema6 },
    leviParameters: { optional: false, schema: schema454 },
    leviRoots: { optional: false, schema: schema2 },
    leviSimpleRoots: { optional: false, schema: schema1 },
    nativeLeviNames: { optional: false, schema: schema7 },
    nativePrincipalAgrees: { optional: false, schema: schema0 },
    parabolicIndex: { optional: false, schema: schema5 },
    parameters: { optional: false, schema: schema1 },
    permutation: { optional: false, schema: schema440 },
    principalSourceIndices: { optional: false, schema: schema1 },
    principalTargetIndices: { optional: false, schema: schema1 },
    principalWeylInduction: { optional: false, schema: schema17 },
    rank: { optional: false, schema: schema0 },
    restriction: { optional: false, schema: schema17 },
    restrictionWrapperError: { optional: false, schema: schema3 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
  },
};
const schema456: JsonSchema = { kind: 'array', element: schema455 };
const schema457: JsonSchema = { kind: 'literal', value: 'chevie-harish-chandra-bc-v1' };
const schema458: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema456 },
    coefficientDomain: { optional: false, schema: schema57 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema58 },
    schema: { optional: false, schema: schema457 },
    source: { optional: false, schema: schema59 },
    sourceFiles: { optional: false, schema: schema163 },
  },
};
const schema459: JsonSchema = { kind: 'array', element: schema319 };
const schema460: JsonSchema = {
  kind: 'record',
  fields: {
    factors: { optional: false, schema: schema459 },
    kind: { optional: false, schema: schema383 },
  },
};
const schema461: JsonSchema = { kind: 'union', alternatives: [schema319, schema460, schema381] };
const schema462: JsonSchema = {
  kind: 'record',
  fields: {
    A: { optional: false, schema: schema0 },
    a: { optional: false, schema: schema0 },
    degree: { optional: false, schema: schema5 },
    fakeDegree: { optional: false, schema: schema5 },
    name: { optional: false, schema: schema3 },
    parameter: { optional: false, schema: schema461 },
  },
};
const schema463: JsonSchema = { kind: 'array', element: schema462 };
const schema464: JsonSchema = { kind: 'array', element: schema463 };
const schema465: JsonSchema = {
  kind: 'union',
  alternatives: [schema68, schema9, schema46, schema71, schema70, schema69],
};
const schema466: JsonSchema = {
  kind: 'record',
  fields: {
    A: { optional: false, schema: schema0 },
    a: { optional: false, schema: schema0 },
    degree: { optional: false, schema: schema5 },
    fakeDegree: { optional: false, schema: schema5 },
    name: { optional: false, schema: schema3 },
    parameter: { optional: false, schema: schema381 },
  },
};
const schema467: JsonSchema = { kind: 'array', element: schema466 };
const schema468: JsonSchema = { kind: 'array', element: schema461 };
const schema469: JsonSchema = { kind: 'array', element: schema468 };
const schema470: JsonSchema = {
  kind: 'record',
  fields: {
    blockRoots: { optional: false, schema: schema2 },
    blockSizes: { optional: false, schema: schema1 },
    chain: { optional: false, schema: schema1 },
    classicalRank: { optional: false, schema: schema0 },
    classicalRoots: { optional: false, schema: schema1 },
    factorCharacters: { optional: false, schema: schema464 },
    family: { optional: false, schema: schema465 },
    forkOrientation: { optional: false, schema: schema0 },
    groupCharacters: { optional: false, schema: schema467 },
    inducedDegrees: { optional: false, schema: schema6 },
    induction: { optional: false, schema: schema17 },
    leviCoroots: { optional: false, schema: schema2 },
    leviDegrees: { optional: false, schema: schema6 },
    leviFakeDegrees: { optional: false, schema: schema6 },
    leviParameters: { optional: false, schema: schema469 },
    leviRoots: { optional: false, schema: schema2 },
    leviSimpleRoots: { optional: false, schema: schema1 },
    nativeChain: { optional: false, schema: schema1 },
    nativeInduction: { optional: false, schema: schema17 },
    nativeLeviNames: { optional: false, schema: schema7 },
    nativeLeviParameters: { optional: false, schema: schema469 },
    nativePrincipalAgrees: { optional: false, schema: schema0 },
    nativeSourceCharacterAction: { optional: false, schema: schema1 },
    nativeTargetCharacterOrder: { optional: false, schema: schema1 },
    orientation: { optional: false, schema: schema379 },
    parabolicIndex: { optional: false, schema: schema5 },
    parameters: { optional: false, schema: schema1 },
    permutation: { optional: false, schema: schema440 },
    principalSourceIndices: { optional: false, schema: schema1 },
    principalTargetIndices: { optional: false, schema: schema1 },
    principalWeylInduction: { optional: false, schema: schema17 },
    rank: { optional: false, schema: schema0 },
    restriction: { optional: false, schema: schema17 },
    restrictionWrapperError: { optional: false, schema: schema3 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
  },
};
const schema471: JsonSchema = { kind: 'array', element: schema470 };
const schema472: JsonSchema = { kind: 'literal', value: 'chevie-harish-chandra-d-v1' };
const schema473: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema471 },
    coefficientDomain: { optional: false, schema: schema57 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema58 },
    schema: { optional: false, schema: schema472 },
    source: { optional: false, schema: schema59 },
    sourceFiles: { optional: false, schema: schema163 },
  },
};
const schema474: JsonSchema = { kind: 'array', element: schema105 };
const schema475: JsonSchema = {
  kind: 'record',
  fields: {
    A: { optional: false, schema: schema0 },
    a: { optional: false, schema: schema0 },
    degree: { optional: false, schema: schema5 },
    fakeDegree: { optional: false, schema: schema5 },
    frobeniusEigenvalue: { optional: false, schema: schema20 },
    name: { optional: false, schema: schema3 },
    parameter: { optional: false, schema: schema319 },
  },
};
const schema476: JsonSchema = { kind: 'array', element: schema475 };
const schema477: JsonSchema = { kind: 'array', element: schema476 };
const schema478: JsonSchema = {
  kind: 'record',
  fields: {
    blocks: { optional: false, schema: schema1 },
    extensionDegree: { optional: false, schema: schema0 },
    size: { optional: false, schema: schema0 },
  },
};
const schema479: JsonSchema = { kind: 'array', element: schema478 };
const schema480: JsonSchema = { kind: 'literal', value: '3D4' };
const schema481: JsonSchema = { kind: 'literal', value: '3D4sc' };
const schema482: JsonSchema = { kind: 'literal', value: '3gpin8' };
const schema483: JsonSchema = { kind: 'union', alternatives: [schema480, schema481, schema482] };
const schema484: JsonSchema = {
  kind: 'record',
  fields: {
    A: { optional: false, schema: schema0 },
    a: { optional: false, schema: schema0 },
    degree: { optional: false, schema: schema5 },
    fakeDegree: { optional: false, schema: schema5 },
    frobeniusEigenvalue: { optional: false, schema: schema20 },
    name: { optional: false, schema: schema3 },
    parameter: { optional: false, schema: schema269 },
  },
};
const schema485: JsonSchema = { kind: 'array', element: schema484 };
const schema486: JsonSchema = { kind: 'literal', value: 'borel' };
const schema487: JsonSchema = { kind: 'array', element: schema459 };
const schema488: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    armRoots: { optional: false, schema: schema1 },
    blockRoots: { optional: false, schema: schema474 },
    blockSizes: { optional: false, schema: schema1 },
    centralRoot: { optional: false, schema: schema0 },
    factorCharacters: { optional: false, schema: schema477 },
    factors: { optional: false, schema: schema479 },
    family: { optional: false, schema: schema483 },
    groupCharacters: { optional: false, schema: schema485 },
    inducedDegrees: { optional: false, schema: schema6 },
    induction: { optional: false, schema: schema17 },
    kind: { optional: false, schema: schema486 },
    leviCoroots: { optional: false, schema: schema1 },
    leviDegrees: { optional: false, schema: schema6 },
    leviFakeDegrees: { optional: false, schema: schema6 },
    leviFrobenius: { optional: false, schema: schema2 },
    leviParameters: { optional: false, schema: schema487 },
    leviRoots: { optional: false, schema: schema1 },
    leviSimpleRoots: { optional: false, schema: schema105 },
    nativeLeviNames: { optional: false, schema: schema7 },
    nativePrincipalIndices: { optional: false, schema: schema1 },
    orientation: { optional: false, schema: schema379 },
    parabolicIndex: { optional: false, schema: schema5 },
    permutation: { optional: false, schema: schema440 },
    rank: { optional: false, schema: schema0 },
    restriction: { optional: false, schema: schema17 },
    simpleCoroots: { optional: false, schema: schema2 },
    simplePermutation: { optional: false, schema: schema1 },
    simpleRoots: { optional: false, schema: schema2 },
  },
};
const schema489: JsonSchema = { kind: 'literal', value: 'central' };
const schema490: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    armRoots: { optional: false, schema: schema1 },
    blockRoots: { optional: false, schema: schema2 },
    blockSizes: { optional: false, schema: schema1 },
    centralRoot: { optional: false, schema: schema0 },
    factorCharacters: { optional: false, schema: schema477 },
    factors: { optional: false, schema: schema479 },
    family: { optional: false, schema: schema483 },
    groupCharacters: { optional: false, schema: schema485 },
    inducedDegrees: { optional: false, schema: schema6 },
    induction: { optional: false, schema: schema17 },
    kind: { optional: false, schema: schema489 },
    leviCoroots: { optional: false, schema: schema2 },
    leviDegrees: { optional: false, schema: schema6 },
    leviFakeDegrees: { optional: false, schema: schema6 },
    leviFrobenius: { optional: false, schema: schema2 },
    leviParameters: { optional: false, schema: schema487 },
    leviRoots: { optional: false, schema: schema2 },
    leviSimpleRoots: { optional: false, schema: schema1 },
    nativeLeviNames: { optional: false, schema: schema7 },
    nativePrincipalIndices: { optional: false, schema: schema1 },
    orientation: { optional: false, schema: schema379 },
    parabolicIndex: { optional: false, schema: schema5 },
    permutation: { optional: false, schema: schema440 },
    rank: { optional: false, schema: schema0 },
    restriction: { optional: false, schema: schema17 },
    simpleCoroots: { optional: false, schema: schema2 },
    simplePermutation: { optional: false, schema: schema1 },
    simpleRoots: { optional: false, schema: schema2 },
  },
};
const schema491: JsonSchema = { kind: 'literal', value: 'arms' };
const schema492: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    armRoots: { optional: false, schema: schema1 },
    blockRoots: { optional: false, schema: schema2 },
    blockSizes: { optional: false, schema: schema1 },
    centralRoot: { optional: false, schema: schema0 },
    factorCharacters: { optional: false, schema: schema477 },
    factors: { optional: false, schema: schema479 },
    family: { optional: false, schema: schema483 },
    groupCharacters: { optional: false, schema: schema485 },
    inducedDegrees: { optional: false, schema: schema6 },
    induction: { optional: false, schema: schema17 },
    kind: { optional: false, schema: schema491 },
    leviCoroots: { optional: false, schema: schema2 },
    leviDegrees: { optional: false, schema: schema6 },
    leviFakeDegrees: { optional: false, schema: schema6 },
    leviFrobenius: { optional: false, schema: schema2 },
    leviParameters: { optional: false, schema: schema487 },
    leviRoots: { optional: false, schema: schema2 },
    leviSimpleRoots: { optional: false, schema: schema1 },
    nativeLeviNames: { optional: false, schema: schema7 },
    nativePrincipalIndices: { optional: false, schema: schema1 },
    orientation: { optional: false, schema: schema379 },
    parabolicIndex: { optional: false, schema: schema5 },
    permutation: { optional: false, schema: schema440 },
    rank: { optional: false, schema: schema0 },
    restriction: { optional: false, schema: schema17 },
    simpleCoroots: { optional: false, schema: schema2 },
    simplePermutation: { optional: false, schema: schema1 },
    simpleRoots: { optional: false, schema: schema2 },
  },
};
const schema493: JsonSchema = { kind: 'array', element: schema485 };
const schema494: JsonSchema = { kind: 'literal', value: 'full' };
const schema495: JsonSchema = { kind: 'array', element: schema269 };
const schema496: JsonSchema = { kind: 'array', element: schema495 };
const schema497: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    armRoots: { optional: false, schema: schema1 },
    blockRoots: { optional: false, schema: schema105 },
    blockSizes: { optional: false, schema: schema105 },
    centralRoot: { optional: false, schema: schema0 },
    factorCharacters: { optional: false, schema: schema493 },
    factors: { optional: false, schema: schema105 },
    family: { optional: false, schema: schema483 },
    groupCharacters: { optional: false, schema: schema485 },
    inducedDegrees: { optional: false, schema: schema6 },
    induction: { optional: false, schema: schema17 },
    kind: { optional: false, schema: schema494 },
    leviCoroots: { optional: false, schema: schema2 },
    leviDegrees: { optional: false, schema: schema6 },
    leviFakeDegrees: { optional: false, schema: schema6 },
    leviFrobenius: { optional: false, schema: schema2 },
    leviParameters: { optional: false, schema: schema496 },
    leviRoots: { optional: false, schema: schema2 },
    leviSimpleRoots: { optional: false, schema: schema1 },
    nativeLeviNames: { optional: false, schema: schema7 },
    nativePrincipalIndices: { optional: false, schema: schema1 },
    orientation: { optional: false, schema: schema379 },
    parabolicIndex: { optional: false, schema: schema5 },
    permutation: { optional: false, schema: schema440 },
    rank: { optional: false, schema: schema0 },
    restriction: { optional: false, schema: schema17 },
    simpleCoroots: { optional: false, schema: schema2 },
    simplePermutation: { optional: false, schema: schema1 },
    simpleRoots: { optional: false, schema: schema2 },
  },
};
const schema498: JsonSchema = {
  kind: 'union',
  alternatives: [schema488, schema490, schema492, schema497],
};
const schema499: JsonSchema = { kind: 'array', element: schema498 };
const schema500: JsonSchema = { kind: 'literal', value: 'chevie-harish-chandra-triality-v1' };
const schema501: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema499 },
    coefficientDomain: { optional: false, schema: schema57 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema58 },
    schema: { optional: false, schema: schema500 },
    source: { optional: false, schema: schema59 },
    sourceFiles: { optional: false, schema: schema163 },
  },
};
const schema502: JsonSchema = {
  kind: 'record',
  fields: {
    A: { optional: false, schema: schema0 },
    a: { optional: false, schema: schema0 },
    degree: { optional: false, schema: schema5 },
    fakeDegree: { optional: false, schema: schema5 },
    frobeniusEigenvalue: { optional: false, schema: schema20 },
    name: { optional: false, schema: schema3 },
    parameter: { optional: false, schema: schema446 },
  },
};
const schema503: JsonSchema = { kind: 'array', element: schema502 };
const schema504: JsonSchema = { kind: 'array', element: schema503 };
const schema505: JsonSchema = { kind: 'literal', value: 'spin-torus-' };
const schema506: JsonSchema = { kind: 'literal', value: 'halfspin-' };
const schema507: JsonSchema = {
  kind: 'union',
  alternatives: [
    schema122,
    schema166,
    schema123,
    schema167,
    schema168,
    schema376,
    schema505,
    schema506,
  ],
};
const schema508: JsonSchema = {
  kind: 'record',
  fields: {
    A: { optional: false, schema: schema0 },
    a: { optional: false, schema: schema0 },
    degree: { optional: false, schema: schema5 },
    fakeDegree: { optional: false, schema: schema5 },
    frobeniusEigenvalue: { optional: false, schema: schema20 },
    name: { optional: false, schema: schema3 },
    parameter: { optional: false, schema: schema445 },
  },
};
const schema509: JsonSchema = { kind: 'array', element: schema508 };
const schema510: JsonSchema = { kind: 'literal', value: 'standard' };
const schema511: JsonSchema = { kind: 'literal', value: 'swap03' };
const schema512: JsonSchema = { kind: 'literal', value: 'swap13' };
const schema513: JsonSchema = { kind: 'literal', value: 'preserving' };
const schema514: JsonSchema = {
  kind: 'union',
  alternatives: [schema510, schema511, schema512, schema513],
};
const schema515: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    blockRoots: { optional: false, schema: schema2 },
    blockSizes: { optional: false, schema: schema1 },
    chain: { optional: false, schema: schema1 },
    classicalRank: { optional: false, schema: schema0 },
    classicalRoots: { optional: false, schema: schema1 },
    factorCharacters: { optional: false, schema: schema504 },
    family: { optional: false, schema: schema507 },
    groupCharacters: { optional: false, schema: schema509 },
    groupHCSeries: { optional: false, schema: schema284 },
    inducedDegrees: { optional: false, schema: schema6 },
    induction: { optional: false, schema: schema17 },
    leviCoroots: { optional: false, schema: schema2 },
    leviDegrees: { optional: false, schema: schema6 },
    leviFakeDegrees: { optional: false, schema: schema6 },
    leviFrobenius: { optional: false, schema: schema2 },
    leviParameters: { optional: false, schema: schema454 },
    leviRoots: { optional: false, schema: schema2 },
    leviSimpleRoots: { optional: false, schema: schema1 },
    modelPowers: { optional: false, schema: schema1 },
    nativeLeviNames: { optional: false, schema: schema7 },
    oddFieldControls: { optional: false, schema: schema1 },
    orientation: { optional: false, schema: schema379 },
    parabolicIndex: { optional: false, schema: schema5 },
    parameters: { optional: false, schema: schema1 },
    permutation: { optional: false, schema: schema440 },
    rank: { optional: false, schema: schema0 },
    restriction: { optional: false, schema: schema17 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    variant: { optional: false, schema: schema514 },
  },
};
const schema516: JsonSchema = { kind: 'array', element: schema515 };
const schema517: JsonSchema = { kind: 'literal', value: 'chevie-harish-chandra-twisted-d-v1' };
const schema518: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema516 },
    coefficientDomain: { optional: false, schema: schema57 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema58 },
    schema: { optional: false, schema: schema517 },
    source: { optional: false, schema: schema59 },
    sourceFiles: { optional: false, schema: schema163 },
  },
};
const schema519: JsonSchema = { kind: 'literal', value: 'A' };
const schema520: JsonSchema = { kind: 'literal', value: 'B' };
const schema521: JsonSchema = { kind: 'literal', value: 'G' };
const schema522: JsonSchema = { kind: 'union', alternatives: [schema519, schema520, schema521] };
const schema523: JsonSchema = { kind: 'tuple', elements: [schema1, schema3] };
const schema524: JsonSchema = { kind: 'array', element: schema523 };
const schema525: JsonSchema = { kind: 'tuple', elements: [schema0, schema524] };
const schema526: JsonSchema = { kind: 'array', element: schema525 };
const schema527: JsonSchema = { kind: 'array', element: schema526 };
const schema528: JsonSchema = { kind: 'array', element: schema527 };
const schema529: JsonSchema = { kind: 'array', element: schema8 };
const schema530: JsonSchema = { kind: 'array', element: schema529 };
const schema531: JsonSchema = { kind: 'array', element: schema524 };
const schema532: JsonSchema = { kind: 'array', element: schema531 };
const schema533: JsonSchema = {
  kind: 'record',
  fields: {
    basisWords: { optional: false, schema: schema2 },
    cartan: { optional: false, schema: schema2 },
    family: { optional: false, schema: schema522 },
    inverseIndices: { optional: false, schema: schema1 },
    leftActions: { optional: false, schema: schema528 },
    leftCells: { optional: false, schema: schema2 },
    leftPreorder: { optional: false, schema: schema530 },
    mode: { optional: false, schema: schema510 },
    name: { optional: false, schema: schema3 },
    nativeLeftCells: { optional: false, schema: schema2 },
    parameters: { optional: false, schema: schema532 },
    rank: { optional: false, schema: schema0 },
    rightActions: { optional: false, schema: schema528 },
    rightCells: { optional: false, schema: schema2 },
    rightPreorder: { optional: false, schema: schema530 },
    twoSidedCells: { optional: false, schema: schema2 },
    twoSidedPreorder: { optional: false, schema: schema530 },
    variable: { optional: false, schema: schema3 },
    weights: { optional: false, schema: schema1 },
  },
};
const schema534: JsonSchema = { kind: 'array', element: schema533 };
const schema535: JsonSchema = {
  kind: 'record',
  fields: {
    project: { optional: false, schema: schema3 },
    sha256: { optional: false, schema: schema3 },
    version: { optional: false, schema: schema3 },
  },
};
const schema536: JsonSchema = { kind: 'literal', value: 'chevie-hecke-cells-v1' };
const schema537: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema534 },
    coefficientDependency: { optional: false, schema: schema535 },
    coefficientSchema: { optional: false, schema: schema3 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema536 },
    source: { optional: false, schema: schema59 },
    sourceFiles: { optional: false, schema: schema163 },
  },
};
const schema538: JsonSchema = {
  kind: 'record',
  fields: {
    construction: { optional: false, schema: schema3 },
    name: { optional: false, schema: schema3 },
    parameters: { optional: false, schema: schema532 },
    values: { optional: false, schema: schema532 },
    variables: { optional: false, schema: schema7 },
  },
};
const schema539: JsonSchema = { kind: 'array', element: schema538 };
const schema540: JsonSchema = { kind: 'literal', value: 'chevie-hecke-f4-characters-v1' };
const schema541: JsonSchema = {
  kind: 'record',
  fields: {
    cartan: { optional: false, schema: schema2 },
    cases: { optional: false, schema: schema539 },
    centralizers: { optional: false, schema: schema7 },
    classOrders: { optional: false, schema: schema1 },
    classSizes: { optional: false, schema: schema7 },
    classWords: { optional: false, schema: schema2 },
    coefficientDependency: { optional: false, schema: schema535 },
    coefficientSchema: { optional: false, schema: schema3 },
    columnLabels: { optional: false, schema: schema7 },
    conventions: { optional: false, schema: schema3 },
    family: { optional: false, schema: schema282 },
    generator: { optional: false, schema: schema3 },
    groupValues: { optional: false, schema: schema14 },
    order: { optional: false, schema: schema3 },
    rank: { optional: false, schema: schema0 },
    rowLabels: { optional: false, schema: schema7 },
    rowParameters: { optional: false, schema: schema2 },
    schema: { optional: false, schema: schema540 },
    source: { optional: false, schema: schema59 },
    sourceFiles: { optional: false, schema: schema163 },
  },
};
const schema542: JsonSchema = { kind: 'tuple', elements: [schema105, schema3] };
const schema543: JsonSchema = { kind: 'array', element: schema542 };
const schema544: JsonSchema = { kind: 'union', alternatives: [schema22, schema543] };
const schema545: JsonSchema = { kind: 'array', element: schema544 };
const schema546: JsonSchema = {
  kind: 'record',
  fields: {
    classWords: { optional: false, schema: schema2 },
    cofactors: { optional: false, schema: schema531 },
    denominator: { optional: false, schema: schema524 },
  },
};
const schema547: JsonSchema = {
  kind: 'record',
  fields: {
    name: { optional: false, schema: schema3 },
    nativeDirectElements: { optional: true, schema: schema545 },
    parameters: { optional: false, schema: schema532 },
    rowLabels: { optional: false, schema: schema7 },
    rowParameters: { optional: false, schema: schema2 },
    schurElements: { optional: false, schema: schema531 },
    trace: { optional: true, schema: schema546 },
    variables: { optional: false, schema: schema7 },
  },
};
const schema548: JsonSchema = { kind: 'array', element: schema547 };
const schema549: JsonSchema = {
  kind: 'record',
  fields: {
    order: { optional: false, schema: schema0 },
    powers: { optional: false, schema: schema1 },
  },
};
const schema550: JsonSchema = { kind: 'array', element: schema549 };
const schema551: JsonSchema = {
  kind: 'record',
  fields: {
    coefficient: { optional: false, schema: schema0 },
    factors: { optional: false, schema: schema550 },
    name: { optional: false, schema: schema3 },
    shift: { optional: false, schema: schema1 },
  },
};
const schema552: JsonSchema = { kind: 'array', element: schema551 };
const schema553: JsonSchema = {
  kind: 'record',
  fields: {
    model: { optional: false, schema: schema0 },
    order: { optional: false, schema: schema1 },
  },
};
const schema554: JsonSchema = { kind: 'array', element: schema553 };
const schema555: JsonSchema = { kind: 'literal', value: 'chevie-hecke-f4-schur-v1' };
const schema556: JsonSchema = {
  kind: 'record',
  fields: {
    cartan: { optional: false, schema: schema2 },
    cases: { optional: false, schema: schema548 },
    coefficientDependency: { optional: false, schema: schema535 },
    coefficientSchema: { optional: false, schema: schema3 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    groupDimensions: { optional: false, schema: schema7 },
    groupSchurElements: { optional: false, schema: schema7 },
    models: { optional: false, schema: schema552 },
    order: { optional: false, schema: schema3 },
    rowLabels: { optional: false, schema: schema7 },
    rowParameters: { optional: false, schema: schema2 },
    rows: { optional: false, schema: schema554 },
    schema: { optional: false, schema: schema555 },
    source: { optional: false, schema: schema59 },
    sourceFiles: { optional: false, schema: schema163 },
    traceFixture: { optional: false, schema: schema3 },
  },
};
const schema557: JsonSchema = { kind: 'literal', value: 'G2' };
const schema558: JsonSchema = {
  kind: 'record',
  fields: {
    cartan: { optional: false, schema: schema2 },
    centralizers: { optional: false, schema: schema7 },
    classOrders: { optional: false, schema: schema1 },
    classSizes: { optional: false, schema: schema7 },
    classWords: { optional: false, schema: schema2 },
    columnLabels: { optional: false, schema: schema7 },
    explicitRootProduct: { optional: true, schema: schema524 },
    family: { optional: false, schema: schema557 },
    groupValues: { optional: false, schema: schema14 },
    name: { optional: false, schema: schema3 },
    order: { optional: false, schema: schema3 },
    parameters: { optional: false, schema: schema532 },
    rank: { optional: false, schema: schema0 },
    rootProduct: { optional: false, schema: schema524 },
    rowLabels: { optional: false, schema: schema7 },
    rowParameters: { optional: false, schema: schema2 },
    traceValues: { optional: false, schema: schema532 },
    traceWords: { optional: false, schema: schema2 },
    values: { optional: false, schema: schema532 },
    variables: { optional: false, schema: schema7 },
  },
};
const schema559: JsonSchema = { kind: 'array', element: schema558 };
const schema560: JsonSchema = { kind: 'literal', value: 'chevie-hecke-g2-characters-v1' };
const schema561: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema559 },
    coefficientDependency: { optional: false, schema: schema535 },
    coefficientSchema: { optional: false, schema: schema3 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema560 },
    source: { optional: false, schema: schema59 },
    sourceFiles: { optional: false, schema: schema163 },
  },
};
const schema562: JsonSchema = {
  kind: 'record',
  fields: {
    cartan: { optional: false, schema: schema2 },
    explicitRootProduct: { optional: true, schema: schema524 },
    family: { optional: false, schema: schema557 },
    groupDimensions: { optional: false, schema: schema7 },
    groupSchurElements: { optional: false, schema: schema7 },
    name: { optional: false, schema: schema3 },
    nativeDirectElements: { optional: true, schema: schema545 },
    order: { optional: false, schema: schema3 },
    parameters: { optional: false, schema: schema532 },
    rootProduct: { optional: false, schema: schema524 },
    rowLabels: { optional: false, schema: schema7 },
    rowParameters: { optional: false, schema: schema2 },
    schurElements: { optional: false, schema: schema531 },
    traceCase: { optional: true, schema: schema3 },
    variables: { optional: false, schema: schema7 },
  },
};
const schema563: JsonSchema = { kind: 'array', element: schema562 };
const schema564: JsonSchema = { kind: 'literal', value: 'chevie-hecke-g2-schur-v1' };
const schema565: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema563 },
    coefficientDependency: { optional: false, schema: schema535 },
    coefficientSchema: { optional: false, schema: schema3 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema564 },
    source: { optional: false, schema: schema59 },
    sourceFiles: { optional: false, schema: schema163 },
    traceFixture: { optional: false, schema: schema3 },
  },
};
const schema566: JsonSchema = { kind: 'literal', value: 'normalized' };
const schema567: JsonSchema = { kind: 'union', alternatives: [schema510, schema566] };
const schema568: JsonSchema = {
  kind: 'record',
  fields: {
    barStandard: { optional: false, schema: schema527 },
    basisWords: { optional: false, schema: schema2 },
    cartan: { optional: false, schema: schema2 },
    cprime: { optional: false, schema: schema527 },
    family: { optional: false, schema: schema522 },
    mode: { optional: false, schema: schema567 },
    name: { optional: false, schema: schema3 },
    parameters: { optional: false, schema: schema532 },
    rank: { optional: false, schema: schema0 },
    variable: { optional: false, schema: schema3 },
    weights: { optional: false, schema: schema1 },
    wordWeights: { optional: false, schema: schema1 },
  },
};
const schema569: JsonSchema = { kind: 'array', element: schema568 };
const schema570: JsonSchema = { kind: 'literal', value: 'chevie-hecke-kl-basis-v1' };
const schema571: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema569 },
    coefficientDependency: { optional: false, schema: schema535 },
    coefficientSchema: { optional: false, schema: schema3 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema570 },
    source: { optional: false, schema: schema59 },
    sourceFiles: { optional: false, schema: schema163 },
  },
};
const schema572: JsonSchema = {
  kind: 'record',
  fields: {
    left: { optional: false, schema: schema0 },
    right: { optional: false, schema: schema0 },
    terms: { optional: false, schema: schema526 },
  },
};
const schema573: JsonSchema = { kind: 'array', element: schema572 };
const schema574: JsonSchema = {
  kind: 'record',
  fields: {
    terms: { optional: false, schema: schema526 },
    word: { optional: false, schema: schema1 },
  },
};
const schema575: JsonSchema = { kind: 'array', element: schema574 };
const schema576: JsonSchema = {
  kind: 'record',
  fields: {
    basisWords: { optional: false, schema: schema2 },
    cartan: { optional: false, schema: schema2 },
    completeProducts: { optional: false, schema: schema8 },
    family: { optional: false, schema: schema522 },
    name: { optional: false, schema: schema3 },
    parameters: { optional: false, schema: schema532 },
    products: { optional: false, schema: schema573 },
    rank: { optional: false, schema: schema0 },
    variables: { optional: false, schema: schema7 },
    wordProducts: { optional: false, schema: schema575 },
  },
};
const schema577: JsonSchema = { kind: 'array', element: schema576 };
const schema578: JsonSchema = { kind: 'literal', value: 'chevie-hecke-standard-basis-v1' };
const schema579: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema577 },
    coefficientDependency: { optional: false, schema: schema535 },
    coefficientSchema: { optional: false, schema: schema3 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema578 },
    source: { optional: false, schema: schema59 },
    sourceFiles: { optional: false, schema: schema163 },
  },
};
const schema580: JsonSchema = { kind: 'array', element: schema543 };
const schema581: JsonSchema = { kind: 'array', element: schema580 };
const schema582: JsonSchema = {
  kind: 'record',
  fields: {
    cartan: { optional: false, schema: schema2 },
    centralizers: { optional: false, schema: schema7 },
    classSizes: { optional: false, schema: schema7 },
    classWords: { optional: false, schema: schema2 },
    columnPartitions: { optional: false, schema: schema2 },
    construction: { optional: false, schema: schema3 },
    directSpecializationValues: { optional: true, schema: schema581 },
    family: { optional: false, schema: schema519 },
    groupValues: { optional: false, schema: schema14 },
    name: { optional: false, schema: schema3 },
    order: { optional: false, schema: schema3 },
    parameters: { optional: false, schema: schema532 },
    rank: { optional: false, schema: schema0 },
    rowPartitions: { optional: false, schema: schema2 },
    values: { optional: false, schema: schema532 },
    variables: { optional: false, schema: schema7 },
  },
};
const schema583: JsonSchema = { kind: 'array', element: schema582 };
const schema584: JsonSchema = { kind: 'literal', value: 'chevie-hecke-type-a-characters-v1' };
const schema585: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema583 },
    coefficientDependency: { optional: false, schema: schema535 },
    coefficientSchema: { optional: false, schema: schema3 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema584 },
    source: { optional: false, schema: schema59 },
    sourceFiles: { optional: false, schema: schema163 },
  },
};
const schema586: JsonSchema = { kind: 'tuple', elements: [schema22, schema543, schema22] };
const schema587: JsonSchema = {
  kind: 'record',
  fields: {
    cartan: { optional: false, schema: schema2 },
    construction: { optional: false, schema: schema3 },
    directSpecializationElements: { optional: true, schema: schema586 },
    family: { optional: false, schema: schema519 },
    groupDimensions: { optional: false, schema: schema7 },
    groupSchurElements: { optional: false, schema: schema7 },
    name: { optional: false, schema: schema3 },
    order: { optional: false, schema: schema3 },
    parameters: { optional: false, schema: schema532 },
    rank: { optional: false, schema: schema0 },
    rowPartitions: { optional: false, schema: schema2 },
    schurElements: { optional: false, schema: schema531 },
    traceValues: { optional: false, schema: schema532 },
    traceWords: { optional: false, schema: schema2 },
    variables: { optional: false, schema: schema7 },
  },
};
const schema588: JsonSchema = { kind: 'array', element: schema587 };
const schema589: JsonSchema = { kind: 'literal', value: 'chevie-hecke-type-a-schur-v1' };
const schema590: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema588 },
    coefficientDependency: { optional: false, schema: schema535 },
    coefficientSchema: { optional: false, schema: schema3 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema589 },
    source: { optional: false, schema: schema59 },
    sourceFiles: { optional: false, schema: schema163 },
  },
};
const schema591: JsonSchema = {
  kind: 'record',
  fields: {
    cartan: { optional: false, schema: schema2 },
    centralizers: { optional: false, schema: schema7 },
    classSizes: { optional: false, schema: schema7 },
    classWords: { optional: false, schema: schema2 },
    columnBipartitions: { optional: false, schema: schema54 },
    columnLabels: { optional: false, schema: schema7 },
    family: { optional: false, schema: schema520 },
    groupValues: { optional: false, schema: schema14 },
    name: { optional: false, schema: schema3 },
    order: { optional: false, schema: schema3 },
    parameters: { optional: false, schema: schema532 },
    rank: { optional: false, schema: schema0 },
    rowBipartitions: { optional: false, schema: schema54 },
    rowLabels: { optional: false, schema: schema7 },
    values: { optional: false, schema: schema532 },
    variables: { optional: false, schema: schema7 },
  },
};
const schema592: JsonSchema = { kind: 'array', element: schema591 };
const schema593: JsonSchema = { kind: 'literal', value: 'chevie-hecke-type-b-characters-v1' };
const schema594: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema592 },
    coefficientDependency: { optional: false, schema: schema535 },
    coefficientSchema: { optional: false, schema: schema3 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema593 },
    source: { optional: false, schema: schema59 },
    sourceFiles: { optional: false, schema: schema163 },
  },
};
const schema595: JsonSchema = { kind: 'union', alternatives: [schema22, schema524] };
const schema596: JsonSchema = { kind: 'array', element: schema595 };
const schema597: JsonSchema = {
  kind: 'record',
  fields: {
    cartan: { optional: false, schema: schema2 },
    construction: { optional: false, schema: schema3 },
    directSpecializationElements: { optional: true, schema: schema596 },
    family: { optional: false, schema: schema520 },
    groupDimensions: { optional: false, schema: schema7 },
    groupSchurElements: { optional: false, schema: schema7 },
    name: { optional: false, schema: schema3 },
    order: { optional: false, schema: schema3 },
    parameters: { optional: false, schema: schema532 },
    rank: { optional: false, schema: schema0 },
    rowBipartitions: { optional: false, schema: schema54 },
    rowLabels: { optional: false, schema: schema7 },
    schurElements: { optional: false, schema: schema531 },
    traceValues: { optional: false, schema: schema532 },
    traceWords: { optional: false, schema: schema2 },
    variables: { optional: false, schema: schema7 },
  },
};
const schema598: JsonSchema = { kind: 'array', element: schema597 };
const schema599: JsonSchema = { kind: 'literal', value: 'chevie-hecke-type-b-schur-v1' };
const schema600: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema598 },
    coefficientDependency: { optional: false, schema: schema535 },
    coefficientSchema: { optional: false, schema: schema3 },
    conventions: { optional: false, schema: schema3 },
    formulaReference: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema599 },
    source: { optional: false, schema: schema59 },
    sourceFiles: { optional: false, schema: schema163 },
  },
};
const schema601: JsonSchema = {
  kind: 'record',
  fields: {
    bipartition: { optional: false, schema: schema2 },
    degeneracy: { optional: true, schema: schema379 },
  },
};
const schema602: JsonSchema = { kind: 'array', element: schema601 };
const schema603: JsonSchema = {
  kind: 'record',
  fields: {
    cartan: { optional: false, schema: schema2 },
    centralizers: { optional: false, schema: schema7 },
    classSizes: { optional: false, schema: schema7 },
    classWords: { optional: false, schema: schema2 },
    columnLabels: { optional: false, schema: schema7 },
    columnParameters: { optional: false, schema: schema602 },
    family: { optional: false, schema: schema86 },
    groupValues: { optional: false, schema: schema14 },
    name: { optional: false, schema: schema3 },
    nativeDirectValues: { optional: true, schema: schema581 },
    order: { optional: false, schema: schema3 },
    parameters: { optional: false, schema: schema532 },
    rank: { optional: false, schema: schema0 },
    rowLabels: { optional: false, schema: schema7 },
    rowParameters: { optional: false, schema: schema602 },
    specializationOf: { optional: true, schema: schema3 },
    values: { optional: false, schema: schema532 },
    variables: { optional: false, schema: schema7 },
  },
};
const schema604: JsonSchema = { kind: 'array', element: schema603 };
const schema605: JsonSchema = { kind: 'literal', value: 'chevie-hecke-type-d-characters-v1' };
const schema606: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema604 },
    coefficientDependency: { optional: false, schema: schema535 },
    coefficientSchema: { optional: false, schema: schema3 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema605 },
    source: { optional: false, schema: schema59 },
    sourceFiles: { optional: false, schema: schema163 },
  },
};
const schema607: JsonSchema = {
  kind: 'record',
  fields: {
    cartan: { optional: false, schema: schema2 },
    construction: { optional: false, schema: schema3 },
    directSpecializationElements: { optional: true, schema: schema545 },
    family: { optional: false, schema: schema86 },
    groupDimensions: { optional: false, schema: schema7 },
    groupSchurElements: { optional: false, schema: schema7 },
    name: { optional: false, schema: schema3 },
    order: { optional: false, schema: schema3 },
    parameters: { optional: false, schema: schema532 },
    rank: { optional: false, schema: schema0 },
    rowLabels: { optional: false, schema: schema7 },
    rowParameters: { optional: false, schema: schema602 },
    schurElements: { optional: false, schema: schema531 },
    traceValues: { optional: false, schema: schema532 },
    traceWords: { optional: false, schema: schema2 },
    variables: { optional: false, schema: schema7 },
  },
};
const schema608: JsonSchema = { kind: 'array', element: schema607 };
const schema609: JsonSchema = { kind: 'literal', value: 'chevie-hecke-type-d-schur-v1' };
const schema610: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema608 },
    coefficientDependency: { optional: false, schema: schema535 },
    coefficientSchema: { optional: false, schema: schema3 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema609 },
    source: { optional: false, schema: schema59 },
    sourceFiles: { optional: false, schema: schema163 },
  },
};
const schema611: JsonSchema = { kind: 'literal', value: 'gl-torus' };
const schema612: JsonSchema = { kind: 'literal', value: 'pgl-torus' };
const schema613: JsonSchema = { kind: 'literal', value: 'pgl-torus-inverse' };
const schema614: JsonSchema = { kind: 'literal', value: 'gl-shear' };
const schema615: JsonSchema = { kind: 'literal', value: 'torus' };
const schema616: JsonSchema = { kind: 'literal', value: 'torus-inverse' };
const schema617: JsonSchema = {
  kind: 'union',
  alternatives: [
    schema67,
    schema66,
    schema438,
    schema437,
    schema611,
    schema612,
    schema613,
    schema614,
    schema615,
    schema616,
  ],
};
const schema618: JsonSchema = {
  kind: 'record',
  fields: {
    componentGroupOrder: { optional: false, schema: schema0 },
    dimBu: { optional: false, schema: schema0 },
    dimension: { optional: false, schema: schema0 },
    name: { optional: false, schema: schema3 },
    partition: { optional: false, schema: schema1 },
  },
};
const schema619: JsonSchema = { kind: 'array', element: schema618 };
const schema620: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    L: { optional: false, schema: schema17 },
    blocks: { optional: false, schema: schema2 },
    characteristic: { optional: false, schema: schema0 },
    classPartitions: { optional: false, schema: schema2 },
    columnNames: { optional: false, schema: schema7 },
    dimBu: { optional: false, schema: schema1 },
    family: { optional: false, schema: schema617 },
    geometricClasses: { optional: false, schema: schema619 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    omega: { optional: false, schema: schema17 },
    parameters: { optional: false, schema: schema1 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeRank: { optional: false, schema: schema0 },
    rootRank: { optional: false, schema: schema0 },
    rowNames: { optional: false, schema: schema7 },
    scalar: { optional: false, schema: schema17 },
    series: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    specializations: { optional: false, schema: schema229 },
  },
};
const schema621: JsonSchema = { kind: 'array', element: schema620 };
const schema622: JsonSchema = { kind: 'literal', value: 'chevie-icc-a-v1' };
const schema623: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema621 },
    coefficientBasis: { optional: false, schema: schema7 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema58 },
    schema: { optional: false, schema: schema622 },
    source: { optional: false, schema: schema59 },
    status: { optional: false, schema: schema3 },
  },
};
const schema624: JsonSchema = { kind: 'literal', value: 'sp-torus' };
const schema625: JsonSchema = { kind: 'literal', value: 'csp-shear' };
const schema626: JsonSchema = { kind: 'literal', value: 'so-reordered' };
const schema627: JsonSchema = {
  kind: 'union',
  alternatives: [
    schema46,
    schema68,
    schema9,
    schema10,
    schema11,
    schema12,
    schema624,
    schema625,
    schema626,
  ],
};
const schema628: JsonSchema = {
  kind: 'record',
  fields: {
    componentCharacterNames: { optional: false, schema: schema7 },
    componentGroupOrder: { optional: false, schema: schema0 },
    dimBu: { optional: false, schema: schema0 },
    dimension: { optional: false, schema: schema0 },
    epsilonZeroParts: { optional: true, schema: schema1 },
    name: { optional: false, schema: schema3 },
    partition: { optional: false, schema: schema1 },
    sourceComponentGroupOrder: { optional: true, schema: schema0 },
    sourceElementOrders: { optional: true, schema: schema2 },
  },
};
const schema629: JsonSchema = { kind: 'array', element: schema628 };
const schema630: JsonSchema = {
  kind: 'record',
  fields: {
    L: { optional: false, schema: schema17 },
    blocks: { optional: false, schema: schema2 },
    centralCharacter: { optional: false, schema: schema21 },
    columnNames: { optional: false, schema: schema7 },
    dimBu: { optional: false, schema: schema1 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    omega: { optional: false, schema: schema17 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeRank: { optional: false, schema: schema0 },
    rowNames: { optional: false, schema: schema7 },
    scalar: { optional: false, schema: schema17 },
    series: { optional: false, schema: schema0 },
    seriesCount: { optional: false, schema: schema0 },
    sourceLocalSystems: { optional: false, schema: schema2 },
    sourceRowNames: { optional: false, schema: schema7 },
    specializations: { optional: false, schema: schema229 },
  },
};
const schema631: JsonSchema = { kind: 'array', element: schema630 };
const schema632: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    characteristic: { optional: false, schema: schema0 },
    classPartitions: { optional: false, schema: schema2 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema627 },
    geometricClasses: { optional: false, schema: schema629 },
    rootRank: { optional: false, schema: schema0 },
    selection: { optional: false, schema: schema3 },
    series: { optional: false, schema: schema631 },
    seriesCount: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceCharacteristic: { optional: false, schema: schema0 },
  },
};
const schema633: JsonSchema = { kind: 'array', element: schema632 };
const schema634: JsonSchema = { kind: 'literal', value: 'chevie-icc-bc-v1' };
const schema635: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema633 },
    coefficientBasis: { optional: false, schema: schema7 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema58 },
    schema: { optional: false, schema: schema634 },
    source: { optional: false, schema: schema59 },
    status: { optional: false, schema: schema3 },
  },
};
const schema636: JsonSchema = { kind: 'literal', value: 'gspin-inverse' };
const schema637: JsonSchema = { kind: 'literal', value: 'halfspin-torus' };
const schema638: JsonSchema = { kind: 'literal', value: 'cso-shear' };
const schema639: JsonSchema = {
  kind: 'union',
  alternatives: [
    schema46,
    schema68,
    schema9,
    schema70,
    schema69,
    schema375,
    schema71,
    schema636,
    schema28,
    schema637,
    schema626,
    schema638,
  ],
};
const schema640: JsonSchema = {
  kind: 'record',
  fields: {
    centralCharacter: { optional: false, schema: schema21 },
    localSystems: { optional: false, schema: schema19 },
    relativeCartan: { optional: false, schema: schema2 },
  },
};
const schema641: JsonSchema = { kind: 'array', element: schema640 };
const schema642: JsonSchema = {
  kind: 'record',
  fields: {
    componentGroupOrders: { optional: false, schema: schema1 },
    series: { optional: false, schema: schema641 },
    status: { optional: false, schema: schema3 },
  },
};
const schema643: JsonSchema = {
  kind: 'record',
  fields: {
    basis: { optional: false, schema: schema2 },
    inverseBasis: { optional: false, schema: schema2 },
    referenceOnlyNative: { optional: false, schema: schema642 },
    sourceSimpleCoroots: { optional: false, schema: schema2 },
    sourceSimpleRoots: { optional: false, schema: schema2 },
    sourceToInputRoots: { optional: false, schema: schema1 },
    status: { optional: false, schema: schema3 },
  },
};
const schema644: JsonSchema = {
  kind: 'record',
  fields: {
    L: { optional: false, schema: schema17 },
    blocks: { optional: false, schema: schema2 },
    centralCharacter: { optional: false, schema: schema21 },
    columnNames: { optional: false, schema: schema7 },
    dimBu: { optional: false, schema: schema1 },
    faithful: { optional: false, schema: schema8 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    omega: { optional: false, schema: schema17 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeRank: { optional: false, schema: schema0 },
    rowNames: { optional: false, schema: schema7 },
    scalar: { optional: false, schema: schema17 },
    series: { optional: false, schema: schema0 },
    seriesCount: { optional: false, schema: schema0 },
    sourceLocalSystems: { optional: false, schema: schema2 },
    sourceRowNames: { optional: false, schema: schema7 },
    specializations: { optional: false, schema: schema229 },
  },
};
const schema645: JsonSchema = { kind: 'array', element: schema644 };
const schema646: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    characteristic: { optional: false, schema: schema0 },
    classPartitions: { optional: false, schema: schema2 },
    constructorField: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema639 },
    fieldBranch: { optional: false, schema: schema75 },
    geometricClasses: { optional: false, schema: schema629 },
    orientation: { optional: false, schema: schema379 },
    rank: { optional: false, schema: schema0 },
    rootRank: { optional: false, schema: schema0 },
    rootTransport: { optional: true, schema: schema643 },
    selection: { optional: false, schema: schema3 },
    series: { optional: false, schema: schema645 },
    seriesCount: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceCharacteristic: { optional: false, schema: schema0 },
  },
};
const schema647: JsonSchema = { kind: 'array', element: schema646 };
const schema648: JsonSchema = { kind: 'literal', value: 'chevie-icc-d-v1' };
const schema649: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema647 },
    coefficientBasis: { optional: false, schema: schema7 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema58 },
    schema: { optional: false, schema: schema648 },
    source: { optional: false, schema: schema59 },
    status: { optional: false, schema: schema3 },
  },
};
const schema650: JsonSchema = {
  kind: 'record',
  fields: {
    cartan: { optional: false, schema: schema2 },
    inputGeneratorWords: { optional: false, schema: schema2 },
    twiceCoweights: { optional: false, schema: schema2 },
  },
};
const schema651: JsonSchema = {
  kind: 'record',
  fields: {
    baseComponentGroupOrder: { optional: false, schema: schema0 },
    componentCharacterNames: { optional: false, schema: schema7 },
    componentGroupOrder: { optional: false, schema: schema0 },
    covered: { optional: false, schema: schema8 },
    dimBu: { optional: false, schema: schema0 },
    dimension: { optional: false, schema: schema0 },
    name: { optional: false, schema: schema3 },
    partition: { optional: false, schema: schema1 },
    sourceComponentGroupOrder: { optional: false, schema: schema0 },
    sourceElementOrders: { optional: false, schema: schema2 },
    sourceWeightedDynkin: { optional: false, schema: schema1 },
    weightedDynkin: { optional: false, schema: schema1 },
  },
};
const schema652: JsonSchema = { kind: 'array', element: schema651 };
const schema653: JsonSchema = {
  kind: 'record',
  fields: {
    error: { optional: false, schema: schema3 },
    status: { optional: false, schema: schema3 },
  },
};
const schema654: JsonSchema = {
  kind: 'record',
  fields: {
    certificate: { optional: false, schema: schema3 },
    frobenius: { optional: false, schema: schema2 },
    normalizedCoroots: { optional: false, schema: schema2 },
    normalizedRoots: { optional: false, schema: schema2 },
    rootPermutation: { optional: false, schema: schema1 },
    sourceToGeometricClasses: { optional: false, schema: schema1 },
  },
};
const schema655: JsonSchema = {
  kind: 'record',
  fields: {
    L: { optional: false, schema: schema17 },
    blocks: { optional: false, schema: schema2 },
    centralCharacter: { optional: false, schema: schema21 },
    columnNames: { optional: false, schema: schema7 },
    dimBu: { optional: false, schema: schema1 },
    faithful: { optional: false, schema: schema330 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    omega: { optional: false, schema: schema17 },
    quotientLocalSystems: { optional: false, schema: schema2 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeFrobenius: { optional: false, schema: schema1 },
    relativeRank: { optional: false, schema: schema0 },
    rowNames: { optional: false, schema: schema7 },
    scalar: { optional: false, schema: schema17 },
    series: { optional: false, schema: schema0 },
    seriesCount: { optional: false, schema: schema0 },
    sourceCentralCharacter: { optional: false, schema: schema21 },
    sourceLocalSystems: { optional: false, schema: schema2 },
    sourceRowNames: { optional: false, schema: schema7 },
    specializations: { optional: false, schema: schema229 },
  },
};
const schema656: JsonSchema = {
  kind: 'record',
  fields: {
    L: { optional: false, schema: schema17 },
    blocks: { optional: false, schema: schema2 },
    centralCharacter: { optional: false, schema: schema21 },
    columnNames: { optional: false, schema: schema7 },
    dimBu: { optional: false, schema: schema1 },
    faithful: { optional: false, schema: schema293 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    omega: { optional: false, schema: schema17 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeFrobenius: { optional: false, schema: schema1 },
    relativeRank: { optional: false, schema: schema0 },
    rowNames: { optional: false, schema: schema7 },
    scalar: { optional: false, schema: schema17 },
    series: { optional: false, schema: schema0 },
    seriesCount: { optional: false, schema: schema0 },
    sourceCentralCharacter: { optional: false, schema: schema21 },
    sourceLocalSystems: { optional: false, schema: schema2 },
    sourceRowNames: { optional: false, schema: schema7 },
    specializations: { optional: false, schema: schema229 },
  },
};
const schema657: JsonSchema = { kind: 'tuple', elements: [schema655, schema656] };
const schema658: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    centerTransport: { optional: false, schema: schema650 },
    centralKernel: { optional: false, schema: schema413 },
    characteristic: { optional: false, schema: schema0 },
    classPartitions: { optional: false, schema: schema2 },
    constructorField: { optional: false, schema: schema0 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema71 },
    fieldBranch: { optional: false, schema: schema75 },
    geometricClasses: { optional: false, schema: schema652 },
    nativeICC: { optional: false, schema: schema653 },
    orientation: { optional: false, schema: schema379 },
    rank: { optional: false, schema: schema0 },
    rootFrameTransport: { optional: false, schema: schema654 },
    rootRank: { optional: false, schema: schema0 },
    selection: { optional: false, schema: schema3 },
    series: { optional: false, schema: schema657 },
    seriesCount: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simplePermutation: { optional: false, schema: schema1 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceCharacteristic: { optional: false, schema: schema0 },
    twisted: { optional: false, schema: schema293 },
  },
};
const schema659: JsonSchema = { kind: 'array', element: schema658 };
const schema660: JsonSchema = { kind: 'literal', value: 'chevie-icc-half-spin-twisted-v1' };
const schema661: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema659 },
    coefficientBasis: { optional: false, schema: schema7 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema58 },
    schema: { optional: false, schema: schema660 },
    source: { optional: false, schema: schema59 },
    status: { optional: false, schema: schema3 },
  },
};
const schema662: JsonSchema = { kind: 'literal', value: 'sl-torus' };
const schema663: JsonSchema = { kind: 'literal', value: 'slmod-torus' };
const schema664: JsonSchema = { kind: 'literal', value: 'sl-torus-inverse' };
const schema665: JsonSchema = { kind: 'literal', value: 'sl-shear' };
const schema666: JsonSchema = { kind: 'literal', value: 'slmod-shear' };
const schema667: JsonSchema = { kind: 'literal', value: 'sl-roots-reordered' };
const schema668: JsonSchema = {
  kind: 'union',
  alternatives: [
    schema65,
    schema437,
    schema67,
    schema66,
    schema662,
    schema663,
    schema664,
    schema665,
    schema666,
    schema667,
  ],
};
const schema669: JsonSchema = {
  kind: 'record',
  fields: {
    L: { optional: false, schema: schema17 },
    blocks: { optional: false, schema: schema2 },
    centralCharacter: { optional: false, schema: schema21 },
    centralCharacterOrder: { optional: false, schema: schema0 },
    columnNames: { optional: false, schema: schema7 },
    dimBu: { optional: false, schema: schema1 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    omega: { optional: false, schema: schema17 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeRank: { optional: false, schema: schema0 },
    rowNames: { optional: false, schema: schema7 },
    scalar: { optional: false, schema: schema17 },
    series: { optional: false, schema: schema0 },
    seriesCount: { optional: false, schema: schema0 },
    specializations: { optional: false, schema: schema229 },
  },
};
const schema670: JsonSchema = { kind: 'array', element: schema669 };
const schema671: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    characteristic: { optional: false, schema: schema0 },
    classPartitions: { optional: false, schema: schema2 },
    componentCharacterNames: { optional: false, schema: schema14 },
    family: { optional: false, schema: schema668 },
    geometricClasses: { optional: false, schema: schema619 },
    parameters: { optional: false, schema: schema1 },
    rootRank: { optional: false, schema: schema0 },
    selection: { optional: false, schema: schema3 },
    series: { optional: false, schema: schema670 },
    seriesCount: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceCharacteristic: { optional: false, schema: schema0 },
  },
};
const schema672: JsonSchema = { kind: 'array', element: schema671 };
const schema673: JsonSchema = { kind: 'literal', value: 'chevie-icc-split-a-center-v1' };
const schema674: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema672 },
    coefficientBasis: { optional: false, schema: schema7 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema58 },
    schema: { optional: false, schema: schema673 },
    source: { optional: false, schema: schema59 },
    status: { optional: false, schema: schema3 },
  },
};
const schema675: JsonSchema = {
  kind: 'record',
  fields: {
    characterCentralValues: { optional: false, schema: schema2 },
    componentCharacterFrobenius: { optional: false, schema: schema1 },
    componentCharacterNames: { optional: false, schema: schema7 },
    componentCharacters: { optional: false, schema: schema2 },
    componentClassFrobenius: { optional: false, schema: schema1 },
    componentClassNames: { optional: false, schema: schema7 },
    componentGroupOrder: { optional: false, schema: schema0 },
    effectiveCharacterLifts: { optional: false, schema: schema1 },
    name: { optional: false, schema: schema3 },
    rationalClassRepresentatives: { optional: false, schema: schema1 },
    retainedCharacters: { optional: false, schema: schema1 },
  },
};
const schema676: JsonSchema = { kind: 'array', element: schema675 };
const schema677: JsonSchema = {
  kind: 'record',
  fields: {
    centerGeneratorImages: { optional: false, schema: schema2 },
    classes: { optional: false, schema: schema676 },
  },
};
const schema678: JsonSchema = {
  kind: 'record',
  fields: {
    L: { optional: false, schema: schema17 },
    blocks: { optional: false, schema: schema2 },
    centralCharacter: { optional: false, schema: schema21 },
    columnNames: { optional: false, schema: schema7 },
    dimBu: { optional: false, schema: schema1 },
    faithful: { optional: false, schema: schema330 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    omega: { optional: false, schema: schema17 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeFrobenius: { optional: false, schema: schema1 },
    relativeRank: { optional: false, schema: schema0 },
    rowNames: { optional: false, schema: schema7 },
    scalar: { optional: false, schema: schema17 },
    series: { optional: false, schema: schema0 },
    seriesCount: { optional: false, schema: schema0 },
    sourceLocalSystems: { optional: false, schema: schema2 },
    sourceRowNames: { optional: false, schema: schema7 },
    specializations: { optional: false, schema: schema229 },
  },
};
const schema679: JsonSchema = { kind: 'array', element: schema678 };
const schema680: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    characteristic: { optional: false, schema: schema0 },
    classPartitions: { optional: false, schema: schema2 },
    componentDescent: { optional: true, schema: schema677 },
    constructorField: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema483 },
    fieldBranch: { optional: false, schema: schema22 },
    geometricClasses: { optional: false, schema: schema629 },
    orientation: { optional: false, schema: schema379 },
    rank: { optional: false, schema: schema0 },
    rootRank: { optional: false, schema: schema0 },
    selection: { optional: false, schema: schema3 },
    series: { optional: false, schema: schema679 },
    seriesCount: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simplePermutation: { optional: false, schema: schema1 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceCharacteristic: { optional: false, schema: schema0 },
  },
};
const schema681: JsonSchema = { kind: 'array', element: schema680 };
const schema682: JsonSchema = { kind: 'literal', value: 'chevie-icc-triality-v1' };
const schema683: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema681 },
    coefficientBasis: { optional: false, schema: schema7 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema58 },
    schema: { optional: false, schema: schema682 },
    source: { optional: false, schema: schema59 },
    status: { optional: false, schema: schema3 },
  },
};
const schema684: JsonSchema = { kind: 'literal', value: 'gspin-inverse-' };
const schema685: JsonSchema = {
  kind: 'union',
  alternatives: [
    schema123,
    schema122,
    schema166,
    schema167,
    schema168,
    schema376,
    schema505,
    schema684,
  ],
};
const schema686: JsonSchema = {
  kind: 'record',
  fields: {
    componentCharacterNames: { optional: false, schema: schema7 },
    componentGroupOrder: { optional: false, schema: schema0 },
    dimBu: { optional: false, schema: schema0 },
    dimension: { optional: false, schema: schema0 },
    name: { optional: false, schema: schema3 },
    partition: { optional: false, schema: schema1 },
    sourceComponentGroupOrder: { optional: true, schema: schema0 },
    sourceElementOrders: { optional: true, schema: schema2 },
  },
};
const schema687: JsonSchema = { kind: 'array', element: schema686 };
const schema688: JsonSchema = {
  kind: 'record',
  fields: {
    L: { optional: false, schema: schema17 },
    blocks: { optional: false, schema: schema2 },
    centralCharacter: { optional: false, schema: schema21 },
    columnNames: { optional: false, schema: schema7 },
    dimBu: { optional: false, schema: schema1 },
    faithful: { optional: false, schema: schema8 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    omega: { optional: false, schema: schema17 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeFrobenius: { optional: false, schema: schema1 },
    relativeRank: { optional: false, schema: schema0 },
    rowNames: { optional: false, schema: schema7 },
    scalar: { optional: false, schema: schema17 },
    series: { optional: false, schema: schema0 },
    seriesCount: { optional: false, schema: schema0 },
    sourceLocalSystems: { optional: false, schema: schema2 },
    sourceRowNames: { optional: false, schema: schema7 },
    specializations: { optional: false, schema: schema229 },
  },
};
const schema689: JsonSchema = { kind: 'array', element: schema688 };
const schema690: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    characteristic: { optional: false, schema: schema0 },
    classPartitions: { optional: false, schema: schema2 },
    constructorField: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema685 },
    fieldBranch: { optional: false, schema: schema75 },
    geometricClasses: { optional: false, schema: schema687 },
    rank: { optional: false, schema: schema0 },
    rootRank: { optional: false, schema: schema0 },
    selection: { optional: false, schema: schema3 },
    series: { optional: false, schema: schema689 },
    seriesCount: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceCharacteristic: { optional: false, schema: schema0 },
  },
};
const schema691: JsonSchema = { kind: 'array', element: schema690 };
const schema692: JsonSchema = { kind: 'literal', value: 'chevie-icc-twisted-d-v1' };
const schema693: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema691 },
    coefficientBasis: { optional: false, schema: schema7 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema58 },
    schema: { optional: false, schema: schema692 },
    source: { optional: false, schema: schema59 },
    status: { optional: false, schema: schema3 },
  },
};
const schema694: JsonSchema = { kind: 'literal', value: 'u' };
const schema695: JsonSchema = { kind: 'literal', value: 'su' };
const schema696: JsonSchema = { kind: 'literal', value: 'psu' };
const schema697: JsonSchema = { kind: 'literal', value: 'sumod' };
const schema698: JsonSchema = { kind: 'literal', value: 'su-shear' };
const schema699: JsonSchema = { kind: 'literal', value: 'sumod-shear' };
const schema700: JsonSchema = { kind: 'literal', value: 'su-torus' };
const schema701: JsonSchema = { kind: 'literal', value: 'su-torus-central-inverse' };
const schema702: JsonSchema = { kind: 'literal', value: 'sumod-torus' };
const schema703: JsonSchema = { kind: 'literal', value: 'su-roots-reordered' };
const schema704: JsonSchema = {
  kind: 'union',
  alternatives: [
    schema694,
    schema695,
    schema696,
    schema697,
    schema698,
    schema699,
    schema700,
    schema701,
    schema702,
    schema703,
  ],
};
const schema705: JsonSchema = {
  kind: 'record',
  fields: {
    L: { optional: false, schema: schema17 },
    blocks: { optional: false, schema: schema2 },
    centralCharacter: { optional: false, schema: schema21 },
    centralCharacterOrder: { optional: false, schema: schema0 },
    columnNames: { optional: false, schema: schema7 },
    dimBu: { optional: false, schema: schema1 },
    effectiveLocalSystems: { optional: false, schema: schema2 },
    effectiveRowNames: { optional: false, schema: schema7 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    omega: { optional: false, schema: schema17 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeFrobenius: { optional: false, schema: schema1 },
    relativeRank: { optional: false, schema: schema0 },
    relativeSimpleRootOrder: { optional: false, schema: schema1 },
    rowNames: { optional: false, schema: schema7 },
    scalar: { optional: false, schema: schema17 },
    series: { optional: false, schema: schema0 },
    seriesCount: { optional: false, schema: schema0 },
    sourceRelativeCartan: { optional: false, schema: schema2 },
    sourceRelativeFrobenius: { optional: false, schema: schema1 },
    specializations: { optional: false, schema: schema229 },
  },
};
const schema706: JsonSchema = { kind: 'array', element: schema705 };
const schema707: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    characteristic: { optional: false, schema: schema0 },
    classPartitions: { optional: false, schema: schema2 },
    constructorField: { optional: false, schema: schema0 },
    effectiveComponentCharacterNames: { optional: false, schema: schema14 },
    effectiveComponentOrders: { optional: false, schema: schema1 },
    family: { optional: false, schema: schema704 },
    fieldBranch: { optional: false, schema: schema75 },
    geometricClasses: { optional: false, schema: schema619 },
    geometricComponentCharacterNames: { optional: false, schema: schema14 },
    parameters: { optional: false, schema: schema1 },
    rootFrobenius: { optional: false, schema: schema1 },
    rootRank: { optional: false, schema: schema0 },
    selection: { optional: false, schema: schema3 },
    series: { optional: false, schema: schema706 },
    seriesCount: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceCharacteristic: { optional: false, schema: schema0 },
  },
};
const schema708: JsonSchema = { kind: 'array', element: schema707 };
const schema709: JsonSchema = { kind: 'literal', value: 'chevie-icc-unitary-a-v1' };
const schema710: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema708 },
    coefficientBasis: { optional: false, schema: schema7 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema58 },
    schema: { optional: false, schema: schema709 },
    source: { optional: false, schema: schema59 },
    status: { optional: false, schema: schema3 },
  },
};
const schema711: JsonSchema = {
  kind: 'record',
  fields: {
    blockRoots: { optional: false, schema: schema2 },
    blockSizes: { optional: false, schema: schema1 },
    chain: { optional: false, schema: schema1 },
    degreeIndex: { optional: false, schema: schema5 },
    factorCharacters: { optional: false, schema: schema436 },
    factors: { optional: false, schema: schema479 },
    family: { optional: false, schema: schema439 },
    groupCharacters: { optional: false, schema: schema435 },
    inducedDegrees: { optional: false, schema: schema6 },
    induction: { optional: false, schema: schema17 },
    leviCoroots: { optional: false, schema: schema2 },
    leviDegrees: { optional: false, schema: schema6 },
    leviFrobenius: { optional: false, schema: schema2 },
    leviPartitions: { optional: false, schema: schema54 },
    leviRoots: { optional: false, schema: schema2 },
    leviSimpleRoots: { optional: false, schema: schema1 },
    nativeLeviNames: { optional: false, schema: schema7 },
    parameters: { optional: false, schema: schema1 },
    permutation: { optional: false, schema: schema440 },
    rank: { optional: false, schema: schema0 },
    restriction: { optional: false, schema: schema17 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    twistWord: { optional: false, schema: schema1 },
  },
};
const schema712: JsonSchema = { kind: 'array', element: schema711 };
const schema713: JsonSchema = { kind: 'literal', value: 'chevie-lusztig-a-v1' };
const schema714: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema712 },
    coefficientDomain: { optional: false, schema: schema57 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema58 },
    schema: { optional: false, schema: schema713 },
    source: { optional: false, schema: schema59 },
    sourceFiles: { optional: false, schema: schema163 },
  },
};
const schema715: JsonSchema = {
  kind: 'record',
  fields: {
    blocks: { optional: false, schema: schema1 },
    extensionDegree: { optional: false, schema: schema0 },
    size: { optional: false, schema: schema0 },
    unitary: { optional: true, schema: schema293 },
  },
};
const schema716: JsonSchema = { kind: 'array', element: schema715 };
const schema717: JsonSchema = {
  kind: 'union',
  alternatives: [schema10, schema68, schema9, schema11, schema12, schema46],
};
const schema718: JsonSchema = {
  kind: 'record',
  fields: {
    A: { optional: false, schema: schema0 },
    a: { optional: false, schema: schema0 },
    frobeniusEigenvalue: { optional: false, schema: schema20 },
  },
};
const schema719: JsonSchema = { kind: 'array', element: schema718 };
const schema720: JsonSchema = {
  kind: 'record',
  fields: {
    blockRoots: { optional: false, schema: schema2 },
    blockSizes: { optional: false, schema: schema1 },
    chain: { optional: false, schema: schema1 },
    classicalRank: { optional: false, schema: schema0 },
    classicalRoots: { optional: false, schema: schema1 },
    comparisonScalars: { optional: false, schema: schema7 },
    degreeIndex: { optional: false, schema: schema5 },
    factorCharacters: { optional: false, schema: schema449 },
    factors: { optional: false, schema: schema716 },
    family: { optional: false, schema: schema717 },
    groupCharacters: { optional: false, schema: schema452 },
    groupMetadata: { optional: false, schema: schema719 },
    inducedDegrees: { optional: false, schema: schema6 },
    induction: { optional: false, schema: schema17 },
    leviCoroots: { optional: false, schema: schema2 },
    leviDegrees: { optional: false, schema: schema6 },
    leviFakeDegrees: { optional: false, schema: schema6 },
    leviFrobenius: { optional: false, schema: schema2 },
    leviMetadata: { optional: false, schema: schema719 },
    leviParameters: { optional: false, schema: schema454 },
    leviRoots: { optional: false, schema: schema2 },
    leviSimpleRoots: { optional: false, schema: schema1 },
    nativeLeviNames: { optional: false, schema: schema7 },
    parameters: { optional: false, schema: schema1 },
    permutation: { optional: false, schema: schema440 },
    rank: { optional: false, schema: schema0 },
    restriction: { optional: false, schema: schema17 },
    signedImage: { optional: false, schema: schema1 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    twistWord: { optional: false, schema: schema1 },
  },
};
const schema721: JsonSchema = { kind: 'array', element: schema720 };
const schema722: JsonSchema = { kind: 'literal', value: 'chevie-lusztig-bc-v1' };
const schema723: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema721 },
    coefficientDomain: { optional: false, schema: schema57 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema58 },
    schema: { optional: false, schema: schema722 },
    source: { optional: false, schema: schema59 },
    sourceFiles: { optional: false, schema: schema163 },
  },
};
const schema724: JsonSchema = { kind: 'union', alternatives: [schema319, schema381] };
const schema725: JsonSchema = {
  kind: 'record',
  fields: {
    A: { optional: false, schema: schema0 },
    a: { optional: false, schema: schema0 },
    degree: { optional: false, schema: schema5 },
    fakeDegree: { optional: false, schema: schema5 },
    name: { optional: false, schema: schema3 },
    parameter: { optional: false, schema: schema724 },
  },
};
const schema726: JsonSchema = { kind: 'array', element: schema725 };
const schema727: JsonSchema = { kind: 'array', element: schema726 };
const schema728: JsonSchema = {
  kind: 'union',
  alternatives: [schema68, schema9, schema71, schema46, schema70, schema69],
};
const schema729: JsonSchema = { kind: 'array', element: schema724 };
const schema730: JsonSchema = { kind: 'array', element: schema729 };
const schema731: JsonSchema = {
  kind: 'record',
  fields: {
    blockRoots: { optional: false, schema: schema2 },
    blockSizes: { optional: false, schema: schema1 },
    chain: { optional: false, schema: schema1 },
    classicalAction: { optional: false, schema: schema1 },
    classicalRank: { optional: false, schema: schema0 },
    classicalRoots: { optional: false, schema: schema1 },
    classicalTwisted: { optional: false, schema: schema8 },
    comparisonScalars: { optional: false, schema: schema7 },
    degreeIndex: { optional: false, schema: schema5 },
    factorCharacters: { optional: false, schema: schema727 },
    factors: { optional: false, schema: schema716 },
    family: { optional: false, schema: schema728 },
    forkOrientation: { optional: false, schema: schema0 },
    groupCharacters: { optional: false, schema: schema467 },
    groupMetadata: { optional: false, schema: schema719 },
    inducedDegrees: { optional: false, schema: schema6 },
    induction: { optional: false, schema: schema17 },
    leviCoroots: { optional: false, schema: schema2 },
    leviDegrees: { optional: false, schema: schema6 },
    leviFakeDegrees: { optional: false, schema: schema6 },
    leviFrobenius: { optional: false, schema: schema2 },
    leviMetadata: { optional: false, schema: schema719 },
    leviParameters: { optional: false, schema: schema730 },
    leviRoots: { optional: false, schema: schema2 },
    leviSimpleRoots: { optional: false, schema: schema1 },
    nativeInduction: { optional: false, schema: schema17 },
    nativeLeviNames: { optional: false, schema: schema7 },
    nativeLeviParameters: { optional: false, schema: schema730 },
    nativeSourceCharacterAction: { optional: false, schema: schema1 },
    nativeTargetCharacterOrder: { optional: false, schema: schema1 },
    orientation: { optional: false, schema: schema379 },
    parameters: { optional: false, schema: schema1 },
    permutation: { optional: false, schema: schema440 },
    rank: { optional: false, schema: schema0 },
    restriction: { optional: false, schema: schema17 },
    signedImage: { optional: false, schema: schema1 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    twistWord: { optional: false, schema: schema1 },
  },
};
const schema732: JsonSchema = { kind: 'array', element: schema731 };
const schema733: JsonSchema = { kind: 'literal', value: 'chevie-lusztig-d-v1' };
const schema734: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema732 },
    coefficientDomain: { optional: false, schema: schema57 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema58 },
    schema: { optional: false, schema: schema733 },
    source: { optional: false, schema: schema59 },
    sourceFiles: { optional: false, schema: schema163 },
  },
};
const schema735: JsonSchema = { kind: 'literal', value: 'a2-split' };
const schema736: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    blockRoots: { optional: false, schema: schema2 },
    blockSizes: { optional: false, schema: schema1 },
    comparisonScalars: { optional: false, schema: schema7 },
    degreeIndex: { optional: false, schema: schema5 },
    factorCharacters: { optional: false, schema: schema477 },
    factors: { optional: false, schema: schema479 },
    family: { optional: false, schema: schema483 },
    groupCharacters: { optional: false, schema: schema485 },
    inducedDegrees: { optional: false, schema: schema6 },
    induction: { optional: false, schema: schema17 },
    kind: { optional: false, schema: schema735 },
    leviCoroots: { optional: false, schema: schema2 },
    leviDegrees: { optional: false, schema: schema6 },
    leviFakeDegrees: { optional: false, schema: schema6 },
    leviFrobenius: { optional: false, schema: schema2 },
    leviParameters: { optional: false, schema: schema487 },
    leviRoots: { optional: false, schema: schema2 },
    leviSimpleRoots: { optional: false, schema: schema1 },
    nativeLeviNames: { optional: false, schema: schema7 },
    orientation: { optional: false, schema: schema379 },
    permutation: { optional: false, schema: schema440 },
    rank: { optional: false, schema: schema0 },
    restriction: { optional: false, schema: schema17 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    torusIndex: { optional: false, schema: schema0 },
    torusName: { optional: false, schema: schema22 },
    twistWord: { optional: false, schema: schema1 },
    within: { optional: false, schema: schema330 },
  },
};
const schema737: JsonSchema = {
  kind: 'record',
  fields: {
    blocks: { optional: false, schema: schema1 },
    extensionDegree: { optional: false, schema: schema0 },
    size: { optional: false, schema: schema0 },
    unitary: { optional: false, schema: schema293 },
  },
};
const schema738: JsonSchema = { kind: 'array', element: schema737 };
const schema739: JsonSchema = { kind: 'literal', value: 'a2-unitary' };
const schema740: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    blockRoots: { optional: false, schema: schema2 },
    blockSizes: { optional: false, schema: schema1 },
    comparisonScalars: { optional: false, schema: schema7 },
    degreeIndex: { optional: false, schema: schema5 },
    factorCharacters: { optional: false, schema: schema477 },
    factors: { optional: false, schema: schema738 },
    family: { optional: false, schema: schema483 },
    groupCharacters: { optional: false, schema: schema485 },
    inducedDegrees: { optional: false, schema: schema6 },
    induction: { optional: false, schema: schema17 },
    kind: { optional: false, schema: schema739 },
    leviCoroots: { optional: false, schema: schema2 },
    leviDegrees: { optional: false, schema: schema6 },
    leviFakeDegrees: { optional: false, schema: schema6 },
    leviFrobenius: { optional: false, schema: schema2 },
    leviParameters: { optional: false, schema: schema487 },
    leviRoots: { optional: false, schema: schema2 },
    leviSimpleRoots: { optional: false, schema: schema1 },
    nativeLeviNames: { optional: false, schema: schema7 },
    orientation: { optional: false, schema: schema379 },
    permutation: { optional: false, schema: schema440 },
    rank: { optional: false, schema: schema0 },
    restriction: { optional: false, schema: schema17 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    torusIndex: { optional: false, schema: schema0 },
    torusName: { optional: false, schema: schema22 },
    twistWord: { optional: false, schema: schema1 },
    within: { optional: false, schema: schema330 },
  },
};
const schema741: JsonSchema = { kind: 'union', alternatives: [schema736, schema740] };
const schema742: JsonSchema = { kind: 'array', element: schema741 };
const schema743: JsonSchema = { kind: 'literal', value: 'chevie-lusztig-triality-a2-v1' };
const schema744: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema742 },
    coefficientDomain: { optional: false, schema: schema57 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema58 },
    schema: { optional: false, schema: schema743 },
    source: { optional: false, schema: schema59 },
    sourceFiles: { optional: false, schema: schema163 },
  },
};
const schema745: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    blockRoots: { optional: false, schema: schema105 },
    blockSizes: { optional: false, schema: schema105 },
    comparisonScalars: { optional: false, schema: schema7 },
    degreeIndex: { optional: false, schema: schema5 },
    factorCharacters: { optional: false, schema: schema477 },
    factors: { optional: false, schema: schema105 },
    family: { optional: false, schema: schema483 },
    groupCharacters: { optional: false, schema: schema485 },
    inducedDegrees: { optional: false, schema: schema6 },
    induction: { optional: false, schema: schema17 },
    kind: { optional: false, schema: schema615 },
    leviCoroots: { optional: false, schema: schema1 },
    leviDegrees: { optional: false, schema: schema6 },
    leviFakeDegrees: { optional: false, schema: schema6 },
    leviFrobenius: { optional: false, schema: schema2 },
    leviParameters: { optional: false, schema: schema487 },
    leviRoots: { optional: false, schema: schema1 },
    leviSimpleRoots: { optional: false, schema: schema105 },
    nativeLeviNames: { optional: false, schema: schema7 },
    orientation: { optional: false, schema: schema379 },
    permutation: { optional: false, schema: schema440 },
    rank: { optional: false, schema: schema0 },
    restriction: { optional: false, schema: schema17 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    torusIndex: { optional: false, schema: schema0 },
    torusName: { optional: false, schema: schema3 },
    twistWord: { optional: false, schema: schema1 },
    within: { optional: false, schema: schema330 },
  },
};
const schema746: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    blockRoots: { optional: false, schema: schema2 },
    blockSizes: { optional: false, schema: schema1 },
    comparisonScalars: { optional: false, schema: schema7 },
    degreeIndex: { optional: false, schema: schema5 },
    factorCharacters: { optional: false, schema: schema477 },
    factors: { optional: false, schema: schema479 },
    family: { optional: false, schema: schema483 },
    groupCharacters: { optional: false, schema: schema485 },
    inducedDegrees: { optional: false, schema: schema6 },
    induction: { optional: false, schema: schema17 },
    kind: { optional: false, schema: schema489 },
    leviCoroots: { optional: false, schema: schema2 },
    leviDegrees: { optional: false, schema: schema6 },
    leviFakeDegrees: { optional: false, schema: schema6 },
    leviFrobenius: { optional: false, schema: schema2 },
    leviParameters: { optional: false, schema: schema487 },
    leviRoots: { optional: false, schema: schema2 },
    leviSimpleRoots: { optional: false, schema: schema1 },
    nativeLeviNames: { optional: false, schema: schema7 },
    orientation: { optional: false, schema: schema379 },
    permutation: { optional: false, schema: schema440 },
    rank: { optional: false, schema: schema0 },
    restriction: { optional: false, schema: schema17 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    torusIndex: { optional: false, schema: schema0 },
    torusName: { optional: false, schema: schema22 },
    twistWord: { optional: false, schema: schema105 },
    within: { optional: false, schema: schema330 },
  },
};
const schema747: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    blockRoots: { optional: false, schema: schema2 },
    blockSizes: { optional: false, schema: schema1 },
    comparisonScalars: { optional: false, schema: schema7 },
    degreeIndex: { optional: false, schema: schema5 },
    factorCharacters: { optional: false, schema: schema477 },
    factors: { optional: false, schema: schema479 },
    family: { optional: false, schema: schema483 },
    groupCharacters: { optional: false, schema: schema485 },
    inducedDegrees: { optional: false, schema: schema6 },
    induction: { optional: false, schema: schema17 },
    kind: { optional: false, schema: schema491 },
    leviCoroots: { optional: false, schema: schema2 },
    leviDegrees: { optional: false, schema: schema6 },
    leviFakeDegrees: { optional: false, schema: schema6 },
    leviFrobenius: { optional: false, schema: schema2 },
    leviParameters: { optional: false, schema: schema487 },
    leviRoots: { optional: false, schema: schema2 },
    leviSimpleRoots: { optional: false, schema: schema1 },
    nativeLeviNames: { optional: false, schema: schema7 },
    orientation: { optional: false, schema: schema379 },
    permutation: { optional: false, schema: schema440 },
    rank: { optional: false, schema: schema0 },
    restriction: { optional: false, schema: schema17 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    torusIndex: { optional: false, schema: schema0 },
    torusName: { optional: false, schema: schema22 },
    twistWord: { optional: false, schema: schema105 },
    within: { optional: false, schema: schema330 },
  },
};
const schema748: JsonSchema = { kind: 'literal', value: 'central-nonsplit' };
const schema749: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    blockRoots: { optional: false, schema: schema2 },
    blockSizes: { optional: false, schema: schema1 },
    comparisonScalars: { optional: false, schema: schema7 },
    degreeIndex: { optional: false, schema: schema5 },
    factorCharacters: { optional: false, schema: schema477 },
    factors: { optional: false, schema: schema479 },
    family: { optional: false, schema: schema483 },
    groupCharacters: { optional: false, schema: schema485 },
    inducedDegrees: { optional: false, schema: schema6 },
    induction: { optional: false, schema: schema17 },
    kind: { optional: false, schema: schema748 },
    leviCoroots: { optional: false, schema: schema2 },
    leviDegrees: { optional: false, schema: schema6 },
    leviFakeDegrees: { optional: false, schema: schema6 },
    leviFrobenius: { optional: false, schema: schema2 },
    leviParameters: { optional: false, schema: schema487 },
    leviRoots: { optional: false, schema: schema2 },
    leviSimpleRoots: { optional: false, schema: schema1 },
    nativeLeviNames: { optional: false, schema: schema7 },
    orientation: { optional: false, schema: schema379 },
    permutation: { optional: false, schema: schema440 },
    rank: { optional: false, schema: schema0 },
    restriction: { optional: false, schema: schema17 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    torusIndex: { optional: false, schema: schema0 },
    torusName: { optional: false, schema: schema22 },
    twistWord: { optional: false, schema: schema1 },
    within: { optional: false, schema: schema8 },
  },
};
const schema750: JsonSchema = { kind: 'literal', value: 'arms-nonsplit' };
const schema751: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    blockRoots: { optional: false, schema: schema2 },
    blockSizes: { optional: false, schema: schema1 },
    comparisonScalars: { optional: false, schema: schema7 },
    degreeIndex: { optional: false, schema: schema5 },
    factorCharacters: { optional: false, schema: schema477 },
    factors: { optional: false, schema: schema479 },
    family: { optional: false, schema: schema483 },
    groupCharacters: { optional: false, schema: schema485 },
    inducedDegrees: { optional: false, schema: schema6 },
    induction: { optional: false, schema: schema17 },
    kind: { optional: false, schema: schema750 },
    leviCoroots: { optional: false, schema: schema2 },
    leviDegrees: { optional: false, schema: schema6 },
    leviFakeDegrees: { optional: false, schema: schema6 },
    leviFrobenius: { optional: false, schema: schema2 },
    leviParameters: { optional: false, schema: schema487 },
    leviRoots: { optional: false, schema: schema2 },
    leviSimpleRoots: { optional: false, schema: schema1 },
    nativeLeviNames: { optional: false, schema: schema7 },
    orientation: { optional: false, schema: schema379 },
    permutation: { optional: false, schema: schema440 },
    rank: { optional: false, schema: schema0 },
    restriction: { optional: false, schema: schema17 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    torusIndex: { optional: false, schema: schema0 },
    torusName: { optional: false, schema: schema22 },
    twistWord: { optional: false, schema: schema1 },
    within: { optional: false, schema: schema8 },
  },
};
const schema752: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    blockRoots: { optional: false, schema: schema105 },
    blockSizes: { optional: false, schema: schema105 },
    comparisonScalars: { optional: false, schema: schema7 },
    degreeIndex: { optional: false, schema: schema5 },
    factorCharacters: { optional: false, schema: schema493 },
    factors: { optional: false, schema: schema105 },
    family: { optional: false, schema: schema483 },
    groupCharacters: { optional: false, schema: schema485 },
    inducedDegrees: { optional: false, schema: schema6 },
    induction: { optional: false, schema: schema17 },
    kind: { optional: false, schema: schema494 },
    leviCoroots: { optional: false, schema: schema2 },
    leviDegrees: { optional: false, schema: schema6 },
    leviFakeDegrees: { optional: false, schema: schema6 },
    leviFrobenius: { optional: false, schema: schema2 },
    leviParameters: { optional: false, schema: schema496 },
    leviRoots: { optional: false, schema: schema2 },
    leviSimpleRoots: { optional: false, schema: schema1 },
    nativeLeviNames: { optional: false, schema: schema7 },
    orientation: { optional: false, schema: schema379 },
    permutation: { optional: false, schema: schema440 },
    rank: { optional: false, schema: schema0 },
    restriction: { optional: false, schema: schema17 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    torusIndex: { optional: false, schema: schema0 },
    torusName: { optional: false, schema: schema22 },
    twistWord: { optional: false, schema: schema105 },
    within: { optional: false, schema: schema330 },
  },
};
const schema753: JsonSchema = {
  kind: 'union',
  alternatives: [schema745, schema746, schema747, schema749, schema751, schema752],
};
const schema754: JsonSchema = { kind: 'array', element: schema753 };
const schema755: JsonSchema = { kind: 'literal', value: 'chevie-lusztig-triality-v1' };
const schema756: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema754 },
    coefficientDomain: { optional: false, schema: schema57 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema58 },
    schema: { optional: false, schema: schema755 },
    source: { optional: false, schema: schema59 },
    sourceFiles: { optional: false, schema: schema163 },
  },
};
const schema757: JsonSchema = {
  kind: 'record',
  fields: {
    A: { optional: false, schema: schema0 },
    a: { optional: false, schema: schema0 },
    degree: { optional: false, schema: schema5 },
    fakeDegree: { optional: false, schema: schema5 },
    frobeniusEigenvalue: { optional: false, schema: schema20 },
    name: { optional: false, schema: schema3 },
    parameter: { optional: false, schema: schema461 },
  },
};
const schema758: JsonSchema = { kind: 'array', element: schema757 };
const schema759: JsonSchema = { kind: 'array', element: schema758 };
const schema760: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    blockRoots: { optional: false, schema: schema2 },
    blockSizes: { optional: false, schema: schema1 },
    chain: { optional: false, schema: schema1 },
    classicalRank: { optional: false, schema: schema0 },
    classicalRoots: { optional: false, schema: schema1 },
    classicalTwisted: { optional: false, schema: schema8 },
    comparisonScalars: { optional: false, schema: schema7 },
    degreeIndex: { optional: false, schema: schema5 },
    factorCharacters: { optional: false, schema: schema759 },
    factors: { optional: false, schema: schema716 },
    family: { optional: false, schema: schema507 },
    groupCharacters: { optional: false, schema: schema509 },
    groupHCSeries: { optional: false, schema: schema284 },
    inducedDegrees: { optional: false, schema: schema6 },
    induction: { optional: false, schema: schema17 },
    leviCoroots: { optional: false, schema: schema2 },
    leviDegrees: { optional: false, schema: schema6 },
    leviFakeDegrees: { optional: false, schema: schema6 },
    leviFrobenius: { optional: false, schema: schema2 },
    leviParameters: { optional: false, schema: schema469 },
    leviRoots: { optional: false, schema: schema2 },
    leviSimpleRoots: { optional: false, schema: schema1 },
    modelPowers: { optional: false, schema: schema1 },
    nativeLeviNames: { optional: false, schema: schema7 },
    orientation: { optional: false, schema: schema379 },
    parameters: { optional: false, schema: schema1 },
    permutation: { optional: false, schema: schema440 },
    rank: { optional: false, schema: schema0 },
    restriction: { optional: false, schema: schema17 },
    signedImage: { optional: false, schema: schema1 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    torusIndex: { optional: false, schema: schema0 },
    twistWord: { optional: false, schema: schema1 },
    variant: { optional: false, schema: schema514 },
    within: { optional: false, schema: schema8 },
  },
};
const schema761: JsonSchema = { kind: 'array', element: schema760 };
const schema762: JsonSchema = { kind: 'literal', value: 'chevie-lusztig-twisted-d-v1' };
const schema763: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema761 },
    coefficientDomain: { optional: false, schema: schema57 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema58 },
    schema: { optional: false, schema: schema762 },
    source: { optional: false, schema: schema59 },
    sourceFiles: { optional: false, schema: schema163 },
  },
};
const schema764: JsonSchema = {
  kind: 'record',
  fields: {
    componentCharacterNames: { optional: false, schema: schema7 },
    componentCharacterTable: { optional: false, schema: schema14 },
    componentClassNames: { optional: false, schema: schema7 },
    componentElementOrders: { optional: false, schema: schema2 },
    componentGroupInvariantFactors: { optional: false, schema: schema216 },
    componentGroupOrder: { optional: false, schema: schema0 },
    dimBu: { optional: false, schema: schema0 },
    dimension: { optional: false, schema: schema0 },
    name: { optional: false, schema: schema3 },
    partition: { optional: false, schema: schema1 },
  },
};
const schema765: JsonSchema = { kind: 'array', element: schema764 };
const schema766: JsonSchema = { kind: 'union', alternatives: [schema9, schema71] };
const schema767: JsonSchema = {
  kind: 'record',
  fields: {
    centralCharacter: { optional: false, schema: schema21 },
    defect: { optional: false, schema: schema23 },
    harishChandraSeries: { optional: false, schema: schema23 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeRank: { optional: false, schema: schema0 },
  },
};
const schema768: JsonSchema = { kind: 'array', element: schema767 };
const schema769: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema0 },
    classes: { optional: false, schema: schema765 },
    closureCovers: { optional: false, schema: schema2 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema766 },
    fieldSize: { optional: false, schema: schema0 },
    rationalClassNames: { optional: false, schema: schema7 },
    rationalClasses: { optional: false, schema: schema19 },
    rootRank: { optional: false, schema: schema0 },
    semisimpleRank: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    springerSeries: { optional: false, schema: schema768 },
  },
};
const schema770: JsonSchema = { kind: 'array', element: schema769 };
const schema771: JsonSchema = { kind: 'literal', value: 'chevie-odd-orthogonal-classes-v1' };
const schema772: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema770 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema771 },
    source: { optional: false, schema: schema59 },
    status: { optional: false, schema: schema3 },
  },
};
const schema773: JsonSchema = {
  kind: 'record',
  fields: {
    componentCharacterNames: { optional: false, schema: schema7 },
    componentCharacterTable: { optional: false, schema: schema14 },
    componentClassNames: { optional: false, schema: schema7 },
    componentElementOrders: { optional: false, schema: schema2 },
    componentGroupInvariantFactors: { optional: false, schema: schema1 },
    componentGroupOrder: { optional: false, schema: schema0 },
    dimBu: { optional: false, schema: schema0 },
    dimension: { optional: false, schema: schema0 },
    name: { optional: false, schema: schema3 },
    partition: { optional: false, schema: schema1 },
  },
};
const schema774: JsonSchema = { kind: 'array', element: schema773 };
const schema775: JsonSchema = {
  kind: 'union',
  alternatives: [schema68, schema122, schema123, schema46, schema10, schema11, schema12, schema168],
};
const schema776: JsonSchema = {
  kind: 'record',
  fields: {
    centralCharacter: { optional: false, schema: schema21 },
    defect: { optional: false, schema: schema0 },
    harishChandraSeries: { optional: false, schema: schema23 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeFrobenius: { optional: true, schema: schema1 },
    relativeRank: { optional: false, schema: schema0 },
  },
};
const schema777: JsonSchema = { kind: 'array', element: schema776 };
const schema778: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema0 },
    classes: { optional: false, schema: schema774 },
    closureCovers: { optional: false, schema: schema2 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema775 },
    fieldSize: { optional: false, schema: schema0 },
    frobenius: { optional: true, schema: schema2 },
    rationalClassNames: { optional: false, schema: schema7 },
    rationalClasses: { optional: false, schema: schema19 },
    rootRank: { optional: false, schema: schema0 },
    semisimpleRank: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    springerSeries: { optional: false, schema: schema777 },
  },
};
const schema779: JsonSchema = { kind: 'array', element: schema778 };
const schema780: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema779 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema771 },
    source: { optional: false, schema: schema59 },
    status: { optional: false, schema: schema3 },
  },
};
const schema781: JsonSchema = { kind: 'union', alternatives: [schema67, schema65] };
const schema782: JsonSchema = { kind: 'literal', value: 'split-a' };
const schema783: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    L: { optional: false, schema: schema17 },
    blocks: { optional: false, schema: schema2 },
    centralCharacter: { optional: false, schema: schema21 },
    characteristic: { optional: false, schema: schema0 },
    classPartitions: { optional: false, schema: schema2 },
    columnNames: { optional: false, schema: schema7 },
    constructorField: { optional: false, schema: schema0 },
    dimBu: { optional: false, schema: schema1 },
    family: { optional: false, schema: schema781 },
    geometricClasses: { optional: false, schema: schema619 },
    kind: { optional: false, schema: schema782 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    omega: { optional: false, schema: schema17 },
    parameters: { optional: false, schema: schema1 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeFrobenius: { optional: false, schema: schema22 },
    relativeRank: { optional: false, schema: schema0 },
    rootRank: { optional: false, schema: schema0 },
    rowNames: { optional: false, schema: schema7 },
    scalar: { optional: false, schema: schema17 },
    series: { optional: false, schema: schema0 },
    seriesCount: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    specializations: { optional: false, schema: schema229 },
  },
};
const schema784: JsonSchema = { kind: 'literal', value: 'unitary-a' };
const schema785: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    L: { optional: false, schema: schema17 },
    blocks: { optional: false, schema: schema2 },
    centralCharacter: { optional: false, schema: schema21 },
    characteristic: { optional: false, schema: schema0 },
    classPartitions: { optional: false, schema: schema2 },
    columnNames: { optional: false, schema: schema7 },
    constructorField: { optional: false, schema: schema0 },
    dimBu: { optional: false, schema: schema1 },
    family: { optional: false, schema: schema694 },
    geometricClasses: { optional: false, schema: schema619 },
    kind: { optional: false, schema: schema784 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    omega: { optional: false, schema: schema17 },
    parameters: { optional: false, schema: schema1 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeFrobenius: { optional: false, schema: schema1 },
    relativeRank: { optional: false, schema: schema0 },
    rootRank: { optional: false, schema: schema0 },
    rowNames: { optional: false, schema: schema7 },
    scalar: { optional: false, schema: schema17 },
    series: { optional: false, schema: schema0 },
    seriesCount: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    specializations: { optional: false, schema: schema229 },
  },
};
const schema786: JsonSchema = {
  kind: 'union',
  alternatives: [schema10, schema11, schema68, schema9],
};
const schema787: JsonSchema = { kind: 'literal', value: 'bc' };
const schema788: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    L: { optional: false, schema: schema17 },
    blocks: { optional: false, schema: schema2 },
    centralCharacter: { optional: false, schema: schema21 },
    characteristic: { optional: false, schema: schema0 },
    classPartitions: { optional: false, schema: schema2 },
    columnNames: { optional: false, schema: schema7 },
    constructorField: { optional: false, schema: schema0 },
    dimBu: { optional: false, schema: schema1 },
    family: { optional: false, schema: schema786 },
    geometricClasses: { optional: false, schema: schema619 },
    kind: { optional: false, schema: schema787 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    omega: { optional: false, schema: schema17 },
    parameters: { optional: false, schema: schema1 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeFrobenius: { optional: false, schema: schema22 },
    relativeRank: { optional: false, schema: schema0 },
    rootRank: { optional: false, schema: schema0 },
    rowNames: { optional: false, schema: schema7 },
    scalar: { optional: false, schema: schema17 },
    series: { optional: false, schema: schema0 },
    seriesCount: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    specializations: { optional: false, schema: schema229 },
  },
};
const schema789: JsonSchema = { kind: 'union', alternatives: [schema68, schema9] };
const schema790: JsonSchema = { kind: 'literal', value: 'split-d' };
const schema791: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    L: { optional: false, schema: schema17 },
    blocks: { optional: false, schema: schema2 },
    centralCharacter: { optional: false, schema: schema21 },
    characteristic: { optional: false, schema: schema0 },
    classPartitions: { optional: false, schema: schema2 },
    columnNames: { optional: false, schema: schema7 },
    constructorField: { optional: false, schema: schema0 },
    dimBu: { optional: false, schema: schema1 },
    family: { optional: false, schema: schema789 },
    geometricClasses: { optional: false, schema: schema619 },
    kind: { optional: false, schema: schema790 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    omega: { optional: false, schema: schema17 },
    parameters: { optional: false, schema: schema1 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeFrobenius: { optional: false, schema: schema22 },
    relativeRank: { optional: false, schema: schema0 },
    rootRank: { optional: false, schema: schema0 },
    rowNames: { optional: false, schema: schema7 },
    scalar: { optional: false, schema: schema17 },
    series: { optional: false, schema: schema0 },
    seriesCount: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    specializations: { optional: false, schema: schema229 },
  },
};
const schema792: JsonSchema = { kind: 'literal', value: 'twisted-d' };
const schema793: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    L: { optional: false, schema: schema17 },
    blocks: { optional: false, schema: schema2 },
    centralCharacter: { optional: false, schema: schema21 },
    characteristic: { optional: false, schema: schema0 },
    classPartitions: { optional: false, schema: schema2 },
    columnNames: { optional: false, schema: schema7 },
    constructorField: { optional: false, schema: schema0 },
    dimBu: { optional: false, schema: schema1 },
    family: { optional: false, schema: schema122 },
    geometricClasses: { optional: false, schema: schema619 },
    kind: { optional: false, schema: schema792 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    omega: { optional: false, schema: schema17 },
    parameters: { optional: false, schema: schema1 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeFrobenius: { optional: false, schema: schema1 },
    relativeRank: { optional: false, schema: schema0 },
    rootRank: { optional: false, schema: schema0 },
    rowNames: { optional: false, schema: schema7 },
    scalar: { optional: false, schema: schema17 },
    series: { optional: false, schema: schema0 },
    seriesCount: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    specializations: { optional: false, schema: schema229 },
  },
};
const schema794: JsonSchema = {
  kind: 'union',
  alternatives: [schema783, schema785, schema788, schema791, schema793],
};
const schema795: JsonSchema = { kind: 'array', element: schema794 };
const schema796: JsonSchema = {
  kind: 'record',
  fields: {
    axes: { optional: false, schema: schema3 },
    comparison: { optional: false, schema: schema3 },
    indices: { optional: false, schema: schema3 },
    scope: { optional: false, schema: schema3 },
    series: { optional: false, schema: schema3 },
  },
};
const schema797: JsonSchema = {
  kind: 'record',
  fields: {
    patch: { optional: false, schema: schema3 },
    patchSha256: { optional: false, schema: schema3 },
    scope: { optional: false, schema: schema3 },
  },
};
const schema798: JsonSchema = { kind: 'literal', value: 'chevie-principal-icc-higher-v1' };
const schema799: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema795 },
    coefficientBasis: { optional: false, schema: schema7 },
    conventions: { optional: false, schema: schema796 },
    polynomialSchema: { optional: false, schema: schema58 },
    referenceBuild: { optional: false, schema: schema797 },
    schema: { optional: false, schema: schema798 },
    source: { optional: false, schema: schema59 },
    sourceFiles: { optional: false, schema: schema163 },
  },
};
const schema800: JsonSchema = { kind: 'array', element: schema299 };
const schema801: JsonSchema = { kind: 'literal', value: 'explicit' };
const schema802: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    coset: { optional: false, schema: schema8 },
    degreeIndex: { optional: false, schema: schema5 },
    factorData: { optional: false, schema: schema800 },
    inducedDegrees: { optional: false, schema: schema6 },
    induction: { optional: false, schema: schema17 },
    kind: { optional: false, schema: schema268 },
    leviCoroots: { optional: false, schema: schema2 },
    leviFrobenius: { optional: false, schema: schema2 },
    leviRoots: { optional: false, schema: schema2 },
    leviSimpleRoots: { optional: false, schema: schema1 },
    mode: { optional: true, schema: schema801 },
    name: { optional: false, schema: schema3 },
    nativeLeviFrobenius: { optional: false, schema: schema2 },
    principalSourceIndices: { optional: false, schema: schema1 },
    principalTargetIndices: { optional: false, schema: schema1 },
    principalWeylInduction: { optional: false, schema: schema294 },
    rank: { optional: false, schema: schema0 },
    restriction: { optional: false, schema: schema17 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceCharacters: { optional: false, schema: schema298 },
    sourceTensorOrder: { optional: false, schema: schema1 },
    targetCharacters: { optional: false, schema: schema298 },
    targetTensorOrder: { optional: false, schema: schema1 },
    twistWord: { optional: false, schema: schema105 },
    verifiedInduction: { optional: false, schema: schema17 },
  },
};
const schema803: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    coset: { optional: false, schema: schema8 },
    degreeIndex: { optional: false, schema: schema5 },
    inducedDegrees: { optional: false, schema: schema6 },
    induction: { optional: false, schema: schema17 },
    leviCoroots: { optional: false, schema: schema2 },
    leviFrobenius: { optional: false, schema: schema2 },
    leviRoots: { optional: false, schema: schema2 },
    leviSimpleRoots: { optional: false, schema: schema1 },
    nativeLeviFrobenius: { optional: false, schema: schema2 },
    principalSourceIndices: { optional: false, schema: schema105 },
    principalTargetIndices: { optional: false, schema: schema105 },
    principalWeylInduction: { optional: false, schema: schema22 },
    rank: { optional: false, schema: schema0 },
    restriction: { optional: false, schema: schema17 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceCharacters: { optional: false, schema: schema298 },
    targetCharacters: { optional: false, schema: schema298 },
    twistWord: { optional: false, schema: schema1 },
    verifiedInduction: { optional: false, schema: schema17 },
  },
};
const schema804: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    coset: { optional: false, schema: schema330 },
    degreeIndex: { optional: false, schema: schema5 },
    inducedDegrees: { optional: false, schema: schema6 },
    induction: { optional: false, schema: schema17 },
    leviCoroots: { optional: false, schema: schema2 },
    leviFrobenius: { optional: false, schema: schema2 },
    leviRoots: { optional: false, schema: schema2 },
    leviSimpleRoots: { optional: false, schema: schema1 },
    nativeLeviFrobenius: { optional: false, schema: schema2 },
    principalSourceIndices: { optional: false, schema: schema105 },
    principalTargetIndices: { optional: false, schema: schema105 },
    principalWeylInduction: { optional: false, schema: schema22 },
    rank: { optional: false, schema: schema0 },
    restriction: { optional: false, schema: schema17 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceCharacters: { optional: false, schema: schema307 },
    targetCharacters: { optional: false, schema: schema298 },
    twistWord: { optional: false, schema: schema1 },
    verifiedInduction: { optional: false, schema: schema17 },
  },
};
const schema805: JsonSchema = { kind: 'tuple', elements: [schema803, schema804] };
const schema806: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    coset: { optional: false, schema: schema8 },
    degreeIndex: { optional: false, schema: schema5 },
    factorData: { optional: false, schema: schema805 },
    inducedDegrees: { optional: false, schema: schema6 },
    induction: { optional: false, schema: schema17 },
    kind: { optional: false, schema: schema303 },
    leviCoroots: { optional: false, schema: schema2 },
    leviFrobenius: { optional: false, schema: schema2 },
    leviRoots: { optional: false, schema: schema2 },
    leviSimpleRoots: { optional: false, schema: schema1 },
    mode: { optional: true, schema: schema801 },
    name: { optional: false, schema: schema3 },
    nativeLeviFrobenius: { optional: false, schema: schema2 },
    principalSourceIndices: { optional: false, schema: schema105 },
    principalTargetIndices: { optional: false, schema: schema105 },
    principalWeylInduction: { optional: false, schema: schema22 },
    rank: { optional: false, schema: schema0 },
    restriction: { optional: false, schema: schema17 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceCharacters: { optional: false, schema: schema298 },
    sourceTensorOrder: { optional: false, schema: schema1 },
    targetCharacters: { optional: false, schema: schema298 },
    targetTensorOrder: { optional: false, schema: schema1 },
    twistWord: { optional: false, schema: schema1 },
    verifiedInduction: { optional: false, schema: schema17 },
  },
};
const schema807: JsonSchema = { kind: 'union', alternatives: [schema802, schema806] };
const schema808: JsonSchema = { kind: 'array', element: schema807 };
const schema809: JsonSchema = { kind: 'literal', value: 'chevie-product-levi-v1' };
const schema810: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema808 },
    coefficientDomain: { optional: false, schema: schema57 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema58 },
    schema: { optional: false, schema: schema809 },
    source: { optional: false, schema: schema59 },
    sourceFiles: { optional: false, schema: schema163 },
  },
};
const schema811: JsonSchema = { kind: 'union', alternatives: [schema319, schema445, schema460] };
const schema812: JsonSchema = {
  kind: 'record',
  fields: {
    ATwice: { optional: false, schema: schema0 },
    aTwice: { optional: false, schema: schema0 },
    degree: { optional: false, schema: schema153 },
    fakeDegree: { optional: false, schema: schema153 },
    frobeniusEigenvalue: { optional: false, schema: schema20 },
    name: { optional: false, schema: schema3 },
    parameter: { optional: false, schema: schema811 },
  },
};
const schema813: JsonSchema = { kind: 'array', element: schema812 };
const schema814: JsonSchema = {
  kind: 'record',
  fields: {
    almostHarishChandraSeries: { optional: false, schema: schema345 },
    characters: { optional: false, schema: schema813 },
    families: { optional: false, schema: schema323 },
    harishChandraSeries: { optional: false, schema: schema325 },
  },
};
const schema815: JsonSchema = {
  kind: 'record',
  fields: {
    centralCharacter: { optional: false, schema: schema21 },
    greenClassNames: { optional: false, schema: schema7 },
    greenWords: { optional: false, schema: schema2 },
    hc: { optional: false, schema: schema0 },
    icc: { optional: false, schema: schema331 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeFrobenius: { optional: true, schema: schema1 },
    relativeRank: { optional: false, schema: schema0 },
  },
};
const schema816: JsonSchema = { kind: 'array', element: schema815 };
const schema817: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    catalog: { optional: false, schema: schema814 },
    classSizes: { optional: false, schema: schema154 },
    classes: { optional: false, schema: schema328 },
    closure: { optional: false, schema: schema2 },
    green: { optional: false, schema: schema329 },
    localGreen: { optional: false, schema: schema329 },
    localSystems: { optional: false, schema: schema19 },
    localUnipotent: { optional: false, schema: schema329 },
    rank: { optional: false, schema: schema0 },
    rationalClasses: { optional: false, schema: schema19 },
    ree: { optional: false, schema: schema330 },
    series: { optional: false, schema: schema816 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    unipotent: { optional: false, schema: schema329 },
  },
};
const schema818: JsonSchema = { kind: 'tuple', elements: [schema817, schema334] };
const schema819: JsonSchema = {
  kind: 'union',
  alternatives: [schema65, schema10, schema694, schema68],
};
const schema820: JsonSchema = {
  kind: 'record',
  fields: {
    family: { optional: false, schema: schema819 },
    parameters: { optional: false, schema: schema1 },
  },
};
const schema821: JsonSchema = { kind: 'union', alternatives: [schema65, schema67] };
const schema822: JsonSchema = {
  kind: 'record',
  fields: {
    family: { optional: false, schema: schema821 },
    parameters: { optional: false, schema: schema1 },
  },
};
const schema823: JsonSchema = { kind: 'tuple', elements: [schema820, schema822] };
const schema824: JsonSchema = {
  kind: 'record',
  fields: {
    factors: { optional: false, schema: schema453 },
    kind: { optional: false, schema: schema383 },
  },
};
const schema825: JsonSchema = {
  kind: 'record',
  fields: {
    ATwice: { optional: false, schema: schema0 },
    aTwice: { optional: false, schema: schema0 },
    degree: { optional: false, schema: schema153 },
    fakeDegree: { optional: false, schema: schema153 },
    frobeniusEigenvalue: { optional: false, schema: schema20 },
    name: { optional: false, schema: schema3 },
    parameter: { optional: false, schema: schema824 },
  },
};
const schema826: JsonSchema = { kind: 'array', element: schema825 };
const schema827: JsonSchema = {
  kind: 'record',
  fields: {
    almostHarishChandraSeries: { optional: false, schema: schema317 },
    characters: { optional: false, schema: schema826 },
    families: { optional: false, schema: schema323 },
    harishChandraSeries: { optional: false, schema: schema325 },
  },
};
const schema828: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: true, schema: schema2 },
    catalog: { optional: true, schema: schema827 },
    classSizes: { optional: true, schema: schema154 },
    classes: { optional: true, schema: schema328 },
    closure: { optional: true, schema: schema2 },
    error: { optional: true, schema: schema3 },
    green: { optional: true, schema: schema329 },
    localGreen: { optional: true, schema: schema329 },
    localSystems: { optional: true, schema: schema19 },
    localUnipotent: { optional: true, schema: schema329 },
    rank: { optional: true, schema: schema0 },
    rationalClasses: { optional: true, schema: schema19 },
    ree: { optional: true, schema: schema330 },
    series: { optional: true, schema: schema333 },
    simpleCoroots: { optional: true, schema: schema2 },
    simpleRoots: { optional: true, schema: schema2 },
    unipotent: { optional: true, schema: schema329 },
  },
};
const schema829: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema0 },
    factorData: { optional: false, schema: schema818 },
    factors: { optional: false, schema: schema823 },
    fieldSize: { optional: false, schema: schema0 },
    whole: { optional: false, schema: schema828 },
  },
};
const schema830: JsonSchema = { kind: 'array', element: schema829 };
const schema831: JsonSchema = { kind: 'literal', value: 'chevie-products-v1' };
const schema832: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema830 },
    conventions: { optional: false, schema: schema3 },
    cyclotomicModulus: { optional: false, schema: schema7 },
    cyclotomicOrder: { optional: false, schema: schema0 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema429 },
    schema: { optional: false, schema: schema831 },
    source: { optional: false, schema: schema59 },
    sourceFiles: { optional: false, schema: schema163 },
    sourceOverlay: { optional: false, schema: schema162 },
  },
};
const schema833: JsonSchema = {
  kind: 'union',
  alternatives: [schema10, schema65, schema11, schema66, schema12, schema67],
};
const schema834: JsonSchema = {
  kind: 'record',
  fields: {
    componentCharacterNames: { optional: false, schema: schema7 },
    componentCharacters: { optional: false, schema: schema2 },
    componentClassNames: { optional: false, schema: schema7 },
    componentGroupOrder: { optional: false, schema: schema0 },
    dimBu: { optional: false, schema: schema0 },
    dimension: { optional: false, schema: schema0 },
    name: { optional: false, schema: schema3 },
    partition: { optional: false, schema: schema1 },
  },
};
const schema835: JsonSchema = { kind: 'array', element: schema834 };
const schema836: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema0 },
    classSizes: { optional: false, schema: schema6 },
    columnNames: { optional: false, schema: schema7 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema833 },
    geometricClasses: { optional: false, schema: schema835 },
    green: { optional: false, schema: schema17 },
    greenPartitions: { optional: false, schema: schema2 },
    greenRowNames: { optional: false, schema: schema7 },
    localGreen: { optional: false, schema: schema17 },
    localSystemNames: { optional: false, schema: schema7 },
    localSystems: { optional: false, schema: schema19 },
    localUnipotent: { optional: false, schema: schema17 },
    rationalClasses: { optional: false, schema: schema19 },
    rootRank: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceGreenClassNames: { optional: false, schema: schema14 },
    specializations: { optional: false, schema: schema145 },
    unipotent: { optional: false, schema: schema17 },
    unipotentPartitions: { optional: false, schema: schema2 },
    unipotentRowNames: { optional: false, schema: schema7 },
  },
};
const schema837: JsonSchema = { kind: 'array', element: schema836 };
const schema838: JsonSchema = { kind: 'literal', value: 'chevie-rank-one-values-v1' };
const schema839: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema837 },
    coefficientBasis: { optional: false, schema: schema7 },
    conventions: { optional: false, schema: schema3 },
    fieldSizeRelation: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema39 },
    polynomialVariable: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema838 },
    source: { optional: false, schema: schema59 },
    status: { optional: false, schema: schema3 },
  },
};
const schema840: JsonSchema = {
  kind: 'record',
  fields: {
    characterIndices: { optional: false, schema: schema1 },
    cuspidalName: { optional: false, schema: schema3 },
    frobeniusEigenvalue: { optional: false, schema: schema20 },
    levi: { optional: false, schema: schema1 },
    parameterExponents: { optional: false, schema: schema105 },
    relativeCartan: { optional: false, schema: schema208 },
    relativeFrobenius: { optional: true, schema: schema1 },
    relativeRank: { optional: false, schema: schema0 },
  },
};
const schema841: JsonSchema = { kind: 'array', element: schema840 };
const schema842: JsonSchema = {
  kind: 'record',
  fields: {
    A: { optional: false, schema: schema0 },
    a: { optional: false, schema: schema0 },
    degree: { optional: false, schema: schema153 },
    fakeDegree: { optional: false, schema: schema153 },
    frobeniusEigenvalue: { optional: false, schema: schema20 },
    name: { optional: false, schema: schema3 },
    parameter: { optional: false, schema: schema269 },
  },
};
const schema843: JsonSchema = { kind: 'array', element: schema842 };
const schema844: JsonSchema = {
  kind: 'record',
  fields: {
    almostHarishChandraSeries: { optional: false, schema: schema841 },
    canonicalRoots: { optional: false, schema: schema1 },
    characters: { optional: false, schema: schema843 },
    degreeSpecializations: { optional: false, schema: schema276 },
    families: { optional: false, schema: schema323 },
    frame: { optional: false, schema: schema3 },
    harishChandraSeries: { optional: false, schema: schema325 },
    permutation: { optional: false, schema: schema1 },
    rootRank: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceFamilyOrder: { optional: false, schema: schema2 },
  },
};
const schema845: JsonSchema = { kind: 'array', element: schema844 };
const schema846: JsonSchema = {
  kind: 'record',
  fields: {
    comparison: { optional: false, schema: schema3 },
    ordinaryDegrees: { optional: false, schema: schema1 },
    project: { optional: false, schema: schema3 },
    sha256: { optional: false, schema: schema3 },
    table: { optional: false, schema: schema3 },
    url: { optional: false, schema: schema3 },
    version: { optional: false, schema: schema3 },
  },
};
const schema847: JsonSchema = { kind: 'literal', value: 'chevie-ree-f4-characters-v1' };
const schema848: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema845 },
    conventions: { optional: false, schema: schema3 },
    cyclotomicModulus: { optional: false, schema: schema7 },
    cyclotomicOrder: { optional: false, schema: schema0 },
    gapControl: { optional: false, schema: schema846 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema429 },
    schema: { optional: false, schema: schema847 },
    source: { optional: false, schema: schema59 },
    sourceFiles: { optional: false, schema: schema163 },
  },
};
const schema849: JsonSchema = {
  kind: 'record',
  fields: {
    characterPermutation: { optional: false, schema: schema1 },
    classPermutation: { optional: false, schema: schema1 },
    stableCharacterIndices: { optional: false, schema: schema1 },
    twistedClassNames: { optional: false, schema: schema7 },
    twistedClassSizes: { optional: false, schema: schema1 },
  },
};
const schema850: JsonSchema = {
  kind: 'record',
  fields: {
    componentCharacterNames: { optional: false, schema: schema7 },
    componentClassNames: { optional: false, schema: schema7 },
    componentFrobenius: { optional: true, schema: schema849 },
    componentGroupCenterInvariantFactors: { optional: false, schema: schema1 },
    componentGroupInvariantFactors: { optional: true, schema: schema1 },
    componentGroupIsAbelian: { optional: false, schema: schema8 },
    componentGroupOrder: { optional: false, schema: schema0 },
    dimBu: { optional: false, schema: schema0 },
    dimension: { optional: false, schema: schema0 },
    name: { optional: false, schema: schema3 },
    partition: { optional: false, schema: schema1 },
  },
};
const schema851: JsonSchema = { kind: 'array', element: schema850 };
const schema852: JsonSchema = {
  kind: 'record',
  fields: {
    closureCovers: { optional: false, schema: schema2 },
    rationalClassCounts: { optional: false, schema: schema1 },
    rationalClassNames: { optional: false, schema: schema7 },
    rationalClasses: { optional: false, schema: schema19 },
  },
};
const schema853: JsonSchema = {
  kind: 'record',
  fields: {
    fieldSize: { optional: false, schema: schema0 },
    groupOrder: { optional: false, schema: schema3 },
    metadata: { optional: false, schema: schema852 },
  },
};
const schema854: JsonSchema = { kind: 'array', element: schema853 };
const schema855: JsonSchema = {
  kind: 'record',
  fields: {
    fieldSize: { optional: false, schema: schema3 },
    m: { optional: false, schema: schema0 },
    matrix: { optional: false, schema: schema14 },
    t: { optional: false, schema: schema3 },
  },
};
const schema856: JsonSchema = { kind: 'array', element: schema855 };
const schema857: JsonSchema = {
  kind: 'record',
  fields: {
    basePullback: { optional: false, schema: schema2 },
    canonicalRoots: { optional: false, schema: schema1 },
    characteristic: { optional: false, schema: schema0 },
    classes: { optional: false, schema: schema851 },
    fields: { optional: false, schema: schema854 },
    frame: { optional: false, schema: schema3 },
    metadata: { optional: false, schema: schema852 },
    permutation: { optional: false, schema: schema1 },
    pullbacks: { optional: false, schema: schema856 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRootPermutation: { optional: false, schema: schema1 },
    simpleRoots: { optional: false, schema: schema2 },
    stableSplitClassIndices: { optional: false, schema: schema1 },
  },
};
const schema858: JsonSchema = { kind: 'array', element: schema857 };
const schema859: JsonSchema = { kind: 'literal', value: 'chevie-ree-f4-class-metadata-v1' };
const schema860: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema858 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema859 },
    source: { optional: false, schema: schema59 },
  },
};
const schema861: JsonSchema = {
  kind: 'record',
  fields: {
    characters: { optional: false, schema: schema208 },
    classSizes: { optional: false, schema: schema1 },
    geometricCharacterIndices: { optional: false, schema: schema1 },
    order: { optional: false, schema: schema0 },
    trivialCharacter: { optional: false, schema: schema0 },
  },
};
const schema862: JsonSchema = { kind: 'array', element: schema861 };
const schema863: JsonSchema = {
  kind: 'record',
  fields: {
    centralCharacter: { optional: false, schema: schema105 },
    characterNames: { optional: false, schema: schema7 },
    defect: { optional: false, schema: schema0 },
    frobeniusScalars: { optional: true, schema: schema21 },
    greenSigns: { optional: true, schema: schema1 },
    harishChandraSeries: { optional: false, schema: schema0 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeFrobenius: { optional: true, schema: schema1 },
    relativeFrobeniusPullback: { optional: true, schema: schema2 },
    relativeRank: { optional: false, schema: schema0 },
  },
};
const schema864: JsonSchema = { kind: 'array', element: schema863 };
const schema865: JsonSchema = {
  kind: 'record',
  fields: {
    canonicalRoots: { optional: false, schema: schema1 },
    characteristic: { optional: false, schema: schema0 },
    classSizes: { optional: false, schema: schema6 },
    columnNames: { optional: false, schema: schema7 },
    components: { optional: false, schema: schema862 },
    frame: { optional: false, schema: schema3 },
    green: { optional: false, schema: schema329 },
    localGreen: { optional: false, schema: schema329 },
    localSystems: { optional: false, schema: schema19 },
    permutation: { optional: false, schema: schema1 },
    rationalClasses: { optional: false, schema: schema19 },
    rowNames: { optional: false, schema: schema7 },
    rowWords: { optional: false, schema: schema2 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    specializations: { optional: false, schema: schema260 },
    springerSeries: { optional: false, schema: schema864 },
  },
};
const schema866: JsonSchema = { kind: 'array', element: schema865 };
const schema867: JsonSchema = { kind: 'literal', value: 'chevie-ree-f4-green-v1' };
const schema868: JsonSchema = {
  kind: 'record',
  fields: {
    characterNames: { optional: false, schema: schema7 },
    characters: { optional: false, schema: schema208 },
    classNames: { optional: false, schema: schema7 },
    classSizes: { optional: false, schema: schema7 },
    classWords: { optional: false, schema: schema2 },
    dimBu: { optional: false, schema: schema1 },
    fakeDegrees: { optional: false, schema: schema154 },
    order: { optional: false, schema: schema3 },
    restrictions: { optional: false, schema: schema1 },
    torusDeterminants: { optional: false, schema: schema6 },
  },
};
const schema869: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema866 },
    conventions: { optional: false, schema: schema3 },
    cyclotomicModulus: { optional: false, schema: schema7 },
    cyclotomicOrder: { optional: false, schema: schema0 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema429 },
    schema: { optional: false, schema: schema867 },
    source: { optional: false, schema: schema59 },
    sourceOverlay: { optional: false, schema: schema238 },
    weyl: { optional: false, schema: schema868 },
  },
};
const schema870: JsonSchema = {
  kind: 'record',
  fields: {
    L: { optional: false, schema: schema208 },
    fieldSize: { optional: false, schema: schema0 },
    omega: { optional: false, schema: schema208 },
    scalar: { optional: false, schema: schema208 },
  },
};
const schema871: JsonSchema = { kind: 'array', element: schema870 };
const schema872: JsonSchema = {
  kind: 'record',
  fields: {
    L: { optional: false, schema: schema329 },
    blocks: { optional: false, schema: schema2 },
    centralCharacter: { optional: false, schema: schema105 },
    columnNames: { optional: false, schema: schema7 },
    dimBu: { optional: false, schema: schema1 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    omega: { optional: false, schema: schema329 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeFrobenius: { optional: false, schema: schema216 },
    relativeRank: { optional: false, schema: schema0 },
    rowNames: { optional: false, schema: schema7 },
    scalar: { optional: false, schema: schema329 },
    series: { optional: false, schema: schema0 },
    specializations: { optional: false, schema: schema871 },
  },
};
const schema873: JsonSchema = { kind: 'array', element: schema872 };
const schema874: JsonSchema = {
  kind: 'record',
  fields: {
    canonicalRoots: { optional: false, schema: schema1 },
    characteristic: { optional: false, schema: schema0 },
    classSizes: { optional: false, schema: schema6 },
    columnNames: { optional: false, schema: schema7 },
    components: { optional: false, schema: schema862 },
    frame: { optional: false, schema: schema3 },
    green: { optional: false, schema: schema329 },
    greenIndices: { optional: false, schema: schema2 },
    icc: { optional: false, schema: schema873 },
    localGreen: { optional: false, schema: schema329 },
    localSystems: { optional: false, schema: schema19 },
    permutation: { optional: false, schema: schema1 },
    rationalClasses: { optional: false, schema: schema19 },
    rowNames: { optional: false, schema: schema7 },
    rowSeries: { optional: false, schema: schema1 },
    rowWords: { optional: false, schema: schema2 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    specializations: { optional: false, schema: schema233 },
    springerSeries: { optional: false, schema: schema864 },
  },
};
const schema875: JsonSchema = { kind: 'array', element: schema874 };
const schema876: JsonSchema = { kind: 'literal', value: 'chevie-ree-f4-icc-v1' };
const schema877: JsonSchema = {
  kind: 'record',
  fields: {
    characterNames: { optional: false, schema: schema7 },
    characters: { optional: false, schema: schema208 },
    classNames: { optional: false, schema: schema7 },
    classSizes: { optional: false, schema: schema7 },
    classWords: { optional: false, schema: schema2 },
    fakeDegrees: { optional: false, schema: schema154 },
    order: { optional: false, schema: schema3 },
    rank: { optional: false, schema: schema0 },
    torusDeterminants: { optional: false, schema: schema6 },
  },
};
const schema878: JsonSchema = { kind: 'array', element: schema877 };
const schema879: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema875 },
    conventions: { optional: false, schema: schema3 },
    cyclotomicModulus: { optional: false, schema: schema7 },
    cyclotomicOrder: { optional: false, schema: schema0 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema429 },
    schema: { optional: false, schema: schema876 },
    source: { optional: false, schema: schema59 },
    sourceFiles: { optional: false, schema: schema163 },
    sourceOverlay: { optional: false, schema: schema238 },
    weyl: { optional: false, schema: schema878 },
  },
};
const schema880: JsonSchema = {
  kind: 'record',
  fields: {
    canonicalRoots: { optional: false, schema: schema1 },
    characteristic: { optional: false, schema: schema0 },
    classSizes: { optional: false, schema: schema6 },
    columnNames: { optional: false, schema: schema7 },
    components: { optional: false, schema: schema862 },
    frame: { optional: false, schema: schema3 },
    localSystems: { optional: false, schema: schema19 },
    localUnipotent: { optional: false, schema: schema329 },
    permutation: { optional: false, schema: schema1 },
    rationalClasses: { optional: false, schema: schema19 },
    rowNames: { optional: false, schema: schema7 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    specializations: { optional: false, schema: schema241 },
    springerAlmostCharacterRows: { optional: false, schema: schema2 },
    springerSeries: { optional: false, schema: schema864 },
    unipotent: { optional: false, schema: schema329 },
  },
};
const schema881: JsonSchema = { kind: 'array', element: schema880 };
const schema882: JsonSchema = {
  kind: 'record',
  fields: {
    centralizers: { optional: false, schema: schema1 },
    columnIndices: { optional: false, schema: schema1 },
    comparedEntries: { optional: false, schema: schema0 },
    comparedMatrixSha256: { optional: false, schema: schema3 },
    conventions: { optional: false, schema: schema3 },
    elementOrders: { optional: false, schema: schema1 },
    project: { optional: false, schema: schema3 },
    rowIndices: { optional: false, schema: schema1 },
    sha256: { optional: false, schema: schema3 },
    squareColumns: { optional: false, schema: schema1 },
    table: { optional: false, schema: schema3 },
    url: { optional: false, schema: schema3 },
    version: { optional: false, schema: schema3 },
  },
};
const schema883: JsonSchema = {
  kind: 'record',
  fields: {
    characterIndices: { optional: false, schema: schema1 },
    columnNames: { optional: false, schema: schema7 },
    convention: { optional: false, schema: schema3 },
    epsilon4: { optional: false, schema: schema20 },
    polynomialVariable: { optional: false, schema: schema3 },
    table: { optional: false, schema: schema3 },
    url: { optional: false, schema: schema3 },
  },
};
const schema884: JsonSchema = { kind: 'literal', value: 'chevie-ree-f4-values-v1' };
const schema885: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema881 },
    conventions: { optional: false, schema: schema3 },
    cyclotomicModulus: { optional: false, schema: schema7 },
    cyclotomicOrder: { optional: false, schema: schema0 },
    gapControl: { optional: false, schema: schema882 },
    generator: { optional: false, schema: schema3 },
    himstedtControl: { optional: false, schema: schema883 },
    polynomialSchema: { optional: false, schema: schema429 },
    schema: { optional: false, schema: schema884 },
    source: { optional: false, schema: schema59 },
    sourceFiles: { optional: false, schema: schema163 },
    sourceOverlay: { optional: false, schema: schema162 },
  },
};
const schema886: JsonSchema = {
  kind: 'record',
  fields: {
    coordinates: { optional: false, schema: schema7 },
    matrix: { optional: false, schema: schema2 },
    word: { optional: false, schema: schema1 },
  },
};
const schema887: JsonSchema = { kind: 'array', element: schema886 };
const schema888: JsonSchema = {
  kind: 'record',
  fields: {
    cartan: { optional: false, schema: schema2 },
    coroots: { optional: false, schema: schema2 },
    rootInclusion: { optional: false, schema: schema1 },
    roots: { optional: false, schema: schema2 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRootIndices: { optional: false, schema: schema1 },
    simpleRoots: { optional: false, schema: schema2 },
    weylOrder: { optional: false, schema: schema3 },
  },
};
const schema889: JsonSchema = {
  kind: 'record',
  fields: {
    coordinates: { optional: false, schema: schema7 },
    matrix: { optional: false, schema: schema2 },
  },
};
const schema890: JsonSchema = {
  kind: 'record',
  fields: {
    actions: { optional: false, schema: schema887 },
    componentMatrices: { optional: false, schema: schema54 },
    connected: { optional: false, schema: schema888 },
    coordinates: { optional: false, schema: schema7 },
    coroots: { optional: false, schema: schema2 },
    inputCoordinates: { optional: false, schema: schema7 },
    name: { optional: false, schema: schema3 },
    orbit: { optional: false, schema: schema14 },
    order: { optional: false, schema: schema3 },
    pullback: { optional: true, schema: schema889 },
    rank: { optional: false, schema: schema0 },
    rootPhases: { optional: false, schema: schema7 },
    roots: { optional: false, schema: schema2 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
  },
};
const schema891: JsonSchema = { kind: 'array', element: schema890 };
const schema892: JsonSchema = { kind: 'literal', value: 'chevie-semisimple-elements-v1' };
const schema893: JsonSchema = {
  kind: 'record',
  fields: {
    license: { optional: false, schema: schema3 },
    revision: { optional: false, schema: schema3 },
    url: { optional: false, schema: schema3 },
  },
};
const schema894: JsonSchema = {
  kind: 'record',
  fields: {
    actionConvention: { optional: false, schema: schema3 },
    cases: { optional: false, schema: schema891 },
    centralizerConvention: { optional: false, schema: schema3 },
    coordinateConvention: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema892 },
    scope: { optional: false, schema: schema3 },
    source: { optional: false, schema: schema893 },
    sourceFiles: { optional: false, schema: schema163 },
  },
};
const schema895: JsonSchema = {
  kind: 'record',
  fields: {
    degree: { optional: false, schema: schema0 },
    generator: { optional: false, schema: schema0 },
    modulus: { optional: false, schema: schema1 },
    prime: { optional: false, schema: schema0 },
  },
};
const schema896: JsonSchema = {
  kind: 'record',
  fields: {
    centralizerOrder: { optional: false, schema: schema3 },
    connectedFrobenius: { optional: false, schema: schema2 },
    coordinates: { optional: false, schema: schema7 },
    elementOrder: { optional: false, schema: schema3 },
    exponents: { optional: false, schema: schema1 },
    id: { optional: false, schema: schema3 },
    matrix: { optional: true, schema: schema2 },
    order: { optional: true, schema: schema0 },
    polynomial: { optional: false, schema: schema1 },
  },
};
const schema897: JsonSchema = { kind: 'array', element: schema896 };
const schema898: JsonSchema = {
  kind: 'record',
  fields: {
    ambientFrobenius: { optional: false, schema: schema2 },
    baseField: { optional: false, schema: schema895 },
    classes: { optional: false, schema: schema897 },
    constructor: { optional: false, schema: schema3 },
    dimension: { optional: false, schema: schema0 },
    fieldSize: { optional: false, schema: schema0 },
    geometricCount: { optional: false, schema: schema0 },
    groupOrder: { optional: false, schema: schema3 },
    method: { optional: false, schema: schema3 },
    name: { optional: false, schema: schema3 },
    rank: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    splittingField: { optional: false, schema: schema895 },
  },
};
const schema899: JsonSchema = { kind: 'array', element: schema898 };
const schema900: JsonSchema = { kind: 'literal', value: 'semisimple-enumeration-v1' };
const schema901: JsonSchema = { kind: 'literal', value: 'independent-finite-groups' };
const schema902: JsonSchema = {
  kind: 'record',
  fields: {
    generator: { optional: false, schema: schema3 },
    kind: { optional: false, schema: schema901 },
    license: { optional: false, schema: schema3 },
  },
};
const schema903: JsonSchema = {
  kind: 'record',
  fields: {
    calculation: { optional: false, schema: schema3 },
    cases: { optional: false, schema: schema899 },
    coordinateConvention: { optional: false, schema: schema3 },
    frobeniusConvention: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema900 },
    source: { optional: false, schema: schema902 },
  },
};
const schema904: JsonSchema = {
  kind: 'record',
  fields: {
    dimension: { optional: false, schema: schema0 },
    invertibleMatrices: { optional: false, schema: schema3 },
    scalar: { optional: false, schema: schema0 },
  },
};
const schema905: JsonSchema = { kind: 'array', element: schema904 };
const schema906: JsonSchema = {
  kind: 'record',
  fields: {
    centralizerOrder: { optional: false, schema: schema3 },
    centralizerOrderPolynomial: { optional: false, schema: schema5 },
    commutationSpaces: { optional: false, schema: schema905 },
    companion: { optional: false, schema: schema2 },
    componentFixedOrder: { optional: false, schema: schema3 },
    connectedFrobenius: { optional: false, schema: schema2 },
    connectedOrder: { optional: false, schema: schema3 },
    connectedOrderPolynomial: { optional: false, schema: schema5 },
    cubeScalar: { optional: false, schema: schema0 },
    eigenvalueFrobenius: { optional: false, schema: schema1 },
    fieldSize: { optional: false, schema: schema0 },
    name: { optional: false, schema: schema3 },
  },
};
const schema907: JsonSchema = { kind: 'array', element: schema906 };
const schema908: JsonSchema = {
  kind: 'literal',
  value: 'Sorted [exponent,a,b] in the exact basis (1,zeta3); b=0 for these integer polynomials.',
};
const schema909: JsonSchema = { kind: 'literal', value: 'semisimple-rational-pgl3-v1' };
const schema910: JsonSchema = { kind: 'literal', value: 'independent-finite-field-linear-algebra' };
const schema911: JsonSchema = {
  kind: 'record',
  fields: {
    generator: { optional: false, schema: schema3 },
    kind: { optional: false, schema: schema910 },
    license: { optional: false, schema: schema3 },
  },
};
const schema912: JsonSchema = {
  kind: 'record',
  fields: {
    calculation: { optional: false, schema: schema3 },
    cases: { optional: false, schema: schema907 },
    classConvention: { optional: false, schema: schema3 },
    coordinateConvention: { optional: false, schema: schema3 },
    fieldConvention: { optional: false, schema: schema3 },
    frobeniusConvention: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema908 },
    schema: { optional: false, schema: schema909 },
    source: { optional: false, schema: schema911 },
  },
};
const schema913: JsonSchema = {
  kind: 'record',
  fields: {
    centralizerOrder: { optional: false, schema: schema3 },
    centralizerOrderPolynomial: { optional: false, schema: schema5 },
    componentCentralizerOrder: { optional: false, schema: schema3 },
    connectedFrobenius: { optional: false, schema: schema2 },
    connectedOrder: { optional: false, schema: schema3 },
    connectedOrderPolynomial: { optional: false, schema: schema5 },
    labelWord: { optional: false, schema: schema1 },
    members: { optional: false, schema: schema54 },
    representative: { optional: false, schema: schema2 },
  },
};
const schema914: JsonSchema = { kind: 'array', element: schema913 };
const schema915: JsonSchema = {
  kind: 'record',
  fields: {
    image: { optional: false, schema: schema2 },
    matrix: { optional: false, schema: schema2 },
  },
};
const schema916: JsonSchema = { kind: 'array', element: schema915 };
const schema917: JsonSchema = {
  kind: 'record',
  fields: {
    ambientFrobenius: { optional: false, schema: schema2 },
    classes: { optional: false, schema: schema914 },
    componentActions: { optional: false, schema: schema916 },
    connectedFrobenius: { optional: false, schema: schema2 },
    connectedSimpleCoroots: { optional: false, schema: schema2 },
    connectedSimpleRoots: { optional: false, schema: schema2 },
    coordinates: { optional: false, schema: schema7 },
    fieldSize: { optional: false, schema: schema0 },
    frobeniusImage: { optional: false, schema: schema7 },
    name: { optional: false, schema: schema3 },
    rank: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRootIndices: { optional: false, schema: schema1 },
    simpleRoots: { optional: false, schema: schema2 },
    transportedFrobenius: { optional: false, schema: schema2 },
    transporterWord: { optional: false, schema: schema1 },
  },
};
const schema918: JsonSchema = { kind: 'array', element: schema917 };
const schema919: JsonSchema = {
  kind: 'literal',
  value:
    'Sorted [exponent,a,b] in the exact basis (1,zeta3); reduced rational strings, omitted zero terms. All recorded order coefficients are integers and b=0.',
};
const schema920: JsonSchema = { kind: 'literal', value: 'chevie-semisimple-rational-v1' };
const schema921: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema918 },
    componentConvention: { optional: false, schema: schema3 },
    coordinateConvention: { optional: false, schema: schema3 },
    frobeniusConvention: { optional: false, schema: schema3 },
    labelConvention: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema919 },
    schema: { optional: false, schema: schema920 },
    source: { optional: false, schema: schema893 },
    sourceFiles: { optional: false, schema: schema163 },
  },
};
const schema922: JsonSchema = { kind: 'literal', value: 'identity' };
const schema923: JsonSchema = { kind: 'literal', value: 'reordered' };
const schema924: JsonSchema = { kind: 'literal', value: 'shear' };
const schema925: JsonSchema = { kind: 'literal', value: 'torus-shear' };
const schema926: JsonSchema = {
  kind: 'union',
  alternatives: [schema68, schema922, schema923, schema924, schema615, schema616, schema925],
};
const schema927: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    coset: { optional: false, schema: schema8 },
    degreeIndex: { optional: false, schema: schema5 },
    inducedDegrees: { optional: false, schema: schema6 },
    induction: { optional: false, schema: schema17 },
    kind: { optional: false, schema: schema268 },
    leviCoroots: { optional: false, schema: schema2 },
    leviFrobenius: { optional: false, schema: schema2 },
    leviRoots: { optional: false, schema: schema2 },
    leviSimpleRoots: { optional: false, schema: schema1 },
    nativeLeviFrobenius: { optional: false, schema: schema2 },
    principalSourceIndices: { optional: false, schema: schema1 },
    principalTargetIndices: { optional: false, schema: schema1 },
    principalWeylInduction: { optional: false, schema: schema17 },
    rank: { optional: false, schema: schema0 },
    restriction: { optional: false, schema: schema17 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceCharacters: { optional: false, schema: schema307 },
    targetCharacters: { optional: false, schema: schema307 },
    twistWord: { optional: false, schema: schema105 },
    variant: { optional: false, schema: schema926 },
    verifiedInduction: { optional: false, schema: schema17 },
  },
};
const schema928: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    coset: { optional: false, schema: schema8 },
    degreeIndex: { optional: false, schema: schema5 },
    inducedDegrees: { optional: false, schema: schema6 },
    induction: { optional: false, schema: schema17 },
    kind: { optional: false, schema: schema303 },
    leviCoroots: { optional: false, schema: schema2 },
    leviFrobenius: { optional: false, schema: schema2 },
    leviRoots: { optional: false, schema: schema2 },
    leviSimpleRoots: { optional: false, schema: schema1 },
    nativeLeviFrobenius: { optional: false, schema: schema2 },
    principalSourceIndices: { optional: false, schema: schema105 },
    principalTargetIndices: { optional: false, schema: schema105 },
    principalWeylInduction: { optional: false, schema: schema22 },
    rank: { optional: false, schema: schema0 },
    restriction: { optional: false, schema: schema17 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceCharacters: { optional: false, schema: schema307 },
    targetCharacters: { optional: false, schema: schema307 },
    twistWord: { optional: false, schema: schema1 },
    variant: { optional: false, schema: schema926 },
    verifiedInduction: { optional: false, schema: schema17 },
  },
};
const schema929: JsonSchema = { kind: 'union', alternatives: [schema927, schema928] };
const schema930: JsonSchema = { kind: 'array', element: schema929 };
const schema931: JsonSchema = { kind: 'union', alternatives: [schema46, schema9] };
const schema932: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    coset: { optional: false, schema: schema330 },
    degreeIndex: { optional: false, schema: schema5 },
    inducedDegrees: { optional: false, schema: schema6 },
    induction: { optional: false, schema: schema17 },
    kind: { optional: false, schema: schema268 },
    leviCoroots: { optional: false, schema: schema2 },
    leviFrobenius: { optional: false, schema: schema2 },
    leviRoots: { optional: false, schema: schema2 },
    leviSimpleRoots: { optional: false, schema: schema1 },
    nativeLeviFrobenius: { optional: false, schema: schema2 },
    principalSourceIndices: { optional: false, schema: schema1 },
    principalTargetIndices: { optional: false, schema: schema1 },
    principalWeylInduction: { optional: false, schema: schema17 },
    rank: { optional: false, schema: schema0 },
    restriction: { optional: false, schema: schema17 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceCharacters: { optional: false, schema: schema307 },
    targetCharacters: { optional: false, schema: schema307 },
    twistWord: { optional: false, schema: schema105 },
    variant: { optional: false, schema: schema931 },
    verifiedInduction: { optional: false, schema: schema17 },
  },
};
const schema933: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    coset: { optional: false, schema: schema330 },
    degreeIndex: { optional: false, schema: schema5 },
    inducedDegrees: { optional: false, schema: schema6 },
    induction: { optional: false, schema: schema17 },
    kind: { optional: false, schema: schema303 },
    leviCoroots: { optional: false, schema: schema2 },
    leviFrobenius: { optional: false, schema: schema2 },
    leviRoots: { optional: false, schema: schema2 },
    leviSimpleRoots: { optional: false, schema: schema1 },
    nativeLeviFrobenius: { optional: false, schema: schema2 },
    principalSourceIndices: { optional: false, schema: schema105 },
    principalTargetIndices: { optional: false, schema: schema105 },
    principalWeylInduction: { optional: false, schema: schema22 },
    rank: { optional: false, schema: schema0 },
    restriction: { optional: false, schema: schema17 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceCharacters: { optional: false, schema: schema307 },
    targetCharacters: { optional: false, schema: schema307 },
    twistWord: { optional: false, schema: schema1 },
    variant: { optional: false, schema: schema931 },
    verifiedInduction: { optional: false, schema: schema17 },
  },
};
const schema934: JsonSchema = { kind: 'union', alternatives: [schema932, schema933] };
const schema935: JsonSchema = { kind: 'array', element: schema934 };
const schema936: JsonSchema = { kind: 'literal', value: 'chevie-so-four-levi-v1' };
const schema937: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema930 },
    coefficientDomain: { optional: false, schema: schema57 },
    controls: { optional: false, schema: schema935 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema58 },
    schema: { optional: false, schema: schema936 },
    source: { optional: false, schema: schema59 },
    sourceFiles: { optional: false, schema: schema163 },
  },
};
const schema938: JsonSchema = {
  kind: 'record',
  fields: {
    componentCharacterNames: { optional: false, schema: schema7 },
    componentClassNames: { optional: false, schema: schema7 },
    componentGroupOrder: { optional: false, schema: schema0 },
    dimBu: { optional: false, schema: schema0 },
    dimension: { optional: false, schema: schema0 },
    name: { optional: false, schema: schema3 },
    partition: { optional: false, schema: schema1 },
  },
};
const schema939: JsonSchema = { kind: 'array', element: schema938 };
const schema940: JsonSchema = { kind: 'literal', value: 'spin-shear' };
const schema941: JsonSchema = { kind: 'literal', value: 'spin-reordered' };
const schema942: JsonSchema = { kind: 'union', alternatives: [schema9, schema940, schema941] };
const schema943: JsonSchema = {
  kind: 'record',
  fields: {
    fieldSize: { optional: false, schema: schema0 },
    rationalClassCounts: { optional: false, schema: schema1 },
    rationalClassNames: { optional: false, schema: schema7 },
    rationalClasses: { optional: false, schema: schema19 },
    sourceClassPermutations: { optional: false, schema: schema2 },
    springerSeries: { optional: false, schema: schema95 },
  },
};
const schema944: JsonSchema = { kind: 'array', element: schema943 };
const schema945: JsonSchema = {
  kind: 'record',
  fields: {
    rationalClassCounts: { optional: false, schema: schema1 },
    rationalClassNames: { optional: false, schema: schema7 },
    rationalClasses: { optional: false, schema: schema19 },
    sourceClassPermutations: { optional: false, schema: schema2 },
    springerSeries: { optional: false, schema: schema95 },
  },
};
const schema946: JsonSchema = {
  kind: 'record',
  fields: {
    classIndex: { optional: false, schema: schema0 },
    classSizes: { optional: false, schema: schema1 },
    elementOrders: { optional: false, schema: schema2 },
    normalizedCharacterTable: { optional: false, schema: schema14 },
    order: { optional: false, schema: schema0 },
  },
};
const schema947: JsonSchema = { kind: 'array', element: schema946 };
const schema948: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema0 },
    classes: { optional: false, schema: schema939 },
    closureCovers: { optional: false, schema: schema2 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema942 },
    fields: { optional: false, schema: schema944 },
    formal: { optional: false, schema: schema945 },
    rank: { optional: false, schema: schema0 },
    referenceDiagnostics: { optional: false, schema: schema947 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
  },
};
const schema949: JsonSchema = { kind: 'array', element: schema948 };
const schema950: JsonSchema = {
  kind: 'record',
  fields: {
    api: { optional: false, schema: schema3 },
    dimension: { optional: false, schema: schema0 },
    error: { optional: false, schema: schema3 },
    partition: { optional: false, schema: schema1 },
    rank: { optional: false, schema: schema0 },
  },
};
const schema951: JsonSchema = { kind: 'array', element: schema950 };
const schema952: JsonSchema = { kind: 'literal', value: 'chevie-spin-b-class-metadata-v1' };
const schema953: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema949 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    oracleGaps: { optional: false, schema: schema951 },
    schema: { optional: false, schema: schema952 },
    source: { optional: false, schema: schema59 },
  },
};
const schema954: JsonSchema = {
  kind: 'record',
  fields: {
    activeCharacters: { optional: false, schema: schema1 },
    componentCharacterNames: { optional: false, schema: schema7 },
    componentCharacters: { optional: false, schema: schema208 },
    componentClassNames: { optional: false, schema: schema7 },
    componentClassSizes: { optional: false, schema: schema1 },
    componentOrder: { optional: false, schema: schema0 },
    dimBu: { optional: false, schema: schema0 },
    name: { optional: false, schema: schema3 },
    partition: { optional: false, schema: schema1 },
    rawSourceElementOrders: { optional: false, schema: schema2 },
    rawSourceOrder: { optional: false, schema: schema0 },
    retainedClasses: { optional: false, schema: schema1 },
    weights: { optional: false, schema: schema7 },
  },
};
const schema955: JsonSchema = { kind: 'array', element: schema954 };
const schema956: JsonSchema = { kind: 'array', element: schema22 };
const schema957: JsonSchema = {
  kind: 'record',
  fields: {
    faithful: { optional: false, schema: schema8 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    phase: { optional: false, schema: schema3 },
    relativeRank: { optional: false, schema: schema0 },
    rowNames: { optional: false, schema: schema7 },
  },
};
const schema958: JsonSchema = { kind: 'array', element: schema957 };
const schema959: JsonSchema = {
  kind: 'record',
  fields: {
    adjointColumnNames: { optional: false, schema: schema7 },
    adjointFusion: { optional: false, schema: schema1 },
    characteristic: { optional: false, schema: schema0 },
    classSizes: { optional: false, schema: schema154 },
    columnNames: { optional: false, schema: schema7 },
    cyclotomicModulus: { optional: false, schema: schema7 },
    cyclotomicOrder: { optional: false, schema: schema0 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema9 },
    fieldBranch: { optional: false, schema: schema0 },
    fieldControls: { optional: false, schema: schema1 },
    frobenius: { optional: false, schema: schema2 },
    geometricClasses: { optional: false, schema: schema955 },
    green: { optional: false, schema: schema329 },
    greenRowNames: { optional: false, schema: schema7 },
    localGreen: { optional: false, schema: schema329 },
    localSystemNames: { optional: false, schema: schema7 },
    localSystems: { optional: false, schema: schema19 },
    localUnipotent: { optional: false, schema: schema329 },
    ordinaryDecomposition: { optional: false, schema: schema14 },
    rank: { optional: false, schema: schema0 },
    rationalClasses: { optional: false, schema: schema19 },
    regularClass: { optional: false, schema: schema0 },
    rowBipartitions: { optional: false, schema: schema54 },
    rowDegeneracies: { optional: false, schema: schema956 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceComparison: { optional: false, schema: schema3 },
    springerSeries: { optional: false, schema: schema958 },
    symbolDegeneracies: { optional: false, schema: schema956 },
    unipotent: { optional: false, schema: schema329 },
    unipotentRowNames: { optional: false, schema: schema7 },
    unipotentSymbols: { optional: false, schema: schema54 },
  },
};
const schema960: JsonSchema = { kind: 'array', element: schema959 };
const schema961: JsonSchema = {
  kind: 'record',
  fields: {
    api: { optional: false, schema: schema7 },
    dimension: { optional: false, schema: schema0 },
    error: { optional: false, schema: schema3 },
    partition: { optional: false, schema: schema1 },
    rank: { optional: false, schema: schema0 },
  },
};
const schema962: JsonSchema = { kind: 'array', element: schema961 };
const schema963: JsonSchema = { kind: 'literal', value: 'chevie-spin-b-values-v1' };
const schema964: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema960 },
    coefficientBasis: { optional: false, schema: schema7 },
    conventions: { optional: false, schema: schema3 },
    fieldSizeRelation: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    mathematicalSource: { optional: false, schema: schema182 },
    oracleGaps: { optional: false, schema: schema962 },
    polynomialSchema: { optional: false, schema: schema429 },
    polynomialVariable: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema963 },
    source: { optional: false, schema: schema59 },
  },
};
const schema965: JsonSchema = { kind: 'union', alternatives: [schema9, schema71, schema166] };
const schema966: JsonSchema = {
  kind: 'record',
  fields: {
    characterNames: { optional: false, schema: schema7 },
    classNames: { optional: false, schema: schema7 },
    elementOrders: { optional: false, schema: schema2 },
    invariantFactors: { optional: false, schema: schema216 },
    order: { optional: false, schema: schema0 },
  },
};
const schema967: JsonSchema = { kind: 'array', element: schema966 };
const schema968: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema0 },
    classes: { optional: false, schema: schema939 },
    closureCovers: { optional: false, schema: schema2 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema965 },
    fieldSize: { optional: false, schema: schema0 },
    frobenius: { optional: true, schema: schema2 },
    rationalClassCounts: { optional: false, schema: schema1 },
    rootRank: { optional: false, schema: schema0 },
    semisimpleRank: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceComponents: { optional: false, schema: schema967 },
    springerSeries: { optional: false, schema: schema768 },
    untwistedComponents: { optional: false, schema: schema967 },
  },
};
const schema969: JsonSchema = { kind: 'array', element: schema968 };
const schema970: JsonSchema = { kind: 'literal', value: 'chevie-spin-class-records-v1' };
const schema971: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema969 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    parityFields: { optional: false, schema: schema7 },
    schema: { optional: false, schema: schema970 },
    source: { optional: false, schema: schema59 },
    status: { optional: false, schema: schema3 },
  },
};
const schema972: JsonSchema = {
  kind: 'record',
  fields: {
    characters: { optional: false, schema: schema208 },
    classSizes: { optional: false, schema: schema1 },
    order: { optional: false, schema: schema0 },
  },
};
const schema973: JsonSchema = { kind: 'array', element: schema972 };
const schema974: JsonSchema = { kind: 'literal', value: 'halfspin-twist' };
const schema975: JsonSchema = {
  kind: 'union',
  alternatives: [schema9, schema166, schema71, schema974],
};
const schema976: JsonSchema = {
  kind: 'record',
  fields: {
    characterNames: { optional: false, schema: schema7 },
    classNames: { optional: false, schema: schema7 },
    elementOrders: { optional: false, schema: schema2 },
    order: { optional: false, schema: schema0 },
  },
};
const schema977: JsonSchema = { kind: 'array', element: schema976 };
const schema978: JsonSchema = {
  kind: 'record',
  fields: {
    activeCharacters: { optional: false, schema: schema2 },
    fieldSize: { optional: false, schema: schema0 },
    rationalClassCounts: { optional: false, schema: schema1 },
    rationalClassNames: { optional: false, schema: schema7 },
    rationalClasses: { optional: false, schema: schema19 },
    referenceDiagnostics: { optional: false, schema: schema977 },
    retainedClasses: { optional: false, schema: schema2 },
    springerSeries: { optional: false, schema: schema777 },
  },
};
const schema979: JsonSchema = { kind: 'array', element: schema978 };
const schema980: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    characteristic: { optional: false, schema: schema0 },
    classes: { optional: false, schema: schema939 },
    closureCovers: { optional: false, schema: schema2 },
    components: { optional: false, schema: schema973 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema975 },
    fields: { optional: false, schema: schema979 },
    formal: { optional: false, schema: schema978 },
    orientation: { optional: false, schema: schema379 },
    rank: { optional: false, schema: schema0 },
    rootFrameTransport: { optional: false, schema: schema421 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
  },
};
const schema981: JsonSchema = { kind: 'array', element: schema980 };
const schema982: JsonSchema = { kind: 'literal', value: 'chevie-spin-d-class-metadata-v1' };
const schema983: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema981 },
    coefficientBasis: { optional: false, schema: schema7 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema982 },
    source: { optional: false, schema: schema59 },
  },
};
const schema984: JsonSchema = {
  kind: 'record',
  fields: {
    centerElementOrders: { optional: false, schema: schema2 },
    elementOrders: { optional: false, schema: schema2 },
    order: { optional: false, schema: schema0 },
  },
};
const schema985: JsonSchema = {
  kind: 'record',
  fields: {
    geometricComponent: { optional: false, schema: schema984 },
    name: { optional: false, schema: schema3 },
    partition: { optional: false, schema: schema1 },
    rationalClassCount: { optional: false, schema: schema0 },
    rationalClassNames: { optional: false, schema: schema7 },
    sourceComponent: { optional: false, schema: schema984 },
  },
};
const schema986: JsonSchema = { kind: 'array', element: schema985 };
const schema987: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema0 },
    classes: { optional: false, schema: schema986 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema965 },
    fieldSize: { optional: false, schema: schema0 },
    frobenius: { optional: true, schema: schema2 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
  },
};
const schema988: JsonSchema = { kind: 'array', element: schema987 };
const schema989: JsonSchema = { kind: 'literal', value: 'chevie-spin-descent-v1' };
const schema990: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema988 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    parityFields: { optional: false, schema: schema7 },
    schema: { optional: false, schema: schema989 },
    source: { optional: false, schema: schema59 },
    status: { optional: false, schema: schema3 },
  },
};
const schema991: JsonSchema = { kind: 'union', alternatives: [schema9, schema166] };
const schema992: JsonSchema = {
  kind: 'record',
  fields: {
    characterNames: { optional: false, schema: schema7 },
    classNames: { optional: false, schema: schema7 },
    elementOrders: { optional: false, schema: schema2 },
    invariantFactors: { optional: false, schema: schema1 },
    order: { optional: false, schema: schema0 },
  },
};
const schema993: JsonSchema = { kind: 'array', element: schema992 };
const schema994: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema0 },
    classes: { optional: false, schema: schema939 },
    closureCovers: { optional: false, schema: schema2 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema991 },
    fieldSize: { optional: false, schema: schema0 },
    frobenius: { optional: true, schema: schema2 },
    rationalClassCounts: { optional: false, schema: schema1 },
    rootRank: { optional: false, schema: schema0 },
    semisimpleRank: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceComponents: { optional: false, schema: schema993 },
    springerSeries: { optional: false, schema: schema768 },
    untwistedComponents: { optional: false, schema: schema993 },
  },
};
const schema995: JsonSchema = { kind: 'array', element: schema994 };
const schema996: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema995 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    parityFields: { optional: false, schema: schema105 },
    schema: { optional: false, schema: schema970 },
    source: { optional: false, schema: schema59 },
    status: { optional: false, schema: schema3 },
  },
};
const schema997: JsonSchema = { kind: 'union', alternatives: [schema166, schema9] };
const schema998: JsonSchema = {
  kind: 'record',
  fields: {
    activeCharacters: { optional: false, schema: schema1 },
    componentCharacterNames: { optional: false, schema: schema7 },
    componentCharacters: { optional: false, schema: schema208 },
    componentClassNames: { optional: false, schema: schema7 },
    componentClassSizes: { optional: false, schema: schema1 },
    componentOrder: { optional: false, schema: schema0 },
    dimBu: { optional: false, schema: schema0 },
    name: { optional: false, schema: schema3 },
    partition: { optional: false, schema: schema1 },
    retainedClasses: { optional: false, schema: schema1 },
    weights: { optional: false, schema: schema7 },
  },
};
const schema999: JsonSchema = { kind: 'array', element: schema998 };
const schema1000: JsonSchema = {
  kind: 'record',
  fields: {
    classCount: { optional: false, schema: schema0 },
    elementOrders: { optional: false, schema: schema2 },
    order: { optional: false, schema: schema0 },
  },
};
const schema1001: JsonSchema = {
  kind: 'record',
  fields: {
    adjointColumnNames: { optional: false, schema: schema7 },
    adjointFusion: { optional: false, schema: schema1 },
    characteristic: { optional: false, schema: schema0 },
    classSizes: { optional: false, schema: schema154 },
    columnNames: { optional: false, schema: schema7 },
    cyclotomicModulus: { optional: false, schema: schema7 },
    cyclotomicOrder: { optional: false, schema: schema0 },
    dimension: { optional: false, schema: schema0 },
    faithfulRetained: { optional: false, schema: schema8 },
    family: { optional: false, schema: schema997 },
    fieldBranch: { optional: false, schema: schema0 },
    frobenius: { optional: false, schema: schema2 },
    geometricClasses: { optional: false, schema: schema999 },
    green: { optional: false, schema: schema329 },
    greenRowNames: { optional: false, schema: schema7 },
    localGreen: { optional: false, schema: schema329 },
    localSystemNames: { optional: false, schema: schema7 },
    localSystems: { optional: false, schema: schema19 },
    localUnipotent: { optional: false, schema: schema329 },
    ordinaryDecomposition: { optional: false, schema: schema14 },
    rank: { optional: false, schema: schema0 },
    rationalClasses: { optional: false, schema: schema19 },
    rawSourceRegular: { optional: false, schema: schema1000 },
    regularClass: { optional: false, schema: schema0 },
    rowBipartitions: { optional: false, schema: schema54 },
    rowDegeneracies: { optional: false, schema: schema76 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceComparison: { optional: false, schema: schema3 },
    springerSeries: { optional: false, schema: schema958 },
    symbolDegeneracies: { optional: false, schema: schema76 },
    unipotent: { optional: false, schema: schema329 },
    unipotentRowNames: { optional: false, schema: schema7 },
    unipotentSymbols: { optional: false, schema: schema54 },
  },
};
const schema1002: JsonSchema = { kind: 'array', element: schema1001 };
const schema1003: JsonSchema = {
  kind: 'record',
  fields: {
    active: { optional: false, schema: schema1 },
    characterNames: { optional: false, schema: schema7 },
    characters: { optional: false, schema: schema208 },
    classNames: { optional: false, schema: schema7 },
    classSizes: { optional: false, schema: schema1 },
    order: { optional: false, schema: schema0 },
    outer: { optional: false, schema: schema8 },
    partition: { optional: false, schema: schema1 },
    rank: { optional: false, schema: schema0 },
    retained: { optional: false, schema: schema1 },
    weights: { optional: false, schema: schema7 },
  },
};
const schema1004: JsonSchema = { kind: 'array', element: schema1003 };
const schema1005: JsonSchema = { kind: 'literal', value: 'chevie-spin-values-v1' };
const schema1006: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema1002 },
    coefficientBasis: { optional: false, schema: schema7 },
    componentCases: { optional: false, schema: schema1004 },
    conventions: { optional: false, schema: schema3 },
    fieldSizeRelation: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    mathematicalSources: { optional: false, schema: schema183 },
    polynomialSchema: { optional: false, schema: schema429 },
    polynomialVariable: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema1005 },
    source: { optional: false, schema: schema59 },
    status: { optional: false, schema: schema3 },
  },
};
const schema1007: JsonSchema = {
  kind: 'union',
  alternatives: [schema65, schema437, schema67, schema66],
};
const schema1008: JsonSchema = {
  kind: 'record',
  fields: {
    componentCharacterNames: { optional: false, schema: schema7 },
    componentCharacters: { optional: false, schema: schema208 },
    componentClassNames: { optional: false, schema: schema7 },
    dimBu: { optional: false, schema: schema0 },
    effectiveComponentOrder: { optional: false, schema: schema0 },
    name: { optional: false, schema: schema3 },
    partition: { optional: false, schema: schema1 },
  },
};
const schema1009: JsonSchema = { kind: 'array', element: schema1008 };
const schema1010: JsonSchema = {
  kind: 'record',
  fields: {
    centralCharacter: { optional: false, schema: schema20 },
    hc: { optional: false, schema: schema0 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    order: { optional: false, schema: schema0 },
    relativeRank: { optional: false, schema: schema0 },
    relativeTwisted: { optional: false, schema: schema0 },
    rowPartitions: { optional: false, schema: schema2 },
    sourceRowNames: { optional: false, schema: schema7 },
  },
};
const schema1011: JsonSchema = { kind: 'array', element: schema1010 };
const schema1012: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    characteristic: { optional: false, schema: schema0 },
    classSizes: { optional: false, schema: schema154 },
    columnNames: { optional: false, schema: schema7 },
    cyclotomicModulus: { optional: false, schema: schema7 },
    cyclotomicOrder: { optional: false, schema: schema0 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema1007 },
    fieldBranch: { optional: false, schema: schema0 },
    geometricClasses: { optional: false, schema: schema1009 },
    green: { optional: false, schema: schema329 },
    greenPartitions: { optional: false, schema: schema2 },
    greenRowNames: { optional: false, schema: schema7 },
    localGreen: { optional: false, schema: schema329 },
    localSystemNames: { optional: false, schema: schema7 },
    localSystems: { optional: false, schema: schema19 },
    localUnipotent: { optional: false, schema: schema329 },
    quotient: { optional: false, schema: schema0 },
    rationalClasses: { optional: false, schema: schema19 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    springerSeries: { optional: false, schema: schema1011 },
    unipotent: { optional: false, schema: schema329 },
    unipotentRowNames: { optional: false, schema: schema7 },
  },
};
const schema1013: JsonSchema = { kind: 'array', element: schema1012 };
const schema1014: JsonSchema = { kind: 'literal', value: 'chevie-split-a-center-values-v1' };
const schema1015: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema1013 },
    coefficientBasis: { optional: false, schema: schema3 },
    conventions: { optional: false, schema: schema3 },
    fieldSizeRelation: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema429 },
    polynomialVariable: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema1014 },
    source: { optional: false, schema: schema42 },
  },
};
const schema1016: JsonSchema = {
  kind: 'union',
  alternatives: [
    schema67,
    schema66,
    schema65,
    schema437,
    schema438,
    schema662,
    schema664,
    schema665,
    schema667,
  ],
};
const schema1017: JsonSchema = {
  kind: 'record',
  fields: {
    fieldSize: { optional: false, schema: schema0 },
    rationalClassCounts: { optional: false, schema: schema1 },
    rationalClassNames: { optional: false, schema: schema7 },
    rationalClasses: { optional: false, schema: schema19 },
    springerSeries: { optional: false, schema: schema95 },
  },
};
const schema1018: JsonSchema = { kind: 'array', element: schema1017 };
const schema1019: JsonSchema = {
  kind: 'record',
  fields: {
    rationalClassCounts: { optional: false, schema: schema1 },
    rationalClassNames: { optional: false, schema: schema7 },
    rationalClasses: { optional: false, schema: schema19 },
    springerSeries: { optional: false, schema: schema95 },
  },
};
const schema1020: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    characteristic: { optional: false, schema: schema0 },
    classes: { optional: false, schema: schema939 },
    closureCovers: { optional: false, schema: schema2 },
    family: { optional: false, schema: schema1016 },
    fields: { optional: false, schema: schema1018 },
    formal: { optional: false, schema: schema1019 },
    parameters: { optional: false, schema: schema1 },
    rootRank: { optional: false, schema: schema0 },
    semisimpleRank: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
  },
};
const schema1021: JsonSchema = { kind: 'array', element: schema1020 };
const schema1022: JsonSchema = { kind: 'literal', value: 'chevie-split-a-class-metadata-v1' };
const schema1023: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema1021 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema1022 },
    source: { optional: false, schema: schema59 },
  },
};
const schema1024: JsonSchema = {
  kind: 'record',
  fields: {
    ATwice: { optional: false, schema: schema0 },
    aTwice: { optional: false, schema: schema0 },
    degree: { optional: false, schema: schema153 },
    fakeDegree: { optional: false, schema: schema153 },
    frobeniusEigenvalue: { optional: false, schema: schema20 },
    name: { optional: false, schema: schema3 },
    parameter: { optional: false, schema: schema460 },
  },
};
const schema1025: JsonSchema = { kind: 'array', element: schema1024 };
const schema1026: JsonSchema = {
  kind: 'record',
  fields: {
    almostHarishChandraSeries: { optional: false, schema: schema317 },
    characters: { optional: false, schema: schema1025 },
    families: { optional: false, schema: schema323 },
    harishChandraSeries: { optional: false, schema: schema325 },
  },
};
const schema1027: JsonSchema = {
  kind: 'record',
  fields: {
    characters: { optional: false, schema: schema208 },
    componentCharacterNames: { optional: false, schema: schema7 },
    componentClassNames: { optional: false, schema: schema7 },
    componentClassSizes: { optional: false, schema: schema1 },
    componentGroupOrder: { optional: false, schema: schema0 },
    dimBu: { optional: false, schema: schema0 },
    dimension: { optional: false, schema: schema0 },
    name: { optional: false, schema: schema3 },
    partition: { optional: false, schema: schema1 },
    rootPartitions: { optional: false, schema: schema2 },
  },
};
const schema1028: JsonSchema = { kind: 'array', element: schema1027 };
const schema1029: JsonSchema = {
  kind: 'record',
  fields: {
    L: { optional: false, schema: schema329 },
    blocks: { optional: false, schema: schema2 },
    columnNames: { optional: false, schema: schema7 },
    dimBu: { optional: false, schema: schema1 },
    omega: { optional: false, schema: schema329 },
    rowNames: { optional: false, schema: schema7 },
    scalar: { optional: false, schema: schema329 },
  },
};
const schema1030: JsonSchema = {
  kind: 'record',
  fields: {
    centralCharacter: { optional: false, schema: schema21 },
    characterNames: { optional: false, schema: schema7 },
    defect: { optional: false, schema: schema0 },
    greenClassNames: { optional: false, schema: schema7 },
    greenWords: { optional: false, schema: schema2 },
    hc: { optional: false, schema: schema0 },
    icc: { optional: false, schema: schema1029 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeFrobenius: { optional: true, schema: schema1 },
    relativeRank: { optional: false, schema: schema0 },
  },
};
const schema1031: JsonSchema = { kind: 'array', element: schema1030 };
const schema1032: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    catalog: { optional: false, schema: schema1026 },
    classSizes: { optional: false, schema: schema154 },
    classes: { optional: false, schema: schema1028 },
    closure: { optional: false, schema: schema2 },
    closureRelations: { optional: false, schema: schema2 },
    columnNames: { optional: false, schema: schema7 },
    coset: { optional: false, schema: schema8 },
    green: { optional: false, schema: schema329 },
    localGreen: { optional: false, schema: schema329 },
    localSystems: { optional: false, schema: schema19 },
    localUnipotent: { optional: false, schema: schema329 },
    rank: { optional: false, schema: schema0 },
    rationalClasses: { optional: false, schema: schema19 },
    ree: { optional: false, schema: schema330 },
    series: { optional: false, schema: schema1031 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    unipotent: { optional: false, schema: schema329 },
  },
};
const schema1033: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema0 },
    data: { optional: false, schema: schema1032 },
    fieldSize: { optional: false, schema: schema0 },
    variant: { optional: false, schema: schema926 },
  },
};
const schema1034: JsonSchema = { kind: 'array', element: schema1033 };
const schema1035: JsonSchema = {
  kind: 'record',
  fields: {
    centralCharacter: { optional: false, schema: schema21 },
    characterNames: { optional: false, schema: schema7 },
    defect: { optional: false, schema: schema0 },
    greenClassNames: { optional: false, schema: schema7 },
    greenWords: { optional: false, schema: schema2 },
    hc: { optional: false, schema: schema0 },
    icc: { optional: false, schema: schema1029 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeRank: { optional: false, schema: schema0 },
  },
};
const schema1036: JsonSchema = { kind: 'array', element: schema1035 };
const schema1037: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    catalog: { optional: false, schema: schema1026 },
    classSizes: { optional: false, schema: schema154 },
    classes: { optional: false, schema: schema1028 },
    closure: { optional: false, schema: schema2 },
    closureRelations: { optional: false, schema: schema2 },
    columnNames: { optional: false, schema: schema7 },
    coset: { optional: false, schema: schema330 },
    green: { optional: false, schema: schema329 },
    localGreen: { optional: false, schema: schema329 },
    localSystems: { optional: false, schema: schema19 },
    localUnipotent: { optional: false, schema: schema329 },
    rank: { optional: false, schema: schema0 },
    rationalClasses: { optional: false, schema: schema19 },
    ree: { optional: false, schema: schema330 },
    series: { optional: false, schema: schema1036 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    unipotent: { optional: false, schema: schema329 },
  },
};
const schema1038: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema0 },
    data: { optional: false, schema: schema1037 },
    family: { optional: false, schema: schema931 },
    fieldSize: { optional: false, schema: schema0 },
  },
};
const schema1039: JsonSchema = { kind: 'array', element: schema1038 };
const schema1040: JsonSchema = { kind: 'literal', value: 'chevie-split-so-four-v1' };
const schema1041: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema1034 },
    controls: { optional: false, schema: schema1039 },
    conventions: { optional: false, schema: schema3 },
    cyclotomicModulus: { optional: false, schema: schema7 },
    cyclotomicOrder: { optional: false, schema: schema0 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema429 },
    schema: { optional: false, schema: schema1040 },
    source: { optional: false, schema: schema59 },
    sourceFiles: { optional: false, schema: schema163 },
    sourceOverlay: { optional: false, schema: schema162 },
  },
};
const schema1042: JsonSchema = {
  kind: 'record',
  fields: {
    classSizes: { optional: false, schema: schema7 },
    fieldSize: { optional: false, schema: schema3 },
  },
};
const schema1043: JsonSchema = { kind: 'array', element: schema1042 };
const schema1044: JsonSchema = {
  kind: 'record',
  fields: {
    hc: { optional: false, schema: schema0 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    phase: { optional: false, schema: schema3 },
    relativeRank: { optional: false, schema: schema0 },
    rowNames: { optional: false, schema: schema7 },
  },
};
const schema1045: JsonSchema = { kind: 'array', element: schema1044 };
const schema1046: JsonSchema = {
  kind: 'record',
  fields: {
    adjointColumnNames: { optional: false, schema: schema7 },
    adjointFusion: { optional: false, schema: schema1 },
    adjointGreenRows: { optional: false, schema: schema1 },
    characteristic: { optional: false, schema: schema0 },
    classSizes: { optional: false, schema: schema154 },
    columnNames: { optional: false, schema: schema7 },
    cyclotomicModulus: { optional: false, schema: schema7 },
    cyclotomicOrder: { optional: false, schema: schema0 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema68 },
    frobenius: { optional: false, schema: schema2 },
    geometricClasses: { optional: false, schema: schema999 },
    green: { optional: false, schema: schema329 },
    greenRowNames: { optional: false, schema: schema7 },
    localGreen: { optional: false, schema: schema329 },
    localSystemNames: { optional: false, schema: schema7 },
    localSystems: { optional: false, schema: schema19 },
    localUnipotent: { optional: false, schema: schema329 },
    ordinaryDecomposition: { optional: false, schema: schema14 },
    rank: { optional: false, schema: schema0 },
    rationalClasses: { optional: false, schema: schema19 },
    regularClass: { optional: false, schema: schema0 },
    rowBipartitions: { optional: false, schema: schema54 },
    rowDegeneracies: { optional: false, schema: schema76 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    specializations: { optional: false, schema: schema1043 },
    springerSeries: { optional: false, schema: schema1045 },
    symbolDegeneracies: { optional: false, schema: schema103 },
    unipotent: { optional: false, schema: schema329 },
    unipotentRowNames: { optional: false, schema: schema7 },
    unipotentSymbols: { optional: false, schema: schema54 },
  },
};
const schema1047: JsonSchema = { kind: 'array', element: schema1046 };
const schema1048: JsonSchema = { kind: 'literal', value: 'chevie-split-so-values-v1' };
const schema1049: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema1047 },
    coefficientBasis: { optional: false, schema: schema7 },
    conventions: { optional: false, schema: schema3 },
    fieldSizeRelation: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    mathematicalSources: { optional: false, schema: schema183 },
    polynomialSchema: { optional: false, schema: schema429 },
    polynomialVariable: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema1048 },
    source: { optional: false, schema: schema59 },
  },
};
const schema1050: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    ambientCoroots: { optional: false, schema: schema2 },
    ambientF: { optional: false, schema: schema2 },
    ambientRoots: { optional: false, schema: schema2 },
    ambientSimpleCoroots: { optional: false, schema: schema2 },
    ambientSimpleRoots: { optional: false, schema: schema2 },
    cartan: { optional: false, schema: schema2 },
    coroots: { optional: false, schema: schema2 },
    generatingRoots: { optional: false, schema: schema1 },
    inputF: { optional: false, schema: schema2 },
    name: { optional: false, schema: schema3 },
    phi: { optional: false, schema: schema1 },
    rank: { optional: false, schema: schema0 },
    rootInclusion: { optional: false, schema: schema1 },
    roots: { optional: false, schema: schema2 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRootIndices: { optional: false, schema: schema1 },
    simpleRoots: { optional: false, schema: schema2 },
    twistWord: { optional: false, schema: schema1 },
  },
};
const schema1051: JsonSchema = { kind: 'array', element: schema1050 };
const schema1052: JsonSchema = { kind: 'literal', value: 'chevie-subspets-v1' };
const schema1053: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema1051 },
    indexConvention: { optional: false, schema: schema3 },
    matrixConvention: { optional: false, schema: schema3 },
    rootOrdering: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema1052 },
    source: { optional: false, schema: schema893 },
    sourceFiles: { optional: false, schema: schema163 },
  },
};
const schema1054: JsonSchema = {
  kind: 'record',
  fields: {
    componentCharacterNames: { optional: false, schema: schema7 },
    componentCharacters: { optional: false, schema: schema208 },
    componentClassNames: { optional: false, schema: schema7 },
    componentClassSizes: { optional: false, schema: schema1 },
    componentGroupOrder: { optional: false, schema: schema0 },
    dimBu: { optional: false, schema: schema0 },
    dimension: { optional: false, schema: schema0 },
    name: { optional: false, schema: schema3 },
    partition: { optional: false, schema: schema1 },
  },
};
const schema1055: JsonSchema = { kind: 'array', element: schema1054 };
const schema1056: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    coset: { optional: false, schema: schema8 },
    rank: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
  },
};
const schema1057: JsonSchema = {
  kind: 'record',
  fields: {
    L: { optional: false, schema: schema329 },
    blocks: { optional: false, schema: schema2 },
    centralCharacter: { optional: false, schema: schema21 },
    columnNames: { optional: false, schema: schema7 },
    defect: { optional: false, schema: schema0 },
    dimBu: { optional: false, schema: schema1 },
    greenRowNames: { optional: false, schema: schema7 },
    harishChandraSeries: { optional: false, schema: schema23 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    omega: { optional: false, schema: schema329 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeRank: { optional: false, schema: schema0 },
    rowNames: { optional: false, schema: schema7 },
    scalar: { optional: false, schema: schema329 },
  },
};
const schema1058: JsonSchema = { kind: 'array', element: schema1057 };
const schema1059: JsonSchema = {
  kind: 'record',
  fields: {
    characterNames: { optional: false, schema: schema7 },
    classSizes: { optional: false, schema: schema154 },
    classes: { optional: false, schema: schema1055 },
    closureCovers: { optional: false, schema: schema2 },
    datum: { optional: false, schema: schema1056 },
    green: { optional: false, schema: schema329 },
    greenRowNames: { optional: false, schema: schema7 },
    localGreen: { optional: false, schema: schema329 },
    localSystems: { optional: false, schema: schema19 },
    localUnipotent: { optional: false, schema: schema329 },
    rationalClassNames: { optional: false, schema: schema7 },
    rationalClasses: { optional: false, schema: schema19 },
    springerSeries: { optional: false, schema: schema1058 },
    unipotent: { optional: false, schema: schema329 },
  },
};
const schema1060: JsonSchema = { kind: 'array', element: schema1059 };
const schema1061: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema0 },
    factors: { optional: false, schema: schema1060 },
    fieldSize: { optional: false, schema: schema0 },
    labels: { optional: false, schema: schema7 },
    name: { optional: false, schema: schema3 },
    whole: { optional: false, schema: schema1059 },
  },
};
const schema1062: JsonSchema = { kind: 'array', element: schema1061 };
const schema1063: JsonSchema = { kind: 'literal', value: 'chevie-torus-tables-v1' };
const schema1064: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema1062 },
    conventions: { optional: false, schema: schema3 },
    cyclotomicModulus: { optional: false, schema: schema7 },
    cyclotomicOrder: { optional: false, schema: schema0 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema429 },
    schema: { optional: false, schema: schema1063 },
    source: { optional: false, schema: schema59 },
    sourceFiles: { optional: false, schema: schema163 },
  },
};
const schema1065: JsonSchema = {
  kind: 'record',
  fields: {
    almostSeries: { optional: false, schema: schema2 },
    fakeDegrees: { optional: false, schema: schema6 },
    fourier: { optional: false, schema: schema14 },
    gradedRegular: { optional: false, schema: schema6 },
    weylCharacterParameters: { optional: false, schema: schema54 },
    weylCharacters: { optional: false, schema: schema14 },
    weylClassNames: { optional: false, schema: schema7 },
    weylClassSizes: { optional: false, schema: schema7 },
    weylOrder: { optional: false, schema: schema3 },
  },
};
const schema1066: JsonSchema = { kind: 'literal', value: '3D4-inverse' };
const schema1067: JsonSchema = { kind: 'literal', value: '3D4sc-inverse' };
const schema1068: JsonSchema = { kind: 'literal', value: '3gpin8-inverse' };
const schema1069: JsonSchema = {
  kind: 'union',
  alternatives: [schema480, schema482, schema1066, schema481, schema1067, schema1068],
};
const schema1070: JsonSchema = {
  kind: 'record',
  fields: {
    componentCharacterNames: { optional: false, schema: schema7 },
    componentCharacters: { optional: false, schema: schema2 },
    componentClassNames: { optional: false, schema: schema7 },
    dimBu: { optional: false, schema: schema0 },
    dimension: { optional: false, schema: schema0 },
    epsilonZeroParts: { optional: false, schema: schema1 },
    name: { optional: false, schema: schema3 },
    partition: { optional: false, schema: schema1 },
  },
};
const schema1071: JsonSchema = { kind: 'array', element: schema1070 };
const schema1072: JsonSchema = {
  kind: 'record',
  fields: {
    centralCharacter: { optional: false, schema: schema21 },
    hc: { optional: false, schema: schema0 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeFrobenius: { optional: false, schema: schema1 },
    relativeRank: { optional: false, schema: schema0 },
    scalars: { optional: false, schema: schema7 },
  },
};
const schema1073: JsonSchema = { kind: 'array', element: schema1072 };
const schema1074: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema0 },
    classSizes: { optional: false, schema: schema6 },
    closureCovers: { optional: false, schema: schema2 },
    columnNames: { optional: false, schema: schema7 },
    componentDescent: { optional: true, schema: schema677 },
    family: { optional: false, schema: schema1069 },
    frobenius: { optional: false, schema: schema2 },
    geometricClasses: { optional: false, schema: schema1071 },
    green: { optional: false, schema: schema17 },
    greenRowNames: { optional: false, schema: schema7 },
    localGreen: { optional: false, schema: schema17 },
    localSystemNames: { optional: false, schema: schema7 },
    localSystems: { optional: false, schema: schema19 },
    localUnipotent: { optional: false, schema: schema17 },
    rationalClasses: { optional: false, schema: schema19 },
    rootRank: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceGreenClassNames: { optional: false, schema: schema14 },
    specializations: { optional: false, schema: schema145 },
    springerSeries: { optional: false, schema: schema1073 },
    unipotent: { optional: false, schema: schema17 },
    unipotentRowNames: { optional: false, schema: schema7 },
  },
};
const schema1075: JsonSchema = { kind: 'array', element: schema1074 };
const schema1076: JsonSchema = {
  kind: 'record',
  fields: {
    split: { optional: false, schema: schema3 },
    twisted: { optional: false, schema: schema3 },
  },
};
const schema1077: JsonSchema = {
  kind: 'record',
  fields: {
    rho1: { optional: false, schema: schema3 },
    rho2: { optional: false, schema: schema3 },
  },
};
const schema1078: JsonSchema = {
  kind: 'record',
  fields: {
    regularColumns: { optional: false, schema: schema1076 },
    rowAlignment: { optional: false, schema: schema1077 },
    sections: { optional: false, schema: schema3 },
    title: { optional: false, schema: schema3 },
    url: { optional: false, schema: schema3 },
  },
};
const schema1079: JsonSchema = { kind: 'literal', value: 'chevie-triality-values-v1' };
const schema1080: JsonSchema = {
  kind: 'record',
  fields: {
    basis: { optional: false, schema: schema1065 },
    cases: { optional: false, schema: schema1075 },
    coefficientBasis: { optional: false, schema: schema7 },
    conventions: { optional: false, schema: schema3 },
    fieldSizeRelation: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    independentReference: { optional: false, schema: schema1078 },
    polynomialSchema: { optional: false, schema: schema39 },
    polynomialVariable: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema1079 },
    source: { optional: false, schema: schema59 },
    status: { optional: false, schema: schema3 },
  },
};
const schema1081: JsonSchema = { kind: 'literal', value: 'vanishing' };
const schema1082: JsonSchema = { kind: 'literal', value: 'boundary-remainder' };
const schema1083: JsonSchema = { kind: 'union', alternatives: [schema1081, schema1082] };
const schema1084: JsonSchema = {
  kind: 'record',
  fields: {
    exponent: { optional: false, schema: schema0 },
    frame: { optional: false, schema: schema3 },
    mode: { optional: false, schema: schema1083 },
    row: { optional: false, schema: schema7 },
  },
};
const schema1085: JsonSchema = { kind: 'array', element: schema1084 };
const schema1086: JsonSchema = {
  kind: 'record',
  fields: {
    absoluteLength: { optional: false, schema: schema0 },
    base: { optional: false, schema: schema105 },
    centralizer: { optional: false, schema: schema5 },
    centralizerDimension: { optional: false, schema: schema0 },
    coefficients: { optional: false, schema: schema6 },
    column: { optional: false, schema: schema0 },
    heckeClass: { optional: false, schema: schema0 },
    rationalClass: { optional: false, schema: schema1 },
  },
};
const schema1087: JsonSchema = {
  kind: 'record',
  fields: {
    absoluteLength: { optional: false, schema: schema0 },
    base: { optional: false, schema: schema5 },
    centralizer: { optional: false, schema: schema5 },
    centralizerDimension: { optional: false, schema: schema0 },
    coefficients: { optional: false, schema: schema6 },
    column: { optional: false, schema: schema0 },
    heckeClass: { optional: false, schema: schema0 },
    rationalClass: { optional: false, schema: schema1 },
  },
};
const schema1088: JsonSchema = {
  kind: 'record',
  fields: {
    '110:107': { optional: false, schema: schema1086 },
    '110:108': { optional: false, schema: schema1086 },
    '110:109': { optional: false, schema: schema1086 },
    '110:110': { optional: false, schema: schema1086 },
    '110:132': { optional: false, schema: schema1086 },
    '110:133': { optional: false, schema: schema1086 },
    '110:137': { optional: false, schema: schema1086 },
    '110:138': { optional: false, schema: schema1086 },
    '110:157': { optional: false, schema: schema1086 },
    '110:158': { optional: false, schema: schema1086 },
    '110:159': { optional: false, schema: schema1086 },
    '110:16': { optional: false, schema: schema1086 },
    '110:160': { optional: false, schema: schema1086 },
    '110:164': { optional: false, schema: schema1086 },
    '110:165': { optional: false, schema: schema1086 },
    '110:17': { optional: false, schema: schema1086 },
    '110:25': { optional: false, schema: schema1086 },
    '110:26': { optional: false, schema: schema1086 },
    '110:30': { optional: false, schema: schema1086 },
    '110:31': { optional: false, schema: schema1086 },
    '110:34': { optional: false, schema: schema1086 },
    '110:35': { optional: false, schema: schema1086 },
    '110:36': { optional: false, schema: schema1086 },
    '110:37': { optional: false, schema: schema1086 },
    '110:47': { optional: false, schema: schema1086 },
    '110:48': { optional: false, schema: schema1086 },
    '110:52': { optional: false, schema: schema1086 },
    '110:53': { optional: false, schema: schema1086 },
    '110:76': { optional: false, schema: schema1086 },
    '110:77': { optional: false, schema: schema1086 },
    '110:8': { optional: false, schema: schema1086 },
    '110:81': { optional: false, schema: schema1086 },
    '110:82': { optional: false, schema: schema1086 },
    '110:84': { optional: false, schema: schema1086 },
    '110:85': { optional: false, schema: schema1086 },
    '110:89': { optional: false, schema: schema1086 },
    '110:9': { optional: false, schema: schema1086 },
    '110:90': { optional: false, schema: schema1086 },
    '110:93': { optional: false, schema: schema1086 },
    '110:94': { optional: false, schema: schema1086 },
    '120:132': { optional: false, schema: schema1087 },
    '120:133': { optional: false, schema: schema1087 },
    '120:137': { optional: false, schema: schema1086 },
    '120:138': { optional: false, schema: schema1086 },
    '120:16': { optional: false, schema: schema1086 },
    '120:17': { optional: false, schema: schema1086 },
    '120:25': { optional: false, schema: schema1086 },
    '120:26': { optional: false, schema: schema1086 },
    '120:30': { optional: false, schema: schema1086 },
    '120:31': { optional: false, schema: schema1086 },
    '120:34': { optional: false, schema: schema1086 },
    '120:35': { optional: false, schema: schema1086 },
    '120:36': { optional: false, schema: schema1086 },
    '120:37': { optional: false, schema: schema1086 },
    '120:47': { optional: false, schema: schema1086 },
    '120:48': { optional: false, schema: schema1086 },
    '120:52': { optional: false, schema: schema1086 },
    '120:53': { optional: false, schema: schema1086 },
    '120:76': { optional: false, schema: schema1086 },
    '120:77': { optional: false, schema: schema1086 },
    '120:8': { optional: false, schema: schema1086 },
    '120:9': { optional: false, schema: schema1086 },
    '120:93': { optional: false, schema: schema1086 },
    '120:94': { optional: false, schema: schema1086 },
    '138:107': { optional: false, schema: schema1086 },
    '138:108': { optional: false, schema: schema1086 },
    '138:109': { optional: false, schema: schema1086 },
    '138:110': { optional: false, schema: schema1086 },
    '138:132': { optional: false, schema: schema1086 },
    '138:133': { optional: false, schema: schema1086 },
    '138:137': { optional: false, schema: schema1086 },
    '138:138': { optional: false, schema: schema1086 },
    '138:153': { optional: false, schema: schema1087 },
    '138:154': { optional: false, schema: schema1087 },
    '138:157': { optional: false, schema: schema1086 },
    '138:158': { optional: false, schema: schema1086 },
    '138:159': { optional: false, schema: schema1086 },
    '138:16': { optional: false, schema: schema1086 },
    '138:160': { optional: false, schema: schema1086 },
    '138:164': { optional: false, schema: schema1086 },
    '138:165': { optional: false, schema: schema1086 },
    '138:17': { optional: false, schema: schema1086 },
    '138:25': { optional: false, schema: schema1086 },
    '138:26': { optional: false, schema: schema1086 },
    '138:30': { optional: false, schema: schema1086 },
    '138:31': { optional: false, schema: schema1086 },
    '138:34': { optional: false, schema: schema1086 },
    '138:35': { optional: false, schema: schema1086 },
    '138:36': { optional: false, schema: schema1086 },
    '138:37': { optional: false, schema: schema1086 },
    '138:47': { optional: false, schema: schema1086 },
    '138:48': { optional: false, schema: schema1086 },
    '138:52': { optional: false, schema: schema1086 },
    '138:53': { optional: false, schema: schema1086 },
    '138:65': { optional: false, schema: schema1086 },
    '138:66': { optional: false, schema: schema1086 },
    '138:67': { optional: false, schema: schema1086 },
    '138:68': { optional: false, schema: schema1086 },
    '138:76': { optional: false, schema: schema1086 },
    '138:77': { optional: false, schema: schema1086 },
    '138:8': { optional: false, schema: schema1086 },
    '138:81': { optional: false, schema: schema1086 },
    '138:82': { optional: false, schema: schema1086 },
    '138:84': { optional: false, schema: schema1086 },
    '138:85': { optional: false, schema: schema1086 },
    '138:89': { optional: false, schema: schema1086 },
    '138:9': { optional: false, schema: schema1086 },
    '138:90': { optional: false, schema: schema1086 },
    '138:93': { optional: false, schema: schema1086 },
    '138:94': { optional: false, schema: schema1086 },
    '146:107': { optional: false, schema: schema1086 },
    '146:108': { optional: false, schema: schema1086 },
    '146:109': { optional: false, schema: schema1086 },
    '146:110': { optional: false, schema: schema1086 },
    '146:132': { optional: false, schema: schema1086 },
    '146:133': { optional: false, schema: schema1086 },
    '146:137': { optional: false, schema: schema1086 },
    '146:138': { optional: false, schema: schema1086 },
    '146:151': { optional: false, schema: schema1086 },
    '146:152': { optional: false, schema: schema1086 },
    '146:153': { optional: false, schema: schema1086 },
    '146:154': { optional: false, schema: schema1086 },
    '146:157': { optional: false, schema: schema1086 },
    '146:158': { optional: false, schema: schema1086 },
    '146:159': { optional: false, schema: schema1086 },
    '146:16': { optional: false, schema: schema1086 },
    '146:160': { optional: false, schema: schema1086 },
    '146:164': { optional: false, schema: schema1086 },
    '146:165': { optional: false, schema: schema1086 },
    '146:17': { optional: false, schema: schema1086 },
    '146:175': { optional: false, schema: schema1086 },
    '146:176': { optional: false, schema: schema1086 },
    '146:25': { optional: false, schema: schema1086 },
    '146:26': { optional: false, schema: schema1086 },
    '146:30': { optional: false, schema: schema1086 },
    '146:31': { optional: false, schema: schema1086 },
    '146:34': { optional: false, schema: schema1086 },
    '146:35': { optional: false, schema: schema1086 },
    '146:36': { optional: false, schema: schema1086 },
    '146:37': { optional: false, schema: schema1086 },
    '146:47': { optional: false, schema: schema1086 },
    '146:48': { optional: false, schema: schema1086 },
    '146:52': { optional: false, schema: schema1086 },
    '146:53': { optional: false, schema: schema1086 },
    '146:55': { optional: false, schema: schema1086 },
    '146:56': { optional: false, schema: schema1086 },
    '146:65': { optional: false, schema: schema1086 },
    '146:66': { optional: false, schema: schema1086 },
    '146:67': { optional: false, schema: schema1086 },
    '146:68': { optional: false, schema: schema1086 },
    '146:76': { optional: false, schema: schema1086 },
    '146:77': { optional: false, schema: schema1086 },
    '146:8': { optional: false, schema: schema1086 },
    '146:81': { optional: false, schema: schema1086 },
    '146:82': { optional: false, schema: schema1086 },
    '146:84': { optional: false, schema: schema1086 },
    '146:85': { optional: false, schema: schema1086 },
    '146:89': { optional: false, schema: schema1086 },
    '146:9': { optional: false, schema: schema1086 },
    '146:90': { optional: false, schema: schema1086 },
    '146:93': { optional: false, schema: schema1086 },
    '146:94': { optional: false, schema: schema1086 },
    '165:107': { optional: false, schema: schema1086 },
    '165:108': { optional: false, schema: schema1086 },
    '165:109': { optional: false, schema: schema1086 },
    '165:110': { optional: false, schema: schema1086 },
    '165:132': { optional: false, schema: schema1086 },
    '165:133': { optional: false, schema: schema1086 },
    '165:137': { optional: false, schema: schema1086 },
    '165:138': { optional: false, schema: schema1086 },
    '165:144': { optional: false, schema: schema1087 },
    '165:145': { optional: false, schema: schema1087 },
    '165:151': { optional: false, schema: schema1086 },
    '165:152': { optional: false, schema: schema1086 },
    '165:153': { optional: false, schema: schema1086 },
    '165:154': { optional: false, schema: schema1086 },
    '165:157': { optional: false, schema: schema1086 },
    '165:158': { optional: false, schema: schema1086 },
    '165:159': { optional: false, schema: schema1086 },
    '165:16': { optional: false, schema: schema1086 },
    '165:160': { optional: false, schema: schema1086 },
    '165:164': { optional: false, schema: schema1086 },
    '165:165': { optional: false, schema: schema1086 },
    '165:17': { optional: false, schema: schema1086 },
    '165:175': { optional: false, schema: schema1086 },
    '165:176': { optional: false, schema: schema1086 },
    '165:25': { optional: false, schema: schema1086 },
    '165:26': { optional: false, schema: schema1086 },
    '165:30': { optional: false, schema: schema1086 },
    '165:31': { optional: false, schema: schema1086 },
    '165:34': { optional: false, schema: schema1086 },
    '165:35': { optional: false, schema: schema1086 },
    '165:36': { optional: false, schema: schema1086 },
    '165:37': { optional: false, schema: schema1086 },
    '165:47': { optional: false, schema: schema1086 },
    '165:48': { optional: false, schema: schema1086 },
    '165:52': { optional: false, schema: schema1086 },
    '165:53': { optional: false, schema: schema1086 },
    '165:55': { optional: false, schema: schema1086 },
    '165:56': { optional: false, schema: schema1086 },
    '165:65': { optional: false, schema: schema1086 },
    '165:66': { optional: false, schema: schema1086 },
    '165:67': { optional: false, schema: schema1086 },
    '165:68': { optional: false, schema: schema1086 },
    '165:76': { optional: false, schema: schema1086 },
    '165:77': { optional: false, schema: schema1086 },
    '165:8': { optional: false, schema: schema1086 },
    '165:81': { optional: false, schema: schema1086 },
    '165:82': { optional: false, schema: schema1086 },
    '165:84': { optional: false, schema: schema1086 },
    '165:85': { optional: false, schema: schema1086 },
    '165:89': { optional: false, schema: schema1086 },
    '165:9': { optional: false, schema: schema1086 },
    '165:90': { optional: false, schema: schema1086 },
    '165:93': { optional: false, schema: schema1086 },
    '165:94': { optional: false, schema: schema1086 },
    '175:107': { optional: false, schema: schema1086 },
    '175:108': { optional: false, schema: schema1086 },
    '175:109': { optional: false, schema: schema1086 },
    '175:110': { optional: false, schema: schema1086 },
    '175:122': { optional: false, schema: schema1086 },
    '175:123': { optional: false, schema: schema1086 },
    '175:124': { optional: false, schema: schema1086 },
    '175:125': { optional: false, schema: schema1086 },
    '175:132': { optional: false, schema: schema1086 },
    '175:133': { optional: false, schema: schema1086 },
    '175:137': { optional: false, schema: schema1086 },
    '175:138': { optional: false, schema: schema1086 },
    '175:140': { optional: false, schema: schema1087 },
    '175:141': { optional: false, schema: schema1087 },
    '175:144': { optional: false, schema: schema1086 },
    '175:145': { optional: false, schema: schema1086 },
    '175:151': { optional: false, schema: schema1086 },
    '175:152': { optional: false, schema: schema1086 },
    '175:153': { optional: false, schema: schema1086 },
    '175:154': { optional: false, schema: schema1086 },
    '175:157': { optional: false, schema: schema1086 },
    '175:158': { optional: false, schema: schema1086 },
    '175:159': { optional: false, schema: schema1086 },
    '175:16': { optional: false, schema: schema1086 },
    '175:160': { optional: false, schema: schema1086 },
    '175:164': { optional: false, schema: schema1086 },
    '175:165': { optional: false, schema: schema1086 },
    '175:17': { optional: false, schema: schema1086 },
    '175:175': { optional: false, schema: schema1086 },
    '175:176': { optional: false, schema: schema1086 },
    '175:25': { optional: false, schema: schema1086 },
    '175:26': { optional: false, schema: schema1086 },
    '175:30': { optional: false, schema: schema1086 },
    '175:31': { optional: false, schema: schema1086 },
    '175:34': { optional: false, schema: schema1086 },
    '175:35': { optional: false, schema: schema1086 },
    '175:36': { optional: false, schema: schema1086 },
    '175:37': { optional: false, schema: schema1086 },
    '175:47': { optional: false, schema: schema1086 },
    '175:48': { optional: false, schema: schema1086 },
    '175:52': { optional: false, schema: schema1086 },
    '175:53': { optional: false, schema: schema1086 },
    '175:55': { optional: false, schema: schema1086 },
    '175:56': { optional: false, schema: schema1086 },
    '175:65': { optional: false, schema: schema1086 },
    '175:66': { optional: false, schema: schema1086 },
    '175:67': { optional: false, schema: schema1086 },
    '175:68': { optional: false, schema: schema1086 },
    '175:76': { optional: false, schema: schema1086 },
    '175:77': { optional: false, schema: schema1086 },
    '175:8': { optional: false, schema: schema1086 },
    '175:81': { optional: false, schema: schema1086 },
    '175:82': { optional: false, schema: schema1086 },
    '175:84': { optional: false, schema: schema1086 },
    '175:85': { optional: false, schema: schema1086 },
    '175:89': { optional: false, schema: schema1086 },
    '175:9': { optional: false, schema: schema1086 },
    '175:90': { optional: false, schema: schema1086 },
    '175:93': { optional: false, schema: schema1086 },
    '175:94': { optional: false, schema: schema1086 },
    '185:132': { optional: false, schema: schema1086 },
    '185:133': { optional: false, schema: schema1086 },
    '185:137': { optional: false, schema: schema1086 },
    '185:138': { optional: false, schema: schema1086 },
    '185:140': { optional: false, schema: schema1086 },
    '185:141': { optional: false, schema: schema1086 },
    '185:151': { optional: false, schema: schema1086 },
    '185:152': { optional: false, schema: schema1086 },
    '185:157': { optional: false, schema: schema1086 },
    '185:158': { optional: false, schema: schema1086 },
    '185:159': { optional: false, schema: schema1086 },
    '185:16': { optional: false, schema: schema1086 },
    '185:160': { optional: false, schema: schema1086 },
    '185:17': { optional: false, schema: schema1086 },
    '185:25': { optional: false, schema: schema1086 },
    '185:26': { optional: false, schema: schema1086 },
    '185:30': { optional: false, schema: schema1086 },
    '185:31': { optional: false, schema: schema1086 },
    '185:47': { optional: false, schema: schema1086 },
    '185:48': { optional: false, schema: schema1086 },
    '185:52': { optional: false, schema: schema1086 },
    '185:53': { optional: false, schema: schema1086 },
    '185:55': { optional: false, schema: schema1086 },
    '185:56': { optional: false, schema: schema1086 },
    '185:76': { optional: false, schema: schema1086 },
    '185:77': { optional: false, schema: schema1086 },
    '185:8': { optional: false, schema: schema1086 },
    '185:81': { optional: false, schema: schema1086 },
    '185:82': { optional: false, schema: schema1086 },
    '185:89': { optional: false, schema: schema1086 },
    '185:9': { optional: false, schema: schema1086 },
    '185:90': { optional: false, schema: schema1086 },
    '185:93': { optional: false, schema: schema1086 },
    '185:94': { optional: false, schema: schema1086 },
    '185:95': { optional: false, schema: schema1086 },
    '185:96': { optional: false, schema: schema1086 },
    '23:8': { optional: false, schema: schema1086 },
    '23:9': { optional: false, schema: schema1086 },
    '50:16': { optional: false, schema: schema1086 },
    '50:17': { optional: false, schema: schema1086 },
    '50:25': { optional: false, schema: schema1086 },
    '50:26': { optional: false, schema: schema1086 },
    '50:52': { optional: false, schema: schema1086 },
    '50:53': { optional: false, schema: schema1086 },
    '50:76': { optional: false, schema: schema1086 },
    '50:77': { optional: false, schema: schema1086 },
    '50:8': { optional: false, schema: schema1086 },
    '50:9': { optional: false, schema: schema1086 },
    '83:137': { optional: false, schema: schema1086 },
    '83:138': { optional: false, schema: schema1086 },
    '83:16': { optional: false, schema: schema1086 },
    '83:17': { optional: false, schema: schema1086 },
    '83:25': { optional: false, schema: schema1086 },
    '83:26': { optional: false, schema: schema1086 },
    '83:34': { optional: false, schema: schema1086 },
    '83:35': { optional: false, schema: schema1086 },
    '83:36': { optional: false, schema: schema1086 },
    '83:37': { optional: false, schema: schema1086 },
    '83:47': { optional: false, schema: schema1086 },
    '83:48': { optional: false, schema: schema1086 },
    '83:52': { optional: false, schema: schema1086 },
    '83:53': { optional: false, schema: schema1086 },
    '83:76': { optional: false, schema: schema1086 },
    '83:77': { optional: false, schema: schema1086 },
    '83:8': { optional: false, schema: schema1086 },
    '83:9': { optional: false, schema: schema1086 },
  },
};
const schema1089: JsonSchema = {
  kind: 'record',
  fields: {
    base: { optional: false, schema: schema5 },
    coefficients: { optional: false, schema: schema6 },
    expandedWord: { optional: false, schema: schema1 },
    foldedWord: { optional: false, schema: schema1 },
    heckeClass: { optional: false, schema: schema0 },
    negative: { optional: false, schema: schema105 },
    negativeColumn: { optional: false, schema: schema0 },
    positive: { optional: false, schema: schema5 },
    positiveColumn: { optional: false, schema: schema0 },
    rationalClass: { optional: false, schema: schema1 },
    regularFunction: { optional: false, schema: schema5 },
  },
};
const schema1090: JsonSchema = {
  kind: 'record',
  fields: {
    pivot: { optional: false, schema: schema0 },
    row: { optional: false, schema: schema7 },
  },
};
const schema1091: JsonSchema = { kind: 'array', element: schema1090 };
const schema1092: JsonSchema = {
  kind: 'record',
  fields: {
    exponent: { optional: false, schema: schema0 },
    frame: { optional: false, schema: schema3 },
    mode: { optional: false, schema: schema1081 },
    row: { optional: false, schema: schema7 },
  },
};
const schema1093: JsonSchema = { kind: 'array', element: schema1092 };
const schema1094: JsonSchema = {
  kind: 'record',
  fields: {
    absoluteLength: { optional: false, schema: schema0 },
    epsilonZeroParts: { optional: false, schema: schema105 },
    heckeClass: { optional: false, schema: schema0 },
    minimumLength: { optional: false, schema: schema0 },
    negativeCycles: { optional: false, schema: schema1 },
    phiPartition: { optional: false, schema: schema1 },
    signedImages: { optional: false, schema: schema1 },
    word: { optional: false, schema: schema1 },
  },
};
const schema1095: JsonSchema = { kind: 'array', element: schema1094 };
const schema1096: JsonSchema = {
  kind: 'record',
  fields: {
    actualCharacters: { optional: false, schema: schema0 },
    basisIndices: { optional: false, schema: schema1 },
    centralizers: { optional: false, schema: schema6 },
    characteristic: { optional: false, schema: schema0 },
    constraintRank: { optional: false, schema: schema0 },
    dimension: { optional: false, schema: schema0 },
    eligibleWordCount: { optional: false, schema: schema0 },
    equations: { optional: false, schema: schema1085 },
    family: { optional: false, schema: schema123 },
    frames: { optional: false, schema: schema1088 },
    geometryMode: { optional: false, schema: schema3 },
    heckeWords: { optional: false, schema: schema2 },
    inversePivotMatrix: { optional: false, schema: schema14 },
    nonuniformIndices: { optional: false, schema: schema1 },
    nonzeroRows: { optional: false, schema: schema0 },
    normalization: { optional: false, schema: schema1 },
    pivotColumns: { optional: false, schema: schema1 },
    principalCharacters: { optional: false, schema: schema0 },
    rank: { optional: false, schema: schema0 },
    rationalClasses: { optional: false, schema: schema19 },
    regressionConstraintRank: { optional: false, schema: schema0 },
    regressionMatches: { optional: false, schema: schema1 },
    regressionSignedImages: { optional: false, schema: schema1 },
    regularAnchor: { optional: false, schema: schema1089 },
    rref: { optional: false, schema: schema1091 },
    selectedRows: { optional: false, schema: schema1093 },
    status: { optional: false, schema: schema3 },
    width: { optional: false, schema: schema0 },
    words: { optional: false, schema: schema1095 },
  },
};
const schema1097: JsonSchema = { kind: 'array', element: schema1096 };
const schema1098: JsonSchema = { kind: 'literal', value: 'chevie-elliptic-comparison-v1' };
const schema1099: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema1097 },
    coefficientBasis: { optional: false, schema: schema7 },
    coefficientSchema: { optional: false, schema: schema3 },
    conventions: { optional: false, schema: schema3 },
    fieldSizeRelation: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    mathematicalSources: { optional: false, schema: schema183 },
    polynomialSchema: { optional: false, schema: schema39 },
    schema: { optional: false, schema: schema1098 },
    source: { optional: false, schema: schema59 },
    status: { optional: false, schema: schema3 },
  },
};
const schema1100: JsonSchema = {
  kind: 'record',
  fields: {
    atTwo: { optional: false, schema: schema3 },
    polynomial: { optional: false, schema: schema5 },
    shiftedPolynomial: { optional: false, schema: schema5 },
  },
};
const schema1101: JsonSchema = { kind: 'literal', value: 'chevie-affine-sign-search-v2' };
const schema1102: JsonSchema = {
  kind: 'record',
  fields: {
    anchor: { optional: false, schema: schema0 },
    candidatePairs: { optional: false, schema: schema0 },
    kind: { optional: false, schema: schema1101 },
    relativeSigns: { optional: false, schema: schema1 },
    status: { optional: false, schema: schema3 },
    steps: { optional: false, schema: schema105 },
    tracePairs: { optional: false, schema: schema105 },
    unresolved: { optional: false, schema: schema1 },
    width: { optional: false, schema: schema0 },
  },
};
const schema1103: JsonSchema = {
  kind: 'record',
  fields: {
    almostSeries: { optional: false, schema: schema2 },
    arithmeticRegression: { optional: false, schema: schema1100 },
    characteristic: { optional: false, schema: schema0 },
    comparisonSearch: { optional: false, schema: schema1102 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema123 },
    harishChandraCharacterNumbers: { optional: false, schema: schema1 },
    harishChandraSeries: { optional: false, schema: schema2 },
    nonuniformDecomposition: { optional: false, schema: schema14 },
    nonuniformIndices: { optional: false, schema: schema1 },
    omittedRows: { optional: false, schema: schema1 },
    ordinaryDecomposition: { optional: false, schema: schema14 },
    rank: { optional: false, schema: schema0 },
    unipotentSymbols: { optional: false, schema: schema54 },
  },
};
const schema1104: JsonSchema = { kind: 'array', element: schema1103 };
const schema1105: JsonSchema = { kind: 'literal', value: 'chevie-twisted-d-reduction-v1' };
const schema1106: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema1104 },
    certificateRelation: { optional: false, schema: schema3 },
    coefficientBasis: { optional: false, schema: schema7 },
    coefficientSchema: { optional: false, schema: schema3 },
    conventions: { optional: false, schema: schema3 },
    fieldSizeRelation: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema39 },
    schema: { optional: false, schema: schema1105 },
    source: { optional: false, schema: schema59 },
    status: { optional: false, schema: schema3 },
  },
};
const schema1107: JsonSchema = { kind: 'literal', value: 'gl-orbit' };
const schema1108: JsonSchema = {
  kind: 'union',
  alternatives: [schema122, schema123, schema166, schema168, schema167, schema376, schema1107],
};
const schema1109: JsonSchema = { kind: 'literal', value: 'central-inverse' };
const schema1110: JsonSchema = { kind: 'literal', value: 'central-shear' };
const schema1111: JsonSchema = { kind: 'literal', value: 'central-four' };
const schema1112: JsonSchema = {
  kind: 'union',
  alternatives: [schema510, schema923, schema924, schema1109, schema1110, schema1111],
};
const schema1113: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    coset: { optional: false, schema: schema293 },
    degreeIndex: { optional: false, schema: schema5 },
    family: { optional: false, schema: schema1108 },
    inducedDegrees: { optional: false, schema: schema6 },
    induction: { optional: false, schema: schema17 },
    kind: { optional: false, schema: schema268 },
    leviCoroots: { optional: false, schema: schema2 },
    leviFrobenius: { optional: false, schema: schema2 },
    leviRoots: { optional: false, schema: schema2 },
    leviSimpleRoots: { optional: false, schema: schema1 },
    nativeLeviFrobenius: { optional: false, schema: schema2 },
    principalSourceIndices: { optional: false, schema: schema105 },
    principalTargetIndices: { optional: false, schema: schema105 },
    principalWeylInduction: { optional: false, schema: schema22 },
    rank: { optional: false, schema: schema0 },
    restriction: { optional: false, schema: schema17 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceCharacters: { optional: false, schema: schema307 },
    targetCharacters: { optional: false, schema: schema307 },
    twistWord: { optional: false, schema: schema105 },
    variant: { optional: false, schema: schema1112 },
    verifiedInduction: { optional: false, schema: schema17 },
  },
};
const schema1114: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    coset: { optional: false, schema: schema293 },
    degreeIndex: { optional: false, schema: schema5 },
    family: { optional: false, schema: schema1108 },
    inducedDegrees: { optional: false, schema: schema6 },
    induction: { optional: false, schema: schema17 },
    kind: { optional: false, schema: schema303 },
    leviCoroots: { optional: false, schema: schema2 },
    leviFrobenius: { optional: false, schema: schema2 },
    leviRoots: { optional: false, schema: schema2 },
    leviSimpleRoots: { optional: false, schema: schema1 },
    nativeLeviFrobenius: { optional: false, schema: schema2 },
    principalSourceIndices: { optional: false, schema: schema105 },
    principalTargetIndices: { optional: false, schema: schema105 },
    principalWeylInduction: { optional: false, schema: schema22 },
    rank: { optional: false, schema: schema0 },
    restriction: { optional: false, schema: schema17 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceCharacters: { optional: false, schema: schema307 },
    targetCharacters: { optional: false, schema: schema307 },
    twistWord: { optional: false, schema: schema1 },
    variant: { optional: false, schema: schema1112 },
    verifiedInduction: { optional: false, schema: schema17 },
  },
};
const schema1115: JsonSchema = { kind: 'union', alternatives: [schema1113, schema1114] };
const schema1116: JsonSchema = { kind: 'array', element: schema1115 };
const schema1117: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    family: { optional: false, schema: schema1108 },
    kind: { optional: false, schema: schema268 },
    leviSimpleRoots: { optional: false, schema: schema1 },
    nativeError: { optional: false, schema: schema3 },
    rank: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    twistWord: { optional: false, schema: schema105 },
    variant: { optional: false, schema: schema1112 },
  },
};
const schema1118: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    family: { optional: false, schema: schema1108 },
    kind: { optional: false, schema: schema303 },
    leviSimpleRoots: { optional: false, schema: schema1 },
    nativeError: { optional: false, schema: schema3 },
    rank: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    twistWord: { optional: false, schema: schema1 },
    variant: { optional: false, schema: schema1112 },
  },
};
const schema1119: JsonSchema = { kind: 'union', alternatives: [schema1117, schema1118] };
const schema1120: JsonSchema = { kind: 'array', element: schema1119 };
const schema1121: JsonSchema = { kind: 'literal', value: 'chevie-twisted-d-two-levi-v1' };
const schema1122: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema1116 },
    characteristicScope: { optional: false, schema: schema3 },
    coefficientDomain: { optional: false, schema: schema57 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema58 },
    rejections: { optional: false, schema: schema1120 },
    schema: { optional: false, schema: schema1121 },
    source: { optional: false, schema: schema59 },
    sourceFiles: { optional: false, schema: schema163 },
  },
};
const schema1123: JsonSchema = {
  kind: 'record',
  fields: {
    characterIndices: { optional: false, schema: schema1 },
    cuspidalName: { optional: false, schema: schema3 },
    frobeniusEigenvalue: { optional: false, schema: schema20 },
    levi: { optional: false, schema: schema1 },
    parameterExponents: { optional: false, schema: schema105 },
    relativeCartan: { optional: false, schema: schema208 },
    relativeFrobenius: { optional: false, schema: schema1 },
    relativeRank: { optional: false, schema: schema0 },
  },
};
const schema1124: JsonSchema = { kind: 'array', element: schema1123 };
const schema1125: JsonSchema = {
  kind: 'record',
  fields: {
    almostHarishChandraSeries: { optional: false, schema: schema1124 },
    characters: { optional: false, schema: schema321 },
    families: { optional: false, schema: schema323 },
    harishChandraSeries: { optional: false, schema: schema325 },
  },
};
const schema1126: JsonSchema = {
  kind: 'record',
  fields: {
    characterPermutation: { optional: false, schema: schema1 },
    classPermutation: { optional: false, schema: schema1 },
    representatives: { optional: false, schema: schema1 },
    stableCharacterIndices: { optional: false, schema: schema1 },
    twistedClassNames: { optional: false, schema: schema7 },
    twistedClassSizes: { optional: false, schema: schema1 },
  },
};
const schema1127: JsonSchema = { kind: 'array', element: schema1126 };
const schema1128: JsonSchema = {
  kind: 'record',
  fields: {
    L: { optional: false, schema: schema329 },
    blocks: { optional: false, schema: schema2 },
    dimBu: { optional: false, schema: schema1 },
    omega: { optional: false, schema: schema329 },
    scalar: { optional: false, schema: schema329 },
  },
};
const schema1129: JsonSchema = {
  kind: 'record',
  fields: {
    centralCharacter: { optional: false, schema: schema21 },
    characterNames: { optional: false, schema: schema7 },
    greenClassNames: { optional: false, schema: schema7 },
    greenWords: { optional: false, schema: schema2 },
    hc: { optional: false, schema: schema0 },
    icc: { optional: false, schema: schema1128 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeFrobenius: { optional: false, schema: schema1 },
    relativeRank: { optional: false, schema: schema0 },
  },
};
const schema1130: JsonSchema = { kind: 'array', element: schema1129 };
const schema1131: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    adjointValueControl: { optional: false, schema: schema329 },
    catalog: { optional: false, schema: schema1125 },
    classSizes: { optional: false, schema: schema154 },
    classes: { optional: false, schema: schema1028 },
    closure: { optional: false, schema: schema2 },
    columnNames: { optional: false, schema: schema7 },
    componentDescent: { optional: false, schema: schema1127 },
    geometricClasses: { optional: false, schema: schema1028 },
    green: { optional: false, schema: schema329 },
    localGreen: { optional: false, schema: schema329 },
    localSystems: { optional: false, schema: schema19 },
    localUnipotent: { optional: false, schema: schema329 },
    nativeValuesError: { optional: false, schema: schema3 },
    rank: { optional: false, schema: schema0 },
    rationalClasses: { optional: false, schema: schema19 },
    series: { optional: false, schema: schema1130 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    unipotent: { optional: false, schema: schema329 },
  },
};
const schema1132: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema0 },
    data: { optional: false, schema: schema1131 },
    family: { optional: false, schema: schema1108 },
    fieldSize: { optional: false, schema: schema0 },
    variant: { optional: false, schema: schema1112 },
  },
};
const schema1133: JsonSchema = { kind: 'array', element: schema1132 };
const schema1134: JsonSchema = { kind: 'literal', value: 'chevie-twisted-d-two-v1' };
const schema1135: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema1133 },
    conventions: { optional: false, schema: schema3 },
    cyclotomicModulus: { optional: false, schema: schema7 },
    cyclotomicOrder: { optional: false, schema: schema0 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema429 },
    schema: { optional: false, schema: schema1134 },
    source: { optional: false, schema: schema59 },
    sourceFiles: { optional: false, schema: schema163 },
    sourceOverlay: { optional: false, schema: schema162 },
  },
};
const schema1136: JsonSchema = {
  kind: 'union',
  alternatives: [schema123, schema122, schema167, schema168, schema166],
};
const schema1137: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema0 },
    classSizes: { optional: false, schema: schema7 },
    fieldSize: { optional: false, schema: schema3 },
    frobeniusPower: { optional: false, schema: schema0 },
    green: { optional: false, schema: schema143 },
    unipotent: { optional: true, schema: schema143 },
    unipotentError: { optional: true, schema: schema3 },
  },
};
const schema1138: JsonSchema = { kind: 'array', element: schema1137 };
const schema1139: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema0 },
    classSizes: { optional: false, schema: schema6 },
    columnNames: { optional: false, schema: schema7 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema1136 },
    frobenius: { optional: false, schema: schema2 },
    geometricClasses: { optional: false, schema: schema74 },
    green: { optional: false, schema: schema17 },
    greenRowNames: { optional: false, schema: schema7 },
    localGreen: { optional: false, schema: schema17 },
    localSystemNames: { optional: false, schema: schema7 },
    localSystems: { optional: false, schema: schema19 },
    localUnipotent: { optional: true, schema: schema17 },
    rank: { optional: false, schema: schema0 },
    rationalClasses: { optional: false, schema: schema19 },
    rootRank: { optional: false, schema: schema0 },
    rowBipartitions: { optional: false, schema: schema54 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceGreenClassNames: { optional: false, schema: schema14 },
    sourceUnipotentNames: { optional: false, schema: schema7 },
    specializations: { optional: false, schema: schema1138 },
    springerSeries: { optional: false, schema: schema179 },
    unipotent: { optional: true, schema: schema17 },
    unipotentErrors: { optional: true, schema: schema7 },
    unipotentRowNames: { optional: false, schema: schema7 },
    unipotentSymbols: { optional: false, schema: schema54 },
  },
};
const schema1140: JsonSchema = { kind: 'array', element: schema1139 };
const schema1141: JsonSchema = {
  kind: 'record',
  fields: {
    api: { optional: false, schema: schema3 },
    characteristic: { optional: false, schema: schema0 },
    error: { optional: false, schema: schema3 },
    scope: { optional: false, schema: schema3 },
    status: { optional: false, schema: schema3 },
  },
};
const schema1142: JsonSchema = {
  kind: 'record',
  fields: {
    api: { optional: false, schema: schema3 },
    characteristic: { optional: false, schema: schema3 },
    reason: { optional: false, schema: schema3 },
    status: { optional: false, schema: schema3 },
  },
};
const schema1143: JsonSchema = { kind: 'tuple', elements: [schema1141, schema1142] };
const schema1144: JsonSchema = { kind: 'literal', value: 'chevie-twisted-d-values-v1' };
const schema1145: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema1140 },
    coefficientBasis: { optional: false, schema: schema7 },
    conventions: { optional: false, schema: schema3 },
    fieldSizeRelation: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    oracleLimitations: { optional: false, schema: schema1143 },
    polynomialSchema: { optional: false, schema: schema39 },
    polynomialVariable: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema1144 },
    source: { optional: false, schema: schema59 },
    status: { optional: false, schema: schema3 },
    symbolCases: { optional: false, schema: schema186 },
  },
};
const schema1146: JsonSchema = {
  kind: 'record',
  fields: {
    componentClass: { optional: false, schema: schema0 },
    componentLabel: { optional: false, schema: schema3 },
    geometricClass: { optional: false, schema: schema0 },
    label: { optional: false, schema: schema3 },
  },
};
const schema1147: JsonSchema = { kind: 'array', element: schema1146 };
const schema1148: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema0 },
    classes: { optional: false, schema: schema939 },
    closureCovers: { optional: false, schema: schema2 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema166 },
    fieldSize: { optional: false, schema: schema0 },
    frobeniusSimpleRoots: { optional: false, schema: schema1 },
    rationalClasses: { optional: false, schema: schema1147 },
    relativeFrobeniusSimpleRoots: { optional: false, schema: schema2 },
    rootRank: { optional: false, schema: schema0 },
    semisimpleRank: { optional: false, schema: schema0 },
    springerSeries: { optional: false, schema: schema768 },
  },
};
const schema1149: JsonSchema = {
  kind: 'record',
  fields: {
    centralCharacter: { optional: false, schema: schema21 },
    defect: { optional: false, schema: schema0 },
    harishChandraSeries: { optional: false, schema: schema0 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeRank: { optional: false, schema: schema0 },
  },
};
const schema1150: JsonSchema = {
  kind: 'record',
  fields: {
    centralCharacter: { optional: false, schema: schema21 },
    defect: { optional: false, schema: schema0 },
    harishChandraSeries: { optional: false, schema: schema22 },
    levi: { optional: false, schema: schema1 },
    localSystems: { optional: false, schema: schema19 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeRank: { optional: false, schema: schema0 },
  },
};
const schema1151: JsonSchema = { kind: 'tuple', elements: [schema1149, schema1150] };
const schema1152: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema0 },
    classes: { optional: false, schema: schema939 },
    closureCovers: { optional: false, schema: schema2 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema166 },
    fieldSize: { optional: false, schema: schema0 },
    frobeniusSimpleRoots: { optional: false, schema: schema1 },
    rationalClasses: { optional: false, schema: schema1147 },
    relativeFrobeniusSimpleRoots: { optional: false, schema: schema2 },
    rootRank: { optional: false, schema: schema0 },
    semisimpleRank: { optional: false, schema: schema0 },
    springerSeries: { optional: false, schema: schema1151 },
  },
};
const schema1153: JsonSchema = { kind: 'tuple', elements: [schema1148, schema1152] };
const schema1154: JsonSchema = { kind: 'literal', value: 'chevie-twisted-spin-class-contrast-v1' };
const schema1155: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema1153 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema1154 },
    source: { optional: false, schema: schema59 },
    status: { optional: false, schema: schema3 },
  },
};
const schema1156: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    centralizerOrder: { optional: false, schema: schema3 },
    classSize: { optional: false, schema: schema3 },
    inputF: { optional: false, schema: schema2 },
    nativeF: { optional: false, schema: schema2 },
    nativeTwistWord: { optional: false, schema: schema1 },
    phi: { optional: false, schema: schema1 },
    twistWord: { optional: false, schema: schema1 },
  },
};
const schema1157: JsonSchema = { kind: 'array', element: schema1156 };
const schema1158: JsonSchema = {
  kind: 'record',
  fields: {
    ambientCoroots: { optional: false, schema: schema2 },
    ambientF: { optional: false, schema: schema2 },
    ambientRoots: { optional: false, schema: schema2 },
    ambientSimpleCoroots: { optional: false, schema: schema2 },
    ambientSimpleRoots: { optional: false, schema: schema2 },
    cartan: { optional: false, schema: schema2 },
    coroots: { optional: false, schema: schema2 },
    forms: { optional: false, schema: schema1157 },
    generatingRoots: { optional: false, schema: schema1 },
    name: { optional: false, schema: schema3 },
    normalizerOrder: { optional: false, schema: schema3 },
    quotientOrder: { optional: false, schema: schema3 },
    rank: { optional: false, schema: schema0 },
    rootInclusion: { optional: false, schema: schema1 },
    roots: { optional: false, schema: schema2 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRootIndices: { optional: false, schema: schema1 },
    simpleRoots: { optional: false, schema: schema2 },
    subgroupOrder: { optional: false, schema: schema3 },
  },
};
const schema1159: JsonSchema = { kind: 'array', element: schema1158 };
const schema1160: JsonSchema = { kind: 'literal', value: 'chevie-twistings-v1' };
const schema1161: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema1159 },
    indexConvention: { optional: false, schema: schema3 },
    matrixConvention: { optional: false, schema: schema3 },
    quotientConvention: { optional: false, schema: schema3 },
    representativeConvention: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema1160 },
    source: { optional: false, schema: schema893 },
    sourceFiles: { optional: false, schema: schema163 },
  },
};
const schema1162: JsonSchema = { kind: 'union', alternatives: [schema67, schema66] };
const schema1163: JsonSchema = {
  kind: 'record',
  fields: {
    characterPartitions: { optional: false, schema: schema2 },
    classPartitions: { optional: false, schema: schema2 },
    classSizes: { optional: false, schema: schema45 },
    dimBu: { optional: false, schema: schema1 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema1162 },
    fieldSize: { optional: false, schema: schema3 },
    green: { optional: false, schema: schema48 },
    torusPartitions: { optional: false, schema: schema2 },
    unipotent: { optional: false, schema: schema48 },
  },
};
const schema1164: JsonSchema = { kind: 'array', element: schema1163 };
const schema1165: JsonSchema = {
  kind: 'record',
  fields: {
    basis: { optional: false, schema: schema7 },
    cases: { optional: false, schema: schema1164 },
    coefficientDomain: { optional: false, schema: schema57 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialEncoding: { optional: false, schema: schema3 },
    relation: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema58 },
    source: { optional: false, schema: schema59 },
  },
};
const schema1166: JsonSchema = {
  kind: 'union',
  alternatives: [schema67, schema65, schema66, schema437, schema438, schema615],
};
const schema1167: JsonSchema = {
  kind: 'record',
  fields: {
    characters: { optional: false, schema: schema476 },
    degreesAt2: { optional: false, schema: schema7 },
    families: { optional: false, schema: schema281 },
    family: { optional: false, schema: schema1166 },
    harishChandraSeries: { optional: false, schema: schema284 },
    parameters: { optional: false, schema: schema1 },
    rootRank: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
  },
};
const schema1168: JsonSchema = { kind: 'array', element: schema1167 };
const schema1169: JsonSchema = { kind: 'literal', value: 'chevie-unipotent-characters-a-v1' };
const schema1170: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema1168 },
    coefficientBasis: { optional: false, schema: schema7 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema58 },
    schema: { optional: false, schema: schema1169 },
    source: { optional: false, schema: schema59 },
    status: { optional: false, schema: schema3 },
  },
};
const schema1171: JsonSchema = {
  kind: 'union',
  alternatives: [schema46, schema68, schema9, schema10, schema11, schema12],
};
const schema1172: JsonSchema = {
  kind: 'record',
  fields: {
    almostHarishChandraSeries: { optional: false, schema: schema267 },
    characters: { optional: false, schema: schema503 },
    degreesAt2: { optional: false, schema: schema7 },
    families: { optional: false, schema: schema281 },
    family: { optional: false, schema: schema1171 },
    harishChandraSeries: { optional: false, schema: schema284 },
    parameters: { optional: false, schema: schema1 },
    rank: { optional: false, schema: schema0 },
    rootRank: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceFamilyOrder: { optional: false, schema: schema2 },
  },
};
const schema1173: JsonSchema = { kind: 'array', element: schema1172 };
const schema1174: JsonSchema = { kind: 'literal', value: 'chevie-unipotent-characters-bc-v1' };
const schema1175: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema1173 },
    coefficientBasis: { optional: false, schema: schema7 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema58 },
    schema: { optional: false, schema: schema1174 },
    source: { optional: false, schema: schema59 },
    status: { optional: false, schema: schema3 },
  },
};
const schema1176: JsonSchema = {
  kind: 'union',
  alternatives: [
    schema46,
    schema68,
    schema9,
    schema70,
    schema69,
    schema375,
    schema28,
    schema71,
    schema636,
  ],
};
const schema1177: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    almostHarishChandraSeries: { optional: false, schema: schema267 },
    characters: { optional: false, schema: schema389 },
    degreesAt2: { optional: false, schema: schema7 },
    families: { optional: false, schema: schema281 },
    family: { optional: false, schema: schema1176 },
    harishChandraSeries: { optional: false, schema: schema284 },
    orientation: { optional: false, schema: schema379 },
    parameters: { optional: false, schema: schema1 },
    rank: { optional: false, schema: schema0 },
    rootRank: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceFamilyOrder: { optional: false, schema: schema2 },
  },
};
const schema1178: JsonSchema = { kind: 'array', element: schema1177 };
const schema1179: JsonSchema = { kind: 'literal', value: 'chevie-unipotent-characters-d-v1' };
const schema1180: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema1178 },
    coefficientBasis: { optional: false, schema: schema7 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema58 },
    schema: { optional: false, schema: schema1179 },
    source: { optional: false, schema: schema59 },
    status: { optional: false, schema: schema3 },
  },
};
const schema1181: JsonSchema = {
  kind: 'record',
  fields: {
    characterIndices: { optional: false, schema: schema1 },
    cuspidalName: { optional: false, schema: schema3 },
    frobeniusEigenvalue: { optional: false, schema: schema20 },
    levi: { optional: false, schema: schema1 },
    parameterExponents: { optional: false, schema: schema105 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeFrobenius: { optional: false, schema: schema1 },
    relativeRank: { optional: false, schema: schema0 },
  },
};
const schema1182: JsonSchema = {
  kind: 'record',
  fields: {
    characterIndices: { optional: false, schema: schema1 },
    cuspidalName: { optional: false, schema: schema3 },
    frobeniusEigenvalue: { optional: false, schema: schema20 },
    levi: { optional: false, schema: schema1 },
    parameterExponents: { optional: false, schema: schema105 },
    relativeCartan: { optional: false, schema: schema1 },
    relativeRank: { optional: false, schema: schema0 },
  },
};
const schema1183: JsonSchema = { kind: 'tuple', elements: [schema1181, schema1182] };
const schema1184: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema0 },
    degrees: { optional: false, schema: schema7 },
    fieldSize: { optional: false, schema: schema0 },
  },
};
const schema1185: JsonSchema = { kind: 'array', element: schema1184 };
const schema1186: JsonSchema = { kind: 'tuple', elements: [schema283, schema1182, schema1182] };
const schema1187: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    almostHarishChandraSeries: { optional: false, schema: schema1183 },
    characters: { optional: false, schema: schema485 },
    degreeSpecializations: { optional: false, schema: schema1185 },
    families: { optional: false, schema: schema281 },
    family: { optional: false, schema: schema483 },
    harishChandraSeries: { optional: false, schema: schema1186 },
    orientation: { optional: false, schema: schema379 },
    parameters: { optional: false, schema: schema105 },
    rootRank: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simplePermutation: { optional: false, schema: schema1 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceCharacterParameters: { optional: false, schema: schema305 },
    sourceFamilyOrder: { optional: false, schema: schema2 },
  },
};
const schema1188: JsonSchema = { kind: 'array', element: schema1187 };
const schema1189: JsonSchema = {
  kind: 'literal',
  value: 'chevie-unipotent-characters-triality-v1',
};
const schema1190: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema1188 },
    coefficientBasis: { optional: false, schema: schema7 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema58 },
    schema: { optional: false, schema: schema1189 },
    source: { optional: false, schema: schema59 },
    status: { optional: false, schema: schema3 },
  },
};
const schema1191: JsonSchema = { kind: 'tuple', elements: [schema1181, schema266] };
const schema1192: JsonSchema = {
  kind: 'union',
  alternatives: [
    schema123,
    schema122,
    schema166,
    schema167,
    schema168,
    schema376,
    schema505,
    schema684,
    schema506,
  ],
};
const schema1193: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    almostHarishChandraSeries: { optional: false, schema: schema1191 },
    characters: { optional: false, schema: schema509 },
    degreeSpecializations: { optional: false, schema: schema276 },
    families: { optional: false, schema: schema281 },
    family: { optional: false, schema: schema1192 },
    harishChandraSeries: { optional: false, schema: schema284 },
    orientation: { optional: false, schema: schema379 },
    parameters: { optional: false, schema: schema1 },
    rank: { optional: false, schema: schema0 },
    rootRank: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simplePermutation: { optional: false, schema: schema1 },
    simpleRoots: { optional: false, schema: schema2 },
    sourceAlmostSymbols: { optional: false, schema: schema54 },
    sourceFamilyOrder: { optional: false, schema: schema2 },
    variant: { optional: false, schema: schema514 },
  },
};
const schema1194: JsonSchema = { kind: 'array', element: schema1193 };
const schema1195: JsonSchema = {
  kind: 'literal',
  value: 'chevie-unipotent-characters-twisted-d-v1',
};
const schema1196: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema1194 },
    coefficientBasis: { optional: false, schema: schema7 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema58 },
    schema: { optional: false, schema: schema1195 },
    source: { optional: false, schema: schema59 },
    status: { optional: false, schema: schema3 },
  },
};
const schema1197: JsonSchema = {
  kind: 'record',
  fields: {
    characterIndices: { optional: false, schema: schema1 },
    cuspidalName: { optional: false, schema: schema3 },
    frobeniusEigenvalue: { optional: false, schema: schema20 },
    levi: { optional: false, schema: schema1 },
    parameterExponents: { optional: false, schema: schema1 },
    relativeCartan: { optional: false, schema: schema2 },
    relativeFrobenius: { optional: true, schema: schema1 },
    relativeRank: { optional: false, schema: schema0 },
  },
};
const schema1198: JsonSchema = { kind: 'array', element: schema1197 };
const schema1199: JsonSchema = {
  kind: 'union',
  alternatives: [schema694, schema695, schema696, schema697],
};
const schema1200: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    almostHarishChandraSeries: { optional: false, schema: schema1198 },
    characters: { optional: false, schema: schema476 },
    degreesAt2: { optional: false, schema: schema7 },
    families: { optional: false, schema: schema281 },
    family: { optional: false, schema: schema1199 },
    harishChandraSeries: { optional: false, schema: schema284 },
    parameters: { optional: false, schema: schema1 },
    rootRank: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
  },
};
const schema1201: JsonSchema = { kind: 'array', element: schema1200 };
const schema1202: JsonSchema = { kind: 'literal', value: 'chevie-unipotent-characters-unitary-v1' };
const schema1203: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema1201 },
    coefficientBasis: { optional: false, schema: schema7 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema58 },
    schema: { optional: false, schema: schema1202 },
    source: { optional: false, schema: schema59 },
    status: { optional: false, schema: schema3 },
  },
};
const schema1204: JsonSchema = {
  kind: 'union',
  alternatives: [schema67, schema66, schema65, schema437, schema10, schema11, schema12],
};
const schema1205: JsonSchema = {
  kind: 'record',
  fields: {
    characteristic: { optional: false, schema: schema0 },
    classes: { optional: false, schema: schema619 },
    family: { optional: false, schema: schema1204 },
    parameters: { optional: false, schema: schema1 },
    rootRank: { optional: false, schema: schema0 },
    semisimpleRank: { optional: false, schema: schema0 },
  },
};
const schema1206: JsonSchema = { kind: 'array', element: schema1205 };
const schema1207: JsonSchema = { kind: 'literal', value: 'chevie-geometric-classes-v1' };
const schema1208: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema1206 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema1207 },
    source: { optional: false, schema: schema59 },
  },
};
const schema1209: JsonSchema = {
  kind: 'record',
  fields: {
    relativeCartan: { optional: false, schema: schema2 },
    relativeFrobenius: { optional: false, schema: schema1 },
    relativeRank: { optional: false, schema: schema0 },
    relativeSimpleRootOrder: { optional: false, schema: schema1 },
    sourceRelativeCartan: { optional: false, schema: schema2 },
    sourceRelativeFrobenius: { optional: false, schema: schema1 },
  },
};
const schema1210: JsonSchema = { kind: 'array', element: schema1209 };
const schema1211: JsonSchema = {
  kind: 'record',
  fields: {
    fieldSize: { optional: false, schema: schema0 },
    rationalClassCounts: { optional: false, schema: schema1 },
    rationalClassNames: { optional: false, schema: schema7 },
    rationalClasses: { optional: false, schema: schema19 },
    relativeRootFrames: { optional: false, schema: schema1210 },
    springerSeries: { optional: false, schema: schema777 },
  },
};
const schema1212: JsonSchema = { kind: 'array', element: schema1211 };
const schema1213: JsonSchema = {
  kind: 'record',
  fields: {
    rationalClassCounts: { optional: false, schema: schema1 },
    rationalClassNames: { optional: false, schema: schema7 },
    rationalClasses: { optional: false, schema: schema19 },
    relativeRootFrames: { optional: false, schema: schema1210 },
    springerSeries: { optional: false, schema: schema777 },
  },
};
const schema1214: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    characteristic: { optional: false, schema: schema0 },
    classes: { optional: false, schema: schema939 },
    closureCovers: { optional: false, schema: schema2 },
    family: { optional: false, schema: schema704 },
    fields: { optional: false, schema: schema1212 },
    formal: { optional: false, schema: schema1213 },
    parameters: { optional: false, schema: schema1 },
    rootRank: { optional: false, schema: schema0 },
    semisimpleRank: { optional: false, schema: schema0 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
  },
};
const schema1215: JsonSchema = { kind: 'array', element: schema1214 };
const schema1216: JsonSchema = { kind: 'literal', value: 'chevie-unitary-class-metadata-v1' };
const schema1217: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema1215 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema1216 },
    source: { optional: false, schema: schema59 },
  },
};
const schema1218: JsonSchema = {
  kind: 'record',
  fields: {
    degree: { optional: false, schema: schema5 },
    fakeDegree: { optional: false, schema: schema5 },
    name: { optional: false, schema: schema3 },
    parts: { optional: false, schema: schema1 },
  },
};
const schema1219: JsonSchema = { kind: 'array', element: schema1218 };
const schema1220: JsonSchema = { kind: 'array', element: schema1219 };
const schema1221: JsonSchema = { kind: 'literal', value: 'hc' };
const schema1222: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    blockRoots: { optional: false, schema: schema2 },
    blockSizes: { optional: false, schema: schema1 },
    chain: { optional: false, schema: schema1 },
    degreeIndex: { optional: false, schema: schema5 },
    epsilon: { optional: false, schema: schema0 },
    factorCharacters: { optional: false, schema: schema1220 },
    factors: { optional: false, schema: schema716 },
    family: { optional: false, schema: schema1199 },
    groupCharacters: { optional: false, schema: schema1219 },
    inducedDegrees: { optional: false, schema: schema6 },
    induction: { optional: false, schema: schema17 },
    kind: { optional: false, schema: schema1221 },
    leviCoroots: { optional: false, schema: schema2 },
    leviDegrees: { optional: false, schema: schema6 },
    leviFakeDegrees: { optional: false, schema: schema6 },
    leviFrobenius: { optional: false, schema: schema2 },
    leviPartitions: { optional: false, schema: schema54 },
    leviRoots: { optional: false, schema: schema2 },
    leviSimpleRoots: { optional: false, schema: schema1 },
    nativeLeviNames: { optional: false, schema: schema7 },
    parameters: { optional: false, schema: schema1 },
    permutation: { optional: false, schema: schema440 },
    rank: { optional: false, schema: schema0 },
    restriction: { optional: false, schema: schema17 },
    restrictionWrapperError: { optional: false, schema: schema3 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    twistWord: { optional: false, schema: schema105 },
  },
};
const schema1223: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    blockRoots: { optional: false, schema: schema2 },
    blockSizes: { optional: false, schema: schema1 },
    chain: { optional: false, schema: schema1 },
    degreeIndex: { optional: false, schema: schema5 },
    epsilon: { optional: false, schema: schema0 },
    factorCharacters: { optional: false, schema: schema1220 },
    factors: { optional: false, schema: schema716 },
    family: { optional: false, schema: schema1199 },
    groupCharacters: { optional: false, schema: schema1219 },
    inducedDegrees: { optional: false, schema: schema6 },
    induction: { optional: false, schema: schema17 },
    kind: { optional: false, schema: schema303 },
    leviCoroots: { optional: false, schema: schema2 },
    leviDegrees: { optional: false, schema: schema6 },
    leviFakeDegrees: { optional: false, schema: schema6 },
    leviFrobenius: { optional: false, schema: schema2 },
    leviPartitions: { optional: false, schema: schema54 },
    leviRoots: { optional: false, schema: schema2 },
    leviSimpleRoots: { optional: false, schema: schema1 },
    nativeLeviNames: { optional: false, schema: schema7 },
    parameters: { optional: false, schema: schema1 },
    permutation: { optional: false, schema: schema440 },
    rank: { optional: false, schema: schema0 },
    restriction: { optional: false, schema: schema17 },
    restrictionWrapperError: { optional: false, schema: schema22 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    twistWord: { optional: false, schema: schema1 },
  },
};
const schema1224: JsonSchema = { kind: 'union', alternatives: [schema1222, schema1223] };
const schema1225: JsonSchema = { kind: 'array', element: schema1224 };
const schema1226: JsonSchema = { kind: 'literal', value: 'chevie-unitary-levi-v1' };
const schema1227: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema1225 },
    coefficientDomain: { optional: false, schema: schema57 },
    conventions: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema58 },
    schema: { optional: false, schema: schema1226 },
    source: { optional: false, schema: schema59 },
    sourceFiles: { optional: false, schema: schema163 },
  },
};
const schema1228: JsonSchema = {
  kind: 'record',
  fields: {
    F: { optional: false, schema: schema2 },
    characteristic: { optional: false, schema: schema0 },
    classSizes: { optional: false, schema: schema154 },
    columnNames: { optional: false, schema: schema7 },
    cyclotomicModulus: { optional: false, schema: schema7 },
    cyclotomicOrder: { optional: false, schema: schema0 },
    dimension: { optional: false, schema: schema0 },
    family: { optional: false, schema: schema1199 },
    fieldBranch: { optional: false, schema: schema0 },
    geometricClasses: { optional: false, schema: schema1009 },
    green: { optional: false, schema: schema329 },
    greenPartitions: { optional: false, schema: schema2 },
    greenRowNames: { optional: false, schema: schema7 },
    localGreen: { optional: false, schema: schema329 },
    localSystemNames: { optional: false, schema: schema7 },
    localSystems: { optional: false, schema: schema19 },
    localUnipotent: { optional: false, schema: schema329 },
    quotient: { optional: false, schema: schema0 },
    rationalClasses: { optional: false, schema: schema19 },
    simpleCoroots: { optional: false, schema: schema2 },
    simpleRoots: { optional: false, schema: schema2 },
    springerSeries: { optional: false, schema: schema1011 },
    unipotent: { optional: false, schema: schema329 },
    unipotentRowNames: { optional: false, schema: schema7 },
  },
};
const schema1229: JsonSchema = { kind: 'array', element: schema1228 };
const schema1230: JsonSchema = { kind: 'literal', value: 'chevie-unitary-values-v1' };
const schema1231: JsonSchema = {
  kind: 'record',
  fields: {
    cases: { optional: false, schema: schema1229 },
    coefficientBasis: { optional: false, schema: schema3 },
    conventions: { optional: false, schema: schema3 },
    fieldSizeRelation: { optional: false, schema: schema3 },
    generator: { optional: false, schema: schema3 },
    polynomialSchema: { optional: false, schema: schema429 },
    polynomialVariable: { optional: false, schema: schema3 },
    schema: { optional: false, schema: schema1230 },
    source: { optional: false, schema: schema59 },
    status: { optional: false, schema: schema3 },
  },
};
export const oracleFixtureSchemas: Readonly<Record<keyof OracleFixtureMap, JsonSchema>> = {
  'classical-bc-extensions.json': schema43,
  'classical-bc-higher.json': schema60,
  'classical-bc.json': schema64,
  'classical-characteristic-two.json': schema90,
  'classical-class-metadata.json': schema99,
  'classical-d-eight-p2.json': schema115,
  'classical-d.json': schema121,
  'classical-field-metadata.json': schema137,
  'classical-sp.json': schema151,
  'deligne-lusztig-gl.json': schema164,
  'even-twisted-d-higher.json': schema187,
  'even-twisted-d-rank-eight.json': schema199,
  'even-twisted-d-values.json': schema205,
  'f4-bad-class-metadata.json': schema225,
  'f4-bad-green-icc.json': schema239,
  'f4-bad-unipotent-values.json': schema245,
  'f4-class-metadata.json': schema256,
  'f4-green-icc.json': schema265,
  'f4-unipotent.json': schema292,
  'factor-cycle-levi.json': schema315,
  'factor-cycle-tables.json': schema353,
  'g2-characteristic2.json': schema362,
  'g2-characteristic3.json': schema369,
  'g2-good.json': schema372,
  'gspin-levi.json': schema403,
  'gspin-values.json': schema412,
  'half-spin-values.json': schema433,
  'harish-chandra-a.json': schema444,
  'harish-chandra-bc.json': schema458,
  'harish-chandra-d.json': schema473,
  'harish-chandra-triality.json': schema501,
  'harish-chandra-twisted-d.json': schema518,
  'hecke-cells.json': schema537,
  'hecke-f4-characters.json': schema541,
  'hecke-f4-schur.json': schema556,
  'hecke-g2-characters.json': schema561,
  'hecke-g2-schur.json': schema565,
  'hecke-kl-basis.json': schema571,
  'hecke-standard-basis.json': schema579,
  'hecke-type-a-characters.json': schema585,
  'hecke-type-a-schur.json': schema590,
  'hecke-type-b-characters.json': schema594,
  'hecke-type-b-schur.json': schema600,
  'hecke-type-d-characters.json': schema606,
  'hecke-type-d-schur.json': schema610,
  'icc-a.json': schema623,
  'icc-bc.json': schema635,
  'icc-d.json': schema649,
  'icc-half-spin-twisted.json': schema661,
  'icc-split-a-center.json': schema674,
  'icc-triality.json': schema683,
  'icc-twisted-d.json': schema693,
  'icc-unitary-a.json': schema710,
  'lusztig-a.json': schema714,
  'lusztig-bc.json': schema723,
  'lusztig-d.json': schema734,
  'lusztig-triality-a2.json': schema744,
  'lusztig-triality.json': schema756,
  'lusztig-twisted-d.json': schema763,
  'odd-isogeny-inventory.json': schema772,
  'odd-orthogonal-classes.json': schema780,
  'principal-icc-higher.json': schema799,
  'product-levi.json': schema810,
  'products.json': schema832,
  'rank-one-values.json': schema839,
  'ree-f4-characters.json': schema848,
  'ree-f4-class-metadata.json': schema860,
  'ree-f4-green.json': schema869,
  'ree-f4-icc.json': schema879,
  'ree-f4-values.json': schema885,
  'semisimple-elements.json': schema894,
  'semisimple-enumeration.json': schema903,
  'semisimple-rational-pgl3.json': schema912,
  'semisimple-rational.json': schema921,
  'so-four-levi.json': schema937,
  'spin-b-class-metadata.json': schema953,
  'spin-b-values.json': schema964,
  'spin-class-records.json': schema971,
  'spin-d-class-metadata.json': schema983,
  'spin-descent.json': schema990,
  'spin-field-contrast.json': schema996,
  'spin-values.json': schema1006,
  'split-a-center-values.json': schema1015,
  'split-a-class-metadata.json': schema1023,
  'split-so-four.json': schema1041,
  'split-so-values.json': schema1049,
  'subspets.json': schema1053,
  'torus-tables.json': schema1064,
  'triality-values.json': schema1080,
  'twisted-d-elliptic.json': schema1099,
  'twisted-d-reduction.json': schema1106,
  'twisted-d-two-levi.json': schema1122,
  'twisted-d-two.json': schema1135,
  'twisted-d-values.json': schema1145,
  'twisted-spin-classes.json': schema1155,
  'twistings.json': schema1161,
  'type-a-higher.json': schema1165,
  'type-a.json': schema1165,
  'unipotent-characters-a.json': schema1170,
  'unipotent-characters-bc.json': schema1175,
  'unipotent-characters-d.json': schema1180,
  'unipotent-characters-triality.json': schema1190,
  'unipotent-characters-twisted-d.json': schema1196,
  'unipotent-characters-unitary.json': schema1203,
  'unipotent-classes.json': schema1208,
  'unitary-class-metadata.json': schema1217,
  'unitary-levi.json': schema1227,
  'unitary-values.json': schema1231,
};
