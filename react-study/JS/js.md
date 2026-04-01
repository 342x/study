好的！现在开始 JavaScript 基础面试。我会由浅入深地问你一系列问题，请认真回答。

---

## 第一轮：基础概念

### 请解释 JavaScript 中的变量提升（Hoisting）是什么？var、let、const 在变量提升上有什么区别？
    1. 变量提升是指声明一个变量之后，该变量会被提升到作用域顶部
    2. var、let、const 在提升上的区别是 var 可进行提升，另外两个不行。
---
### 什么是闭包（Closure）？请举一个实际开发中使用闭包的例子，并说明闭包可能造成的问题。**
// 闭包的正确定义：
// 闭包是指函数能够记住并访问它的词法作用域，即使这个函数在它的词法作用域之外执行

```js
function debounce(fn, delay) {
  let timer = null;  // 闭包保持这个变量
  
  return function(...args) {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => {
      fn.apply(this, args);
      timer = null;
    }, delay);
  };
}

// 使用
const debouncedSearch = debounce((query) => {
  console.log('搜索:', query);
}, 500);

// 计数器（保持状态）
function createCounter() {
  let count = 0;  // 闭包保持这个变量
  
  return {
    increment: () => ++count,
    decrement: () => --count,
    getCount: () => count
  };
}

const counter = createCounter();
console.log(counter.increment()); // 1
console.log(counter.increment()); // 2
console.log(counter.getCount());  // 2

// 闭包造成的内存泄漏
function memoryLeak() {
  const largeData = new Array(1000000).fill('data');
  
  return function() {
    // 这个函数保持了 largeData 的引用
    console.log(largeData.length); 
    // largeData 永远不会被垃圾回收！
  };
}

// 正确做法：用完释放

function noLeak() {
  const largeData = new Array(1000000).fill('data');
  
  return function() {
    console.log(largeData.length);
    // 使用后主动释放
    largeData = null;
  };
}
```
---

### 请解释 this 的指向规则。在以下代码中，console.log 分别输出什么？为什么？**

```javascript
const obj = {
  name: 'obj',
  foo: function() {
    console.log(this.name);
  },
  bar: () => {
    console.log(this.name);
  }
};

obj.foo(); //obj
obj.bar(); // undefined

const foo = obj.foo;
foo(); //undefined
```
## 原型链与继承

### 请解释 JavaScript 中的原型链（Prototype Chain）是什么？以下代码的输出结果是什么？为什么？**

```javascript
function Person(name) {
  this.name = name;
}

Person.prototype.sayHello = function() {
  return `Hello, I'm ${this.name}`;
};

function Student(name, grade) {
  Person.call(this, name);
  this.grade = grade;
}

Student.prototype = Object.create(Person.prototype);
Student.prototype.constructor = Student;

Student.prototype.sayHello = function() {
  return `Hello, I'm ${this.name}, grade ${this.grade}`;
};

const student = new Student('Tom', 5);

console.log(student.sayHello()); //Hello, I'm Tom
console.log(student.toString()); // [object obejct]
console.log(student.hasOwnProperty('name')); // true
console.log(student.hasOwnProperty('sayHello')); //false 
console.log(student.__proto__ === Student.prototype); // true
console.log(Student.prototype.__proto__ === Person.prototype); //true 
console.log(Person.prototype.__proto__ === Object.prototype); //true
```

---

###  请解释 new 操作符执行时发生了什么？手写一个 `_new` 函数模拟 new 的行为。**

---

### 问题 6
**请解释 ES6 的 class 语法和传统构造函数+原型的方式有什么异同？以下代码的输出是什么？**

```javascript
class Animal {
  constructor(name) {
    this.name = name;
  }
  
  speak() {
    console.log(`${this.name} makes a sound.`);
  }
}

class Dog extends Animal {
  constructor(name, breed) {
    super(name);
    this.breed = breed;
  }
  
  speak() {
    console.log(`${this.name} barks.`);
  }
  
  static info() {
    return 'This is a Dog class';
  }
}

const animal = new Animal('Generic');
const dog = new Dog('Rex', 'Husky');

animal.speak(); // Generic
dog.speak(); // Rex

console.log(dog instanceof Dog); //true 
console.log(dog instanceof Animal); //true 
console.log(dog instanceof Object); // true

console.log(Dog.info()); 
// This is a Dog class"

// console.log(dog.info()); // 这行会输出什么？
// TypeError: dog.info is not a function
```

---


