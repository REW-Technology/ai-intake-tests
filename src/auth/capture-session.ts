import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';

import { chromium } from '@playwright/test';

/**
 * Captures one persona's SSO session for a deployed environment.
 *
 *   npm run auth:capture -- --env=uat --persona=reviewerLegal
 *
 * The browser opens on the portal. Sign in through the platform's SSO (MFA included), wait for the portal,
 * and the script saves the browser's cookies/localStorage to `.auth/<env>/<persona>.json`. Nothing is sent
 * anywhere and no password is stored: the file is a session, gitignored, and expires like any session.
 *
 * Local does not need this: the backend's fake users are chosen by a header.
 */
interface Args {
  env?: string;
  persona?: string;
  timeoutMs: number;
}

const parseArgs = (argv: string[]): Args => {
  const args: Args = { timeoutMs: 10 * 60 * 1000 };
  for (const arg of argv) {
    const [name, raw] = arg.replace(/^--/, '').split('=', 2);
    const value = raw ?? '';
    if (name === 'env') args.env = value;
    else if (name === 'persona') args.persona = value;
    else if (name === 'timeout-ms') args.timeoutMs = Number(value);
    else throw new Error(`Unknown argument "${arg}". Use --env=, --persona=, --timeout-ms=.`);
  }
  return args;
};

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function main(): Promise<void> {
  const args = parseArgs(process.argv.slice(2));
  // Set before importing the config: environment.ts reads ENV once, on import.
  if (args.env) process.env.ENV = args.env;

  const { environment, isLocal } = await import('../config/environment');
  const { DEFAULT_PERSONA, PERSONAS, isPersona, storageStateFile, storageStatePath } =
    await import('../config/personas');
  const { getAppUrl } = await import('../config/urls');

  if (isLocal) {
    throw new Error(
      "Local uses the backend's fake users; no session to capture. Run with --env=dev or --env=uat."
    );
  }
  if (args.persona !== undefined && !isPersona(args.persona)) {
    throw new Error(`Unknown persona "${args.persona}". Known: ${PERSONAS.join(', ')}.`);
  }

  const persona = isPersona(args.persona) ? args.persona : DEFAULT_PERSONA;
  const appUrl = getAppUrl();
  const target = storageStatePath(persona);

  console.log(`Capturing "${persona}" for ENV=${environment} at ${appUrl}`);
  console.log(
    'Sign in through SSO in the opened browser. The script saves the session when /api/me answers.'
  );

  const browser = await chromium.launch({ headless: false });
  try {
    const context = await browser.newContext({ baseURL: appUrl, ignoreHTTPSErrors: true });
    const page = await context.newPage();
    await page.goto('/', { waitUntil: 'domcontentloaded' }).catch(() => undefined);

    const deadline = Date.now() + args.timeoutMs;
    for (;;) {
      const response = await context.request
        .get('/api/me', { failOnStatusCode: false })
        .catch(() => undefined);
      const contentType = response?.headers()['content-type'] ?? '';
      if (response?.ok() && contentType.includes('json')) {
        const me = (await response.json().catch(() => undefined)) as
          { name?: string; email?: string } | undefined;
        if (me?.email) {
          console.log(`Signed in as ${me.name ?? '(no name)'} <${me.email}>.`);
          console.log(
            'Check that this is the user the persona stands for before relying on the file.'
          );
          mkdirSync(dirname(target), { recursive: true });
          await context.storageState({ path: target });
          console.log(`Saved ${storageStateFile(persona)}`);
          return;
        }
      }
      if (Date.now() > deadline) {
        throw new Error(
          `No signed-in /api/me answer within ${Math.round(args.timeoutMs / 1000)}s. ` +
            `Capture again with a longer --timeout-ms, or check the app answers.`
        );
      }
      await sleep(2000);
    }
  } finally {
    await browser.close();
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
