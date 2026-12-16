import tsPlugin from '@typescript-eslint/eslint-plugin';
import tsParser from '@typescript-eslint/parser';
import eslintConfigPrettier from 'eslint-config-prettier/flat';
import pluginVue from 'eslint-plugin-vue';
import globals from 'globals';

const typescriptFiles = ['**/*.{ts,tsx,mts,cts}'];
const vueFiles = ['**/*.vue'];
const typescriptRecommended = tsPlugin.configs['flat/recommended'];
const typescriptRules =
  typescriptRecommended[typescriptRecommended.length - 1].rules;

export default [
  {
    ignores: [
      '**/dist/**',
      '**/src-capacitor/**',
      '**/src-cordova/**',
      '**/.quasar/**',
      '**/node_modules/**',
      '**/src-ssr/**',
    ],
  },
  {
    files: ['**/*.{js,cjs,mjs,ts,tsx,mts,cts,vue}'],
    plugins: {
      '@typescript-eslint': tsPlugin,
    },
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: {
        ...globals.browser,
        ...globals.node,
      },
    },
  },
  ...pluginVue.configs['flat/essential'],
  ...typescriptRecommended.map((config) => ({
    ...config,
    files: typescriptFiles,
  })),
  {
    files: vueFiles,
    languageOptions: {
      parserOptions: {
        parser: tsParser,
        extraFileExtensions: ['.vue'],
      },
    },
    rules: {
      ...typescriptRules,
      '@typescript-eslint/no-explicit-any': 'off',
      '@typescript-eslint/no-unused-vars': 'off',
      'no-unused-vars': 'off',
      'prefer-promise-reject-errors': 'off',
      'quotes': ['warn', 'single', { avoidEscape: true }],
      'vue/multi-word-component-names': 'off',
      'vue/no-unused-components': 'off',
    },
  },
  {
    files: ['**/*.{js,cjs,mjs,ts,tsx,mts,cts}'],
    rules: {
      '@typescript-eslint/no-explicit-any': 'off',
      '@typescript-eslint/no-unused-vars': 'off',
      'no-debugger': process.env.NODE_ENV === 'production' ? 'error' : 'off',
      'no-unused-vars': 'off',
      'prefer-promise-reject-errors': 'off',
      'quotes': ['warn', 'single', { avoidEscape: true }],
    },
  },
  eslintConfigPrettier,
];
