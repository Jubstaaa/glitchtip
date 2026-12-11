import { sizeLimit } from '@jubstaa/config/size-limit'

export default sizeLimit({
    core: { limit: '850 B', path: 'dist/index.js' },
    next: { limit: '650 B', path: 'dist/next.js' },
})
