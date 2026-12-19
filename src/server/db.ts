import { Pool } from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";
import { isProduction, requiredEnv } from "@/lib/env";

const globalForPrisma = globalThis as unknown as {
  prisma?: InstanceType<typeof PrismaClient>;
  pool?: Pool;
};

function getConnectionString() {
  return requiredEnv("DATABASE_URL");
}

export function getPrisma() {
  if (!globalForPrisma.prisma) {
    const pool =
      globalForPrisma.pool ??
      new Pool({
        connectionString: getConnectionString(),
        max: isProduction() ? 2 : 3,
        idleTimeoutMillis: 15_000,
        connectionTimeoutMillis: 10_000,
        allowExitOnIdle: true,
      });

    globalForPrisma.pool = pool;

    globalForPrisma.prisma = new PrismaClient({
      adapter: new PrismaPg(pool),
      log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
    });
  }

  return globalForPrisma.prisma;
}

export const prisma = new Proxy({} as InstanceType<typeof PrismaClient>, {
  get(_target, prop) {
    const client = getPrisma();
    const value = client[prop as keyof typeof client];

    return typeof value === "function" ? value.bind(client) : value;
  },
});