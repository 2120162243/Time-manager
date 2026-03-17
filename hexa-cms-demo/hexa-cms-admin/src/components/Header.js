// src/components/Header.js
import React from 'react';

// 1. 定义一个首字母大写的函数
function Header() {
  return (
    <header className="cms-header" style={{ backgroundColor: '#282c34', color: 'white', padding: '15px' }}>
      <h2>Hexa-CMS 管理控制台</h2>
    </header>
  );
}

// 2. 导出这个组件，让别人能用它
export default Header;

