import { Pool } from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma?: InstanceType<typeof PrismaClient>;
};

// Build-time safety: 
// In Next.js build phase, DATABASE_URL might be missing or unreachable.
// We provide a dummy pool if no connection string is available to prevent immediate crashes,
// although findMany/etc will still fail if called during build (which we prevent via force-dynamic).
const connectionString = process.env.DATABASE_URL;
const isBuildPhase = process.env.NEXT_PHASE === 'phase-action-build' || process.env.NEXT_PHASE === 'phase-production-build';

const pool =
  (globalThis as unknown as { __dxPool?: Pool }).__dxPool ??
  new Pool({
    connectionString: connectionString ?? "postgresql://postgres:postgres@localhost:5432/driftx?schema=public",
    // Don't attempt to connect immediately during build
    max: isBuildPhase ? 0 : 20,
  });

(globalThis as unknown as { __dxPool?: Pool }).__dxPool = pool;

const adapter = new PrismaPg(pool);

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    adapter,
    log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;

