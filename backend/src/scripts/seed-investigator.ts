import "dotenv/config";
import bcrypt from "bcrypt";
import { prisma } from "../config/prisma";
import { UserRole } from "../../generated/prisma/enums";

const createInvestigator = async () => {
  try {
    const fullName = process.env.INVESTIGATOR_NAME;
    const email = process.env.INVESTIGATOR_EMAIL;
    const password = process.env.INVESTIGATOR_PASSWORD;

    if (!fullName || !email || !password) {
      throw new Error("Investigator details are missing from .env");
    }

    if (password.length < 8) {
      throw new Error("Password must contain at least 8 characters");
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const role = await prisma.role.upsert({
      where: {
        roleName: UserRole.INVESTIGATOR,
      },
      update: {},
      create: {
        roleName: UserRole.INVESTIGATOR,
        description: "Creates and manages investigation cases",
      },
    });

    const investigator = await prisma.user.upsert({
      where: { email },
      update: {
        fullName,
        passwordHash: hashedPassword,
        roleId: role.roleId,
        isActive: true,
      },
      create: {
        fullName,
        email,
        passwordHash: hashedPassword,
        roleId: role.roleId,
        isActive: true,
      },
    });

    console.log("Investigator account created successfully");
    console.log("Email:", investigator.email);
  } catch (error) {
    console.error("Failed to create investigator:", error);
    process.exitCode = 1;
  } finally {
    await prisma.$disconnect();
  }
};

createInvestigator();