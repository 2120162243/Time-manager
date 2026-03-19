import './App.css';
// 导入我们刚刚写的组件
import Header from './components/Header'; 
import Sidebar from './components/Sidebar';
import ArticleList from './components/ArticleList';
import SystemSettings from './components/SystemSettings';
import Counter from './components/Counter';
import React, { useMemo, useState } from 'react';

function App() {
  const cmsTitle = 'Hexa-CMS 极客版';

  // 模拟从后端 Node.js 获取到的数据（父组件拿到数据后，通过 Props 下发给子组件）
  const articles = useMemo(
    () => [
      { id: 1, title: 'Node.js 异步编程指南', publishedAt: '2026-03-01' },
      { id: 2, title: 'React 架构拆分实战', publishedAt: '2026-03-05' },
      { id: 3, title: 'MySQL 性能优化', publishedAt: '2026-03-07' },
      { id: 4, title: '用 Hexagonal 架构搭建可演进的 Node 服务', publishedAt: '2026-03-10' },
      { id: 5, title: '内容系统常见坑：草稿、发布与回滚', publishedAt: '2026-03-12' },
    ],
    []
  );

  // 条件渲染核心：记住“当前选中的菜单”
  const [currentMenu, setCurrentMenu] = useState('article');

  const mainTitle = useMemo(() => {
    switch (currentMenu) {
      case 'dashboard':
        return '仪表盘';
      case 'article':
        return '文章管理';
      case 'settings':
        return '系统设置';
      default:
        return '控制台';
    }
  }, [currentMenu]);

  return (
    <div className="app-container">
       {/* 使用大写字母开头的自定义组件 */}
       <Header />
       
       <div className="main-layout">
          {/* 将修改状态的“遥控器”通过 Props 传给 Sidebar */}
          <Sidebar currentMenu={currentMenu} changeMenu={setCurrentMenu} />

          <main className="cms-main" aria-label="主内容区">
            <div className="cms-pageHeader">
              <div className="cms-pageTitle">{mainTitle}</div>
            </div>

            {/* 条件渲染：根据状态决定右侧渲染什么内容 */}
            {currentMenu === 'article' && <ArticleList title={cmsTitle} articles={articles} />}
            {currentMenu === 'settings' && <SystemSettings />}
            {currentMenu === 'dashboard' && <Counter />}
          </main>
       </div>
    </div>
  );
}

export default App;

