// @ts-check
const eslint = require('@eslint/js');
const tseslint = require('typescript-eslint');
const angular = require('angular-eslint');
const boundaries = require('eslint-plugin-boundaries');

const LAYERS = [
  { type: 'domain', pattern: 'src/app/domain/**/*' },
  { type: 'data', pattern: 'src/app/data/**/*' },
  { type: 'core', pattern: 'src/app/core/**/*' },
  { type: 'shared', pattern: 'src/app/shared/**/*' },
  { type: 'terminal', pattern: 'src/app/terminal/**/*' },
  { type: 'shell', pattern: 'src/app/shell/**/*' },
  { type: 'feature', pattern: 'src/app/features/**/*' },
  { type: 'app', pattern: 'src/app/*' },
];

module.exports = tseslint.config(
  {
    ignores: ['dist/**', '.angular/**', 'coverage/**', 'playwright-report/**', 'test-results/**'],
  },
  {
    files: ['**/*.ts'],
    extends: [
      eslint.configs.recommended,
      ...tseslint.configs.strictTypeChecked,
      ...tseslint.configs.stylisticTypeChecked,
      ...angular.configs.tsRecommended,
    ],
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: __dirname,
      },
    },
    processor: angular.processInlineTemplates,
    plugins: { boundaries },
    settings: {
      'boundaries/elements': LAYERS.map((layer) => ({ ...layer, mode: 'full' })),
      'import/resolver': {
        typescript: { alwaysTryTypes: true, project: './tsconfig.json' },
      },
    },
    rules: {
      '@angular-eslint/directive-selector': ['error', { type: 'attribute', prefix: 'ide', style: 'camelCase' }],
      '@angular-eslint/component-selector': ['error', { type: 'element', prefix: 'ide', style: 'kebab-case' }],
      '@angular-eslint/prefer-on-push-component-change-detection': 'off',
      '@angular-eslint/prefer-signals': 'error',
      '@typescript-eslint/explicit-member-accessibility': ['error', { accessibility: 'no-public' }],
      '@typescript-eslint/no-extraneous-class': 'off',
      '@typescript-eslint/restrict-template-expressions': ['error', { allowNumber: true }],
      'no-console': ['error', { allow: ['warn', 'error', 'info'] }],
      'no-empty': ['error', { allowEmptyCatch: true }],
      'boundaries/element-types': [
        'error',
        {
          default: 'disallow',
          message: '${file.type} must not import ${dependency.type}. See docs/adr/0002-layered-architecture.md',
          rules: [
            { from: 'domain', allow: ['domain'] },
            { from: 'data', allow: ['domain', 'data'] },
            { from: 'core', allow: ['domain', 'data', 'core'] },
            { from: 'shared', allow: ['domain', 'core', 'shared'] },
            { from: 'terminal', allow: ['domain', 'data', 'core', 'shared', 'terminal'] },
            { from: 'shell', allow: ['domain', 'data', 'core', 'shared', 'terminal', 'shell'] },
            { from: 'feature', allow: ['domain', 'data', 'core', 'shared', 'feature'] },
            { from: 'app', allow: ['domain', 'data', 'core', 'shared', 'terminal', 'shell', 'feature', 'app'] },
          ],
        },
      ],
    },
  },
  {
    files: ['src/app/domain/**/*.ts'],
    rules: {
      'no-restricted-imports': ['error', { patterns: ['@angular/*', 'rxjs', 'rxjs/*'] }],
    },
  },
  {
    files: ['**/*.spec.ts'],
    rules: {
      '@typescript-eslint/no-non-null-assertion': 'off',
      '@typescript-eslint/no-unsafe-member-access': 'off',
    },
  },
  {
    files: ['**/*.html'],
    extends: [...angular.configs.templateRecommended, ...angular.configs.templateAccessibility],
    rules: {
      '@angular-eslint/template/prefer-control-flow': 'error',
      '@angular-eslint/template/prefer-self-closing-tags': 'error',
      '@angular-eslint/template/no-call-expression': 'off',
    },
  },
);
