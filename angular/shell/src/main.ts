(window as any).ngDevMode = true;

import { initFederation } from "@softarc/native-federation-runtime";
import { environment } from "./environments/environment";

initFederation(environment.federation)
  .then(() => import("./bootstrap"))
  .catch((err) => console.error("Federation init failed:", err));
