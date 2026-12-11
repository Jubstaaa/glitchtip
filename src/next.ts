import { captureException, init } from '@sentry/nextjs'

import { glitchtipOptions } from './index.js'

type NextOptions = Parameters<typeof init>[0]

/**
 * Starts the Next.js SDK with the privacy defaults, in `instrumentation-client.ts`
 * or the server and edge configs. Without a DSN it does nothing, so local and
 * preview builds report nothing. Options passed here override the defaults.
 */
export function initGlitchtip(options: NextOptions): void {
    if (!options.dsn) return
    init({ ...glitchtipOptions, environment: process.env.NODE_ENV, ...options })
}

/**
 * Reports an error caught by an `error.tsx` or `global-error.tsx` boundary.
 * An error with a `digest` was thrown on the server, where the server SDK
 * reports it, so it is skipped here to avoid a duplicate event.
 */
export function reportRenderError(error: unknown): void {
    if (isReportedByServer(error)) return
    captureException(error)
}

function isReportedByServer(error: unknown): boolean {
    return (
        error instanceof Error &&
        'digest' in error &&
        typeof error.digest === 'string'
    )
}
