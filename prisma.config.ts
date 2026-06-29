import "dotenv/config";
import { defineConfig } from "prisma/config";

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error("DATABASE_URL is not configured");
}

export default defineConfig({
  migrations: {
    seed: "npx tsx ./prisma/seed.ts",
  },
  datasource: {
    url: databaseUrl,
  },
});