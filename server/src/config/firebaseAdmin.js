import { initializeApp, getApps } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { env } from "./env.js";

if (!getApps().length) {
  initializeApp({
    projectId: env.firebaseProjectId,
  });
}

export const verifyFirebaseIdToken = async (idToken) => {
  return getAuth().verifyIdToken(idToken);
};
