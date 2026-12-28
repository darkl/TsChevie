import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { createServer, type IncomingMessage, type ServerResponse } from 'node:http';
import { join, resolve, sep } from 'node:path';
import ts from 'typescript';
import { isJsonObject, parseJson } from '../test/fixtures/JsonValues.ts';
import { buildPicker } from './browser/PickerBuild.ts';
import { readPackageManifest } from './PackageManifest.ts';
import { repository, withInstalledPackage } from './package-consumer.ts';

/** Serve a fresh package to native Chromium, with an import map and no bundler or Node shims. */
async function verifyBrowser(consumer: string): Promise<void> {
  const installed = join(consumer, 'node_modules/tschevie');
  const manifest = readPackageManifest(installed);
  const imports = Object.fromEntries(
    Object.entries(manifest.exports).map(([subpath, entry]) => {
      assert(entry.import !== undefined);
      let name = 'tschevie';
      if (subpath !== '.') {
        name += subpath.slice(1);
      }
      return [name, '/package/' + entry.import.slice(2)];
    }),
  );
  const modules = new Map<string, string | Uint8Array>();
  const native = [
    ['/smoke.js', 'test/browser-smoke.ts'],
    ['/browser/TrialityOrdinaryCharacters.js', 'test/browser/TrialityOrdinaryCharacters.ts'],
    ['/browser/TrialityCubicCenterCharacters.js', 'test/browser/TrialityCubicCenterCharacters.ts'],
    ['/browser/TrialityCubicToralCharacters.js', 'test/browser/TrialityCubicToralCharacters.ts'],
    ['/browser/LinearOrdinaryCharacters.js', 'test/browser/LinearOrdinaryCharacters.ts'],
    ['/browser/ClassSelection.js', 'test/browser/ClassSelection.ts'],
    ['/browser/FieldConditions.js', 'test/browser/FieldConditions.ts'],
    ['/browser/CharacterWorkflow.js', 'test/browser/CharacterWorkflow.ts'],
    ['/browser/EvenSymplecticCharacters.js', 'test/browser/EvenSymplecticCharacters.ts'],
    ['/browser/Sp8GelfandGraevSelector.js', 'test/browser/Sp8GelfandGraevSelector.ts'],
    ['/browser/Sp18GelfandGraevSelector.js', 'test/browser/Sp18GelfandGraevSelector.ts'],
    [
      '/browser/SymplecticGelfandGraevSelector.js',
      'test/browser/SymplecticGelfandGraevSelector.ts',
    ],
    ['/browser/OrthogonalPolarCharacters.js', 'test/browser/OrthogonalPolarCharacters.ts'],
    ['/browser/EvenOrthogonalClasses.js', 'test/browser/EvenOrthogonalClasses.ts'],
    ['/browser/OrthogonalSimilitudeInduction.js', 'test/browser/OrthogonalSimilitudeInduction.ts'],
    [
      '/browser/ProjectiveSymplecticCharacters.js',
      'test/browser/ProjectiveSymplecticCharacters.ts',
    ],
  ] as const;
  const picker = process.argv.includes('--picker') ? await buildPicker(consumer) : undefined;
  let sources: readonly (readonly [string, string])[] = native;
  if (picker) {
    sources = [['/smoke.js', 'test/browser/Picker.ts']];
    imports['tschevie/ordinary'] = '/picker.js';
    for (const [file, bytes] of picker.assets) {
      modules.set('/' + file, bytes);
    }
  }
  for (const [url, file] of sources) {
    const source = await readFile(join(repository, file), 'utf8');
    modules.set(
      url,
      ts.transpileModule(source, {
        compilerOptions: {
          target: ts.ScriptTarget.ES2022,
          module: ts.ModuleKind.ES2022,
          rewriteRelativeImportExtensions: true,
        },
      }).outputText,
    );
  }
  const html = `<!doctype html><meta charset="utf-8">
<script type="importmap">${JSON.stringify({ imports })}</script>
<script type="module">
try {
  const { runBrowserSmoke } = await import('/smoke.js');
  const { checks } = await runBrowserSmoke();
  await fetch('/result', {method:'POST', body:JSON.stringify({ok:true, checks})});
} catch (error) {
  await fetch('/result', {method:'POST', body:JSON.stringify({ok:false, error:String(error)})});
}
</script>`;
  // Use the server log rather than in-page timing to catch unexpected downloads.
  const requests: string[] = [];
  const stages = new Map<string, readonly string[]>();
  let report: (body: string) => void = () => {};
  const result = new Promise<string>((resolveResult) => {
    report = resolveResult;
  });
  const serve = async (request: IncomingMessage, response: ServerResponse): Promise<void> => {
    if (
      picker &&
      request.method === 'POST' &&
      request.url !== undefined &&
      ['/listed', '/linear', '/torus', '/even-spin'].includes(request.url)
    ) {
      stages.set(request.url, [...requests].sort());
      response.end('recorded');
      return;
    }
    if (request.method === 'POST' && request.url === '/result') {
      let body = '';
      request.setEncoding('utf8');
      request.on('data', (chunk: string) => {
        body += chunk;
      });
      request.on('end', () => {
        response.end('received');
        report(body);
      });
      return;
    }
    if (request.url === '/') {
      response.setHeader('Content-Type', 'text/html');
      response.end(html);
      return;
    }
    response.setHeader('Content-Type', 'text/javascript');
    if (picker && request.url?.endsWith('.js') && request.url !== '/smoke.js') {
      requests.push(request.url.slice(1));
    }
    const module = modules.get(request.url ?? '/');
    if (module !== undefined) {
      response.end(module);
      return;
    }
    const url = new URL(request.url ?? '/', 'http://127.0.0.1');
    const file = resolve(
      installed,
      '.' + decodeURIComponent(url.pathname.slice('/package'.length)),
    );
    if (
      !url.pathname.startsWith('/package/dist/') ||
      !file.startsWith(installed + sep) ||
      !file.endsWith('.js')
    ) {
      response.writeHead(404).end();
      return;
    }
    response.end(await readFile(file));
  };
  const server = createServer((request, response) => {
    void serve(request, response).catch((error: unknown) => {
      response.writeHead(500).end(String(error));
    });
  });
  await new Promise<void>((resolveListen, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolveListen);
  });
  const address = server.address();
  assert(address !== null && typeof address !== 'string');
  const args = [
    '--headless',
    '--disable-gpu',
    '--no-first-run',
    '--no-default-browser-check',
    '--user-data-dir=' + join(consumer, 'browser-profile'),
  ];
  if (process.env.BROWSER_NO_SANDBOX === '1') {
    args.push('--no-sandbox');
  }
  args.push(`http://127.0.0.1:${address.port}/`);
  const browser = spawn(process.env.BROWSER_BIN ?? 'chromium', args, {
    stdio: ['ignore', 'ignore', 'pipe'],
  });
  const browserClosed = new Promise<void>((resolveClose) => {
    browser.once('close', () => resolveClose());
  });
  let stderr = '';
  browser.stderr.on('data', (chunk: Buffer) => {
    stderr = (stderr + chunk.toString()).slice(-4000);
  });
  let timer: ReturnType<typeof setTimeout> | undefined;
  const stopped = new Promise<never>((_resolve, reject) => {
    browser.on('error', reject);
    browser.on('exit', (code) => reject(new Error(`Chromium exited with code ${code}: ${stderr}`)));
    timer = setTimeout(() => reject(new Error('Browser smoke timed out: ' + stderr)), 60_000);
  });
  try {
    const output = parseJson(await Promise.race([result, stopped]));
    assert(isJsonObject(output));
    assert.equal(output.ok, true, String(output.error));
    assert(Array.isArray(output.checks));
    if (picker) {
      const { initial, lazy } = picker.report;
      const fetched = new Set(initial.files);
      const totals = [fetched.size];
      for (const [phase, provider] of [
        ['/listed', 'Linear'],
        ['/linear', 'RationalTorus'],
        ['/torus', 'orthogonal/Values'],
        ['/even-spin', 'spin/Catalog'],
      ] as const) {
        assert.deepEqual(
          stages.get(phase),
          [...fetched].sort(),
          'Unexpected JS requests at ' + phase,
        );
        for (const file of lazy[provider].files) {
          fetched.add(file);
        }
        totals.push(fetched.size);
      }
      assert.deepEqual(
        requests.sort(),
        [...fetched].sort(),
        'Unexpected or duplicate module fetch',
      );
      console.log('Packed split-browser checks passed:', output.checks.join(', '));
      console.log(
        'Cumulative JS requests after menu, GL₂, torus, Spin₃(2), Spin₃(3):',
        totals.join(', '),
      );
      return;
    }
    assert(output.checks.length === 89);
    console.log('Packed native-browser checks passed: ' + output.checks.join(', '));
  } finally {
    clearTimeout(timer);
    browser.kill();
    // Chromium may still flush its profile after SIGTERM. Wait for its streams
    // to close before the consumer helper removes the disposable installation.
    await browserClosed;
    await new Promise<void>((resolveClose) => server.close(() => resolveClose()));
  }
}

await withInstalledPackage(verifyBrowser);
