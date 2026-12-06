import firebaseRulesPlugin from '@firebase/eslint-plugin-security-rules';

export default [
  {
    ignores: ['dist/**/*', 'node_modules/**/*', '.tmp_inspect/**/*'],
  },
  firebaseRulesPlugin.configs['flat/recommended'],
];
