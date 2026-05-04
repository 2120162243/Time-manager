import React, { useState } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';

const Login = () => {
    // 状态管理接管表单数据
    const [formData, setFormData] = useState({ username: '', password: '' });
    const [errorMsg, setErrorMsg] = useState('');
    const navigate = useNavigate();
    
    // 接收从注册页面传来的成功提示信息
    const location = useLocation();
    const successMsg = location.state?.successMsg || '';

    // 监听输入变化
    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    // 提交登录表单
    const handleSubmit = async (e) => {
        e.preventDefault();
        setErrorMsg('');

        try {
            // 调用 Express 后端登录接口
            const response = await fetch('/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });

            const data = await response.json();

            if (response.ok) {
                // 登录成功：保存用户状态到本地存储
                localStorage.setItem('cms_user', JSON.stringify(data.user));
                
                // 【核心修改】：登录成功后，前端路由直接跳转至 post 页面 (文章列表)
                navigate('/post'); 
            } else {
                // 登录失败：显示后端返回的错误信息
                setErrorMsg(data.message);
            }
        } catch (error) {
            setErrorMsg("网络请求失败，请检查服务器连接！");
        }
    };

    return (
        <div className="login-container" style={{ maxWidth: '400px', margin: '0 auto' }}>
            <h2>登录 Hexa-CMS</h2>
            
            {/* 动态显示报错信息 */}
            {errorMsg && <p style={{ color: 'red', fontWeight: 'bold' }}>{errorMsg}</p>}
            
            {/* 动态显示注册成功提示 */}
            {successMsg && !errorMsg && <p style={{ color: 'green', fontWeight: 'bold' }}>{successMsg}</p>}
            
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <input 
                    type="text" 
                    name="username" 
                    placeholder="请输入用户名" 
                    onChange={handleChange} 
                    required 
                />
                <input 
                    type="password" 
                    name="password" 
                    placeholder="请输入密码" 
                    onChange={handleChange} 
                    required 
                />
                <button type="submit" style={{ padding: '10px', cursor: 'pointer' }}>安全登录</button>
            </form>
            
            <p style={{ marginTop: '15px' }}>
                还没有账号？ <Link to="/register">立即注册新账号</Link>
            </p>
        </div>
    );
};

export default Login;