import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { createHash } from "crypto";
import { prisma } from "../config/prisma";

const hashToken = (token: string) =>
  createHash("sha256").update(token).digest("hex");

import type { UserRole } from "../../generated/prisma/enums";

export interface AuthRequest extends Request {
  user?: {
    userId: string;
    role: UserRole;
  };
}

export const authenticate = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const header = req.headers.authorization;
    const token = header?.startsWith("Bearer ")
      ? header.slice(7)
      : null;

    if (!token) {
      res.status(401).json({ message: "Authentication required" });
      return;
    }

    const secret = process.env.JWT_SECRET;

    if (!secret) {
      throw new Error("JWT_SECRET is not configured");
    }

    const decoded = jwt.verify(token, secret);

    if (
  typeof decoded === "string" ||
  typeof decoded.userId !== "string"
) {
  res.status(401).json({ message: "Invalid token" });
  return;
}

    const session = await prisma.session.findFirst({
      where: {
        tokenHash: hashToken(token),
        expiresAt: { gt: new Date() },
        user: { isActive: true },
      },
      include: {
        user: { include: { role: true } },
      },
    });

    if (!session) {
      res.status(401).json({ message: "Session expired or invalid" });
      return;
    }

    req.user = {
      userId: session.user.userId,
      role: session.user.role.roleName,
    };

    next();
  } catch {
    res.status(401).json({ message: "Invalid or expired token" });
  }
};

export const authorize = (...roles: string[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) {
      res.status(403).json({ message: "Permission denied" });
      return;
    }

    next();
  };
};