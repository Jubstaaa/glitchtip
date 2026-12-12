import { captureException, init } from '@sentry/nextjs'

import { glitchtipOptions } from './index.js'

type NextOptions = Parameters<typeof init>[0]

export function initGlitchtip(options: NextOptions): void {
    if (!options.dsn) return
    init({ ...glitchtipOptions, environment: process.env.NODE_ENV, ...options })
}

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
