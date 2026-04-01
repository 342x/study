
面试将围绕**JavaScript 底层原理、主流框架 (React/Vue) 源码级理解、前端工程化、性能优化、网络安全以及复杂场景设计**等核心维度展开。

#### 一、 JavaScript 核心与进阶
1.  **原型与继承**：解释 JavaScript 的原型链。如何实现一个完美的继承？`class` 的 `extends` 底层是如何工作的？
2.  **异步编程**：详述浏览器的事件循环机制（Event Loop）。宏任务 (macrotask) 和微任务 (microtask) 有哪些？请分析以下代码的输出顺序：
    ```javascript
    console.log(‘1’);
    setTimeout(function() { console.log(‘2’); }, 0);
    new Promise(function(resolve) {
        console.log(‘3’);
        resolve();
    }).then(function() { console.log(‘4’); });
    console.log(‘5’);
    ```
3.  **手写代码**：
    *   实现一个 `Promise.all` 或带有并发限制的 `Promise` 调度器 。
    *   实现一个深拷贝函数，需要考虑循环引用、Map、Set、Symbol 等特殊类型 。
    *   实现防抖 (debounce) 和节流 (throttle) 函数，并说明它们的使用场景 。
4.  **作用域与闭包**：什么是闭包？它的实际应用场景有哪些？闭包可能导致什么问题，如何解决？

#### 二、 框架原理 (React/Vue 二选一或对比)
1.  **生命周期**：React 16+ 或 Vue 2/3 的生命周期有哪些变化？为什么废弃/新增了某些生命周期？（如 React 的 `componentWillReceiveProps` 被废弃的原因）
2.  **数据不可变与响应式**：
    *   **React**: `setState` 是同步还是异步？为什么？如何获取更新后的值？
    *   **Vue**: Vue 2 和 Vue 3 的响应式原理分别是什么？（`Object.defineProperty` vs `Proxy`）各有何优缺点？
3.  **渲染与优化**：
    *   解释 React 的 Fiber 架构或 Vue 的虚拟 DOM Diff 算法 。
    *   `key` 的作用是什么？使用数组索引 (index) 作为 `key` 可能带来什么问题？
    *   React.memo, useMemo, useCallback 或 Vue 的 computed 是如何优化性能的？
4.  **状态管理**：Redux 或 Vuex 的工作原理是什么？如何实现异步操作？你如何看待现代状态管理工具（如 Pinia, Recoil, Zustand）的演进？

#### 三、 工程化与项目架构
1.  **构建工具**：Webpack 的构建流程是怎样的？Loader 和 Plugin 的区别是什么？如何编写一个简单的 Plugin？
2.  **打包优化**：你如何配置 Webpack 或 Vite 来优化打包速度和产物体积？（如 Code Splitting, Tree Shaking, 持久化缓存等）
3.  **模块化**：CommonJS 和 ES Module 的区别是什么？它们是如何解决循环引用的？
4.  **TypeScript**：TypeScript 给项目带来了什么好处？你如何使用 TS 来提升代码的健壮性？请解释 `interface` 与 `type` 的区别，以及 `any` 和 `unknown` 的区别 。

#### 四、 浏览器、性能与安全
1.  **渲染机制**：从输入 URL 到页面渲染完成，整个过程发生了什么？ 什么是重排 (Reflow) 和重绘 (Repaint)？如何避免？
2.  **性能指标**：你通常关注哪些前端性能指标（如 FCP, LCP, TTI）？如何测量和优化它们？
3.  **缓存策略**：详细说明浏览器的缓存机制（强制缓存、协商缓存）。如何利用 HTTP 头信息控制缓存？
4.  **前端安全**：什么是 XSS 和 CSRF 攻击？它们的原理是什么？如何有效防御？

#### 五、 复杂场景设计题
1.  **组件设计**：设计一个支持海量数据（如10万条）且性能流畅的虚拟列表 (Virtual List) 组件，需要考虑动态高度的情况，请描述你的实现思路 。
2.  **架构设计**：如果一个大型项目需要从单体应用迁移到微前端架构，你会如何设计技术方案？需要考虑哪些核心问题（如应用隔离、通信、公共依赖加载等）？
3.  **项目复盘**：请分享一个你过去项目中遇到的最棘手的技术难题，你是如何分析、解决并最终落地的？请用 STAR 法则（Situation-Task-Action-Result）清晰地描述 。

### 💡 面试准备建议
*   **深度优先**：对于上述题目，不要只背答案，要深入理解其背后的设计思想和适用边界 。
*   **项目为王**：将你的项目经验与上述知识点紧密结合。例如，在描述性能优化时，要能说出具体的优化手段（如路由懒加载、图片压缩）带来了怎样的量化收益（如首屏加载时间从3s降到1.5s）。
*   **关注趋势**：对前沿技术（如 Vite、Rust 工具链、Serverless、AI 在前端的应用）保持关注，能体现你的技术热情和学习能力 。

