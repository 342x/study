const { merge } = require('webpack-merge');
const common = require('./webpack.common.js');
const MiniCssExtractPlugin = require('mini-css-extract-plugin');
const CssMinimizerPlugin = require('css-minimizer-webpack-plugin');
const TerserPlugin = require('terser-webpack-plugin');
const { BundleAnalyzerPlugin } = require('webpack-bundle-analyzer');
const { ModuleFederationPlugin } = require("webpack").container;
const path = require('path');

module.exports = merge(common, {
  mode: 'production',
  
  // 生产环境 Source Map（可选，不推荐在生产环境开启完整 Source Map）
  devtool: 'source-map', // 或 'hidden-source-map'
  
  // 输出配置
  output: {
    filename: 'js/[name].[contenthash:8].js',
    chunkFilename: 'js/[name].[contenthash:8].chunk.js',
    publicPath: '/',
    assetModuleFilename: 'assets/[hash][ext][query]', // 资源模块输出路径
  },
  
  // 模块规则
  module: {
    rules: [
      // 生产环境使用 MiniCssExtractPlugin 提取 CSS
      {
        test: /\.(css|less)$/,
        use: [
          MiniCssExtractPlugin.loader, // 提取 CSS 到单独文件
          {
            loader: 'css-loader',
            options: {
              modules: {
                auto: true, // 仅对 *.module.* 启用 CSS Modules
                // 生产环境使用短哈希，减小体积
                localIdentName: '[hash:base64:8]',
              },
              importLoaders: 2,
              sourceMap: false, // 生产环境关闭 Source Map
            },
          },
          {
            loader: 'less-loader',
            options: {
              sourceMap: false,
              lessOptions: {
                javascriptEnabled: true,
              },
            },
          },
        ],
      },
    ],
  },
  
  // 插件配置
  plugins: [
    // 提取 CSS 到单独文件
    new MiniCssExtractPlugin({
      filename: 'css/[name].[contenthash:8].css',
      chunkFilename: 'css/[name].[contenthash:8].chunk.css',
      ignoreOrder: true, // 忽略 CSS 引入顺序警告
    }),
    
    // 打包分析工具（可选，通过环境变量控制）
    ...(process.env.ANALYZE ? [new BundleAnalyzerPlugin()] : []),

    new ModuleFederationPlugin({
      name: "remote", 
      library: { type: "window", name: "remote" },
      filename: "remoteEntry.js", 
      exposes: {
        "./Button": path.resolve(__dirname, "../src/Button.jsx"),
      },
      shared: {
        react: {
          singleton: true, 
          requiredVersion: "^19.2.4",
        },
        "react-dom": {
          singleton: true,
          requiredVersion: "^19.2.4",
        },
      },
    }),
  ],
  
  // 优化配置
  optimization: {
    // Webpack 5 新特性：确定性模块 ID，优化长期缓存
    moduleIds: 'deterministic',
    chunkIds: 'deterministic',
    
    // 代码压缩
    minimize: true,
    minimizer: [
      // JS 压缩
      new TerserPlugin({
        parallel: true, // 多进程并行压缩
        terserOptions: {
          compress: {
            drop_console: true, // 移除 console.log
            drop_debugger: true, // 移除 debugger
            pure_funcs: ['console.log'], // 移除 console.log 调用
          },
          output: {
            comments: false, // 移除注释
          },
        },
        extractComments: false, // 不提取注释到单独文件
      }),
      // CSS 压缩
      new CssMinimizerPlugin({
        parallel: true,
        minimizerOptions: {
          preset: [
            'default',
            {
              discardComments: { removeAll: true }, // 移除所有注释
            },
          ],
        },
      }),
    ],
    
    // 代码分割策略
    splitChunks: {
      chunks: 'all',
      maxInitialRequests: 5, // 最大初始请求数
      maxAsyncRequests: 10, // 最大异步请求数
      minSize: 20000, // 最小分割大小 20KB
      maxSize: 244000, // 最大分割大小 244KB
      cacheGroups: {
        // 提取 React 相关库
        react: {
          test: /[\\/]node_modules[\\/](react|react-dom|react-router-dom)[\\/]/,
          name: 'react-vendor',
          priority: 20,
          reuseExistingChunk: true,
          chunks: (chunk) => chunk.name !== 'remote', // 🛑 核心修复：不分割远程入口块
        },
        // 提取 MobX 相关库
        mobx: {
          test: /[\\/]node_modules[\\/](mobx|mobx-react-lite)[\\/]/,
          name: 'mobx-vendor',
          priority: 19,
          reuseExistingChunk: true,
          chunks: (chunk) => chunk.name !== 'remote',
        },
        // 提取其他第三方库
        vendor: {
          test: /[\\/]node_modules[\\/]/,
          name: 'vendors',
          priority: 10,
          reuseExistingChunk: true,
          chunks: (chunk) => chunk.name !== 'remote',
        },
        // 提取公共模块
        common: {
          minChunks: 2,
          name: 'common',
          priority: 5,
          reuseExistingChunk: true,
          chunks: (chunk) => chunk.name !== 'remote',
        },
        // 提取样式文件
        styles: {
          name: 'styles',
          test: /\.(css|less)$/,
          chunks: 'all',
          enforce: true,
          priority: 15,
        },
      },
    },
    
    // 运行时代码单独打包
    runtimeChunk: false, // 🛑 核心修复：生产环境也必须关闭 runtimeChunk，确保 runtime 内联在 remoteEntry.js 中
    
    // 启用副作用优化（Tree Shaking）
    usedExports: true,
    sideEffects: true,
  },
  
  // 性能提示
  performance: {
    hints: 'warning',
    maxAssetSize: 512000, // 500KB
    maxEntrypointSize: 512000,
    assetFilter: (assetFilename) => {
      // 只检查 JS 和 CSS 文件
      return /\.(js|css)$/.test(assetFilename);
    },
  },
  
  // 生产环境统计信息
  stats: {
    modules: false,
    children: false,
    chunks: false,
    chunkModules: false,
    assets: true,
    warnings: true,
    errors: true,
  },
});
