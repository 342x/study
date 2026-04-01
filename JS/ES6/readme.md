### 1.ES6中函数新增了哪些扩展?

- 惰性求值：默认值只在参数未传或传undefined时才计算，不会每次调用都执行

- 独立作用域：每次函数调用会创建一个新的参数作用域，位于外部作用域和函数体之间

- 暂时性死区：参数之间从左到右初始化，右边的参数不能访问左边未初始化的参数

- 影响length：有默认参数后，function.length只计算默认参数之前的参数个数

- 函数增加了名称： function TestHandler(){}console.log(TestHandler.name) // testHandler

- 剩余参数： 通过...rest来表示剩余参数，方便函数的拓展； 通过 fn.length 调用的时候需要注意length的变化，传统函数： function test(name,value){console.log(test.length)//2 } function test(a,...rest){ console.log(test.length)// 1 } ；rest获取到的是一个真正的数组，arguments获取到的是一个类数组对象，没办法直接使用。 如果需要使用需要进行转换，同时v8引擎内部对rest做了一些优化，会更加友好。原来的arguments会有想called的遗留的历史问题
- 尾逗号，允许在最后的参数使用,极大的增加了JS的拓展便利性
- 箭头函数核心特性：
     - 没有自己的this，捕获定义时外部的this，不能被bind/call/apply改变
     - 不能new  因为内部没有construct方法，V8引擎内部将[thisModel]设置为了 lexical，调用时不创建this环境
     - 没有arguments
     相比较于传统的函数箭头函数自身没有了this，他是继承的外部的this。 不能够使用new 来进行实例化，箭头函数不能 new 是因为没有 [[Construct]] 内部方法，，在v8引擎中将[thisModel]标记为了lexical ；没有arguments参数
- 新增name属性 function test(){} console.log(test.name )// name 
    - 调试价值：栈追踪时显示函数名，便于定位

    - 自动推断：匿名函数表达式会推断变量名


### ES6中对象新增了哪些扩展?
- 简介语法的表示 {name}
- 属性名表达方式
-  Object.assign()方法，浅拷贝，只拷贝属性名和属性描述符
-  Object.is()  通过sameCommonValue来进行计算
- Objet.hasOwnPropertyDescriptor() 判断自身是否有某个属性
- 对象的遍历 Object.keys() Object.value() Object.entries()

### ES6中数组新增了哪些扩展?
- flat 和 flatMap 数组扁平化的处理，flatMap 相当于是 flat + map 的组合； flat，通过递归进行处理，默认参数为1； flatMap第一个参数为回调函数，第二个才是递归的深度，性能好与组合使用，因为是一次的遍历
- Array.form() 从可迭代的或类数组创建一个的浅拷贝的数组实例， 第一个参数是对象，第二个是回调函数（ele,index）ele为当前正在处理的元素，index为当前正在处理的元素的索引值，第三个参数为执行的时候的this，mapThis
- Array.fill()，三个参数，开始的（包含），结束的（不包含），填充的内容
- Array.find 和findIndex() : 查找某个元素/某个元素的下标，会提前终止，性能较filter为比较好，因为在找到的时候就会终止
- Array.includes() 判断是否包含某个元素 sameValueZero算法
- 数组空位处理（底层知识），foEach 会跳过，map会保留，join 转唯字符串Empty


### JavaScript中的简单数据类型有哪些?
- undefined Symbol String Boolean Null BigInt Number

### var、let、const之间有什么区别?
- 主要区别在四个方面：作用域、变量提升、重复声明、以及const的不可变性。"
- 作用域： 全局Val 局部：let、const
- 变量提升： var 在声明之后会在创建的时候进行提升，绑定到当前的上下文中，如果是全局的var 声明的会绑定到window上； let/const 是不会进行提升的，在上下文创建的过程中，当遇见let const的时候仅仅只是会创建，所以它两个不能提前调用，如果提前调用会告诉你当前的变量未创建呢，也就是说这两个其实是由暂时性死区的，即它被创建到可访问期间
- 闭包的问题，比如在for循环中，如果是用var 会生成一个共享的变量，如果是let 每次迭代都会创建新的绑定
### 6.ES6有哪些新特性?

### 7.如何把一个对象变成可选代对象?
- 可通过 for (const [k,v] of Object.entries(obj)){} 
- 内部通过 {
    name:'test',
    [Symbol[lterator]]:function(){...}
    [Symbol[lterator]]:function(){ yield this.data}
}
### 8.说说你对 lterator, Generator 和 Async/Await 的理解
- 这三个是一个递进的关系 leterator 是接口，Generator是迭代器， async/await是 Generator +promise 的语法糖
- letrator 是指把对象转换为有统一的遍历方式的处理方法  Generator 是一个状态状态机，可以暂停恢复， Async/Await 就是按同步的方式去写代码

### 9. Map 和 WeakMap 有什么区别?
- 最大的区别其实就是在垃圾回收的问题，WeakMap时一个弱引用，key必须要时对象，当key被GC时，会自动删除，避免内存的占用浪费，且没有size属性

### 10.说说你对 new.target 的理解
- new.target Es6中新增的一个判断是否通过new来进行调用的
- 主要用途：抽象公共类，比如我们有个class，这个class是不允许直接实例化，这个时候我们就可以来使用
- Es6的class 中就时使用new.target的判断
- 在继承的体系中,new.target 永远是指向 new调用的构造函数不是其他啊

### 11.async/await 怎么进行错误处理?

### 12.说说对 ES6 中rest参数的理解

### 13.箭头函数的 this 指向哪里?

### 14.如果new一个箭头函数会怎么样?

### 15.谈谈 Object.defineProperty与 Proxy 的区别

### 16.ES6中的 Reflect 对象有什么用?

### 17.简单介绍下 ES6 中的 lterator迭代器

### 18. 如何中断Promise?

### 19. async/await 和 Promise 有什么关系?

### Promise、Generator、async/await 的区别？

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
