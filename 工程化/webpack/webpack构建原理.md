# webpack的构建原理
1. 通过Entry创建初始的入口文件，遍历AST树收集所有的文件，将有所的文件的路径转为绝对路径
2. 生成Chunk:
    1. Entry Chunk: 每个入口文件生成Chunk
    2. Async Chunk ：每个import 生成Chunk
    3. Split Chunk : 根据optimization.split 生成chunk文件
3. 模块话的的处理：
    根据配置对Loader进行链式调用，每个Loader本质是一个函数，将源文件转为webpack可识别的文件，比如scss-loader css-loader；
    将所有的文件转化为webpack运行时的语句，比如将import 转为__webpack.require__；
4. 模板的渲染:
    生成RunTime 的伪代码，包含模块的加载、缓存等
    ```JS
    function getModule(moduleId){
        if(cacheModule[moduleId]) return cacheModule[moduleId];
        const cacheModule = {exports:{}};
        modules[moduleId](module,module.exports,webpack.require);
        return module.exports
    }
    ``` 
    拼接chunk ，生成Assets文件
4. 优化(plugin):
     对构建流程进行自定义的优化处理；比如：
        1. Tree-shaking，标记未使用的模块、变量等；
        2. ScopingHoisting: 合并模块作用域，减少闭包
     每个plugin本身是一个class,内部都有一个apply方法，在webpack执行的时候会默认执行一次。plugin内部可以访问到webpack的上下文 


