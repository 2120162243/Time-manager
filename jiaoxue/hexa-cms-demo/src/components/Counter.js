import React, { useState } from 'react';

function Counter() {
  // 2. 声明状态：count是变量名，setCount是修改它的方法，初始值为 0
  const [count, setCount] = useState(0);

  // 3. 定义点击事件的处理函数
  function handleAdd() {
    setCount(count + 1); // 永远不要写 count = count + 1 !
  }

  return (
    <div className="counter-box">
      <p>当前点赞数：{count}</p>
      {/* 4. 事件绑定：驼峰命名 onClick，传入函数名 */}
      <button onClick={handleAdd}>点赞</button>
    </div>
  );
}

export default Counter;