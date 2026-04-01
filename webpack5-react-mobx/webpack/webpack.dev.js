const { merge } = require("webpack-merge");
const common = require("./webpack.common.js");
const path = require("path");
const { ModuleFederationPlugin } = require("webpack").container;

module.exports = merge(common, {
  mode: "development",
  devtool: "eval-cheap-module-source-map",

  module: {
    rules: [
      {
        test: /\.(css|less)$/,
        use: [
          "style-loader",
          {
            loader: "css-loader",
            options: {
              modules: {
                auto: true,
                localIdentName: "[path][name]__[local]--[hash:base64:5]",
              },
              sourceMap: true,
            },
          },
          {
            loader: "less-loader",
            options: {
              sourceMap: true,
              lessOptions: {
                javascriptEnabled: true,
              },
            },
          },
        ],
      },
    ],
  },

  devServer: {
    static: {
      directory: path.join(__dirname, "../public"),
    },
    port: 3001,
    hot: true,
    open: true,
    historyApiFallback: true,
    headers: {
      'Access-Control-Allow-Origin': '*',  // ✅ 必须配置
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, PATCH, OPTIONS',
      'Access-Control-Allow-Headers': 'X-Requested-With, content-type, Authorization',
    },
    compress: true,
    client: {
      overlay: {
        errors: true,
        warnings: false,
      },
      progress: true,
    },
    // 暂时注释掉 proxy 避免干扰
    // proxy: [
    //   {
    //     context: ["/api"],
    //     target: "http://localhost:8080",
    //     changeOrigin: true,
    //     pathRewrite: { "^/api": "" },
    //   },
    // ],
  },

  optimization: {
    moduleIds: "named",
    chunkIds: "named",
    minimize: false,
    // 开启代码分割，但通过更加细致的配置
    splitChunks: {
      chunks: "all",
      cacheGroups: {
        // 🛑 核心修复：显式排除 remoteEntry 这个块，让它保持完整
        defaultVendors: {
          test: /[\\/]node_modules[\\/]/,
          name: "vendors",
          priority: -10,
          reuseExistingChunk: true,
          chunks: (chunk) => chunk.name !== 'remote', // 不分割远程入口块
        },
      },
    },
  },

  plugins: [
    new ModuleFederationPlugin({
      name: "remote", 
      // 🛑 关键：显式指定导出方式，确保即便代码被分割，变量也能挂载到全局
      library: { type: "window", name: "remote" },
      filename: "remoteEntry.js", 
      exposes: {
        "./Button": path.resolve(__dirname, "../src/Button.jsx"),
      },
      shared: {
        react: {
          singleton: true, // 单例模式，确保只有一个 React 实例
          requiredVersion: "^19.2.4",
        },
        "react-dom": {
          singleton: true,
          requiredVersion: "^19.2.4",
        },
      },
    }),
  ],
  performance: { 
    hints: false,
  },
  cache: {
    type: "filesystem",
    buildDependencies: {
      config: [__filename],
    },
  },
});
