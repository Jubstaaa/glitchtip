import type { ErrorEvent, Integration, Options } from '@sentry/core'

type ScrubbableEvent = Pick<
    ErrorEvent,
    'breadcrumbs' | 'request' | 'server_name' | 'user'
>

const SESSION_INTEGRATIONS = new Set([
    'BrowserSession',
    'Http.Server',
    'ProcessSession',
])

export const NOISY_ERRORS = [
    'ResizeObserver loop completed with undelivered notifications.',
    'ResizeObserver loop limit exceeded',
    'AbortError',
    'The operation was aborted',
    'The user aborted a request',
    'Non-Error promise rejection captured',
]

export const BROWSER_EXTENSION_URLS = [
    /^chrome-extension:\/\//,
    /^moz-extension:\/\//,
    /^safari(-web)?-extension:\/\//,
]

export function scrubEvent<E extends ScrubbableEvent>(event: E): E {
    const { request } = event
    if (request) {
        if (request.url) request.url = stripQuery(request.url)
        delete request.cookies
        delete request.headers
        delete request.query_string
        delete request.data
    }
    delete event.user
    delete event.server_name
    delete event.breadcrumbs
    return event
}

export function withoutSessions<I extends Pick<Integration, 'name'>>(
    integrations: I[]
): I[] {
    return integrations.filter(({ name }) => !SESSION_INTEGRATIONS.has(name))
}

export const glitchtipOptions = {
    beforeSend: scrubEvent,
    dataCollection: {
        cookies: false,
        databaseQueryData: false,
        genAI: { inputs: false, outputs: false },
        graphQL: { document: false, variables: false },
        httpBodies: [],
        httpHeaders: false,
        stackFrameVariables: false,
        urlQueryParams: false,
        userInfo: false,
    },
    denyUrls: BROWSER_EXTENSION_URLS,
    ignoreErrors: NOISY_ERRORS,
    integrations: withoutSessions,
    sendClientReports: false,
} satisfies Options

function stripQuery(url: string): string {
    return url.split(/[?#]/, 1)[0] ?? url
}
