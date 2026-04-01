import React, { useEffect, useState, memo } from "react";

const MemoChildCom = (props) => {
  const [count, setCount] = useState(0);
  let num = 0;
  console.log(`Memo组件进行了渲染:ChildCom,渲染次数${count + 1}`, num + 1);
  useEffect(() => {
    console.log("MEMO组件完成了挂载:ChildCom");
  }, []);
  return (
    <div>
      memoChild---{props.pCount}-{count}-{num}
      <div>----</div>
      <div>
        {props?.arr.map((item) => (
          <span key={item.id}>{item?.name}</span>
        ))}
      </div>
      <div>
        普通数组-非state---
        {/* {props?.varArr.map((item) => (
          <span key={item.id}>{item?.name}</span>
        ))} */}
      </div>
      <button onClick={props.pClick}>MemoCHild</button>
    </div>
  );
};
export default memo(MemoChildCom);
