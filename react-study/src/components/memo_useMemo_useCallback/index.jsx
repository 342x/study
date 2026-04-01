import React, { useCallback, useEffect, useMemo, useState } from "react";
import ChildCom from "./child";
import MemoChid from "./memoChid";

const Compare = () => {
  const [count, setCount] = useState(0);
  const [count1, setCount1] = useState(0);
  const [testArr, setTestArr] = useState([{ name: "test", id: 1 }]);
  const varArr = [{ name: "AAA", id: 1 }];
  const countUseMeo = useMemo(() => {
    return count1;
  }, []);

  const handlerClick = () => {
    setCount((p) => p + 1);
  };
  const handlerClickCb = useCallback(() => {
    setCount((p) => p + 1);
  }, []);
  return (
    <div>
      <p>compare</p>
      <button onClick={handlerClick}>点击</button>
      <ChildCom pCount={count} pClick={handlerClick} arr={testArr}/>
      <MemoChid
        // varArr={varArr}
        pCount={countUseMeo}
        pClick={handlerClickCb}
        arr={testArr}
      />
    </div>
  );
};
export default Compare;
