import React, { useState } from 'react';

function Counter() {
  const [count, setCount] = useState(0);

  function handleAdd() {
    setCount(count + 1);
  }

  return (
    <section className="cms-card">
      <div className="cms-card__header">
        <div>
         
          <div className="cms-card__subtitle">演示：useState 保存点赞数，点击按钮触发 setCount 重新渲染。</div>
        </div>
      </div>
      <div className="cms-card__body">
        <div className="cms-placeholder">
          当前点赞数：<span className="cms-mono">{count}</span>
        </div>
        <div style={{ marginTop: 12 }}>
          <button type="button" className="cms-btn cms-btn--primary" onClick={handleAdd}>
            点赞
          </button>
        </div>
      </div>
    </section>
  );
}

export default Counter;

