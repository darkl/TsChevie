import {
  loadOrdinaryCharacterSelector,
  ordinarySelectionGroups,
  type OrdinaryCharacterSelector,
} from 'tschevie/ordinary';

function first(selector: OrdinaryCharacterSelector) {
  return {
    characterId: selector.characters({ limit: 1 }).items[0].id,
    classId: selector.classes({ limit: 1 }).items[0].id,
  };
}

/** Check two exact values and signal the server after each stage of a cold page. */
export async function runBrowserSmoke(): Promise<{ checks: readonly string[] }> {
  const choices = ordinarySelectionGroups();
  const torus = choices.find((item) => item.group.kind === 'torus');
  if (!torus || choices.length !== 399) {
    throw new Error('Incomplete symbolic menu');
  }
  const stale = await loadOrdinaryCharacterSelector({ kind: 'gu', dimension: 0 }).then(
    () => false,
    (error: unknown) => error instanceof RangeError,
  );
  if (!stale) {
    throw new Error('Invalid dimension accepted');
  }
  await fetch('/listed', { method: 'POST' });
  const linear = await loadOrdinaryCharacterSelector({ kind: 'gl', dimension: 2 });
  const pair = first(linear);
  const { value } = linear.expression(pair);
  const exact = linear.specialize(pair, {
    fieldSize: 5,
    character: [0, 2],
    eigenvalues: { x1: 0, x2: '1/2' },
  });
  if (
    value.kind !== 'generic' ||
    value.terms.items.length !== 2 ||
    exact.a.coefficients.join(',') !== '2'
  ) {
    throw new Error('Wrong GL₂ principal series on diag(1,-1)');
  }
  await fetch('/linear', { method: 'POST' });
  const split = await loadOrdinaryCharacterSelector(torus.group);
  const sign = split.specialize(first(split), {
    fieldSize: 5,
    character: [1],
    classCoordinates: [2],
  });
  if (sign.a.coefficients.join(',') !== '-1') {
    throw new Error('Wrong split torus character at -1');
  }
  await fetch('/torus', { method: 'POST' });

  // Spin₃(q) = SL₂(q). Test the Steinberg degree q in characteristic
  // two and the value −(q+1)/2 of a faithful constituent at −I.
  const spin = { kind: 'spin', dimension: 3, form: 'split' } as const;
  const even = await loadOrdinaryCharacterSelector({ ...spin, characteristic: 2 });
  const identity = {
    characterId: even.characters({ limit: 3 }).items[2].id,
    classId: even.classes({ limit: 3 }).items[2].id,
  };
  if (
    even.group.kind !== 'spin' ||
    even.specialize(identity, { fieldSize: 2 }).a.coefficients.join() !== '2'
  ) {
    throw new Error('Wrong Spin₃(2) target or Steinberg value');
  }
  await fetch('/even-spin', { method: 'POST' });
  const odd = await loadOrdinaryCharacterSelector({ ...spin, qMod8: 3 });
  const minusIdentity = {
    characterId: odd.characters({ limit: 7 }).items[6].id,
    classId: odd.classes({ limit: 8 }).items[7].id,
  };
  if (odd.specialize(minusIdentity, { fieldSize: 3 }).a.coefficients.join() !== '-2') {
    throw new Error('Wrong central lift for Spin₃(3)');
  }
  return {
    checks: ['group menu', 'GL₂(5) principal series', 'split torus', 'Spin₃(2)', 'Spin₃(3)'],
  };
}
