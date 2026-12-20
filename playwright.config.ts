import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "tests/e2e",
  workers: 1,
  grepInvert:
    process.env.GITHUB_ACTIONS && !process.env.CLOUDINARY_API_SECRET
      ? /project upload validation/
      : undefined,
  timeout: 180000,
  expect: { timeout: 20000 },
  reporter: "list",
  use: {
    baseURL: "http://localhost:1515",
    colorScheme: "dark",
    reducedMotion: "reduce",
  },
});
