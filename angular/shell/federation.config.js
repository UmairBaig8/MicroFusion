const { withNativeFederation } = require("@softarc/native-federation/src/config");
const { share, shareAll } = require("@softarc/native-federation/src/config");

module.exports = withNativeFederation({
  name: "shell",

  shared: shareAll({
    singleton: true,
    strictVersion: true,
    requiredVersion: "auto",
    includeSecondaries: true,
  }),

  sharedMappings: ["@microuis/shared-lib"],

  skip: [],
});
