1. 简述js中map和forEach的区别

| 特性 | `map()` | `forEach()` |
|------|---------|-------------|
| 返回值 | 返回**新数组** | 返回`undefined` |
| 链式调用 | 可链式调用 | 不可链式调用 |
| 用途 | 转换数组元素 | 遍历数组执行操作 |
| 是否改变原数组 | 不改变（除非回调函数内修改） | 不改变（除非回调函数内修改） |
| 性能 | 稍慢（需创建新数组） | 稍快 |

2. 解释下js中this是如何工作的 
- `this`是`JS`中的关键字它在函数执行时绑定，指向当前执行上下文的对象。简单来说，`this`指向调用函数的对象。
- 绑定原则：
    1. 默认绑定：当函数独立调用时（非严格模式），this指向全局对象（浏览器中的window，Node.js中的global）。
    ```js
    function showThis() {
        console.log(this);
    }
    showThis(); // 浏览器中: window，严格模式: undefined
    // 示例
    var name = '全局名称';
    function greet() {
        console.log(`你好，${this.name}`);
    }
    greet(); // 你好，全局名称
    ```
    严格模式下的表现：
    ```js
    'use strict';
        function showThis() {
        console.log(this);
        }

        showThis(); // undefined
    ```
    2. 隐式绑定
    ```js
        const person = {
    name: '张三',
    greet: function() {
        console.log(`你好，我是${this.name}`);
    }
    };

        person.greet(); // 你好，我是张三
    ```
    3. 显示绑定 通过 `call`、`apply`、`bind`关键字绑定
    4. new 绑定 使用new关键字调用构造函数时，this指向新创建的对象。
    5. 箭头函数中的`this`: 头函数没有自己的this，它继承定义时外层作用域的`this`。
**绑定的优先级**
   ``` 
   new绑定 > 显式绑定 > 隐式绑定 > 默认绑定
   ```
3. 简述下异步线程，事件循环机制，宏任务和微任务
- JS异步："JS的异步不是通过多线程实现的。JS本身是单线程的，它的异步能力依赖于运行环境提供的事件循环机制。 简单来说：同步代码在主线程直接执行；遇到setTimeout、fetch等异步API时，交给环境处理；任务完成后，回调进入任务队列；当主线程空闲时，事件循环从任务队列取出回调执行。 任务队列分为宏任务和微任务：每轮事件循环先执行一个宏任务，然后执行所有微任务。微任务包括Promise.then、async/await后面的代码等，优先级更高。这就是JS实现异步但不阻塞的核心机制。
-  EventLoop(事件循环机制)：事件循环是 JavaScript 实现异步编程的核心机制，它负责协调执行同步代码、处理异步回调、管理任务队列，让单线程的 JavaScript 能够非阻塞地处理并发操作
**事件循环从执行整体script代码开始，具体流程如下：**
```js
1️⃣ **首次执行**：浏览器执行`<script>`这个宏任务，开始第一轮事件循环。
2️⃣ **执行同步代码**：主线程执行调用栈中的同步任务（console.log、函数调用等）。
3️⃣ **处理异步API**：
   - 遇到`setTimeout`等宏任务API，交给Web API处理，计时完成后回调进入**宏任务队列**
   - 遇到`Promise.then`等微任务API，直接进入**微任务队列**
4️⃣ **执行微任务**：同步代码执行完，调用栈清空后，立即执行**所有**微任务。注意：微任务执行中产生的新微任务也会在本轮执行完。
5️⃣ **渲染机会**：浏览器可能执行UI渲染（在微任务之后，下一个宏任务之前）。
6️⃣ **下一轮循环**：从宏任务队列取出**一个**任务执行，重复步骤2-5。
```
- 宏任务和微任务
任务分类
| 类型	| 包含	| 执行时机 |
|------|---------|-------------|
| 宏任务 (MacroTask)	| script整体、setTimeout、setInterval、setImmediate(Node)、I/O、UI渲染	| 每个事件循环执行一个
| 微任务 (MicroTask)	Promise.then/catch/finally、async/await、MutationObserver、queueMicrotask、process.nextTick(Node) |	当前宏任务执行完后，执行所有微任务

4. js中阻止事件冒泡的方法
stopPropagation() 
stopImmediatePropagation()会暂停同一元素上的其它同类型的监听
传统事件处理中的返回 false 通过判断元素
5. js中阻止默认事件的方法
 preventDefault() 方法
在事件处理函数中返回 false
```js
// 传统方式（仅限 on-event 属性）
<a href="https://example.com" onclick="return false;">不会跳转</a>

<form onsubmit="return false;">不会提交</form>

// 或者
element.onclick = function() {
  console.log('点击');
  return false; // 相当于同时调用 preventDefault() 和 stopPropagation()
};
```

| 需求 | 方法 | 代码示例 |
|------|------|---------|
| 阻止冒泡 | `stopPropagation()` | `e.stopPropagation()` |
| 阻止默认事件 | `preventDefault()` | `e.preventDefault()` |
| 阻止冒泡 + 后续监听器 | `stopImmediatePropagation()` | `e.stopImmediatePropagation()` |
| 同时阻止冒泡和默认 | 组合使用 | `e.preventDefault(); e.stopPropagation();` |
| 传统方式 | `return false` | `onclick="return false"` |

6. js怎样判断Array和Obejct? 
```js 
     Array.isArray()  
     arr instanceof Array 
     arr.constructor === Array
     Object.prototype.toString.call(arr) // [Object Array] 数组 【 Object Object】
     arr.__proto__ == Array.prototype
```
7. 简述js盒模型
-  每个HTML元素都可以看作一个矩形盒子，由内容(content)、内边距(padding)、边框(border)、外边距(margin)组成。
-  W3C标准盒模型（默认）
    ```javaScript
    box-sizing: content-box;
    ```
- IE 怪异盒模型
```js
实际占用宽度 = width + margin
```
8. js对象的key能是数字吗？ 
- 可以，但是会默认调用toString()转为字符串，且调用的时候只能通过 obj['1']来访问; 可以通过Map对象来存储

9. js中 async await 和 promise 和 generator 的区别 
 - 三个都是异步处理的机制，但是又有一些区别，
 - async/await 是Promise的语法糖 
 - generator函数是可以手动控制执行的 通过yield关键字暂停，通过next()执行
 - promise 是可以链式调用的
10. 手写promise
11. js中promise.all作用
 - Promise.all 用于并行执行多个 Promise，等待所有任务完成，如果有一个失败则整体失败，只有全部成功才返回所有结果。
 12. 什么是工厂模式，有什么优缺点？
 - 工厂模式是一种创建对象的设计模式，用工厂函数代替 new 关键字来创建对象，隐藏了对象创建的复杂性。
**优点**：
    1. ✅ **封装复杂逻辑** - 隐藏创建细节，使用简单
    2. ✅ **代码复用** - 避免重复创建代码
    3. ✅ **松耦合** - 易于替换和扩展
    4. ✅ **灵活性高** - 可以根据条件返回不同类型

    **缺点**：
    1. ❌ **类型识别问题** - 无法用 instanceof 判断类型
    2. ❌ **内存占用** - 方法无法共享，每个实例独立
    3. ❌ **没有继承关系** - 无法建立原型链
    4. ❌ **可能过度设计** - 简单场景没必要
13. js图片/文件夹上传到后台是什么类型?
- base64 /二进制流；图片/文件上传通常使用 二进制流（Binary Stream） 或 Base64 字符串 两种格式，但绝大多数场景推荐使用二进制流。
- 二进制流的格式：Blob、File、Buffer，特点：文件小、传输快、原生支持
- Base64: 可直接嵌入
14. 14.js深拷贝/浅拷贝的区别？
- 复制的是引用地址（指针），嵌套对象仍共享同一内存地址; 方法：```js Object.assign();  展开运算符：... Array.from(),  ```
- 深拷贝：创建全新的内存空间，所有层级都独立

浅拷贝： 
深拷贝： JSON.parse(json.stringify()) structuredClone()
15. js闭包是什么，闭包形成的原因和用途是什么? 
 - 闭包是指函数能够记住并访问其词法作用域，即使这个函数在当前作用域之外执行。
**形成原因**：
    1. 函数嵌套定义
    2. 内部函数引用外部函数的变量
    3. 内部函数在外部被执行
**主要用途**：
    1. **数据私有化**：创建私有变量和方法
    2. **函数柯里化**：固定部分参数
    3. **模块化**：实现模块模式
    4. **防抖节流**：保持状态
    5. **缓存/记忆化**：存储计算结果
**优点**
    1. 数据封装	创建私有变量，实现模块化
    2. 函数式编程	支持柯里化、高阶函数
    3. 状态保持	函数可以记住创建时的环境
    4. 避免全局污染	变量不会暴露到全局
16. js跨域的解决方法有哪些
跨域是因为浏览器的同源策略，常见解决方法有：
    1. **CORS（推荐）**
    - 后端设置 Access-Control-Allow-Origin
    - 最标准、支持所有HTTP方法
    - 可以携带cookie和自定义头

    2. **JSONP**
    - 利用script标签无跨域限制
    - 只支持GET请求
    - 适合老旧项目兼容

    3.  **代理服务器**
    - 开发环境：webpack-dev-server proxy
    - 生产环境：Nginx反向代理
    - 灵活可控，不依赖后端

    4.  **PostMessage**
    - iframe/多窗口通信
    - 需要验证origin保证安全

    5. **WebSocket**
    - 天然无跨域限制
    - 适合实时应用

    // 代码示例
    // CORS
    fetch('https://api.example.com/data', {
    credentials: 'include'
    });

    // JSONP
    function jsonp(url, callback) {
    const script = document.createElement('script');
    script.src = url;
    window.callback = callback;
    document.body.appendChild(script);
    }

    **选择建议**：
    - 现代项目：优先CORS
    - 开发环境：代理
    - 兼容IE：JSONP
    - 实时通信：WebSocket"
17. http协议详解 http请求方式有哪些，http相应状态码有哪些
- 
    1. **GET** - 获取资源（安全、幂等）
    2. **POST** - 创建资源（非幂等）
    3. **PUT** - 完整更新资源（幂等）
    4. **DELETE** - 删除资源（幂等）
    5. **PATCH** - 部分更新资源
    6. **HEAD** - 获取响应头
    7. **OPTIONS** - 获取允许的方法
- 状态码：️⃣ 
    1. **1xx（信息）**：100 Continue、101 Switching Protocols

    2. **2xx（成功）**：
    - 200 OK：请求成功
    - 201 Created：资源创建成功
    - 204 No Content：成功无返回

    3.  **3xx（重定向）**：
    - 301：永久重定向
    - 302：临时重定向
    - 304：资源未修改（使用缓存）

    4. **4xx（客户端错误）**：
    - 400：请求参数错误
    - 401：未认证
    - 403：无权限
    - 404：资源不存在
    - 429：请求过多

    5.  **5xx（服务器错误）**：
    - 500：服务器内部错误
    - 502：网关错误
    - 503：服务不可用
    - 504：网关超时
# ESM、CMD、UMD 的区别
1. ESM是ES6提示的模块化加载的方案，支持现代浏览器和NodeJs 依赖关系在编译的时候确定
运行环境：
```js
    浏览器：<script  type='module' />
    node: .mjs或者是在package.json中声明： type:'module'
```
优点：现代浏览器支持，支持Tree-shaking，支持循环引用（存储在cache中，一次加载） 不需要编译、打包
缺点：旧的浏览器不支持，需要通过工具进行转译
CMD：
NodeJs默认支持的方案，依赖关系在运行时确认，模块同步加载会阻塞
    优点：NodeJS默认支持、简单易用
    缺点：不支持tree shaking 同步加载，不合适浏览器环境、
UMD:跨环境支持，代码冗余，但是在不同的环境中都可以使用、无法使用静态分析的优化 

