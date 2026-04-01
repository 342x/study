import { useState, useEffect, useCallback } from "react";

const useLocalStorageInfo = (key, initialValue = "") => {
  const [localValue, setLocalValue] = useState(() => {
    try {
      const storedValue = window.localStorage.getItem(key);
      return storedValue ? JSON.parse(storedValue) : initialValue;
    } catch (error) {
      console.error("Error reading from localStorage:", error);
      return initialValue;
    }
  });

  // 获取值的方法
  const getValue = useCallback(() => {
    try {
      const itemValue = window.localStorage.getItem(key);
      return itemValue ? JSON.parse(itemValue) : initialValue;
    } catch (error) {
      console.error("Error getting value:", error);
      return initialValue;
    }
  }, [key, initialValue]);

  // 设置值的方法
  const setValue = useCallback(
    (value) => {
      try {
        const valueToStore = value instanceof Function ? value(localValue) : value;
        setLocalValue(valueToStore);
        window.localStorage.setItem(key, JSON.stringify(valueToStore));
        window.dispatchEvent(new Event("storage"));
      } catch (error) {
        console.error("Error setting value:", error);
      }
    },
    [key, localValue]
  );

  // 监听其他标签页的变化
  useEffect(() => {
    const handlerChangeValue = (event) => {
      if (event.key === key) {
        try {
          const newValue = event.newValue 
            ? JSON.parse(event.newValue) 
            : initialValue;
          setLocalValue(newValue);
        } catch (error) {
          console.error("Error handling storage change:", error);
        }
      }
    };

    window.addEventListener("storage", handlerChangeValue);
    return () => {
      window.removeEventListener("storage", handlerChangeValue);
    };
  }, [key, initialValue]);

  // 返回当前值和方法
  return {
    value: localValue,  // 添加当前值
    getValue,
    setValue
  };
};

export default useLocalStorageInfo;