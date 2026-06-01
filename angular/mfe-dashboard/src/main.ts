import { initFederation } from "@softarc/native-federation-runtime";
initFederation().then(() => import("./bootstrap")).catch((err) => console.error(err));
