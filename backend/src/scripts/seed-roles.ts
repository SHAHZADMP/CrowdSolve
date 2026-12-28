import "dotenv/config";
import { prisma } from "../config/prisma";
import { UserRole } from "../../generated/prisma/enums";

const seedRoles = async () => {
  try {
    const roles = [
      {
        roleName: UserRole.DETECTIVE_PLAYER,
        description: "Player who investigates cases and submits theories",
      },
      {
        roleName: UserRole.INVESTIGATOR,
        description: "Investigator who creates and manages cases",
      },
      {
        roleName: UserRole.ADMIN,
        description: "Administrator who manages the platform",
      },
    ];

    for (const role of roles) {
      await prisma.role.upsert({
        where: { roleName: role.roleName },
        update: { description: role.description },
        create: role,
      });
    }

    console.log("All three roles inserted successfully");
  } catch (error) {
    console.error("Role seeding failed:", error);
    process.exitCode = 1;
  } finally {
    await prisma.$disconnect();
  }
};

seedRoles();