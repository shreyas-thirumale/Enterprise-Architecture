// server/eslint.config.js
import { FlatCompat } from "@eslint/eslintrc";

const compat = new FlatCompat({
  baseDirectory: __dirname,
  recommended: true
});

export default [
  // Use recommended ESLint rules
  ...compat.extends("eslint:recommended"),

  {
    files: ["**/*.js", "**/*.ts"],
    rules: {
      "no-unused-vars": "warn",   // warn instead of fail
      "no-console": "off",        // allow console.log for backend logging
      "strict": ["error", "global"], // enforce strict mode
      "no-process-exit": "warn"   // warn if process.exit is used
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
