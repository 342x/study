1. webpack5 的主要升级点有哪些?
   1. 文件系统的持久化保存，会把文件缓存和编译的结果序列化的缓存到磁盘中，在二次构建的时候会进行判断哪些是可以使用缓存的，提高构建效率。
      - 如何判断是否使用缓存： 
        1. 根据配置文件来判断是否配置文件是否变更，同时对文件的依赖及内部的文件进行判断，当文件发生变更的时候不在使用缓存（依赖的是文件的HASH）。如果只是增加了未使用的文件，或者增加了一些输出，那么依然是可以使用的
    2. 内置了一些方法 `assetsModule ` 替代了原有的`url-loader`、`file-loader`等
    3. 长期的缓存优化，通过chunkId、模块ID、和导出ID的算法
    4. 模块联邦：实现了微前端的模块共享，允许多个独立的构建在运行的时候动态共享，解决了多应用间公共依赖的重复打包问题
    5. 自动清理输出目录，只需要在`output`中设置`clean:true`，即可每次构建清理`dist`目录,不在依赖其他的插件
    6. `tree-shaking`的增强，对嵌套的模块和` export * `语法进行了优化。配合` package.json` 中的 `sideEffects` 属性，可以更安全地删除无用代码，减小产物体积。
    7. 支持顶层的`await`，允许在模块的最顶层直接使用 `await` 关键字，而无需将代码包裹在 `async` 函数中。这使得依赖异步初始化资源的模块编写更加直观。
        ```js
        module.exports = {
           experiments: {
             topLevelAwait: true, // 需要开启实验特性
           },
         };
        ```
2. 说下vite的原理
3. 与webpack类似的工具还有哪些?区别?
4. 说说如何借助webpack来优化前端性能?
   1. 构建性能优化：
      1. 持久化缓存
      2. 预编译（dll）
      3. 多进程，多实例构建： thread-loader
      4. 并行构建：webpack-parallel-uglify-plugin
   2. 产物性能优化
      1. 代码分割： `splitChunks`,提取第三方库，公共库，样式等，运行时单独打包:runtimeChunk:{name:runtime}
      2. 懒加载
      3. tree-shaking 摇树优化
        ```js
        // webpack.config.js
         module.exports = {
           mode: 'production',  // 生产模式自动启用
           optimization: {
             usedExports: true,      // 标记未使用的导出
             minimize: true,         // 压缩代码
             sideEffects: false,     // 标记无副作用模块
           },
         };
         // package.json
         {
           "name": "my-project",
           "sideEffects": false,  
           "sideEffects": ["*.css", "*.less", "src/polyfill.js"]
         }
        ```
      4. 压缩优化 `JS `使用`TersePlugin `, `css`使用`minnimizer-webpackplugin`
      5. 图片资源的优化 对小图进行base64的处理，大图 ` image-webpack-loader`
      6. 字体优化、长期缓存优化
        ```js
          optimization: {
             moduleIds: 'deterministic',  // 稳定的模块 ID
             chunkIds: 'deterministic',   // 稳定的 chunk ID
           },
        ```
      7. 预加载和预获取
      ```js
      // 使用魔法注释
      import(/* webpackPrefetch: true */ './module.js');  // 空闲时加载
      import(/* webpackPreload: true */ './critical.js'); // 立即预加载
      // 配置
      module.exports = {
        plugins: [
          new HtmlWebpackPlugin({
            prefetch: ['vendors.js'],
          }),
        ],
      };
      ```
    8. 作用域提升（Scope Hoisting） 
    9. 外部扩展（Externals）
    ```js
    module.exports = {
     externals: {
       react: 'React',
       'react-dom': 'ReactDOM',
       lodash: '_',
     },
   };
    ```
  3. 分析工具
     1. Webpack Bundle Analyzer
     2. Speed Measure Plugin
     3. Webpack Dashboard
5. 说说webpack proxy工作原埋?为什么能解决跨域?
   - webpack 的proxy的就是把浏览器所发送的请求进行拦截，然后通过webpack的中间件（http-proxy-middleware）进行拦截处理，修改请求头，转发到服务器
   ```
       Proxy 工作原理
    拦截请求：DevServer 拦截匹配的请求

    修改请求：改变 Host、Origin 等头信息

    转发请求：服务器端发送请求到目标

    返回响应：将响应返回给浏览器

    解决跨域的核心
    同源策略只存在于浏览器

    服务器端请求不受同源策略限制

    代理充当中间人，让浏览器请求同源地址
   ```
6. 说说webpack的热更新是如何做到的?原埋是什么?
7. 说说webpack的构建流程?
8. 说说你对webpack的理解?解决了什么问题?
9.  webpack loader和 plugin 实现原埋
10. 如何提高webpack的构建速度?
11. 说说 webpack-dev-server 的原埋
12. 你对 babel 了解吗，能不能说说几个 stage 代表什么意思?
13. webpack的module、bundle、chunk分别指的是什么?
14. 说说你对前端工程化的理解
15. 说说你对 SSG 的理解
16. 聊聊 vite 和webpack 的区别
17. 如何提高webpack的打包速度
18. 如何用webpack来优化前端性能
19. webpack的Loader和Plugin的不同