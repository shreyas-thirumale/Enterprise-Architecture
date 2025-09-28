// eslint.config.js
export default [
  {
    files: ["**/*.js", "**/*.jsx", "**/*.ts", "**/*.tsx"],
    rules: {
      // Relax rules for now; no errors
      "no-unused-vars": "off",
      "no-console": "off"
    }
  }
];
