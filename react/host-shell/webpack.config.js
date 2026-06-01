const HtmlWebpackPlugin = require("html-webpack-plugin");
const { ModuleFederationPlugin } = require("webpack").container;
const webpack = require("webpack");
const path = require("path");

module.exports = {
  entry: "./src/index.js",
  mode: "development",
  devServer: {
    port: parseInt(process.env.DEV_PORT, 10) || 3000,
    hot: true,
    historyApiFallback: true,
  },
  output: { publicPath: "auto" },
  resolve: {
    extensions: [".js", ".jsx"],
    modules: [path.resolve(__dirname, "node_modules"), "node_modules"],
    alias: {
      "@microuis/ui-kit": path.resolve(__dirname, "../packages/ui-kit/src"),
    },
  },
  module: {
    rules: [
      {
        test: /\.jsx?$/,
        loader: "babel-loader",
        exclude: /node_modules/,
        options: { presets: ["@babel/preset-env", "@babel/preset-react"] },
      },
    ],
  },
  plugins: [
    new webpack.DefinePlugin({
      "process.env.REACT_DASHBOARD_URL": JSON.stringify(process.env.REACT_DASHBOARD_URL || "http://localhost:3001/remoteEntry.js"),
      "process.env.REACT_SETTINGS_URL": JSON.stringify(process.env.REACT_SETTINGS_URL || "http://localhost:3002/remoteEntry.js"),
    }),
    new ModuleFederationPlugin({
      name: "hostApp",
      remotes: {
        dashboardApp: `dashboardApp@${process.env.REACT_DASHBOARD_URL || "http://localhost:3001/remoteEntry.js"}`,
        settingsApp: `settingsApp@${process.env.REACT_SETTINGS_URL || "http://localhost:3002/remoteEntry.js"}`,
      },
      shared: {
        react: { singleton: true, requiredVersion: "^18.2.0" },
        "react-dom": { singleton: true, requiredVersion: "^18.2.0" },
        "@microuis/ui-kit": { singleton: true, requiredVersion: false },
      },
    }),
    new HtmlWebpackPlugin({ template: "./public/index.html" }),
  ],
};
