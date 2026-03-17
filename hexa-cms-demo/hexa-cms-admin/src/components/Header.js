// src/components/Header.js
import React from 'react';

// 1. 定义一个首字母大写的函数
function Header() {
  return (
    <header className="cms-header">
      <div className="cms-headerInner">
        <h2 className="cms-headerTitle">Hexa-CMS 管理控制台</h2>
        <div className="cms-headerRight">
          <div className="cms-headerTag">Admin</div>
        </div>
      </div>
    </header>
  );
}

// 2. 导出这个组件，让别人能用它
export default Header;

