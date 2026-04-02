import React from 'react';
import PostList from './components/PostList';

function App() {
  return (
    <div className="App" style={{ backgroundColor: '#f0f2f5', minHeight: '100vh', padding: '20px' }}>
      {/* 顶部导航栏占位 */}
      <header style={{ backgroundColor: '#20232a', color: 'white', padding: '15px 20px', borderRadius: '8px', maxWidth: '800px', margin: '0 auto' }}>
        <h1>Hexa-CMS Dashboard</h1>
      </header>
      
      {/* 核心业务组件：文章列表 */}
      <PostList />
    </div>
  );
}

export default App;