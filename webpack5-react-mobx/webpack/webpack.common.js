const path = require("path");
const HtmlWebpackPlugin = require("html-webpack-plugin");
const CopyWebpackPlugin = require("copy-webpack-plugin");
const SpeedMeasurePlugin = require("speed-measure-webpack-plugin");
const smp = new SpeedMeasurePlugin({
  // 配置选项
  outputFormat: "human", // 人类可读格式
  // outputFormat: 'json',    // JSON 格式
  // outputFormat: 'markdown', // Markdown 格式

  // 是否显示 loader 耗时细节
  loaderTopFiles: 10, // 显示最耗时的 10 个文件
  exclude: {
    // 排除特定 loader
    loaders: ["css-loader", "style-loader"],
    // 排除特定模块
    modules: (name) => name.includes("node_modules"),
  },
  // 是否显示插件耗时
  pluginNames: {
    HtmlWebpackPlugin: "📄 HTML Plugin",
    CopyPlugin: "📁 Copy Plugin",
    MiniCssExtractPlugin: "🎨 CSS Extract",
    ModuleFederationPlugin: "🔗 Module Federation",
  },
   colors: true,
});
module.exports = smp.wrap({
  // 入口文件
  entry: {
    main: "./src/index.js",
  },

  // 输出配置 - 基础配置，具体路径和文件名在 dev/prod 中覆盖
  output: {
    path: path.resolve(__dirname, "../dist"),
    filename: "js/[name].js",
    chunkFilename: "js/[name].chunk.js",
    clean: true,
    publicPath: "http://localhost:3001/", // 远程应用地址
    uniqueName: "remote",
  },

  // 模块解析规则
  module: {
    rules: [
      // JavaScript/JSX 处理 - 支持装饰器
      {
        test: /\.(js|jsx)$/,
        exclude: /node_modules/,
        use: {
          loader: "babel-loader",
          options: {
            cacheDirectory: true, // 启用 Babel 缓存
            cacheCompression: false, // Webpack 5 推荐
          },
        },
      },
      // 样式处理在 dev 和 prod 中分别配置（此处不再定义）
      // Webpack 5 内置资源模块 - 替代 file-loader/url-loader
      {
        test: /\.(png|svg|jpg|jpeg|gif|webp)$/i,
        type: "asset",
        parser: {
          dataUrlCondition: {
            maxSize: 8 * 1024, // 小于 8KB 转为 base64
          },
        },
        generator: {
          filename: "images/[name].[hash:8][ext]",
        },
      },

      {
        test: /\.(woff|woff2|eot|ttf|otf)$/i,
        type: "asset/resource",
        generator: {
          filename: "fonts/[name].[hash:8][ext]",
        },
      },

      // 处理视频、音频等媒体文件
      {
        test: /\.(mp4|webm|ogg|mp3|wav)$/i,
        type: "asset/resource",
        generator: {
          filename: "media/[name].[hash:8][ext]",
        },
      },
    ],
  },

  // 插件配置
  plugins: [
    // 生成 HTML 文件
    new HtmlWebpackPlugin({
      template: "./public/index.html",
      filename: "index.html",
      inject: true,
      favicon: false, // 如果有 favicon 可以配置
    }),

    // 复制静态资源（可选）
    new CopyWebpackPlugin({
      patterns: [
        {
          from: "public",
          to: ".",
          globOptions: {
            ignore: ["**/index.html"], // 忽略 index.html，因为已经由 HtmlWebpackPlugin 处理
          },
        },
      ],
    }),
  ],

  // 解析配置
  resolve: {
    extensions: [".js", ".jsx", ".json", ".less", ".css"],
    alias: {
      "@": path.resolve(__dirname, "../src"),
      "@components": path.resolve(__dirname, "../src/components"),
      "@stores": path.resolve(__dirname, "../src/stores"),
      "@utils": path.resolve(__dirname, "../src/utils"),
      "@styles": path.resolve(__dirname, "../src/styles"),
      "@assets": path.resolve(__dirname, "../src/assets"),
    },
    // Webpack 5 新特性：支持 TypeScript 路径映射（如果使用 TS）
    // tsconfig: path.resolve(__dirname, '../tsconfig.json'),
  },

  // 性能提示
  performance: {
    hints: false, // 在 common 中关闭，在 prod 中单独配置
  },

  // 缓存配置 - Webpack 5 新特性：持久化缓存
  cache: {
    type: "filesystem", // 启用文件系统缓存
    buildDependencies: {
      config: [__filename], // 配置文件变化时失效缓存
    },
    cacheDirectory: path.resolve(__dirname, "../.webpack_cache"),
  },

  // 统计信息配置
  stats: {
    modules: false,
    children: false,
    chunks: false,
    chunkModules: false,
    //  logging: "verbose", // 显示详细日志
    // loggingDebug: ["webpack.cache"], // 只显示缓存相关日志
  },
});
