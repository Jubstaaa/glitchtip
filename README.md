# glitchtip

Privacy-first Sentry SDK options for the projects in this account that report
errors to a self-hosted [GlitchTip](https://glitchtip.com).

GlitchTip speaks the Sentry protocol, so every project uses the official Sentry
SDK for its platform. What GlitchTip does not have is Sentry's server-side data
scrubbing, so anything the SDK sends is stored as is. This package holds the one
set of client-side defaults that keeps personal data out of those events, so the
projects do not each carry their own copy.

## Features

- Turns off the `dataCollection` categories that both SDK majors share:
  cookies, headers, bodies, query strings, user info, database query data,
  GraphQL and AI payloads and local variables in stack frames. MCP content
  follows the AI setting. Queue task arguments, which only `@sentry/core` 11
  knows, stay at the SDK default.
- `scrubEvent` removes request details, the user, the host name and breadcrumbs
  from every event before it leaves the process, and strips the query string and
  fragment from the URL.
- Drops the session integrations and client reports, which GlitchTip does not
  ingest.
- Ignores browser-extension frames and a short list of errors that are noise
  rather than bugs, such as `ResizeObserver loop` warnings and aborted requests.
- Works with `@sentry/core` 10.75 and later and with 11, so it fits
  `@sentry/react-native`, which is still on 10, as well as the browser,
  Next.js, Node and Bun SDKs. Both majors can sit in one install, as in a
  monorepo whose web app is on 11 and whose React Native app is on 10.

## Getting started

```bash
bun add @jubstaa/glitchtip
```

The Sentry SDK of the platform is a peer: install it as the project normally
would, for example `@sentry/nextjs` or `@sentry/react-native`.

## Usage

Spread the options into the SDK's own `init` and add what belongs to the
project:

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

## Development

```bash
bun install
bun run lint
bun run typecheck
bun run test
bun run build
```

`typecheck` checks the source against `@sentry/core` 11 and, through
`tsconfig.core-10.json`, against `@sentry/core` 10.75, so an option that only
one major knows fails the build. `test/cross-major.test.ts` checks that options
built against 11 still fit the options type of 10.

## Release

release-please opens the release pull request. Merging it runs `release.yml`,
which stages the version on npm with `npm stage publish` through trusted
publishing (OIDC, no token). A maintainer approves the staged version with 2FA
on npmjs.com or with `npm stage approve`, and only then is it installable.

## License

[MIT](LICENSE)
