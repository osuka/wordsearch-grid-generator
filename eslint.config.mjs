// eslint.config.mjs
import parser from "@typescript-eslint/parser";
import tsPlugin from "@typescript-eslint/eslint-plugin";

/**
 * ESLint flat config for a TypeScript-only project
 */
export default [
  {
    // Only lint TypeScript files
    files: ["**/*.ts", "**/*.tsx"],

    // Make sure ESLint treats these as modules (ESM/CommonJS doesn’t matter much for TS typing)
    languageOptions: {
      parser,
      parserOptions: {
        // Enable modern JS syntax in TS files
        ecmaVersion: "latest",
        sourceType: "module",

        // If you want type-aware rules later, point this to your tsconfig:
        // project: "./tsconfig.json",
      },
    },

    // Register the @typescript-eslint plugin
    plugins: {
      "@typescript-eslint": tsPlugin,
    },

    // You can start from the plugin's recommended rules to avoid reinventing the wheel
    rules: {
      // Base recommended rules
      ...tsPlugin.configs["recommended"].rules,

      // Optionally add or override a few common-sense rules:
      "@typescript-eslint/no-unused-vars": [
        "warn",
        {
          argsIgnorePattern: "^_",
          varsIgnorePattern: "^_",
        },
      ],
      "@typescript-eslint/explicit-function-return-type": "off", // many projects find this too strict
      "@typescript-eslint/no-explicit-any": "off",               // relax if you prefer
    },

    // Optional: ignore generated/irrelevant paths here if you don't want a .eslintignore file
    ignores: [
      "dist/**",
      "build/**",
      "node_modules/**",
      "coverage/**",
    ],
  },
];

