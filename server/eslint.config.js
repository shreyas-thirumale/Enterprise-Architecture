// server/eslint.config.js
const { FlatCompat } = require("@eslint/eslintrc");

const compat = new FlatCompat({
  baseDirectory: __dirname,
  recommendedConfig: require("eslint/conf/eslint-recommended")
});

module.exports = [
  ...compat.extends("eslint:recommended"),
  {
    files: ["**/*.js", "**/*.ts"],
    rules: {
      "no-unused-vars": "warn",
      "no-console": "off"
    },
    parserOptions: {
      ecmaVersion: 2020,
      sourceType: "module"
    },
    env: {
      node: true,
      es2021: true
    }
  }
];
