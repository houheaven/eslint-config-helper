
import hhEslintConfigHelper from "@houheaven/eslint-config-helper";

export default [
  ...hhEslintConfigHelper.configs.es6,
  ...hhEslintConfigHelper.configs.vue3Ts,
  ...hhEslintConfigHelper.configs.typescript,
  ...hhEslintConfigHelper.configs.reactTsx,
];
