# React Fiber 知识

###  React 16 为什么要引入 Fiber 架构？解决了什么问题？
React16引入Fiber架构主要是为了解决渲染阻塞、页面卡顿的问题。 因为在16之前的版本中，React的渲染是通过递归进行渲染的，这样当遇到一个比较大的任务的时候就会导致页面卡顿、用户体验较差，而Fiber 则是通过循环模拟递归、链表结构构成Fiber树，且在18版本之后通过时间切片的可控、Lanne模型、双缓冲技术等来进行优化，解决页面阻塞、卡顿的问题。

---

### Fiber 节点的数据结构是怎样的？请说出几个核心属性及其作用。

Fiber节点的数据是通过： siblings（兄弟节点）、child（子节点）、return(父节点)、memoizedState（节点数据）、tag(类型)flags(副作用标签) alternate(双缓冲) lane(优先级)

---

### 什么是“双缓冲”机制？它是如何工作的？

双缓冲机制即通过currentTree 和Work InProgressTree来实现的，通过currentTree来保存当前的状态，workInProgressTree来保存即将要渲染的树结构, 两个树结构之间进行对比确认哪些是需要更新、哪些是可以复用，对比完成后将currentTree指向workInfoProgressTree，将workInProgressTree指向新的树结构,两者不断的进行交替，从而实现双缓冲的机制。通过alternate指针相互引用。

---

### 时间切片是如何实现的？React 如何知道什么时候该让出控制权？

- React 通过 Scheduler 包实现时间切片，核心使用 MessageChannel 创建宏任务
- 每执行一个工作单元，检查是否超时（默认5ms），超时就让出主线程
### Lane 模型是什么？为什么要从之前的 expirationTime 模型改为 Lane 模型？
  Lane 模型（二进制优先级）：
- 每个 lane 是一个 31 位的二进制数，如 SyncLane = 0b0000000000000000000000000000001
- 位运算优势：合并优先级 (a | b)、判断包含关系 (a & b)、取最高优先级 (a & -a)
- 从 expirationTime 改为 Lane 的原因：可以表达"多个任务的关系"（如批量、依赖）
  为什么需要 Lane 模型：
  expirationTime 只能按时间排序，无法表达：

1. 多个更新属于同一批
2. 高优任务虽然过期晚但应该先执行
3. 任务之间的依赖关系

---

### effectTag（现在叫 flags）。请详细说明

flags是一个2进制的标记，用来标记当前任务是什么类型的任务，比如增删改查等等
### Render 阶段和 Commit 阶段分别做了什么？为什么需要分成这两个阶段
1.Render阶段：
benginWork（递阶段）：
这个阶段主要是来比较state/props，标记哪些是需要更新/创建的，哪些是不需要更新的，同时也会创建新的fiber节点，构建workInProgress树
completeWork（归阶段）：这个阶段主要是收集副作用、构建DOM树（这个时候构建的Dom树是存在内存中，还没有渲染到页面上。workinProgress树?）
2.Commit阶段：
beforeMutation:
进行Dom节点删除前置处理，执行getSnapshotBeforeUpdate 收集副作用，解绑ref
mutaion： 进行DOM操作 增删改查 、执行uesEffect的销毁操作、断开ref的引用
layout阶段：- 赋值新的 ref - 同步执行 useLayoutEffect - 执行 componentDidMount/Update - 设置 schedule for useEffect
在浏览器完成绘制之后异步执行useEffect

    分为两个阶段的原因：
        1. 方便进行中断，不会被长任务进行阻塞
        2.可调度  可恢复、可预测（生命周期固定）

---

### 在 React 18 的并发模式下，如果高优先级任务打断了低优先级任务的渲染，双缓冲机制是如何配合工作的？workInProgress 树会被怎么处理？

```javaScript
// 1. 如何判断是否被高优任务修改？
function beginWork(current, workInProgress, renderLanes) {
 // 检查当前节点的更新队列
 const update = workInProgress.updateQueue;

 // 关键：判断这个更新的 lane 是否在 renderLanes 中
 if (update && !isSubsetOfLanes(renderLanes, update.lane)) {
   // 优先级不够，跳过这个更新
   return bailoutOnAlreadyFinishedWork(current, workInProgress, renderLanes);
 }
}

// 2. 进度如何保存？
// 通过全局变量 workInProgress 指针
let workInProgress = root.current.alternate;

// 中断时，workInProgress 停留在当前节点
function interruptWork() {
 // 保存当前进度
 root.interruptedWork = workInProgress;
 workInProgress = null;
}

// 恢复时，从保存的位置继续
function resumeWork() {
 workInProgress = root.interruptedWork;
 // 继续遍历...
}

// 3. 什么情况下完全丢弃？
// 如果高优任务修改了父组件的状态，导致子组件的 props 完全变化
// 或者树结构发生变化，之前的计算不再有效
```

---

### 时间切片的核心实现机制是什么？（提示：涉及到浏览器的什么API？）
MessageChannel ,降级方案位：setTimeout ，备用方案：requestIdleCallback
### 在 React 18 中，时间切片和 Lane 模型是什么关系？它们是同一个东西吗？
应该不是一个东西，时间切片是用来做时间分配的，防止长任务阻塞线程，每5ms让出住县城。Lane模型是React18中新引入的，用来描述任务的优先级的。二进制，

---

### React 16 也有优先级的概念，expirationTime 模型的优先级是如何实现的？它有什么局限性？
它的优先级主要是通过任务的过期时间戳来控制的，
局限性：

1. 线性排序：只能按时间先后执行
2. 无法表达任务关系：不能表示"同一批"更新
   Lane 模型的优势：

```js
const batch = TaskA | TaskB; // 同一批任务
const depends = TaskA & TaskB; // 依赖关系
const exclusive = TaskA ^ TaskB; // 互斥关系
```

### RLane 模型具体是怎么用二进制表示优先级的？为什么二进制更适合做优先级管理？（提示：可以举一个位运算的例子）
1. 二进制表示优先级： 00000000010 因为计算机底部的运算就是2进制。
位运算的例子： n =1 & 2 = 0

---

### beginWork 里具体做了什么？它是如何决定一个节点是否需要更新的？
```js
// beginWork 的比较逻辑
function beginWork(current, workInProgress, renderLanes) {
  // 1. 浅比较 props
  if (current !== null) {
    const oldProps = current.memoizedProps;
    const newProps = workInProgress.pendingProps;

    // 2. 检查 context
    // 3. 检查是否有更新
    if (
      oldProps === newProps &&
      !hasContextChanged() &&
      !checkIfUpdatesInLanes(workInProgress, renderLanes)
    ) {
      // 可以复用，直接返回子节点
      return workInProgress.child;
    }
  }

  // 需要更新，执行组件渲染
  renderWithHooks();
}
```

### completeWork 里具体做了什么？它构建的 DOM 树和最终的页面 DOM 是什么关系？**
complete主要是根据benginwork标记的信息来构建workInProgress树，workInProgress树是即将呈现在页面上的树。
```js
// completeWork 构建 DOM
function completeWork(workInProgress) {
// 1. 创建 DOM 节点
const instance = createInstance(type, props);

// 2. 将子节点插入（内存操作）
appendAllChildren(instance, workInProgress);

// 3. 保存到 stateNode
workInProgress.stateNode = instance;

// 4. 冒泡副作用
bubbleProperties(workInProgress);
}
```

### completeWork 阶段"构建的 DOM 树存在内存中"，那这个内存中的 DOM 树具体存在哪里？**
1. 分散存储：每个 DOM 节点存在对应 Fiber 节点的 stateNode 属性中
2. 树形结构：通过 DOM 节点的 parentNode、childNodes 等属性形成树状关系
---

### beforeMutation、mutation、layout 三个子阶段分别可以做什么？哪些生命周期或 Hook 在这三个阶段执行？
1. beforeMutation：
    处理getSnap标记，调度useEffect 
2. mutation： 
    1. 先处理删除（Deletion）
    - 断开旧的 ref（commitDetachRef）
    - 执行 useLayoutEffect 销毁函数
    - 调用 componentWillUnmount
    - 从 DOM 树移除节点
    
    2. 再处理插入（Placement）
    - 将内存中的 DOM 节点插入到页面
    
    3. 最后处理更新（Update）
    - 更新 DOM 属性
    - 更新文本内容
    
     特点：所有操作都是同步、不可中断的！
3. layout阶段：
     1. 赋值新的 ref（commitAttachRef）
     2. 执行 useLayoutEffect 创建函数（同步）
     3. 执行 componentDidMount/Update
     4. 设置 Passive 标记，准备执行 useEffect
**2. useLayoutEffect 和 useEffect 分别在哪个阶段执行？为什么？**
    useLayoutEffect：在layout阶段执行，因为它需要在DOM操作完成后立即执行，比如获取元素的宽度高度等。
    useEffect：在paint阶段执行，因为paint阶段是最后一个阶段，它的执行顺序比layout阶段要晚，所以useEffect会比useLayoutEffect先执行。
---

### 问题 React 如何知道一个节点的数据是否被高优任务修改了？具体是通过什么机制判断的？
    React 通过 Lane 模型和 renderLanes 来判断：每个更新关联一个 lane，每次渲染有一个 renderLanes，通过位运算 isSubsetOfLanes(renderLanes, update.lane) 判断这个更新是否应该被处理。
### "检查子树的执行进度"，这个"进度"是怎么保存的？**
检查子树的执行进度是通过判断子树的key属性来判断的，如果子树的key属性没有改变，那么就可以复用子树，如果子树的key属性改变了，那么就需要重新创建子树。
### 什么情况下低优任务会被完全丢弃而不是恢复？**
当一个任务被低优任务所阻塞时，低优任务会被完全丢弃，而不会恢复。

---

### React 的时间切片具体是通过什么 API 实现的？（提示：不是浏览器的一帧时间，而是一个具体的调度 API）
messageChannel
### 如果浏览器不支持这个 API，React 用什么来模拟？**
setTimeout,但是浏览器支持这个 API，React 用这个 API 来模拟，有个默认值400ms,

---

### expirationTime 模型中的“时间”指的是什么时间？（提示：不是任务执行耗时，而是另一个概念
过期时间，每个任务都有一个过期时间，过期时间到了，任务就会被执行。
### 为什么 expirationTime 模型无法很好地处理“高优任务插队”？**
因为expirationTime模型是基于时间的，当高优任务插队时，低优任务的过期时间会被提前，导致低优任务被提前执行。

###  beginWork 里具体是如何“比较 props”的？比较的结果会记录在哪里？**
主要通过三个状态： memoizedProps, memoizedState, pendingProps. memoizedProps 是上一次渲染的属性，pendingProps 是下一次渲染的属性， memoizedState 是上一次渲染的状态，pendingState 是下一次渲染的状态,beginWork会比较这三个状态，判断是否需要重新渲染，比如count的状态： memoizedProps：count 3 ，pendingProps：count 2 ，memoizedState：1，那会将最新的状态1赋给memoizedState，并返回。
###  completeWork 里“构建 DOM 树”具体是怎么构建的？它和“构建 workInProgress 树”是同一个概念吗？**
构建 DOM 树，就是把 workInProgress 树中的节点转换成 DOM 节点，并挂载到 DOM 树中。并不是同一个概念
### “内存中的 DOM 树存在 workInProgress 树中”，这句话有问题吗？workInProgress 树里存的是什么？DOM 节点本身存在哪里？**
--- workInProgress树里存的是Fiber节点，DOM节点存储在Fiber节点的stateNode属性中。


**关于 Commit 阶段的描述有几个关键错误：**
### 1. beforeMutation 阶段真的是“遍历节点记录增删改查”吗？那 mutation 阶段做什么？这两个阶段的分工到底是什么？**
1. beforeMutation 阶段遍历节点记录增删改查，然后进入 mutation 阶段，mutation 阶段根据记录的增删改查信息来更新 DOM 树。
   **2. useLayoutEffect 和 useEffect 的执行顺序，你的回答前后矛盾了。请重新确认：谁先执行？分别在哪个阶段？**
   useLayoutEffect：在layout阶段执行，因为它需要在DOM操作完成后立即执行，比如获取元素的宽度高度等。
   useEffect：在paint阶段执行，因为paint阶段是最后一个阶段，它的执行顺序比layout阶段要晚，所以useEffect会比useLayoutEffect先执行。
   **在组件更新时，ref 是在什么时候断开旧引用、什么时候赋新值？（具体到 Commit 的哪个子阶段）**
    断开：commit mutation 阶段，赋新值：commit layout 阶段。


### 问题 16

## 高优任务打断的判断机制（完整答案）

### 问题1：React 判断节点是否被高优任务修改，是通过 key 吗？

#### ❌ 错误理解
- **不是通过 key！** key 只用于列表 diff 时的节点复用，和优先级完全无关

#### ✅ 正确答案

React **不是**通过 key 判断节点是否被高优任务修改，而是通过 **Lane 模型 + renderLanes** 机制。

```javascript
// 每个更新关联一个 lane
const update = {
  lane: SyncLane,  // 高优任务用 SyncLane
  action: () => setCount(1)
};

// 每次渲染有一个 renderLanes
let renderLanes = SyncLane | DefaultLane; // 本次要处理的优先级

// 判断的核心：位运算
function isSubsetOfLanes(set, subset) {
  return (set & subset) === subset;
}

// 在 beginWork 中判断
if (isSubsetOfLanes(renderLanes, fiber.lanes)) {
  // ✅ 这个节点有需要处理的更新
  processWork(fiber);
} else {
  // ❌ 优先级不够，跳过（bailout）
  return bailout(fiber);
}
```

**没有 key 的节点怎么办？**
- key 的有无完全不影响优先级判断
- 没有 key 的节点同样有 lanes 属性
- 优先级判断只依赖 lanes，不依赖 key

---

### 问题2：真正的判断机制是什么？

#### ✅ 完整机制详解

真正的判断机制是 **Lane 模型 + 位运算 + bailout 策略**的三位一体：

```javascript
// 1. Lane 模型定义优先级（二进制）
export const SyncLane = 0b0000000000000000000000000000001;
export const InputContinuousLane = 0b0000000000000000000000000010000;
export const DefaultLane = 0b0000000000000000000000100000000;
export const TransitionLane = 0b0000000000000001000000000000000;

// 2. renderLanes 决定本次渲染范围
let renderLanes = getNextLanes(root); // 获取最高优先级的 lanes

// 3. beginWork 中的判断逻辑
function beginWork(current, workInProgress, renderLanes) {
  // 检查节点是否有更新
  const hasScheduledUpdate = !isSubsetOfLanes(renderLanes, workInProgress.lanes);
  
  if (hasScheduledUpdate) {
    // 有需要处理的更新，进入组件渲染
    return renderWithHooks(current, workInProgress, Component, props, renderLanes);
  }
  
  // 没有需要处理的更新，尝试复用（bailout）
  return bailoutOnAlreadyFinishedWork(current, workInProgress, renderLanes);
}

// 4. bailout 时还要检查子树
function bailoutOnAlreadyFinishedWork(current, workInProgress, renderLanes) {
  // 检查子树是否有需要处理的更新
  if (!isSubsetOfLanes(renderLanes, workInProgress.childLanes)) {
    // 子树也没有更新，完全跳过
    return null;
  }
  
  // 子树有更新，但当前节点可以复用
  cloneChildFibers(current, workInProgress);
  return workInProgress.child;
}

// 5. 处理更新队列时的判断
function processUpdateQueue(fiber, renderLanes) {
  let update = fiber.updateQueue.firstUpdate;
  
  while (update !== null) {
    if (isSubsetOfLanes(renderLanes, update.lane)) {
      // ✅ 优先级匹配，处理这个更新
      newState = getStateFromUpdate(update, newState);
    } else {
      // ❌ 优先级不够，跳过（保留在队列中）
      skippedUpdates.push(update);
    }
    update = update.next;
  }
}
```

**核心流程图：**

```javascript
开始渲染
    ↓
获取 renderLanes（本次要处理的优先级）
    ↓
遍历 Fiber 树
    ↓
对每个节点：检查 fiber.lanes 是否在 renderLanes 中
    ↓
是 → 处理更新（renderWithHooks）
    ↓
否 → 检查 childLanes 是否在 renderLanes 中
    ↓
是 → 复用当前节点，继续遍历子节点
    ↓
否 → 跳过整个子树（bailout）
```

---

### 问题3：子树的“进度”是通过 key 保存的吗？

#### ❌ 错误理解
- **不是通过 key！** key 和进度保存完全无关

#### ✅ 正确答案

子树的"进度"是通过 **Fiber 树的结构 + 全局指针**保存的：

```javascript
// 1. 通过 workInProgress 全局指针保存当前位置
let workInProgress = root.current.alternate; // 当前处理到的节点

// 中断时
function interruptWork() {
  // 保存当前进度（正在处理的节点）
  root.interruptedWork = workInProgress;
  root.interruptedLanes = currentlyRenderingLanes;
  workInProgress = null;
}

// 恢复时
function resumeWork() {
  // 从保存的位置继续
  workInProgress = root.interruptedWork;
  const renderLanes = root.interruptedLanes;
  workLoop(renderLanes);
}

// 2. 通过 Fiber 链表结构保持上下文
const fiber = {
  // 这些指针构成了遍历的"路径"
  child: Fiber | null,    // 向下
  sibling: Fiber | null,  // 向右
  return: Fiber | null,   // 向上
  
  // 保存工作进度
  memoizedProps: any,      // 上次的 props
  memoizedState: any,      // 上次的 state
  updateQueue: any,        // 待处理的更新
};

// 3. 完整的恢复机制
function performUnitOfWork(unitOfWork) {
  const current = unitOfWork.alternate;
  
  // 检查这个节点是否被高优任务影响
  if (!isSubsetOfLanes(renderLanes, unitOfWork.lanes)) {
    // 节点本身不需要处理，但可能有子节点需要
    return unitOfWork.child;
  }
  
  // 需要处理，执行 beginWork
  const next = beginWork(current, unitOfWork, renderLanes);
  
  // 如果 next 有变化，更新 props
  if (next === null) {
    // 没有子节点，进入 completeWork
    completeUnitOfWork(unitOfWork);
  } else {
    // 有子节点，继续向下
    return next;
  }
}

// 4. 进度保存的完整示例
function workLoop(renderLanes) {
  while (workInProgress !== null && !shouldYield()) {
    // 执行工作单元
    workInProgress = performUnitOfWork(workInProgress);
  }
  
  // 如果被中断
  if (workInProgress !== null) {
    // ✅ 进度就保存在 workInProgress 变量中
    // 下次调度时从这里继续
    scheduleWork(workInProgress, renderLanes);
  }
}
```

---

## 完整总结

### 三个关键问题的正确答案

| 问题 | 错误理解 | 正确答案 |
|------|----------|----------|
| **判断是否被高优任务修改** | 通过 key | 通过 Lane + renderLanes |
| **判断机制是什么** | 简单的优先级比较 | 位运算 + bailout 策略 |
| **进度如何保存** | 通过 key | 通过 workInProgress 指针 + Fiber 链表 |

### 核心机制图解

```javascript
// 高优任务打断低优任务的完整流程

1. 低优任务开始渲染
   workInProgress = nodeA
   renderLanes = TransitionLane

2. 处理到 nodeB 时，高优任务到来
   workInProgress = nodeB
   root.interruptedWork = nodeB  // ✅ 保存进度
   root.interruptedLanes = TransitionLane

3. 切换到高优任务
   workInProgress = root.current.alternate
   renderLanes = SyncLane
   开始高优渲染

4. 高优任务完成
   commitRoot()

5. 恢复低优任务
   workInProgress = root.interruptedWork  // ✅ 从保存的位置继续
   renderLanes = root.interruptedLanes
   继续处理 nodeB
```

### 一句话总结

> **React 通过 Lane 模型判断"要不要做"，通过 workInProgress 指针记住"做到哪了"，两者配合实现高优任务的可打断和可恢复。**
