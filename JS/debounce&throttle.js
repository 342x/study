// 防抖
const debounce = (fn, delay) => {
  let timer = null;
  return function (...args) {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => {
      fn.apply(this, args);
    }, delay);
  };
};

const throttle = (fn, interval) => {
  let lastTime = 0;
  return function (...args) {
   let now = Date.now();
   if(lastTime + interval > now){
     fn.apply(this, args);
     lastTime = now;
   }
  };
};
