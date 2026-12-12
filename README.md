# glitchtip

Privacy-first Sentry SDK options for the projects in this account that report
errors to a self-hosted [GlitchTip](https://glitchtip.com).

GlitchTip speaks the Sentry protocol, so every project uses the official Sentry
SDK for its platform. What GlitchTip does not have is Sentry's server-side data
scrubbing, so anything the SDK sends is stored as is. This package holds the one
set of client-side defaults that keeps personal data out of those events, so the
projects do not each carry their own copy.

## Getting started

Requires Docker only.

```bash
docker compose up --watch
```

This installs the dependencies inside the container and runs the tests in watch
mode; saving a file reruns them. The first run also installs the lefthook hooks,
which run ESLint and Prettier on the staged files before each commit and
`typecheck` before each push, in the container; if the hooks are missing, write
them with `docker compose run --rm dev bunx lefthook install`. Run the full
checks by hand with:

```bash
docker compose run --rm dev bun run verify
```

`typecheck` checks the source against `@sentry/core` 11 and, through
`tsconfig.core-10.json`, against `@sentry/core` 10.75, so an option that only
one major knows fails the build. `test/cross-major.test.ts` checks that options
built against 11 still fit the options type of 10.

## Usage

```bash
bun add @jubstaa/glitchtip
```

The Sentry SDK of the platform is a peer: install it as the project normally
would, for example `@sentry/nextjs` or `@sentry/react-native`. Spread the
options into the SDK's own `init` and add what belongs to the project:

```ts
import * as Sentry from '@sentry/nextjs'
import { glitchtipOptions } from '@jubstaa/glitchtip'

Sentry.init({
    ...glitchtipOptions,
    dsn: process.env.NEXT_PUBLIC_GLITCHTIP_DSN,
    environment: process.env.NODE_ENV,
    release: process.env.NEXT_PUBLIC_GIT_SHA,
})
```

The options:

- Turn off the `dataCollection` categories that both SDK majors share:
  cookies, headers, bodies, query strings, user info, database query data,
  GraphQL and AI payloads and local variables in stack frames. MCP content
  follows the AI setting. Queue task arguments, which only `@sentry/core` 11
  knows, stay at the SDK default.
- Run `scrubEvent` on every error event before it leaves the process: it removes
  request details, the user, the host name and breadcrumbs, and strips the query
  string and fragment from the URL.
- Drop the session integrations and client reports, which GlitchTip does not
  ingest.
- Ignore browser-extension frames and a short list of errors that are noise
  rather than bugs, such as `ResizeObserver loop` warnings and aborted requests.
- Work with `@sentry/core` 10.75 and later and with 11, so they fit
  `@sentry/react-native`, which is still on 10, as well as the browser,
  Next.js, Node and Bun SDKs. Both majors can sit in one install, as in a
  monorepo whose web app is on 11 and whose React Native app is on 10.

The parts are exported on their own as well, for an SDK that composes options
differently:

| Export                   | What it is                                                     |
| ------------------------ | -------------------------------------------------------------- |
| `glitchtipOptions`       | The full set of options above                                  |
| `scrubEvent`             | A `beforeSend` that removes personal data from an event        |
| `withoutSessions`        | An `integrations` filter that removes the session integrations |
| `NOISY_ERRORS`           | The `ignoreErrors` list                                        |
| `BROWSER_EXTENSION_URLS` | The `denyUrls` list                                            |

To add a project-specific `beforeSend`, call `scrubEvent` from it so the
scrubbing still runs.

### Next.js

`@jubstaa/glitchtip/next` needs `@sentry/nextjs` 11 and wraps the two calls a
Next.js app makes:

```ts
// instrumentation-client.ts
import { initGlitchtip } from '@jubstaa/glitchtip/next'

initGlitchtip({
    dsn: process.env.NEXT_PUBLIC_GLITCHTIP_DSN,
    release: process.env.NEXT_PUBLIC_GIT_SHA,
})
```

```tsx
// app/error.tsx and app/global-error.tsx
import { reportRenderError } from '@jubstaa/glitchtip/next'

useEffect(() => reportRenderError(error), [error])
```

| Export              | What it does                                                                                                                                                                                                                                                     |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `initGlitchtip`     | Calls `init` with `glitchtipOptions` and `environment` set to `NODE_ENV`; the options passed override both. Does nothing without a `dsn`, so local and preview builds report nothing. Call it in `instrumentation-client.ts` and in the server and edge configs. |
| `reportRenderError` | Reports an error caught by an error boundary, except one with a `digest`: that was thrown on the server, where the server SDK already reported it.                                                                                                               |

## Deployment

release-please opens the release pull request. Merging it runs `release.yml`,
which publishes the version to npm through trusted publishing (OIDC, no token).

## License

[MIT](LICENSE)
