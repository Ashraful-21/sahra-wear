import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    // Prefer DIRECT_URL (session-mode pooler / port 5432) for Prisma migrations
    url: process.env.DIRECT_URL ?? process.env.DATABASE_URL ?? "",
  },
});
