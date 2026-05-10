import { BrowserRouter, Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';
import { Layout, Menu } from 'antd';
import {
  BookOutlined,
  CheckSquareOutlined,
  TrophyOutlined,
  ClockCircleOutlined,
  LogoutOutlined,
} from '@ant-design/icons';
import { useState, useEffect, useCallback } from 'react';
import { message } from 'antd';

import Login from './pages/Login';
import Register from './pages/Register';
import Courses from './pages/Courses';
import Tasks from './pages/Tasks';
import Goals from './pages/Goals';
import Focus from './pages/Focus';

const { Content, Sider } = Layout;

// 侧边栏菜单配置
const MENU_ITEMS = [
  { key: '/courses', icon: <BookOutlined />, label: '课程' },
  { key: '/tasks', icon: <CheckSquareOutlined />, label: '任务' },
  { key: '/goals', icon: <TrophyOutlined />, label: '目标' },
  { key: '/focus', icon: <ClockCircleOutlined />, label: '专注' },
];

const LOGOUT_ITEM = { key: '/logout', icon: <LogoutOutlined />, label: '退出登录' };

// 受保护的路由
const PROTECTED_ROUTES = [
  { path: '/courses', element: <Courses /> },
  { path: '/tasks', element: <Tasks /> },
  { path: '/goals', element: <Goals /> },
  { path: '/focus', element: <Focus /> },
];

function useIsMobile() {
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);
  return isMobile;
}

function useToken() {
  const [token, setToken] = useState(localStorage.getItem('token'));

  useEffect(() => {
    const syncToken = () => setToken(localStorage.getItem('token'));
    window.addEventListener('storage', syncToken);
    window.addEventListener('tokenChange', syncToken);
    return () => {
      window.removeEventListener('storage', syncToken);
      window.removeEventListener('tokenChange', syncToken);
    };
  }, []);

  return token;
}

function MainContent() {
  const token = useToken();
  const navigate = useNavigate();
  const location = useLocation();
  const isMobile = useIsMobile();

  const logout = useCallback(() => {
    localStorage.removeItem('token');
    localStorage.removeItem('username');
    window.dispatchEvent(new Event('tokenChange'));
    message.success('退出成功');
    navigate('/login');
  }, [navigate]);

  // 未登录 → 仅显示登录/注册页
  if (!token) {
    return (
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="*" element={<Navigate to="/login" />} />
      </Routes>
    );
  }

  const handleMenuClick = ({ key }) => {
    if (key === '/logout') {
      logout();
    } else {
      navigate(key);
    }
  };

  // 桌面端布局
  if (!isMobile) {
    return (
      <Layout style={{ minHeight: '100vh', width: '100%' }}>
        <Sider width={200} theme="light" style={{ flexShrink: 0 }}>
          <div
            style={{
              textAlign: 'center',
              padding: '20px 0',
              fontWeight: 'bold',
              color: '#1890ff',
              fontSize: 16,
              borderBottom: '1px solid #f0f0f0',
            }}
          >
            学途时光
          </div>
          <Menu
            mode="inline"
            selectedKeys={[location.pathname]}
            onClick={handleMenuClick}
            items={[...MENU_ITEMS, LOGOUT_ITEM]}
          />
        </Sider>
        <Content style={{ padding: 20, background: '#f5f5f5', overflow: 'auto' }}>
          <Routes>
            {PROTECTED_ROUTES.map((r) => (
              <Route key={r.path} path={r.path} element={r.element} />
            ))}
            <Route path="*" element={<Navigate to="/courses" />} />
          </Routes>
        </Content>
      </Layout>
    );
  }

  // 移动端布局
  return (
    <Layout style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <div
        style={{
          padding: '12px 16px',
          fontWeight: 'bold',
          color: '#1890ff',
          fontSize: 16,
          borderBottom: '1px solid #f0f0f0',
          background: '#fff',
        }}
      >
        学途时光
      </div>
      <Content style={{ flex: 1, overflow: 'auto', background: '#f5f5f5' }}>
        <Routes>
          {PROTECTED_ROUTES.map((r) => (
            <Route key={r.path} path={r.path} element={r.element} />
          ))}
          <Route path="*" element={<Navigate to="/courses" />} />
        </Routes>
      </Content>
      <Menu
        mode="horizontal"
        selectedKeys={[location.pathname]}
        onClick={handleMenuClick}
        items={[...MENU_ITEMS, { ...LOGOUT_ITEM, label: '退出' }]}
        style={{ borderTop: '1px solid #f0f0f0' }}
      />
    </Layout>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <MainContent />
    </BrowserRouter>
  );
}
