### 1.ES6中函数新增了哪些扩展?
1. 剩余参数(...args) ，这个和之前的arguments对象相比它是一个真正的数组，性能也会更好，V8引擎对剩余参数做了优化，使用剩余参数的时候要注意他会对arguments.length影响，因为argument.length判断的是必要的参数，剩余参数更像是拓展非必要的。
2. 箭头函数 ，不能够使用构造函数来调用， 主要的原因是他没有constructor ，没有proto,prototype这些，继承外部的this，底层是因为V8引擎给他做了个标记,lexical
3. name属性，function test(){ } //console.log(test.name)  test
4. 默认参数： function test（name='default'） ； 在函数中输出arguments的length的时候只会记录有实参的个数.每次调用的时候都会创建独立的作用域。会在函数的外部和函数中间创建临时作用域（临时性死区）.且默认参数是惰性求职的
5. 尾逗号，，增加了JS 的可拓展性
### ES6中对象新增了哪些扩展?
1. ...

### ES6中数组新增了哪些扩展?

### JavaScript中的简单数据类型有哪些?

###  var、let、const之间有什么区别?

### 6.ES6有哪些新特性?

### 7.如何把一个对象变成可选代对象?

### 8.说说你对 lterator, Generator 和 Async/Await 的理解
- Iterator（迭代器）- 设计模式
 1. 核心：提供统一遍历接口，分离集合和遍历逻辑
 2. 可迭代对象的内置实现
- Generator 可暂停、可恢复的一个状态机，在执行的时候会记住上一次的上下文，通过next恢复调用,yield暂停 内部返回的就是一个Iterator，
- async/await： Promise的语法，
- *Iterator是基础接口，Generator实现了Iterator，Async/Await是Generator + Promise的语法糖。*
- *Iterator提供了统一的遍历方式；Generator是状态机，可以暂停恢复；Async/Await让异步代码像同步一样写。"*
-*"Babel编译async/await时，就是用regenerator-runtime把代码转换成Generator，再套上执行器。理解了这层关系，就能明白为什么await只能在async函数中使用。"*
### 9. Map 和 WeakMap 有什么区别?
- 是否有Size: Map
- Key只能是对象： WeakMap
- GC：当key消失时WeakMap会被回收

### 10.说说你对 new.target 的理解
"new.target 是ES6引入的元属性，用来检测函数是否通过 new 调用。它有三个核心应用场景：

第一，强制new调用，防止开发者忘记写new导致bug；
第二，实现抽象类，类似Java的abstract，禁止直接实例化父类；
第三，在继承中获取具体的子类信息，实现像反序列化这样的工厂模式。

从原理上讲，它是JS引擎在函数调用时设置的一个内部值。在class中它尤其重要，因为class的构造函数默认就依赖它来禁止普通调用。
- 
### 11.async/await 怎么进行错误处理?
- try catch ,then , 全局的unhandledrejection，进行统一的封装来捕捉同步代码的错误

### 12.说说对 ES6 中rest参数的理解
1. 真正的数组 可以直接调用
2. v8引擎也对他做了专门的处理，比如arguments的callee的历史属性问题
3. 必须是最后一个参数，影响函数的length属性
4. Rest参数位空数组时，length为0不是undefined 

### 13.箭头函数的 this 指向哪里?


### 14.如果new一个箭头函数会怎么样?


### 15.谈谈 Object.defineProperty与 Proxy 的区别
维度	Object.defineProperty	     Proxy
监听范围	需要逐个属性定义	         监听整个对象
新增属性	无法自动监听	            可以监听
数组操作	无法监听 push/pop 等	     完美监听
返回值	  只能通过闭包间接返回	         陷阱中直接返回
兼容性	  IE9+	                     无法 polyfill
*Proxy 提供了 13 个陷阱方法，除了 get/set，还有 has（in 操作符）、deleteProperty、ownKeys、apply（函数调用）、construct（new 调用）等，可以实现非常精细的元编程。"*
### 16.ES6中的 Reflect 对象有什么用?
- 1. Reflect 是一个内置对象，提供了操作对象的 13 个静态方法，与 Proxy 的陷阱方法一一对应。"
  2. "Reflect 主要有三个作用：

    1. 更合理的返回值：比如 Reflect.defineProperty 返回布尔值，而不是抛异常

    2. 函数式操作：把 in、delete 等操作符变成函数调用

    3. 与 Proxy 配合：在 Proxy 陷阱中，用 Reflect 方法执行默认行为"
### 17.简单介绍下 ES6 中的 lterator迭代器
- Iterator（迭代器）是 ES6 引入的统一遍历接口。任何数据结构只要实现 Iterator 接口，就可以被 for...of 循环遍历。"
```js
// 迭代器协议：对象必须有 next 方法，返回 { value, done }
const iterator = {
  next() {
    return { value: 'xxx', done: false };
  }
};

// 可迭代协议：对象必须有 [Symbol.iterator] 方法，返回迭代器
const iterable = {
  [Symbol.iterator]() {
    return iterator;
  }
};
```

除了 for...of，扩展运算符 ...、解构赋值、Array.from()、Promise.all() 等都会调用 Iterator 接口。"
### 18.如何中断Promise?
首先要明确，Promise 本身一旦创建无法中断，我们能中断的是 Promise 背后的异步操作（如网络请求）。"
1. . AbortController（现代标准）
2. 2. Promise.race（超时模式）


### 19.async/await 和 Promise 有什么关系?
"async/await 是 Promise 的语法糖，让异步代码写起来像同步代码。"
 "async 函数总是返回一个 Promise，即使内部返回普通值，也会被 Promise.resolve() 包装
 await 会暂停 async 函数的执行，等待 Promise 决议。这背后是 Generator + 自动执行器的机制。
###  Promise、Generator、async/await 的区别？
- 这三个其实都是异步处理的方案
    1. 核心的区别：
        1. Promise相当于是一个容器，内部保存着未来才会出现的结果
        2. Generator函数相当于是一个状态机，内部的保存了节点的状态，可暂停恢复（通过next来调用）
        3. async/await 是Promise的语法糖，提供了更加清晰的写法。
    2. 从内部的实现源码：
        1. Promise的构造函数是同步执行的，then方法在事件循环机制中是属于微任务。
        2. Generator 是协程在 JavaScript 中的实现，每个 yield 都会暂停当前函数的执行，保存上下文
        3. async/await 会被编译为一个状态机，每个await都是一个状态节点
    3. 垃圾回收机制
        1. Promise调用链会创建大量的中间对象，如果过多会造成内存的压力，因为每个then返回的都是一个新的Promise对象
        2. Generator 是惰性的他只在调用next时才会分配内存，比较适合处理大数据集。
            ```js
            function* processLargeData(data) {
                for (let item of data) {
                    yield expensiveOperation(item); // 每次只处理一个
                    // 上一个 item 可以被 GC 回收
                }
            }
            // 处理百万级数据时，内存占用始终很小
            ```
        3. async/await :async 函数会创建一个 Promise 作为返回值,内部的 await 会创建多个 Promise 链;内存占用介于 Promise 和 Generator 之间


 
