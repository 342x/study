const path = require("path");
const HtmlWebpackPlugin = require("html-webpack-plugin");
const { ModuleFederationPlugin } = require("webpack").container;

module.exports = (env, argv) => {
  const isProd = argv.mode === "production";

  return {
    mode: isProd ? "production" : "development",
    entry: path.resolve(__dirname, "src/index.js"),
    output: {
      publicPath: "auto",
      clean: true
    },
    devServer: {
      port: 3002,
      headers: {
        "Access-Control-Allow-Origin": "*"
      }
    },
    plugins: [
      new ModuleFederationPlugin({
        name: "vueRemote",
        filename: "remoteEntry.js",
        exposes: {
          "./mount": "./src/mount.js"
        },
        shared: {
          vue: { singleton: true, requiredVersion: false, eager: true },
          pinia: { singleton: true, requiredVersion: false, eager: true },
          "@mf/shared": { singleton: true, requiredVersion: false, eager: true }
        }
      }),
      new HtmlWebpackPlugin({
        template: path.resolve(__dirname, "public/index.html")
      })
    ]
  };
};
