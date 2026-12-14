import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";

const eslintConfig = defineConfig([
  ...nextVitals,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // 디자인 데모 빌드 결과·작업 폴더 (scripts/demo/build.sh)
    "out-demo/**",
    ".demo-build/**",
  ]),
]);

export default eslintConfig;
