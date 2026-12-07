
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};
if (process.env.DATABASE_URL) {
  const dbUrl = new URL(process.env.DATABASE_URL);

  console.log("[Prisma Runtime DB]", {
    host: dbUrl.hostname,
    database: dbUrl.pathname,
  });
}
const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
});

export const prisma =
  globalForPrisma.prisma ?? new PrismaClient({ adapter });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
