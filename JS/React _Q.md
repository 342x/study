1. 说说对受控组件和非受控组件的理解，以及应用场景?
- 受控组件和非受控组件的核心区别就在于React是否能对其过程、状态进行控制，
- 比如表单的提交：这就是一个典型的受控组件，我们可以在rule中制定规则，对其进行约束
- 文件上传，就是一个典型的非受控组件，我们对其在操作的时候数据类型没办法进行控制，只能对其结果进行验证

2. 你在React项目中是如何使用Mobx?项目结构是如何划分的?
- 在进行项目的划分的时候需要结合业务场景，比如是否有公共层的接入，是否要对公共层进行处理，对公共层进行封装单独的store,以及模块与模块之间联系，数据交互等这些操作。比如之前的乳腺智能影像模块，这是一个医疗影像的项目，同时有公共层的接入，首先我们从项目整体进行划分为： 原始的DIcom数据，Ai的数据结果，对AI数据的保留和拆分，页面分为左侧导航模块、影像模块、病灶检出模块，诊断结果模块、报告模块，患者模块 、及视图工具和项目自身的工具等。根据这些模块及项目的特性，医疗数据的原始数据是需要保存的涉及到后期的审查，那根据这些情况我们会对项目进行以下的拆分：
- 1. rootStore 项目的跟节点状态
- 2. dataStore  数据的Store ，内部分为原始数据store，和自定义的数据store（对源数据的一些操作更新）
    - sourceStore 用来存放原始数据， 向外暴露数据的，但禁止操作数据
    - customDataStore  用来存放修改后的数据
- 2. ToolsStore (工具的状态) 对整体的工具进行封装抽离，只针对工具
    - commonToolsStore 公共的数据层处理（commonStore接入公共层，同时对公共数据进行封装抽离）
    -  MgToolsStore  项目自身的工具状态
- 2. leftNavBarStore 左侧导航视图的状态， 根据dataStore中拆分出来的数据进行导航视图的数据处理，该状态只进行存放相关功能，标记当前视图（某个series），序列化的信息处理
- 3. seriesStore ： 存放每个序列的信息，用来存放该序列的检查信息及序列的所有影像数据；内部拆分为单一影像store(ItmeImageStore)，用来存放单一影像的信息，标注信息（markStore）、病灶检出信息（lesionsStore）、诊断结果（resultStore
- 4. patientStore 患者信息，只用来存储患者的个人信息
- 5. reportStore : 用来存放报告的信息，整体报告及单一的报告，整体报告由单一报告进行处理，并进行单一的报告的合并逻辑


3. 说说对Mobx中间件的理解?常用的中间件有哪些?实现原理?
- mobx本身是没有中间件的，但是在实际的业务常见中呢我们可以通过spy（全局的事件县城）来监听event的类型进行一些特殊的处理，比如我们整体的改动次数或者是通过autorun /reaction/when等方式 来进行实现 。


4. 说说你对Mobx的理解?其工作原理?
- mobx就是一个响应式数据状态管理器，在6.0版本之前呢是基于Object.defineProperty来实现的，会有一个缺陷就是对于对象的操作可能不是太友好，在6.0之后是通过代理proxy来实现的。 他的工作流：state->派生操作->更新state->触发响应，但是在mobx 中他是惰性求职的，比如我们定义了个@observable count,但是这个count没有被引用那么他是不会去监听响应的，只有当页面有对于count的引用，并且在count被触发改变的时候才会去计算 响应。 所以他是惰性求值的。 
- mobx状态管理器内部的最小的原子是atom，每个atom呢都有一个reportStarted和reportChanged 和end方法，状态监听开始、状态发生改变、结束了他的依赖/监听， 这样的好处是他不会将所有的状态一致处于监听状态，可以减小不必要的开销，只有这个数据被使用/依赖的时候才会触发的响应。

5. 说说你对immutable的理解?如何应用在react项目中?
- immutable就是数据的不可变性 持久化。 在项目中我们可以使用immutable.js来进行相关的处理，他是完全符合react生态系统的
6. 说说React Jsx转换成真实DOM过程?
- React.jsx 本质就是一个js对象，内部是对属性、状态、文本等等的描述，React在18版本之后通过createRoot的方法创建节点.

7. 说说你在React项目是如何捕获错误的?
- 通过supsense组件来对组件进行包裹，制定回退的UI来进行响应
- 通过全局的错误的捕捉来进行响应
8. 说说React服务端渲染怎么做?原理是什么?

9. React Fiber是如何实现更新过程可控?Fiber 为什么是 React 性能的一个飞跃?
 - React Fiber实现更新过程的可控主要是因为任务的可中断； 通过currentMode、Lanne模型、时间切片来共实现它的更新过程可控及中断
 - Fiber内部是分为2个阶段，及协调阶段（render极端）和Commmit阶段；只有在render阶段是可中断的在commit阶段是不可中断的因为在这个阶段已经开始操作真实的DO么
-  详细的小阶段：
    - benginwork（递） 阶段 ，这个阶段主要是进行props的比较 判断哪些是可以更新的、复用的、同时返回下一个节点
    - complete（归） 阶段： 根据上一阶段的信息进行创建/更新节点，构建Effect链表，向上冒泡副作用,
    - commitRoot（Commit阶段的开始）：
        beforeMutation： 处理snap标记，调度Passive的标记（准备异步执行）
        mutation阶段： 处理各种及操作（增删改）断开旧的引用
        Layout阶段：处理update的标记（首次渲染/更新）的操作的地方 链接新的Ref 处理layoutEffect（同步执行） 
        paient 浏览器绘制  异步操作开始（useEffect）
- 并发模式并不是一个真正的并发， 而是react内部通过lanne（车道）模型对所有的任务进行优先级的一个标记，lanne是一个32位的2进制的数据，这个主要是因为计算机底层就是2禁止的会更快，且或且等运算符更加快。 内部通过currentTree 和workInProgressTree来记录当前的节点的状态及下一次更新的状态及事件处理的信息，当有优先级更高的任务进来的时候，将当前时间处理的所有的信息都记录来下，当执行完成之后通过判断是否有更高的优先级的任务，如果没有在继续来执行。执行之前会进行一次检查，检查上一次的更新是否有对当前的状态的影响，如果有则直接就舍弃重新开始计算。 
- 更新可控也正是因为这些特性才可以实现。在react 18的版本中我们可以通过useTransition等方法来进行更高优先级任务的调度，在19之后react内部进行了更好的优化，默认开启了高优先级的标志，对所有任务进行了标记，哪些是更高优先级的。我们可以通过固定的api来进行调度
-  Fiber是React性能的飞跃主要是因为在16之后将递归结构的算法改为了fiber，因为递归的方法有一个致命的缺点就是当遇到一个比较大的任务之后当前任务是无法中断的，只能等它执行完之后才能够切换到下一个任务，对用户的交互不好，容易看到白瓶这些问题。16-18 的时候因为没有currentMode 、lanne等这些的实现依然会出现部分问题，比如某个超长任务的执行造成的阻塞。

11. setstate 是同步，还是异步的?
- 在不同的版本的情况下是不一样的，在React的合成事件中是异步的，在浏览器的原生事件、settimeout中是同步的。这样做是对Ui交互的一个很大的提升，因为如果都是同步的，比如在一个事件中我们操作了多个state，那就会频繁更新UI，造成不必要的性能开销，改为异步处理之后相当于我们一次性的更新了批量的state，检查了不必要的性能开销。 在react得fiber算法中又个isbatch还是什么的标记，用来标记是否需要立即执行。同时如果我们需要立即执行的话react也提供了对应的api 
- 在不同的版本中对于同步异步的操作可能不他一样，具体的记不太清楚了可能需要查看下对应的信息，应该是在18之后的版本已经变成除在浏览器的原生事件、settimeout中是同步的，其它的为异步的。
12.  简述下 React 的事件代理机制?
- React的事件代理机制就是把所有的事件都注册到root节点上，然后根据事件类型分发到每个fiber/组件上，这样的好处是 统一了事件的处理，避免了不同的浏览器的兼容处理，在18之前的版本是注册在了document上，18之后是在root上。 内部提供了 preventDefault 和另外一个api来用来阻止默认事件和冒泡的的。

13. 简述下 React 的生命周期?每个生命周期都做了什么?
- 分为三个大的阶段：
    1. 挂载阶段
        - constructor 初始化state、绑定this
        - getDerivedStateFormState 根据props、更新state
        - render 返回渲染jsx函数
    2. 更新阶段
        - getDerivedStateFromState 根据pros根 更新计算state
        - shouldComponentUpdate： 判断是否要进行渲染
        - shouldComponentDidUpdate: Dom更新操作
    3. 销毁阶段
        - componentWillUnmount： 组件即将卸载
14. 为什么不能在循环、条件或嵌套函数中调用 Hooks?
- 根本原因是因为React是通过链表,next指向下一个的state ，如果在这些里边使用的话会破话他的链表结构，导致指针的指向错误进行错误的渲染

15. 如何让 useEffect 支持 async/await?
- 封装方法，然后执行，在回调函数中进行销毁
```js
    useEffect(()=>{
        const fetchData = async ()=>{
            const data = await fetch(url)
            setData(data)
        }
        fetchData();
        return ()=>{
            clearFetchData();
        }
    },[])

```
- 通过IIFE方法
```js
useEffect(()=>{
    (async()=>{
    await xxxx
})()
},[])
```
- 封装Hooks
```js
 function useAsyncEffectHooks(){
    const [date,setData]=useState();
    const fetchData = async ()=>{
        await xxx
    }
    useEffect(()=>{
        fetchData()
    },[])
    return 
 }
 useEffect(()=>{
    useAsyncEffectHooks();
 },[])
```
16. 我们应该在什么场景下使用 useMemo 和 useCallback ?
- 具体的使用场景主要有以下几个方面：
- useMemo
    1. 对于复杂数据的计算、转换，我们可以通过useMemo来缓存，
    2. 对于父子组件的传值，传递给memo包裹的组件用来避免不必要的计算
- usecallback 
    1. 在hooks中的引用，
    2. 父子组件传递函数，避免每次产生不必要的新的函数，
    3. 封装自定义hooks的通过useCallback对函数的缓存
- 总结： 这两个都是react中对于函数的缓存，简单的来说一个是对于状态的缓存一个是对于函数引用的缓存，可以根据具体的情况来进行使用，但是不要过度的使用过
 17. 说说你对 React Hook的闭包陷阱的理解，有哪些解决方案?
-  闭包陷阱： 及在内部引用了外部的函数却没有正常的对状态进行依赖导致没有正常渲染，比如useEffect中使用定时器对某个状态进行改变，但是滴个参数为空
-  解决方案： 传递正常的依赖，
18. React 中，怎么实现父组件调用子组件中的方法?
- 通过props传递，如果组件潜逃较深，则数据追踪和代码的可读性太差；适用于简单的方法或者潜逃比较少
- 使用context 来进行数据的共享
- 借用第三方的状态管理工具 mobx redux等

19. 你常用的 React Hooks 有哪些?
- useEffect  接受两个参数，第一个是回调函数，第二个是依赖项（副作用的所依赖的状态）
- useCallback 用来缓存函数的引用
- usememo 缓存数据
- useContext 数据共享
- useReduce  数据的传递
20. 为什么 react 需要 fiber架构，而 Vue 却不需要?
