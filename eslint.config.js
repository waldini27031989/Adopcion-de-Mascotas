import js from '@eslint/js';
import globals from 'globals';
import reactHooks from 'eslint-plugin-react-hooks';
import tseslint from 'typescript-eslint';

const storageMessage = (name, folder) => ({
  selector: `Identifier[name='${name}']`,
  message: `${name} may only be used inside ${folder} (RNF-025, AD-09).`,
});

const layerRule = (from, forbidden) => ({
  files: [`src/${from}/**`],
  rules: {
    'no-restricted-imports': [
      'error',
      {
        patterns: forbidden.map((layer) => ({
          group: [`**/${layer}`, `**/${layer}/**`],
          message: `Layer "${from}" must not import from "${layer}" (02 §3).`,
        })),
      },
    ],
  },
});

export default tseslint.config(
  // Vendored agent skills (minified third-party scripts) are not project code.
  { ignores: ['dist', 'coverage', 'node_modules', 'playwright-report', 'test-results', '.agents', '.claude', 'entrega'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ['**/*.{ts,tsx}'],
    languageOptions: { globals: { ...globals.browser } },
    plugins: { 'react-hooks': reactHooks },
    rules: {
      ...reactHooks.configs.recommended.rules,
      // Storage rule: localStorage only in data/storage/, sessionStorage only in session/.
      'no-restricted-syntax': [
        'error',
        storageMessage('localStorage', 'src/data/storage/'),
        storageMessage('sessionStorage', 'src/session/'),
      ],
      'no-restricted-globals': ['error', 'localStorage', 'sessionStorage'],
    },
  },
  {
    files: ['src/data/storage/**'],
    rules: {
      'no-restricted-syntax': ['error', storageMessage('sessionStorage', 'src/session/')],
      'no-restricted-globals': ['error', 'sessionStorage'],
    },
  },
  {
    files: ['src/session/**'],
    rules: {
      'no-restricted-syntax': ['error', storageMessage('localStorage', 'src/data/storage/')],
      'no-restricted-globals': ['error', 'localStorage'],
    },
  },
  // Layer dependency rules (02 §3).
  layerRule('domain', ['data', 'services', 'hooks', 'features', 'components', 'session', 'search', 'app']),
  layerRule('data', ['services', 'hooks', 'features', 'components', 'session', 'search', 'app']),
  layerRule('services', ['hooks', 'features', 'components', 'app']),
  layerRule('hooks', ['features', 'components', 'services', 'app']),
  layerRule('search', ['data', 'services', 'hooks', 'features', 'components', 'session', 'app']),
  layerRule('components', ['services', 'data', 'hooks', 'features', 'session', 'search', 'app']),
  {
    files: ['src/domain/**'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            ...['data', 'services', 'hooks', 'features', 'components', 'session', 'search', 'app'].map((l) => ({
              group: [`**/${l}`, `**/${l}/**`],
              message: `domain/ must not import from "${l}" (02 §3).`,
            })),
          ],
          paths: [
            { name: 'react', message: 'domain/ must not import React (02 §3).' },
            { name: 'react-dom', message: 'domain/ must not import React (02 §3).' },
          ],
        },
      ],
    },
  },
  {
    files: ['scripts/**', 'e2e/**', '*.config.{js,ts}'],
    languageOptions: { globals: { ...globals.node } },
  },
);
