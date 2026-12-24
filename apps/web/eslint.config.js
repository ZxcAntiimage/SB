import { nextJsConfig } from "@workspace/eslint-config/next-js"

/** @type {import("eslint").Linter.Config} */
export default [
  ...nextJsConfig,
  {
    files: ["**/*.{ts,tsx}"],
    rules: { "no-undef": "off", "no-unused-vars": "off" },
  },
  {
    files: ["**/*.tsx"],
    languageOptions: {
      parserOptions: { babelOptions: { parserOpts: { plugins: ["jsx"] } } },
    },
  },
]
