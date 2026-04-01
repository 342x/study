import React, { useEffect, useState } from 'react';

const ChildCom = (props)=>{
    const [count,setCount]=useState(0)
    let num = 0;
    console.log(`普通组件进行了渲染:ChildCom,渲染次数${count+1}`,num+1)
    useEffect(()=>{
          console.log('普通组件完成了挂载:ChildCom')
    },[])
    return <div>child-接收到的Props:{props.pCount}-{count}-{num}
        <button onClick ={props.pClick}>child</button>
    </div>
}
export default ChildCom;