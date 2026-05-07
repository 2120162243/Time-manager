import React from 'react';

function Sidebar(props) {
    return (
      <div className="sidebar" style={{ width: '200px', background: '#f4f4f4' }}>
        <ul style={{ listStyle: 'none', padding: '10px' }}>
          <li>
            <button onClick={() => props.changeMenu('article')}>文章管理</button>
          </li>
          <li>
            <button onClick={() => props.changeMenu('settings')}>系统设置</button>
          </li>
        </ul>
      </div>
    );
  }
  export default Sidebar;