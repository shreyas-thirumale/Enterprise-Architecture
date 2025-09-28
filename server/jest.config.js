module.exports = {
  roots: ["<rootDir>/tests"], // point to your /server/tests folder
  testMatch: ["**/?(*.)+(spec|test).[jt]s?(x)"], // find files ending in .test.js or .spec.js
  testEnvironment: "node", // Node.js environment
};
