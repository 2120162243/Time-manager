import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';

const Register = () => {
    // 状态接管表单数据
    const [formData, setFormData] = useState({ 
        username: '', 
        password: '', 
        password_repeat: '' 
    });
     // 专门用于保存注册失败时的错误信息
    const [errorMsg, setErrorMsg] = useState('');
    const navigate = useNavigate();

    // 监听输入变化
    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    // 提交注册表单
    const handleSubmit = async (e) => {
        e.preventDefault();
        setErrorMsg(''); // 清空历史报错

        // 简单的基础校验防线
        if (formData.password !== formData.password_repeat) {
            return setErrorMsg("两次输入的密码不一致！");
        }

        try {
            // 调用后端的注册 API 接口 (依赖已配置好的 proxy)
            const response = await fetch('/api/auth/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });

            const data = await response.json();

            if (response.ok) {
                 // 通过路由的 state 隐式传递成功提示给 /login 页面
                 navigate('/login', { state: { successMsg: "🎉 注册成功！请使用新账号登录。" } });
            } else {
                // 将后端返回的错误（如“用户名已被占用”）动态显示在页面上
                setErrorMsg(data.message);
            }
        } catch (error) {
            setErrorMsg("网络请求失败，请检查服务器连接！");
        }
    };

    return (
        <div className="register-container" style={{ maxWidth: '400px', margin: '0 auto' }}>
            <h2>注册 Hexa-CMS 账号</h2>
            
            {/* 动态显示报错信息 */}
            {errorMsg && <p style={{ color: 'red' }}>{errorMsg}</p>}
            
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
                <input 
                    type="password" 
                    name="password_repeat" 
                    placeholder="请再次输入密码确认" 
                    onChange={handleChange} 
                    required 
                />
                <button type="submit" style={{ padding: '10px', cursor: 'pointer' }}>立即注册</button>
            </form>
            
            <p style={{ marginTop: '15px' }}>
                已有账号？ <Link to="/login">点此返回登录</Link>
            </p>
        </div>
    );
};

export default Register;