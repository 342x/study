const path = require("path");
const HtmlWebpackPlugin = require("html-webpack-plugin");
const { ModuleFederationPlugin } = require("webpack").container;

module.exports = (env, argv) => {
  const isProd = argv.mode === "production";

  return {
    mode: isProd ? "production" : "development",
    entry: path.resolve(__dirname, "src/index.jsx"),
    output: {
      publicPath: "auto",
      clean: true
    },
    resolve: {
      extensions: [".js", ".jsx"]
    },
    module: {
      rules: [
        {
          test: /\.(js|jsx)$/,
          exclude: /node_modules/,
          use: {
            loader: "babel-loader",
            options: {
              presets: [
                ["@babel/preset-env", { targets: "defaults" }],
                ["@babel/preset-react", { runtime: "automatic" }]
              ]
            }
          }
        }
      ]
    },
    devServer: {
      port: 3001,
      headers: {
        "Access-Control-Allow-Origin": "*"
      }
    },
    plugins: [
      new ModuleFederationPlugin({
        name: "remote",
        filename: "remoteEntry.js",
        exposes: {
          "./RemotePanel": "./src/RemotePanel.jsx"
        },
        shared: {
          react: { singleton: true, requiredVersion: false, eager: true },
          "react-dom": { singleton: true, requiredVersion: false, eager: true },
          mobx: { singleton: true, requiredVersion: false, eager: true },
          "mobx-react-lite": { singleton: true, requiredVersion: false, eager: true },
          "@mf/shared": { singleton: true, requiredVersion: false, eager: true }
        }
      }),
      new HtmlWebpackPlugin({
        template: path.resolve(__dirname, "public/index.html")
      })
    ]
  };
};
