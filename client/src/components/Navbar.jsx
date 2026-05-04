import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';

const Navbar = () => {
    const navigate = useNavigate();
    const location = useLocation();
    
    // 从 localStorage 提取当前登录的用户信息
    const userStr = localStorage.getItem('cms_user');
    const user = userStr ? JSON.parse(userStr) : null;

    // 安全退出功能
    const handleLogout = () => {
        if(window.confirm("确定要退出登录吗？")) {
            localStorage.removeItem('cms_user'); // 清除本地状态
            navigate('/login'); // 重定向回登录页
        }
    };

    // 如果处于登录或注册页面，为了界面纯净，不渲染完整的控制台导航
    if (location.pathname === '/login' || location.pathname === '/register') {
        return (
            <header style={{ backgroundColor: '#20232a', color: 'white', padding: '15px 20px', borderRadius: '8px', marginBottom: '20px', textAlign: 'center' }}>
                <h1>Hexa-CMS 欢迎您</h1>
            </header>
        );
    }

    return (
        <nav style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#20232a', padding: '15px 20px', color: 'white', borderRadius: '8px', marginBottom: '20px' }}>
            <div style={{ fontWeight: 'bold', fontSize: '1.4em' }}>
                <Link to="/post" style={{ color: 'white', textDecoration: 'none' }}>Hexa-CMS Dashboard</Link>
            </div>
            
            {user ? (
                <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
                    <span style={{ color: '#61dafb' }}>👋 欢迎，{user.username}</span>
                    <Link to="/post" style={{ color: 'white', textDecoration: 'none' }}>文章大盘</Link>
                    <Link to="/post/new" style={{ color: 'white', textDecoration: 'none' }}>发布文章</Link>
                    <button onClick={handleLogout} style={{ backgroundColor: '#dc3545', color: 'white', border: 'none', padding: '5px 15px', borderRadius: '4px', cursor: 'pointer' }}>
                        退出登录
                    </button>
                </div>
            ) : (
                <Link to="/login" style={{ color: 'white', textDecoration: 'none' }}>请重新登录</Link>
            )}
        </nav>
    );
};

export default Navbar;