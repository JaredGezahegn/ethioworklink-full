import type { NextFunction, Request, Response } from "express";
import { getAdminAuth } from "../services/firebase-admin.js";
import { env } from "../config/env.js";

export interface AuthenticatedRequest extends Request {
  user?: {
    uid: string;
    email?: string;
    name?: string;
  };
}

const hasFirebase = Boolean(
  env.FIREBASE_PROJECT_ID &&
  env.FIREBASE_CLIENT_EMAIL &&
  env.FIREBASE_PRIVATE_KEY
);

function getBearerToken(headerValue: string | undefined): string | null {
  if (!headerValue) {
    return null;
  }

  const [scheme, token] = headerValue.split(" ");
  if (scheme !== "Bearer" && scheme !== "bearer") {
    return null;
  }

  return token;
}

export async function requireAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const token = getBearerToken(req.headers.authorization);

    if (!token) {
      res.status(401).json({ message: "Missing or invalid Authorization header" });
      return;
    }

    // Support mock tokens for dev
    if (!hasFirebase || token === "fake-jwt-token" || token.startsWith("mock-")) {
      req.user = {
        uid: token.startsWith("mock-") ? token.replace("mock-", "") : "seeker-1",
        email: "demo@test.com",
        name: "Demo User"
      };
      next();
      return;
    }

    const decoded = await getAdminAuth().verifyIdToken(token);
    req.user = {
      uid: decoded.uid,
      email: decoded.email,
      name: decoded.name
    };

    next();
  } catch (error) {
    res.status(401).json({ message: "Invalid or expired token" });
  }
}
