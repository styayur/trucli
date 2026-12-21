import js from '@eslint/js';
import ts from 'typescript-eslint';
export default ts.config(
  { ignores: ['.output/**', '.wxt/**', 'node_modules/**', 'dist/**', 'target/**'] },
  js.configs.recommended,
  ...ts.configs.recommended,
  { languageOptions: { globals: { console: 'readonly', process: 'readonly', URL: 'readonly', navigator: 'readonly', document: 'readonly', location: 'readonly', setTimeout: 'readonly', clearTimeout: 'readonly' } } },
);
