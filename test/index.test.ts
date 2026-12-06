import type { ErrorEvent, Integration } from '@sentry/core'

import { describe, expect, test } from 'bun:test'

import { glitchtipOptions, scrubEvent, withoutSessions } from '../src/index.js'

function integration(name: string): Integration {
    return { name }
}

describe('scrubEvent', () => {
    test('drops request details, user, host name and breadcrumbs', () => {
        const event: ErrorEvent = {
            breadcrumbs: [{ message: 'clicked' }],
            request: {
                cookies: { session: 'abc' },
                data: { password: 'secret' },
                headers: { authorization: 'Bearer token' },
                query_string: 'token=abc',
                url: 'https://example.com/path?token=abc#section',
            },
            server_name: 'web-1',
            type: undefined,
            user: { email: 'someone@example.com' },
        }

        expect(scrubEvent(event)).toEqual({
            request: { url: 'https://example.com/path' },
            type: undefined,
        })
    })

    test('leaves an event without a request untouched apart from personal fields', () => {
        const event: ErrorEvent = { message: 'boom', type: undefined }

        expect(scrubEvent(event)).toEqual({ message: 'boom', type: undefined })
    })
})

describe('withoutSessions', () => {
    test('removes the session integrations GlitchTip does not ingest', () => {
        const names = withoutSessions([
            integration('BrowserSession'),
            integration('Http.Server'),
            integration('ProcessSession'),
            integration('LinkedErrors'),
        ]).map(({ name }) => name)

        expect(names).toEqual(['LinkedErrors'])
    })
})

describe('glitchtipOptions', () => {
    test('turns off client reports and every data collection category', () => {
        expect(glitchtipOptions.sendClientReports).toBe(false)
        expect(glitchtipOptions.dataCollection).toMatchObject({
            cookies: false,
            httpBodies: [],
            httpHeaders: false,
            stackFrameVariables: false,
            urlQueryParams: false,
            userInfo: false,
        })
    })
})
