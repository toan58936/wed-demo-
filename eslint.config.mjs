import js from '@eslint/js';
import { defineConfig, globalIgnores } from 'eslint/config';
import tseslint from 'typescript-eslint';
import globals from 'globals';

export default defineConfig([
  globalIgnores(['**/dist/**', '**/coverage/**']),

  {
    files: ['apps/api/src/**/*.ts'],
    extends: [js.configs.recommended, tseslint.configs.recommended],
  },

  {
    files: ['apps/api/test/**/*.mjs'],
    extends: [js.configs.recommended],
    languageOptions: {
      globals: globals.nodeBuiltin,
    },
  },
]);
