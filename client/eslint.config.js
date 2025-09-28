// client/eslint.config.js
const { FlatCompat } = require("@eslint/eslintrc");

const compat = new FlatCompat({
  baseDirectory: __dirname,
  recommended: true
});

module.exports = [
  // Recommended ESLint rules
  ...compat.extends("eslint:recommended"),

  {
    files: ["**/*.js", "**/*.jsx", "**/*.ts", "**/*.tsx"],
    rules: {
      "no-unused-vars": "warn",  // warn instead of fail
      "no-console": "off"        // allow console.log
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
