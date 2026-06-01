const { shareAll, withNativeFederation } = require("@softarc/native-federation/src/config");

module.exports = withNativeFederation({
  name: "mfeSettings",
  exposes: { "./Component": "./src/app/app.ts" },
  shared: shareAll({ singleton: true, strictVersion: true, requiredVersion: "auto", includeSecondaries: true }),
  sharedMappings: ["@microuis/shared-lib"],
  skip: [],
});
