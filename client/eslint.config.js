// client/eslint.config.js
const { FlatCompat } = require("@eslint/eslintrc");

// v9+ requires recommendedConfig explicitly
const compat = new FlatCompat({
  baseDirectory: __dirname,
  recommendedConfig: require("eslint/conf/eslint-recommended")
});

module.exports = [
  ...compat.extends("eslint:recommended"),
  {
    files: ["**/*.js", "**/*.jsx", "**/*.ts", "**/*.tsx"],
    rules: {
      "no-unused-vars": "warn",
      "no-console": "off"
    },
    parserOptions: {
      ecmaVersion: 2020,
      sourceType: "module"
    },
    env: {
      browser: true,
      es2021: true
    }
  }
];
