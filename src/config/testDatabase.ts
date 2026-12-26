import {
  prisma,
  connectDatabase,
  disconnectDatabase
} from "./database.js";

async function testDatabase() {
  try {
    console.log("Testing GearUp PostgreSQL connection...");

    await connectDatabase();

    const result = await prisma.$queryRaw<Array<{ result: number }>>`
      SELECT 1 AS result
    `;

    console.log("Database query result:", result);
    console.log("DATABASE CONNECTION TEST: PASSED");
  } catch (error) {
    console.error("DATABASE CONNECTION TEST: FAILED");
    console.error(error);
    process.exitCode = 1;
  } finally {
    await disconnectDatabase();
  }
}

await testDatabase();
