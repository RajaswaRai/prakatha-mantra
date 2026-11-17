import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Arsip UI lama (tidak dipakai sejak frontend/ui-responsif)
    "src/legacy/**",
    // Komponen lama yang disimpan di tempat untuk backend (tidak diimpor UI Mantra)
    "src/components/my/**",
    "src/components/dashboard/**",
    "src/components/auth/**",
    "src/mock/**",
  ]),
]);

export default eslintConfig;
