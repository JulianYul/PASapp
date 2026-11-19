import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { getFirebaseServices } from "./firebase/client";
import App from "./App";
import "./i18n/config";
import "./styles/tokens.css";

// Fail closed before rendering if emulator/production configuration is missing or mismatched.
getFirebaseServices();

const rootElement = document.getElementById("root");
if (!rootElement) {
  throw new Error("Missing #root application element.");
}

createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
