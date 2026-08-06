import { config as loadEnv } from "dotenv";
import { defineConfig, env } from "prisma/config";

// The rest of the app reads env vars from .env.local (the Next.js
// convention this project already follows) — point the Prisma CLI at the
// same file instead of introducing a second .env source of truth.
loadEnv({ path: ".env.local" });

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    url: env("DATABASE_URL"),
  },
});
