import { captureException, init } from '@sentry/nextjs'
import { beforeEach, describe, expect, test, vi } from 'vitest'

import { scrubEvent } from '../src/index.js'
import { initGlitchtip, reportRenderError } from '../src/next.js'

vi.mock('@sentry/nextjs', () => ({ captureException: vi.fn(), init: vi.fn() }))

beforeEach(() => {
    vi.clearAllMocks()
})

describe('initGlitchtip', () => {
    test('does nothing without a DSN', () => {
        initGlitchtip({ dsn: undefined })

        expect(init).not.toHaveBeenCalled()
    })

    test('starts the SDK with the privacy defaults and the given options', () => {
        initGlitchtip({ dsn: 'https://key@example.com/1', release: 'abc123' })

        expect(init).toHaveBeenCalledWith(
            expect.objectContaining({
                beforeSend: scrubEvent,
                dsn: 'https://key@example.com/1',
                environment: process.env.NODE_ENV,
                release: 'abc123',
                sendClientReports: false,
            })
        )
    })

    test('lets the caller override the environment', () => {
        initGlitchtip({
            dsn: 'https://key@example.com/1',
            environment: 'staging',
        })

        expect(init).toHaveBeenCalledWith(
            expect.objectContaining({ environment: 'staging' })
        )
    })
})

describe('reportRenderError', () => {
    test('reports an error thrown in the browser', () => {
        const error = new Error('render failed')

        reportRenderError(error)

        expect(captureException).toHaveBeenCalledWith(error)
    })

    test('skips an error the server already reported', () => {
        reportRenderError(Object.assign(new Error('server'), { digest: '123' }))

        expect(captureException).not.toHaveBeenCalled()
    })
})
