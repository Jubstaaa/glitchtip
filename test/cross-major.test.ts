import type { Options as Core10Options } from 'sentry-core-10'

import { expect, test } from 'bun:test'

import { glitchtipOptions } from '../src/index.js'

test('the options built against one SDK major fit the other in the same install', () => {
    const options: Core10Options = { ...glitchtipOptions }

    expect(options.sendClientReports).toBe(false)
})
