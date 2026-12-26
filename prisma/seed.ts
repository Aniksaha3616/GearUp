import "dotenv/config";

import bcrypt from "bcryptjs";
import {
  prisma,
  disconnectDatabase
} from "../src/config/database.js";

async function seedAdmin() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  const name = process.env.ADMIN_NAME?.trim() || "GearUp Administrator";

  if (!email || !password) {
    throw new Error("ADMIN_EMAIL and ADMIN_PASSWORD are required.");
  }

  if (password.length < 8 || password.length > 72) {
    throw new Error("Admin password must contain 12-72 characters.");
  }

  const existing = await prisma.user.findUnique({
    where: { email }
  });

  if (existing) {
    if (existing.role !== "ADMIN") {
      throw new Error(
        "This email already belongs to a non-admin account. Choose another email."
      );
    }

    if (existing.status !== "ACTIVE") {
      throw new Error(
        "Existing admin account is suspended. Contact database administrator."
      );
    }

    console.log("Admin account already exists. No changes made.");
    return;
  }

  const passwordHash = await bcrypt.hash(password, 12);

  const admin = await prisma.user.create({
    data: {
      name,
      email,
      passwordHash,
      role: "ADMIN",
      status: "ACTIVE"
    },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      status: true
    }
  });

  console.log("\nADMIN ACCOUNT CREATED SUCCESSFULLY");
  console.log("-----------------------------------");
  console.log("ID:", admin.id);
  console.log("Name:", admin.name);
  console.log("Email:", admin.email);
  console.log("Role:", admin.role);
  console.log("Status:", admin.status);
  console.log("-----------------------------------");
  console.log("Password stored as bcrypt hash.");
}

try {
  await prisma.$connect();
  await seedAdmin();
} catch (error) {
  console.error("ADMIN SEED FAILED:", error);
  process.exitCode = 1;
} finally {
  await disconnectDatabase();
}

