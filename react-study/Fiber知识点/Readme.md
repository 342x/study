* 关于Fiber

1. 16.0首次引入Fiber架构，16.8 引入Hooks  18.0推出了Concurrent Mode并发模式。
    1. 在18.0之前是否可以中断渲染？ 
    - 可以。但是之前的Fiber架构是只能在一个fiber任务完成后才能中断渲染，也就是每个Fiber任务之间的空隙进行检查是否需要进行中断。
      在`18.0`之后引入了完整的高并发模式(`currentMode`)，真正实现了完全意义上的可中断渲染。即可以在一个Fiber任务执行的时候进行中断，这主要是因为有了`Lane`模型，优先级管理。
      核心：`CurrentMode: 时间切片+Lane+双重渲染树`

   16 之前的算法为递归算法，会造成浏览器卡顿，主要原因就是递归算法无法中断，只能等等递归结束。
   16 引入Fiber之后，通过链表结构+双重渲染树实现了可中断模式，提高了整体的性能 。但是这个时候就出现了新的问题，比如一个原子组件的更新需要耗时很长，那么其它原子组件的更新就会因为时间切片被阻塞。主要原因是这个时候虽然已经有了时间切片的概念，但是时间切片是完全不可控的，它只能在两个原子组件的空闲来进行判断是否需要中断。
   18之后引入了ConcurrnetMode高并发模式，实现了完全的可中断模式，其主要核心： `时间切片+Lane+双重渲染树`。
    - 注：且可以通过transition手动来控制优先级。transition只是一个用来优化的工具。
   19之后默认开了transition,duiblerender，并且将transition的优先级提升到HIGH，并且将doublerender的优先级提升到MEDIUM。19在底层做的"提升优先级"，是让优先级系统更智能、更自动化。开发者不再需要时刻思考"这个更新该用哪个优先级"，而是专注于业务逻辑，React 在底层帮你做出最优的调度决策。

Fiber的结构： 链表结构
Fiber的几个关键点：
1. 拆分为单元节点，及Fiber节点，每个单元节点对应一个Fiber节点，所有的Fiber节点又构成了一个树。
2. 链接属性：每个节点都有 child（子）,sibling（兄弟）,return（父），让React知道如何更新，从哪里更新
3. 双缓冲： React会生成两个树，一个是当前（current tree）的树，一个是新的树（workInProgress tree），每次都通过这两个树进行比较，找出差异进行更新，然后把workInProgress tree赋给currentTree,一直这样交替，React就可以做到只更新有差异的部分，从而提高性能。
4. state和props：memoizedProps（上次使用的状态）,pendingProps（即将更新的状态）,memoizedState（当前在用的状态），通过这三个状态，react进行当前状态的更新
5. 副作用追踪： flags和subtreeFlags(通过16位的二进制数来标记，主要是因为底层是二进制的， Cpu处理起来会更快)
    - flags： 用来标记当前Fiber节点是否有副作用，比如是否需要更新，是否需要删除，是否需要插入等。
    - subtreeFlags： 用来标记当前Fiber节点的子树是否有副作用。
Fiber的更新过程分为2个阶段：Render阶段和Commit阶段，Render阶段又称为协调阶段（Reconciliation）
  - Render阶段：
    1. benginWork（递阶段）
         比较pros和State props，标记哪些节点需要更新，哪些需要复用，返回下个腰处理的节点
    2. completeWork（归阶段）
         创建/更新节点： 构建Effects 链表，向上冒泡副作用
- Commit阶段：
    1. beforeMutation 
        处理snap标记 
        处理Passive标记
    2. mutaition:
        真正的开始处理各种DOM操作，（增删改查）
    3. layout:
        处理update标记，componentDidMount\componentDidUpdate
        处理Ref标记（先断开）
        处理Layout标记（uselayoutEffect开始同步执行，可以理解为开始布局？）
        处理Passive标记,（usecallback开始同步执行,useEffect开始异步执行？）

容易混淆点：
  - `completeWork`的作用中的： 构建`Effects`列表、向上冒泡副总用、构建/更新DOM结构（向下并归泡），这里的构建/更新DOM结构和`commit`阶段的`mutaion`的`DOM`操作并不一致，`commpleteWork`中的只是构建`DOM树`存在内存中，并没有真正的进行视图的更新而`commit`阶段的`mutation`才是真正的进行视图的更新
------------------
