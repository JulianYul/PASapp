import { getApp, getApps, initializeApp } from "firebase/app";
import { connectAuthEmulator, getAuth } from "firebase/auth";
import { connectFirestoreEmulator, getFirestore } from "firebase/firestore";

const env = import.meta.env;

function required(name: keyof ImportMetaEnv): string {
  const value = env[name];
  if (typeof value !== "string" || value.trim() === "") {
    throw new Error(`Firebase configuration is incomplete: ${name} is required.`);
  }
  return value.trim();
}

function resolveTarget(): "emulator" | "production" {
  const target = required("VITE_FIREBASE_TARGET");
  const expectedTarget = env.DEV ? "emulator" : "production";

  if (target !== expectedTarget) {
    throw new Error(
      `Firebase target mismatch: Vite ${env.MODE} mode requires ${expectedTarget}.`,
    );
  }

  return target;
}

export function getFirebaseServices() {
  const target = resolveTarget();
  const projectId = required("VITE_FIREBASE_PROJECT_ID");

  if (target === "emulator") {
    const authEmulatorUrl = required("VITE_FIREBASE_AUTH_EMULATOR_URL");
    const firestoreHost = required("VITE_FIRESTORE_EMULATOR_HOST");
    const firestorePort = required("VITE_FIRESTORE_EMULATOR_PORT");

    if (
      projectId !== "demo-pasapp" ||
      authEmulatorUrl !== "http://127.0.0.1:9099" ||
      firestoreHost !== "127.0.0.1" ||
      firestorePort !== "8080"
    ) {
      throw new Error(
        "Development is locked to demo-pasapp and the local Auth/Firestore emulators (127.0.0.1:9099 and 127.0.0.1:8080).",
      );
    }
  } else if (projectId !== "pasapp-7f3c91") {
    throw new Error("Production mode requires the PASapp Firebase project ID.");
  }

  const options = {
    apiKey: required("VITE_FIREBASE_API_KEY"),
    authDomain: required("VITE_FIREBASE_AUTH_DOMAIN"),
    appId: required("VITE_FIREBASE_APP_ID"),
    projectId,
  };
  const app = getApps().length > 0 ? getApp() : initializeApp(options);
  const auth = getAuth(app);
  const firestore = getFirestore(app);

  if (target === "emulator") {
    connectAuthEmulator(auth, "http://127.0.0.1:9099", {
      disableWarnings: true,
    });
    connectFirestoreEmulator(firestore, "127.0.0.1", 8080);
  }

  return { app, auth, firestore };
}
