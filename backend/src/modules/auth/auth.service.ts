import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { createHash } from "crypto";
import { UserRole } from "../../../generated/prisma/enums";
import { prisma } from "../../config/prisma";
import { validateRegister } from "./auth.validation";

const hashToken = (token: string) =>
  createHash("sha256").update(token).digest("hex");

const generateToken = (userId: string, role: UserRole) => {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error("JWT_SECRET is not configured");
  }

  return jwt.sign({ userId, role }, secret, { expiresIn: "1d" });
};

export const registerUser = async (
  fullName: string,
  email: string,
  password: string
) => {
  validateRegister(fullName, email, password);

  const existingUser = await prisma.user.findUnique({
    where: { email },
  });

  if (existingUser) {
    throw new Error("Email already registered");
  }

  const role = await prisma.role.findUnique({
    where: { roleName: UserRole.DETECTIVE_PLAYER },
  });

  if (!role) {
    throw new Error("Detective Player role not configured");
  }

  const passwordHash = await bcrypt.hash(password, 12);

  const user = await prisma.user.create({
    data: {
      fullName,
      email,
      passwordHash,
      roleId: role.roleId,
      profile: {
        create: {},
      },
    },
    select: {
      userId: true,
      fullName: true,
      email: true,
      createdAt: true,
    },
  });

  return user;
};

export const loginUser = async (email: string, password: string) => {
  const user = await prisma.user.findUnique({
    where: { email },
    include: { role: true },
  });

  if (!user || !user.isActive) {
    throw new Error("Invalid email or password");
  }

  const validPassword = await bcrypt.compare(password, user.passwordHash);

  if (!validPassword) {
    throw new Error("Invalid email or password");
  }

  const token = generateToken(user.userId, user.role.roleName);

  await prisma.session.create({
    data: {
      userId: user.userId,
      tokenHash: hashToken(token),
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
    },
  });

  return {
    token,
    user: {
      userId: user.userId,
      fullName: user.fullName,
      email: user.email,
      role: user.role.roleName,
    },
  };
};

export const logoutUser = async (token: string) => {
  await prisma.session.deleteMany({
    where: { tokenHash: hashToken(token) },
  });
};