1. 说说对受控组件和非受控组件的理解，以及应用场景?

- 受控组件： 能够被我们所定义的状态所控制的
- 非受控组件： 表单提交、文件上传之类的，对于状态本上我们是无法控制的，只关注结果

2. 你在React项目中是如何使用Mobx?项目结构是如何划分的?

- 从项目整体来看，不单单应该是从数据状态管理，要区分哪些是业务层的、哪些是公共处理的部分。以简历中的乳腺智能分析系统来说：
- 首先我们要确认项目的的整体架构，比如哪些是乳腺系统的，哪些是公共业务层的，要将这两者进行区分为两个大类，项目内部如何接入公共的数据
- 1.  比如：RootStore，项目整体根部状态，MgRootStore(乳腺业务层跟节点) commonStore:(公共业务层的)
  2.  根据项目内部的在进行模块画的关联，抽出公用状态（MGCoomonStore），
  3.  对项目内部的模块进行划分： 根据模块的单一职责进行状态的管理处理，封装hooks
  4.  针对公共业务层进行状态介入的处理，比如数据结构的处理ParseCommonDataStore
- 根据拆分的不同的模块通过context创建专用的上下文，便于状态的交互，
- 对状态的管理进行定义，比如进行不直接去读取状态本身，通过comput方法去获取
- 对与异步数据的处理统一封装

3. 说说对Mobx中间件的理解?常用的中间件有哪些?实现原理?

- Mobx 自身没有中间件，但是他提供了spy的方法，可以监听所有 action、computed、reaction 的变化，我们可以利用他来做中间件，比如像医疗影像中的报告功能，我们可以清晰的记录每一次的变化和操作者
- 利用一些副作用 比如reaction,autorn等

4. 说说你对Mobx的理解?其工作原理?

- mobx状态管理器，它专注的是数据的变化，定义state state改变，一些派生的操作 比如computed reaction 这些发生改变，通知Ui更新，内部是以atom原子作为最小单元，每个atom都有reportStat和reportEnd的方法，他的优点是当end之后不会一直在去监听。 底层应该是通过Proxy实现

5. 说说你对immutable的理解?如何应用在react项目中?

- Immutable（不可变数据） 是指数据一旦创建，就不能被改变。任何修改操作都会返回一个新的数据副本，原数据保持不变。
- 为什么需要Immutable: JavaScript 的可变性陷阱,共享引用数据

```js
// 问题1：引用共享
const user1 = { name: "John", address: { city: "Beijing" } };
const user2 = user1; // 引用同一个对象
user2.name = "Jane";
console.log(user1.name); // 'Jane' ❌ 意外修改

// 问题2：深度比较困难
const oldState = { user: { name: "John", age: 25 } };
const newState = { ...oldState, user: { ...oldState.user, age: 26 } };
// 需要深度比较才能知道哪些变了
oldState.user === newState.user; // false
oldState.user.name === newState.user.name; // true

// 问题3：性能问题
// 深度克隆大量数据开销巨大
const deepCopy = JSON.parse(JSON.stringify(largeData));
```

- Immutable 的核心原理： Immutable 使用持久化数据结构，修改时复用未变化的部分：
- React 中的 Immutabley应用

1.  shouldComponentUpdate的浅比较：

```js
// 问题：可变数据导致不必要的渲染
class UserComponent extends React.Component {
 shouldComponentUpdate(nextProps) {
   // 浅比较：引用相同，认为没变化
   return this.props.user !== nextProps.user
 }

 render() {
   // 如果外部直接修改了 this.props.user 的属性
   // 引用没变，组件不会更新 ❌
   return <div>{this.props.user.name}</div>
 }
}

// 父组件
const user = { name: 'John', age: 25 }
user.age = 26  // 直接修改
<UserComponent user={user} />  // 不会重新渲染！
```

2. 通过：Immutable.js的Map
3. 通过 immer.js 符合React生态标准

```js
import { produce } from "immer";

// 简洁的不可变更新
const newState = produce(state, (draft) => {
  draft.user.age = 26; // 直接修改，自动产生不可变更新
  draft.user.name = "Jane";
});

// 在 MobX 中结合 Immer
class UserStore {
  @observable user = { name: "John", age: 25 };

  @action
  updateUser(callback) {
    this.user = produce(this.user, callback);
  }
}

// 使用
store.updateUser((draft) => {
  draft.age = 26;
  draft.name = "Jane";
});
```

6. 说说React Jsx转换成真实DOM过程?
```js
JSX 源码
    ↓ (编译)
React.createElement 调用

    ↓ (执行)
React 元素对象 (React Element)
    ↓ (渲染)
虚拟 DOM 树
    ↓ (协调 Reconcilation)
DOM 操作
    ↓ (浏览器渲染)
真实 DOM
```

7. 说说你在React项目是如何捕获错误的?

8. 说说React服务端渲染怎么做?原理是什么?

9. React Fiber是如何实现更新过程可控?
- 先讲版本16之前 递归，不可控
  16之后 链表+循环模拟递归，有了时间切片的概念，这个时候呢还不是完全可控，但是有一部分的可控了，因为内部的单一任务完成的时候会去检测
  18之后完全可控： currentMode（并发模式）\lane 车道模型\时间切片\ 以及手动的通过useTransition 
  1. 并发模式并不是真的并发模式 通过2个渲染树（current-Tree）和workInProgressTree 及车道模型来实现的 ，两个树是记录了所有的状态，一次交替循环，lane是记录了所有的任务优先级，是个32位的二进制的表示，因为计算机底层是2进制的，会更快。 他的更新可控就是在他执行完一个任务单元之后通过车道模型标记的任务的优先级查看是否有更高的优先级任务，如果有就通过current、workInProgressTree来标记当前任务执行到哪里了，然后先去执行高优先级的。所有的更新可控，和可中断都是在他的commit阶段之前，因为在commit阶段之后就要开始真正的操作DOM 不可以中断了。

10. Fiber 为什么是 React 性能的一个飞跃?
- "Fiber 是 React 性能的质变飞跃，主要体现在四个方面：

第一，数据结构层面：从递归栈改为 Fiber 链表，通过 child、sibling、return 指针实现可中断的遍历，避免了栈溢出风险。

第二，调度机制层面：引入时间切片，使用 MessageChannel 在浏览器空闲时执行工作单元，每 5ms 让出主线程，确保用户交互和动画不卡顿。

第三，内存管理层面：采用双缓冲机制，current 树显示当前 UI，workInProgress 树在内存中构建，构建完成后一次性切换，用户永远看不到不完整的界面。

第四，优先级控制层面：React 18 引入 Lane 车道模型，用 32 位二进制表示 31 种优先级。高优先级任务（如用户输入）可以中断低优先级任务（如后台数据更新），开发者还可以通过 useTransition 手动标记低优先级更新。

最关键的是：Fiber 让 React 从'被动响应'变为'主动调度'，将控制权从浏览器夺回开发者手中，实现了真正的并发渲染。以前 1000ms 的长任务阻塞变成了 5ms 的时间切片，用户交互从'完全无响应'变成了'原生级别流畅'，这才是真正的性能飞跃。"

11. setstate 是同步，还是异步的?
- 在 React 可控范围内（事件处理、生命周期）是"异步"的；在 React 不可控范围内（setTimeout、原生事件、Promise）是同步的。
-  改为异步更新的好处是，比如在一个事件中 触发了N个State的变化，如果是同步的那对于UI的渲染就会是多次的，造成大量的不必要的更新渲染，如果是异步的那就是一次性的处理，减少了任务的调度和Ui更新. 同时也保持了内部的数据的一致性

12. 简述下 React 的事件代理机制?
13. 简述下 React 的生命周期?每个生命周期都做了什么?
14. 为什么不能在循环、条件或嵌套函数中调用 Hooks?
15. 如何让 useEffect 支持 async/await?
16. 我们应该在什么场景下使用 useMemo 和 useCallback ?
- 两个都是React的的性能优化的方式，区别在于一个是对于状态（useMemo），一个是对于函数useCallback
- useMemo使用场景：
  1. 复杂的数据转换，只有当state发生变化的时候才会触发重新的
  2. 传递给memo子组件的状态，避免不必要的计算开销
  3. 派生状态： 基于state的重新计算
  4. 引用类型： 作为其他hook的依赖
- useCallback的使用场景：
  1. 传递给子组件的函数，避免不必要的渲染，只有当依赖发生变化的时候会重新创建，或者是从来不u会进行变化，永远是基于当前稳定的依赖进行计算的
  2. useEffect的依赖，避免重复的渲染
  3. 自定义hooks的返回函数
17. 说说你对 React Hook的闭包陷阱的理解，有哪些解决方案?
18. React 中，怎么实现父组件调用子组件中的方法?
- "React Hook 的闭包陷阱是由于 JavaScript 闭包特性导致的，当 Hook 捕获了旧的状态或 props 值，而不是最新的值。

常见场景：

useEffect 中的定时器（setInterval、setTimeout）

useCallback 依赖遗漏

事件处理函数中的异步操作

循环中添加的事件监听

解决方案：

函数式更新：setCount(prev => prev + 1)，适用于 state 更新


正确添加依赖：在依赖数组中包含所有使用的外部变量

useRef 存储最新值：创建 ref 同步最新状态，在回调中使用 ref.current

useReducer：dispatch 引用稳定，适合复杂状态逻辑

自定义 Hook：封装 useLatest、useEventCallback 等
19. 你常用的 React Hooks 有哪些?

20. 为什么 react 需要 fiber架构，而 Vue 却不需要?
