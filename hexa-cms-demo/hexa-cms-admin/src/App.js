import React, { useState } from 'react';
import './App.css';
// 导入我们刚刚写的组件
import Header from './components/Header'; 
import Sidebar from './components/Sidebar';
import ArticleList from './components/ArticleList';
import Dashboard from './pages/Dashboard';
import Categories from './pages/Categories';
import Settings from './pages/Settings';

function App() {
  const [activeKey, setActiveKey] = useState('articles');

  return (
    <div className="app-container">
       {/* 使用大写字母开头的自定义组件 */}
       <Header />
       
       <div className="cms-shell">
          <Sidebar activeKey={activeKey} onSelect={setActiveKey} />

          <main className="cms-main">
            {activeKey === 'dashboard' ? <Dashboard /> : null}
            {activeKey === 'articles' ? <ArticleList /> : null}
            {activeKey === 'categories' ? <Categories /> : null}
            {activeKey === 'settings' ? <Settings /> : null}
          </main>
       </div>
    </div>
  );
}

export default App;


