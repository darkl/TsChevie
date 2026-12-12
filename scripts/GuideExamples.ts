import assert from 'node:assert/strict';

/** One executable public-guide example and its literal expected console output. */
export interface GuideExample {
  readonly language: 'js' | 'ts';
  readonly code: string;
  readonly expected: string;
}

/** Collect JavaScript and TypeScript fences, requiring an adjacent expected-output text fence. */
export function guideExamples(markdown: string, file: string): readonly GuideExample[] {
  const fences = [...markdown.matchAll(/^```(\w*)\n([\s\S]*?)^```/gm)];
  const examples: GuideExample[] = [];
  for (let i = 0; i < fences.length; i++) {
    const [, language, code] = fences[i];
    if (language !== 'js' && language !== 'ts') {
      continue;
    }
    const expected = fences[i + 1];
    assert(
      expected !== undefined && expected[1] === 'text',
      file + ': executable examples need an expected-output text fence',
    );
    examples.push(Object.freeze({ language, code, expected: expected[2].trim() }));
  }
  return Object.freeze(examples);
}
