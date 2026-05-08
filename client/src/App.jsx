import { BrowserRouter, Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';
import { Layout, Menu } from 'antd';
import { BookOutlined, CheckSquareOutlined, TrophyOutlined, ClockCircleOutlined, LogoutOutlined } from '@ant-design/icons';
import { useState, useEffect } from 'react';
import { message } from 'antd';

// 导入所有页面组件
import Login from './pages/Login';
import Register from './pages/Register';
import Courses from './pages/Courses';
import Tasks from './pages/Tasks';
import Goals from './pages/Goals';
import Focus from './pages/Focus';

const { Content } = Layout;

// 检测是否为手机端
function useIsMobile() {
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);
  return isMobile;
}

// 主内容组件
function MainContent() {
  const [token, setToken] = useState(localStorage.getItem('token'));
  const navigate = useNavigate();
  const location = useLocation();
  const isMobile = useIsMobile();

  // 监听 token 变化
  useEffect(() => {
    const handleStorageChange = () => {
      setToken(localStorage.getItem('token'));
    };
    window.addEventListener('storage', handleStorageChange);
    const handleTokenChange = () => {
      setToken(localStorage.getItem('token'));
    };
    window.addEventListener('tokenChange', handleTokenChange);
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('tokenChange', handleTokenChange);
    };
  }, []);

  // 退出登录
  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('username');
    setToken(null);
    window.dispatchEvent(new Event('tokenChange'));
    message.success('退出成功');
    navigate('/login');
  };

  if (!token) {
    return (
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="*" element={<Navigate to="/login" />} />
      </Routes>
    );
  }

  const menuItems = [
    { key: '/courses', icon: <BookOutlined />, label: '课程' },
    { key: '/tasks', icon: <CheckSquareOutlined />, label: '任务' },
    { key: '/goals', icon: <TrophyOutlined />, label: '目标' },
    { key: '/focus', icon: <ClockCircleOutlined />, label: '专注' },
  ];

  // 移动端布局
  if (isMobile) {
    return (
      <Layout style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
        <div style={{ padding: '12px 16px', fontWeight: 'bold', color: '#1890ff', fontSize: 16, borderBottom: '1px solid #f0f0f0', background: '#fff' }}>
          学途时光
        </div>
        <Content style={{ flex: 1, overflow: 'auto', background: '#f5f5f5' }}>
          <Routes>
            <Route path="/courses" element={<Courses />} />
            <Route path="/tasks" element={<Tasks />} />
            <Route path="/goals" element={<Goals />} />
            <Route path="/focus" element={<Focus />} />
            <Route path="*" element={<Navigate to="/courses" />} />
          </Routes>
        </Content>
        <Menu
          mode="horizontal"
          selectedKeys={[location.pathname]}
          onClick={({ key }) => key === '/logout' ? logout() : navigate(key)}
          items={[
            ...menuItems,
            { key: '/logout', icon: <LogoutOutlined />, label: '退出' }
          ]}
          style={{ borderTop: '1px solid #f0f0f0' }}
        />
      </Layout>
    );
  }

  // 桌面端布局
  return (
    <Layout style={{ minHeight: '100vh', width: '100%' }}>
      <Layout.Sider width={200} theme="light" style={{ flexShrink: 0 }}>
        <div style={{ textAlign: 'center', padding: '20px 0', fontWeight: 'bold', color: '#1890ff', fontSize: 16, borderBottom: '1px solid #f0f0f0' }}>学途时光</div>
        <Menu
          mode="inline"
          selectedKeys={[location.pathname]}
          onClick={({ key }) => key === '/logout' ? logout() : navigate(key)}
          items={[
            ...menuItems,
            { key: '/logout', icon: <LogoutOutlined />, label: '退出登录' }
          ]}
        />
      </Layout.Sider>
      <Content style={{ padding: '20px', background: '#f5f5f5', width: '100%', overflow: 'auto' }}>
        <Routes>
          <Route path="/courses" element={<Courses />} />
          <Route path="/tasks" element={<Tasks />} />
          <Route path="/goals" element={<Goals />} />
          <Route path="/focus" element={<Focus />} />
          <Route path="*" element={<Navigate to="/courses" />} />
        </Routes>
      </Content>
    </Layout>
  );
}

// 根组件
export default function App() {
  return (
    <BrowserRouter>
      <MainContent />
    </BrowserRouter>
  );
}