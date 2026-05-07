
import './App.css';
import React, { useState } from 'react';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import ArticleList from './components/ArticleList';
import SystemSetting from './components/SystemSetting'; // 假设你已建好此组件
import Counter from './components/Counter';

function App() {
  // 状态：当前高亮的菜单模块，默认是 article
  const [currentMenu, setCurrentMenu] = useState('article');

  return (
    <div>
       <Header />
       <Counter/>
    <div className="app-container" style={{ display: 'flex' }}>
      {/* 将修改状态的“遥控器”通过 Props 传给 Sidebar */}
      <Sidebar changeMenu={setCurrentMenu} />
      
      <div className="main-content" style={{ flex: 1, padding: '20px' }}>
        {/* 条件渲染：根据状态决定右侧渲染什么内容 */}
        {currentMenu === 'article' && <ArticleList />}
        {currentMenu === 'settings' && <SystemSetting />}
      </div>
    </div>
    </div>
  );
}
export default App;
