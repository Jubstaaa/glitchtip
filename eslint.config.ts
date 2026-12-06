import { library } from '@jubstaa/config/eslint/library'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
    globalIgnores(['dist']),
    ...library({ tsconfigRootDir: import.meta.dirname }),
])
