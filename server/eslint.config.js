// server/eslint.config.js
const { FlatCompat } = require("@eslint/eslintrc");

const compat = new FlatCompat({
  baseDirectory: __dirname,
  recommended: true
});

module.exports = [
  // Recommended ESLint rules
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
