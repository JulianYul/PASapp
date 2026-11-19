import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
import { fileURLToPath } from "node:url";
import { after, before, test } from "node:test";
import { deleteApp, initializeApp } from "firebase/app";
import {
  connectAuthEmulator,
  createUserWithEmailAndPassword,
  deleteUser,
  getAuth,
} from "firebase/auth";
import { doc, getDoc, setDoc } from "firebase/firestore";
import {
  assertFails,
  initializeTestEnvironment,
} from "@firebase/rules-unit-testing";

const projectId = "demo-pasapp";
const authEmulatorUrl = "http://127.0.0.1:9099";
const firestoreHost = "127.0.0.1";
const firestorePort = 8080;
const rulesPath = fileURLToPath(new URL("../firestore.rules", import.meta.url));

let testEnvironment;
let auth;
let authApp;
let authUser;

before(async () => {
  if (process.env.GCLOUD_PROJECT && process.env.GCLOUD_PROJECT !== projectId) {
    throw new Error(`Rules tests refuse non-emulator project ${process.env.GCLOUD_PROJECT}.`);
  }

  const rules = readFileSync(rulesPath, "utf8");
  testEnvironment = await initializeTestEnvironment({
    projectId,
    firestore: { host: firestoreHost, port: firestorePort, rules },
  });

  authApp = initializeApp(
    {
      apiKey: "demo-api-key",
      authDomain: "demo-pasapp.firebaseapp.com",
      appId: "1:000000000000:web:rules-test",
      projectId,
    },
    `pasapp-rules-test-${randomUUID()}`,
  );
  auth = getAuth(authApp);
  connectAuthEmulator(auth, authEmulatorUrl, { disableWarnings: true });

  const credential = await createUserWithEmailAndPassword(
    auth,
    `rules-${randomUUID()}@example.test`,
    "LocalOnlyTestPassword123!",
  );
  authUser = credential.user;
});

after(async () => {
  if (authUser) {
    await deleteUser(authUser).catch(() => undefined);
  }
  await testEnvironment?.cleanup();
  if (authApp) {
    await deleteApp(authApp);
  }
});

test("anonymous users cannot read Firestore documents", async () => {
  const db = testEnvironment.unauthenticatedContext().firestore();
  await assertFails(getDoc(doc(db, "rules-test", "anonymous-read")));
});

test("anonymous users cannot write Firestore documents", async () => {
  const db = testEnvironment.unauthenticatedContext().firestore();
  await assertFails(
    setDoc(doc(db, "rules-test", "anonymous-write"), { localTest: true }),
  );
});

test("authenticated users cannot read Firestore documents", async () => {
  assert.ok(authUser, "Authentication emulator did not create a local test user.");
  const db = testEnvironment.authenticatedContext(authUser.uid).firestore();
  await assertFails(getDoc(doc(db, "rules-test", "authenticated-read")));
});

test("authenticated users cannot write Firestore documents", async () => {
  assert.ok(authUser, "Authentication emulator did not create a local test user.");
  const db = testEnvironment.authenticatedContext(authUser.uid).firestore();
  await assertFails(
    setDoc(doc(db, "rules-test", "authenticated-write"), { localTest: true }),
  );
});
