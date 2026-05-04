import React from 'react';
// 1. 引入 React Router 核心路由组件
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

// 2. 引入您的各个业务组件
import Navbar from './components/Navbar'; //  菜单栏
import Login from './components/Login';       // 登录组件
import PostList from './components/PostList'; // 文章列表组件
import Register from './components/Register'; // 注册组件
import PostCreate from './components/PostCreate'; // 创建新文章组件
import PostDetail from './components/PostDetail'; // 文章详情组件
import PostEdit from './components/PostEdit'; // 文章编辑组件

function App() {
  return (
    // 3. 最外层必须用 Router 包裹，使其具备路由监听能力
    <Router>
      <div className="App" style={{ backgroundColor: '#f0f2f5', minHeight: '100vh', padding: '20px' }}>
        
        {/* 顶部导航栏占位 (这部分在 Router 内部，且在 Routes 外部，意味着它在所有页面都会显示) */}
        {/* <header style={{ backgroundColor: '#20232a', color: 'white', padding: '15px 20px', borderRadius: '8px', maxWidth: '800px', margin: '0 auto', marginBottom: '20px' }}>
          <h1>Hexa-CMS Dashboard</h1>
        </header> */}
         {/* 将菜单栏放在 Routes 的外面，确保它在所有路由下都常驻顶部 */}
         <div style={{ maxWidth: '900px', margin: '0 auto' }}>
            <Navbar /> 
        
        {/* 4. 核心路由配置区：根据浏览器地址栏的 URL 动态渲染不同的组件 */}
        <Routes>
          {/* 默认首页自动重定向到登录页 */}
          <Route path="/" element={<Navigate to="/login" replace />} />
          
          {/* 当访问 /login 时，只渲染 Login 组件 */}
          <Route path="/login" element={<Login />} />

         {/* 当访问 /register 时渲染注册页面 */}
          <Route path="/register" element={<Register />} />
          
          {/* 当访问 /admin/dashboard (或者 /post) 时，渲染 PostList 组件 */}
          <Route path="/admin/dashboard" element={<PostList />} />
          
          {/* 选配：如果您习惯访问 /post，也可以将它映射过来 */}
          <Route path="/post" element={<PostList />} />

          {/* 当访问 /create-post 时，渲染 PostCreate 组件 */}
          <Route path="/post/new" element={<PostCreate />} />

          {/* 动态路由，:id 代表文章的唯一标识符 */}
          <Route path="/post/:id" element={<PostDetail />} />

          <Route path="/post/edit/:id" element={<PostEdit />} />

        </Routes>
        
      </div>

      </div>
    </Router>
  );
}

export default App;