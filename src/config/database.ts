import "dotenv/config";

import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client.js";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL is missing from environment variables.");
}

const adapter = new PrismaPg({
  connectionString
});

export const prisma = new PrismaClient({
  adapter
});

export async function connectDatabase(): Promise<void> {
  await prisma.$connect();

  await prisma.$queryRaw`SELECT 1`;

  console.log("PostgreSQL database connected successfully.");
}

export async function disconnectDatabase(): Promise<void> {
  await prisma.$disconnect();

  console.log("PostgreSQL database disconnected.");
}
