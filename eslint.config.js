import js from '@eslint/js';
import globals from 'globals';
import pluginVue from 'eslint-plugin-vue';
import tseslint from 'typescript-eslint';
import prettier from 'eslint-plugin-prettier/recommended';

export default tseslint.config(
  {
    ignores: [
      'node_modules/**',
      'dist/**',
      'dist-ssr/**',
      'coverage/**',
      'storybook-static/**',
      '.vercel/**',
      '.vite/**',
      '*.min.js',
      '*.min.css',
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  ...pluginVue.configs['flat/essential'],
  {
    files: ['**/*.{js,cjs,mjs,ts,vue}'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: {
        ...globals.browser,
        ...globals.node,
      },
      parserOptions: {
        parser: tseslint.parser,
        extraFileExtensions: ['.vue'],
      },
    },
    rules: {
      'no-console': process.env.NODE_ENV === 'production' ? 'warn' : 'off',
      'no-debugger': process.env.NODE_ENV === 'production' ? 'warn' : 'off',
      'vue/multi-word-component-names': 'off',
      'vue/no-unused-vars': 'warn',
      'no-prototype-builtins': 'off',
      '@typescript-eslint/explicit-function-return-type': 'off',
      '@typescript-eslint/no-explicit-any': 'warn',
    },
  },
  {
    files: ['**/*.vue'],
    rules: {
      indent: 'off',
    },
  },
  {
    files: ['_resources/stories/**/*.{js,ts,vue}'],
    rules: {
      '@typescript-eslint/no-explicit-any': 'off',
    },
  },
  {
    files: ['src/modules/ui/**/*.{vue,ts}'],
    ignores: ['src/modules/ui/index.ts', 'src/modules/ui/**/index.ts'],
    rules: {
      'vue/no-v-html': 'error',
      'no-restricted-imports': [
        'error',
        {
          paths: [
            {
              name: '@/modules/ui',
              message:
                'Dans le design system, importer le fichier du composant (pas le barrel) pour préserver le tree-shaking.',
            },
          ],
        },
      ],
    },
  },
  prettier
);
