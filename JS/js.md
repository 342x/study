### 请解释 JavaScript 中的变量提升（Hoisting）是什么？var、let、const 在变量提升上有什么区别？

    1. 变量提升是指声明一个变量之后，该变量会被提升到作用域顶部
    2. var、let、const 在提升上的区别是 var 可进行提升，另外两个不行。

---

### 什么是闭包（Closure）？请举一个实际开发中使用闭包的例子，并说明闭包可能造成的问题。\*\*

// 闭包的正确定义：
// 闭包是指函数能够记住并访问它的词法作用域，即使这个函数在它的词法作用域之外执行
————

### 什么是原型和原型链

- 原型： 每个对象在创建的时候都和另外一个对象关联，从这个关联的对象上继承属性，被继承属性的对象就是原型。
- 原型链： 访问一个对象的属性的时候先从自身的属性开始查找，如果找不到，则去原型开始找，层层往上直到找到顶层没有的话，就会返回undefined，这条由对象及其原型组成的链就是原型链。
- 原型存在的意义： 组成原型链，引用类型都是对象，每个对象都有原型，原型也是对象，也有自己的原型，一层层组成原型链。
- 原型链的意义： 好处： 代码重用 能够让不同的对象有同样的方法，也可以有自己的私有方法。

### new操作符创建的过程

1.  创建一个空对象
2.  把空对象的**proto**属性指向构造函数的prototype属性
3.  把构造函数的this指向这个空对象
4.  判断这个构造函数是否返回的是一个对象，如果是返回这个对象如果不是则返回空对象。

```js
function CustomNew(fn, ...args) {
  const emptyObj = Object.create(fn.prototype);
  emptyObj.__proto = fn.prototype;
  let result = fn.apply(emptyObj, args);

  return result instanceof Object ? result : emptyObj;
}
```

### JavaScript 的事件循环（Event Loop）机制。以下代码的输出顺序是什么？为什么？

```javascript
console.log("1");

setTimeout(() => {
  console.log("2");
}, 0);

Promise.resolve().then(() => {
  console.log("3");
});

queueMicrotask(() => {
  console.log("4");
});

requestAnimationFrame(() => {
  console.log("5");
});

console.log("6");
// 1 ,6 3 4 5 2
```

### 什么是宏任务（MacroTask）和微任务（MicroTask）？请列举常见的宏任务和微任务。以下代码的输出是什么？

```javascript
async function async1() {
  console.log("async1 start");
  await async2();
  console.log("async1 end");
}
async function async2() {
  console.log("async2");
}

console.log("script start");

setTimeout(() => {
  console.log("setTimeout");
}, 0);

async1();

new Promise((resolve) => {
  console.log("promise1");
  resolve();
}).then(() => {
  console.log("promise2");
});

console.log("script end");
// script start  async1 start   promise1 script end promise2 async2 async1 end setTimeOut
//  // 实际输出顺序：  'script start'  'async1 start'  'async2'  'promise1'  'script end'  'async1 end'  'promise2'  'setTimeout'
```

```javascript
async function async1() {
  console.log("async1 start");
  await async2();
  console.log("async1 end");
}

async function async2() {
  console.log("async2");
}

console.log("script start");

setTimeout(() => {
  console.log("setTimeout");
}, 0);

async1();

new Promise((resolve) => {
  console.log("promise1");
  resolve();
}).then(() => {
  console.log("promise2");
});

console.log("script end");
// 1. script start  2. async1 start  async2   3.promise1 4 script end  5.sync1 end  6. promise2  7. setTimeout
```

### Promise相关

```js
Promise = {
  // 1. 基础概念
  状态: ["pending", "fulfilled", "rejected"],
  构造函数: "executor(resolve, reject) 立即执行",

  // 2. 实例方法
  方法: {
    then: "注册回调，返回新 Promise，核心",
    catch: "语法糖，处理错误",
    finally: "无论成功失败都会执行",
  },

  // 3. 静态方法
  静态方法: {
    resolve: "创建成功 Promise",
    reject: "创建失败 Promise",
    all: "全部成功才成功，一个失败就失败",
    race: "谁先完成用谁的结果",
    allSettled: "等所有完成，不关心成功失败",
    any: "一个成功就成功，全部失败才失败",
  },

  // 4. 执行顺序
  机制: {
    构造函数: "同步执行",
    then回调: "微任务",
    链式调用: "每个 then 返回新 Promise",
  },

  // 5. 常见错误
  错误: ["忘记 return", "没有 catch", "没有处理 reject", "创建但没用"],

  // 6. 进阶概念
  进阶: {
    "Promise 嵌套": "注意执行顺序",
    错误传播: "沿链向下传播",
    值穿透: "then 可以传 null",
    中断链: "在 then 中返回 pending 的 Promise",
  },
};
```

### 深拷贝

### react18以前批处理是啥样的？ react18+的批处理怎么做的，从底层讲讲

- React18之前的批处理是通过事务机制延迟更新到事件结束，且只会在合成事件中（onClick、onChange），对于原生时间、promise、setTimeout是不会进行批处理的，是会立即执行的；
- 在18之前的版本中，内部其实是通过一个状态来维护，比如在触发一个合成事件的时候，内部开始收集所有的状态更新，然后修改状态，当事件结束的时候触发更新，恢复状态。 这种批处理仅限于React的合成事件，，对于原生时间、promise、setTimeout是不会进行批处理的，因为已经脱离了react事件的上下文是会立即执行的；

### 在react18+的批处理：

- React 18通过引入Scheduler调度器和Lane模型，彻底重构了批处理机制。Scheduler作为独立的调度单元，统一收集所有更新请求，不受调用场景限制；Lane模型采用31位二进制（0-30）表示不同优先级，通过位运算实现高效的优先级比较和合并。这使得无论更新来自合成事件、原生事件、setTimeout还是Promise，都能被统一调度和批处理。更重要的是，这种机制支持可中断渲染，高优先级更新可以打断低优先级批处理，为并发特性奠定基础。如果需要退出批处理，React 18也提供了flushSync等API。"

### React中的useEffect 和useLayoutEffect的区别，从底层原理讲讲：

- 从底层的实现机制来讲两者的区别主要是调用的顺序以及优先级
- 在React18+的渲染中分为了两个阶段：render阶段、commit阶段，useEffect、useLayoutEffect 都是在commit阶段，不同的是layoutEffect是在layout阶段，浏览器绘制之前，这个时候已经完成了Dom的计算布局，我们可以在这个时候通过useLayoutEffect来进行一些微调，比如这个时候我们会判断滚动条的位置，让其滚动到指定的位置。而useEffect是在paint阶段，这个时候浏览器已经绘制完成，通常我们会在这个阶段进行一些数据的请求处理。layoutEffect是会阻塞渲染的，useEffect是不会的
- 从Fiber的渲染机制来讲两者的区别：
  1.React18的架构主要是分为两个大的阶段render阶段和commit阶段 ，这两个hooks都是在commit阶段；commit又分为了以下几个阶段：
  1. beforeMutation  
     断开Dom 收集副作用
  2. mutation阶段
     DOM的增删改查 构建effects，

  3. layout阶段 执行useLayout、同步 会阻塞渲染
  4. 浏览器绘制
  5. paint 执行异步 useEffect在这一阶段执行，

### fiber是什么

- Fiber是react16之后引入的核心单元，也正是因为fiber架构极大的优化了react得渲染。
- Fiber的核心： 时间切片、fiber算法、currentMode（并发模式）、车道（Lane）模型
- 在不同版本的区别：
  1. 在react18之前的fiber主要是通过递归的方式进行渲染，这样的做的方式可能会导致某个单一任务过长而导致页面的阻塞。这个时候其实已经有个可中断的功能，时间切片的默认的时间5ms，但是这个中断只能是在一个任务完成之后进行对比。同时18版本之前没有调度器的概念。
  2. 在react18之后引入了currentMode 、lane模型，同时将fiber的结构改为了链表结果，通过循环遍历的方式来模拟递归。18的版本中fiber分为两个大的阶段：
  3. render阶段（调和阶段）:
  4. begingWork阶段(递阶段)：
  5. 遍历Dom树，判断哪些Dom节点是需要更新/新增（增删改查）做标记；收集副作用 不确定：是构建workInProgressTree的准备么？
  6. 开启任务调度？
  7. complete阶段（归阶段）：
     根据上一阶段的标记对workInProgressTree进行真的更新，Dom的增删改查
  8. commitRoot阶段（commit阶段的开始）
  9. commit阶段
  10. beforeMutation阶段： 对DOM的遍历、同时收集副作用
  11. mutation阶段： 进行真正的树的更新，构建Effects链 、断开Ref、断开state、断开DOM连接、这个时候是已经完成了workInProgressTree的比较么？
  12. layout阶段： 进行Dom的计算、布局，执行useLayout等同步任务 连接Ref、连接State、
  13. 浏览器绘制
  14. paint阶段 执行一些异步任务
  15. 车道（Lane）模型 ： 32位的2进制的状态，用来标记任务的优先级
  16. currentMode： 并发模式，

# 在函数组件中，如何避免子组件不必要的重渲染？请列出你知道的所有方法。

1.  通过memo来包裹组件来进行优化

```js
function ComA(props) {}
export default React.memo(ComA);
```

- 每次通过浅比较来比较参数的变化，当props是引用类型的时候会失效，可以通过useCallback useMemo来进行组合
- usecallback

```js
function ComP(){
 let testHandler = usecallback(()=>{},[])
 <ComA testHandler={testHandler}>
}
function ComA (props){};
export default React.memo(ComA)
```

# 为什么 Hooks 不能在条件语句或循环中调用？请从底层原理角度解释。

- 如果在条件语句或者循环中调用的react内部是没办法准确的捕获到他的状态的，这样就没办法进行准确的更新。

```js
function TestHooks(){
  const [count,setCount]=useState(0);
  const [show,setShow]=useState(true)
  const testHandler =()=>{
        if(count%2 = 0){
      setCount(p=>p++);
      setShow(true)
    }else{
      setShow(false)
      setCount(p=>p++);
    }
  }

  return <div>
    <p>{count}</p>
    {show&&<div >show</div>}
    <button onClick={testHandler}>Click</button>
  </div>
}
```

从源码的设计中来讲：react得状态的每次的变化fiber的两棵树会进行比较，如果是在条件语句中或者循环语句中进行那么每次的结果可能都不一致，造成不必要的错误，至于源码的具体的方法可能是diff中的，但是我忘记了具体的，需要给出提示

```js
function Parent() {
  const [count, setCount] = useState(0);
  const [otherState, setOtherState] = useState("hello");

  const handleClick = useCallback(() => {
    setCount((c) => c + 1);
  }, []); // 这里的依赖数组为空

  return <Child onClick={handleClick} other={otherState} />;
}

const Child = React.memo(({ onClick, other }) => {
  console.log("Child render");
  return <button onClick={onClick}>Click me</button>;
});
```

# 上面的代码有什么潜在问题？ 如果 otherState 频繁变化，但 count 不常变化，如何优化性能？ 在 React 18 中，React.memo 在什么情况下会失效？

- useCallbakc 的第二个参数 应该是 count
- 如果otherState 频繁变化 可以通过 useMemo()进行包裹
- React.memo在参数是引用类型的时候就会失效

# 请设计一个可复用的 Modal 组件，需要考虑：

1. 如何管理多个 Modal 的打开/关闭状态？

2. 如何实现全局调用（类似 message 组件）？

3. s如何处理 Modal 嵌套和动画？

```JS
  const useCustomModal = (props)=>{
    // 是否展示Modal
    const [modalState,setModalState]=useState(false);
    // 用来管理层级，如果没有传递则默认都是99
    const modalZIndex = props.zIndex||99;
    // 回调函数
    
    const modalStateCallback= ()=>{
      setModalState(modalState=>!modalState)
    }
    return <div style={{hidden:modalState,zIndex:modalState?modalZIndex:-1}}>
            {modalState&&<span>Open</span>}
            {!modalState&&<span>Closed</span>}
      </div>
  }
  export default useCustomModal;
  // 调用
  const modalA = useCustomModal();
  const modalB = useCustomModal(10)
```
