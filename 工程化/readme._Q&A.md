1. webpack5 的主要升级点有哪些?
   - 性能维度
   1. 持久化缓存（Persistent Caching）
      - 首次构建后将模块、chunk 等信息序列化缓存
      - 后续构建仅处理变更部分，大幅提升二次构建速度
      - 配置策略：
        • 开发环境：cache: { type: 'memory' }，读取速度快
        • 生产/CI：cache: { type: 'filesystem', compression: 'gzip' }，持久化复用
        • 配合 buildDependencies 精确控制缓存失效条件
   2. 长期缓存优化（Long-term Caching）
      - 默认使用 deterministic 算法生成 module.id 和 chunk.id
      - 避免新增/删除模块导致所有 chunk 的 contenthash 变化
      - 配置策略：
        • 开发环境：moduleIds: 'named'，便于调试定位
        • 生产环境：moduleIds: 'deterministic'，体积小且稳定
   3. 移除 Node.js Polyfills
      - 不再自动注入 Node.js 核心模块的 polyfills
      - 减少 bundle 体积，由开发者按需引入
   - 能力维度
   4. 内置 Asset Modules
      - 替代 file-loader、url-loader、raw-loader
      - 提供 asset/resource、asset/inline、asset/source、asset（自动选择）四种类型
      - 简化资源配置，减少依赖
   5. 模块联邦（Module Federation）
      - 微前端架构的核心能力
      - 运行时共享模块，允许独立部署的应用间按需加载
      - 避免重复打包公共依赖，实现应用级代码复用
   6. 自动清理输出目录
      - output.clean: true，构建前自动清空 dist 目录
      - 替代 clean-webpack-plugin
   - 优化维度
   7. Tree Shaking 增强
      - 嵌套 tree shaking：删除模块内部未使用的导出
      - CommonJS 增强：能分析对象字面量形式的 exports 中未使用的属性
      - 实现机制：通过 optimization.usedExports 标记被使用的导出
      - 局限性：动态 require、条件导出、属性计算访问等运行时场景仍无法处理
      - 配合 package.json 的 sideEffects: false 实现更激进的删除
   8. 顶层 await（Top Level Await）
      - 实验性特性，需配置 experiments.topLevelAwait: true
      - 允许模块顶层直接使用 await，模块会隐式变为异步加载
   9. splitChunks 优化
      - 默认配置更合理，自动分割第三方库和公共模块
      - 改进的缓存组策略，减少重复打包
2. 与webpack类似的工具还有哪些?区别?
3. 说说如何借助webpack来优化前端性能?
   - *第一层是构建速度优化，核心是持久化缓存、减少解析范围、多线程构建... 第二层是代码体积优化，核心是 Tree Shaking、代码压缩、分包策略...第三层是运行时性能优化，核心是懒加载、预加载、长期缓存策略***
   - 构建速度（用 speed-measure-webpack-plugin 分析各个 loader 和 plugin 的耗时，定位瓶颈）：
     1. 持久化缓存（Webpack 5 核心特性）
        生产环境配置 cache: { type: 'filesystem', compression: 'gzip' }
        设置 buildDependencies: { config: [__filename] } 确保配置文件变更时缓存失效
        控制 maxMemoryGenerations 避免内存溢出
     2. 减少构建范围
           loader 配置 include: path.resolve(__dirname, 'src')，只编译源码
           resolve.extensions 精简到常用扩展名，减少查找次数
           resolve.alias 简化路径解析
     3. 多线程构建
           针对 babel-loader 这类耗时 loader，使用 thread-loader 开启多线程
           根据 CPU 核心数动态设置线程数
     4. 开发环境优化
           devtool: 'eval-cheap-module-source-map' 保证快速构建
           stats: 'minimal' 减少控制台输出
    - 代码体积优化（ webpack-bundle-analyzer 分析产物构成，找出体积大的模块）
      1. Tree Shaking
         配置 optimization.usedExports: true
         在 package.json 中设置 "sideEffects": false，标记无副作用文件
         特别注意：Babel 配置中 modules: false，保留 ES6 模块语法
      2. 代码压缩
         JS 压缩用 TerserPlugin，生产环境配置 drop_console: true 删除日志
         CSS 压缩用 CssMinimizerPlugin，删除无用样式和注释
         开启 parallel: true 多线程压缩
      3. 代码分割
         splitChunks.chunks: 'all' 对所有 chunk 分割
         第三方库单独打包到 vendors，公共模块提取到 common
         runtimeChunk: 'single' 将 runtime 代码单独提取，便于长期缓存
      4. 外部依赖排除 对于 React、Vue 等稳定库，使用 CDN + externals 配置，不打包到 bundle
4. 说说webpack proxy工作原埋?为什么能解决跨域?
   - 跨域的本质是浏览器的安全策略——同源策略。Webpack Proxy 能解决跨域，核心原理是：**服务端之间的请求不受同源策略限制**。浏览器请求本地开发服务器，开发服务器作为 Node.js 服务端，向目标 API 发起请求，拿到响应后再返回给浏览器，整个过程浏览器只与同源的开发服务器通信。
   - 流程： 浏览器发送请求->webpack对请求进行拦截（根据配置对匹配的规则进行拦截）->修改请求头->转发请求->拿到结果->返回给浏览器
   - 核心： 通过http-proxy-middleWare来实现的,基于`Node.js 的 http.request()`，内部对请求进行拦截，修改请求头，发送请求。 
   - 使用： 需要在proxy中配置路由，是否需要重写路由，同时设置changeOrigin:true
   - 可能会不生效的原因： 未开启changeOrigin,路由规则不对,HTTPS 证书问题：需要配置 secure: false
   - 和其他几种方式的对比： 这种方式比较方便在开发环境中进行使用，不用进行后段的配置，但是缺点是不稳定，不能够做ssl、负载均衡等处理，服务端还是要通过nginx cors 这些来配置
   - changeOrigin 本质上修改了 HTTP 请求头的 Host 字段。有些 API 服务器会校验 Host 是否匹配自己的域名，如果不匹配会返回 403 或 404。设置 changeOrigin: true 后，代理服务器会把 Host 改成目标服务器的域名，绕过这个校验。
5. 说说webpack的热更新是如何做到的?原埋是什么?
Webpack 热更新分为六个阶段：
   1. 启动阶段：webpack-dev-server 启动后，向 bundle 中注入 HMR Runtime 代码，
      并建立浏览器与服务器的 WebSocket 连接
   2. 监听阶段：通过 chokidar 监听文件系统，检测到文件变化时触发重新编译
   3. 编译阶段：webpack 进行增量编译，只重新编译变化的模块（通过依赖图分析，
      基于 moduleId 定位），生成两个文件：
      - [chunkname].[hash].hot-update.json：更新清单
      - [chunkname].[hash].hot-update.js：更新代码
   4. 推送通知：服务端通过 WebSocket 推送消息：
      - 先推送 { type: "hash", data: 新hash }
      - 再推送 { type: "ok" }，表示编译完成
   5. 请求更新：浏览器收到 ok 消息后，通过 JSONP 或 fetch 请求更新文件
   6. 模块替换：HMR Runtime 找到过期模块，从 __webpack_module_cache__ 
      中删除缓存，执行 module.hot.accept 回调，完成替换；
      如果模块没有 accept 回调，则降级为页面刷新
    *React 项目可通过 React Refresh 自动保持组件状态。与普通刷新的最大区别是：热更新保留了页面上下文和组件状态，只替换变化的代码块*
1. 说说webpack的构建流程?
2. 说说你对webpack的理解?解决了什么问题?
3.  webpack loader和 plugin 实现原埋
4.  如何提高webpack的构建速度?
5.  说说 webpack-dev-server 的原埋
6.  你对 babel 了解吗，能不能说说几个 stage 代表什么意思?
7.  webpack的module、bundle、chunk分别指的是什么?
8.  说说你对前端工程化的理解
9.  说说你对 SSG 的理解
10. 聊聊 vite 和webpack 的区别
11. 如何提高webpack的打包速度
12. 如何用webpack来优化前端性能
13. webpack的Loader和Plugin的不同