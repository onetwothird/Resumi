import { config as loadEnv } from "dotenv";
import { defineConfig } from "prisma/config";

loadEnv({ path: ".env" });
loadEnv({ path: ".env.local", override: true });

export default defineConfig({
  schema: "./prisma/schema.prisma",
  migrations: {
    path: "./prisma/migrations",
  },
  datasource: {
    // `npm install` runs `prisma generate` before anyone has written
    // .env.local, so a missing URL must not fail here. Commands that do need
    // the database report it themselves.
    url: process.env.DATABASE_URL ?? "",
  },
});
