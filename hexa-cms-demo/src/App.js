import './App.css';
// 导入我们刚刚写的组件
import Header from './components/Header'; 
import Sidebar from './components/Sidebar';
import ArticleList from './components/ArticleList';
import React, { useMemo, useState } from 'react';

function App() {
  const [activeKey, setActiveKey] = useState('articles');

  const mainTitle = useMemo(() => {
    switch (activeKey) {
      case 'dashboard':
        return '仪表盘';
      case 'articles':
        return '文章管理';
      case 'categories':
        return '分类管理';
      case 'settings':
        return '系统设置';
      default:
        return '控制台';
    }
  }, [activeKey]);

  return (
    <div className="app-container">
       {/* 使用大写字母开头的自定义组件 */}
       <Header />
       
       <div className="main-layout">
          <Sidebar activeKey={activeKey} onSelect={setActiveKey} />

          <main className="cms-main" aria-label="主内容区">
            <div className="cms-pageHeader">
              <div className="cms-pageTitle">{mainTitle}</div>
            </div>

            {activeKey === 'articles' ? (
              <ArticleList />
            ) : (
              <section className="cms-card">
                <div className="cms-card__header">
                  <div className="cms-card__title">{mainTitle}</div>
                </div>
                <div className="cms-card__body">
                  <div className="cms-placeholder">
                    当前模块：<span className="cms-mono">{activeKey}</span>
                  </div>
                </div>
              </section>
            )}
          </main>
       </div>
    </div>
  );
}

export default App;

