import admin from "firebase-admin";
import { env } from "../config/env.js";

function hasFirebaseCredentials(): boolean {
  return Boolean(
    env.FIREBASE_PROJECT_ID &&
      env.FIREBASE_CLIENT_EMAIL &&
      env.FIREBASE_PRIVATE_KEY
  );
}

export function getAdminAuth(): admin.auth.Auth {
  if (!hasFirebaseCredentials()) {
    throw new Error(
      "Firebase Admin credentials are missing. Set FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, and FIREBASE_PRIVATE_KEY in backend/.env."
    );
  }

  const projectId = env.FIREBASE_PROJECT_ID!;
  const clientEmail = env.FIREBASE_CLIENT_EMAIL!;
  const privateKey = env.FIREBASE_PRIVATE_KEY!.replace(/\\n/g, "\n");

  if (!admin.apps.length) {
    admin.initializeApp({
      credential: admin.credential.cert({
        projectId,
        clientEmail,
        privateKey
      })
    });
  }

  return admin.auth();
}
