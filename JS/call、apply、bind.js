Function.prototype.custom_call = function(context, ...args) {
    context = context || window;
    const fn = Symbol('fn');
    console.log(context)
    console.log('1. custom_call 内部的 this:', this);
    console.log('2. this 是否是 greet 函数?', this === greet);
    console.log('3. this.name:', this.name); // greet 函数的名字
    
    context[fn] = this;
    
    console.log('4. 此时的 context:', context);
    console.log('5. context[fn] 现在是什么:', context[fn]);
    console.log('6. context[fn] === greet:', context[fn] === greet);
    
    const result = context[fn](...args);
    delete context[fn];
    return result;
}

Function.prototype.custom_apply = function (context,...args){ 
   context = context || window;
   const fn = Symbol('fn');
   context[fn] = this;
   args = args[Symbol.iterator] || typeof(args.length) == 'number' ? Array.from(args) : [];
   const result = context[fn](...args);
   delete context[fn];
   return result
}

Function.prototype.custom_bind = function (context,...args){
        // 原始的调用对象
        const originalFn = this;
        if(typeof originalFn !=='function'){
                throw new TypeError('this is not a function');
        }
         function bindHd(...args2){
          if(new.target){
                return new originalFn(...args,...args2);
          }
                // 普通调用，使用绑定的 context
            return originalFn.apply(context, ...args);
        }
        return bindHd;
}