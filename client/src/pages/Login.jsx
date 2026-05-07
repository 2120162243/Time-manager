import { Form, Input, Button, Card, message } from 'antd';
import { UserOutlined, LockOutlined, SafetyOutlined } from '@ant-design/icons';
import api from '../api';
import { Link, useNavigate } from 'react-router-dom';
import { useState, useEffect, useCallback } from 'react';

export default function Login() {
  const [loading, setLoading] = useState(false);
  const [captcha, setCaptcha] = useState('');
  const [userCaptcha, setUserCaptcha] = useState('');
  const navigate = useNavigate();

  // 前端本地生成验证码，无需后端接口
  const generateCaptcha = useCallback(() => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789';
    let code = '';
    for (let i = 0; i < 4; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setCaptcha(code);
  }, []);

  useEffect(() => {
    generateCaptcha();
  }, [generateCaptcha]);

  const onFinish = async (values) => {
    if (userCaptcha?.toLowerCase() !== captcha.toLowerCase()) {
      message.error('验证码错误，请重新输入');
      generateCaptcha();
      setUserCaptcha('');
      return;
    }

    setLoading(true);
    try {
      const res = await api.post('/login', values);
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('username', res.data.username);
      message.success('登录成功！正在跳转...');
      window.dispatchEvent(new Event('tokenChange'));
      setTimeout(() => navigate('/courses'), 500);
    } catch (err) {
      message.error(err.response?.data?.msg || '用户名或密码错误');
      generateCaptcha();
      setUserCaptcha('');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      display: 'flex',
      height: '100vh',
      margin: 0,
      padding: 0,
      overflow: 'hidden',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
    }}>
      {/* 左侧紫蓝渐变流体区域（和示例图风格一致） */}
      <div style={{
        flex: 1,
        background: 'linear-gradient(135deg, #a855f7 0%, #3b82f6 100%)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        color: 'white',
        position: 'relative',
        overflow: 'hidden'
      }}>
        {/* 装饰性流体/圆点元素，和示例图呼应 */}
        <div style={{
          position: 'absolute',
          width: '200px',
          height: '200px',
          background: 'rgba(255,255,255,0.1)',
          borderRadius: '50%',
          top: '10%',
          left: '15%'
        }} />
        <div style={{
          position: 'absolute',
          width: '150px',
          height: '150px',
          background: 'rgba(255,255,255,0.1)',
          borderRadius: '50%',
          bottom: '20%',
          right: '10%'
        }} />
        <div style={{
          position: 'absolute',
          width: '100px',
          height: '100px',
          background: 'rgba(255,255,255,0.15)',
          borderRadius: '50%',
          top: '60%',
          left: '30%'
        }} />

        <div style={{
          textAlign: 'center',
          padding: '40px',
          border: '2px solid rgba(255,255,255,0.2)',
          borderRadius: '16px',
          background: 'rgba(255,255,255,0.05)',
          backdropFilter: 'blur(10px)'
        }}>
          <h1 style={{ fontSize: '48px', margin: 0, fontWeight: 700, letterSpacing: '2px' }}>学途时光</h1>
          <p style={{ fontSize: '18px', marginTop: '12px', opacity: 0.9, letterSpacing: '1px' }}>Time Manager</p>
        </div>
      </div>

      {/* 右侧登录表单区域 */}
      <div style={{
        flex: 1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#ffffff',
        padding: '0 60px'
      }}>
        <div style={{ width: '100%', maxWidth: '360px' }}>
          <div style={{ marginBottom: '40px' }}>
            <h2 style={{ fontSize: '28px', fontWeight: 600, color: '#1f2937', margin: 0 }}>登录</h2>
            <div style={{ width: '40px', height: '3px', background: 'linear-gradient(90deg, #3b82f6, #a855f7)', marginTop: '8px' }} />
          </div>

          <Form onFinish={onFinish} autoComplete="off" layout="vertical">
            <Form.Item name="username" rules={[{ required: true, message: '请输入用户名！' }]}>
              <Input
                prefix={<UserOutlined style={{ color: '#9ca3af' }} />}
                placeholder="请输入用户名"
                size="large"
                style={{ borderRadius: '8px', height: '44px' }}
              />
            </Form.Item>

            <Form.Item name="password" rules={[{ required: true, message: '请输入密码！' }]}>
              <Input.Password
                prefix={<LockOutlined style={{ color: '#9ca3af' }} />}
                placeholder="请输入密码"
                size="large"
                style={{ borderRadius: '8px', height: '44px' }}
              />
            </Form.Item>

            {/* 验证码区域 */}
            <Form.Item
              label={<span style={{ color: '#1f2937', fontWeight: 500 }}>验证码</span>}
              required
            >
              <div style={{ display: 'flex', gap: '12px' }}>
                <Input
                  prefix={<SafetyOutlined style={{ color: '#9ca3af' }} />}
                  placeholder="请输入验证码"
                  size="large"
                  value={userCaptcha}
                  onChange={(e) => setUserCaptcha(e.target.value)}
                  style={{ flex: 1, borderRadius: '8px', height: '44px' }}
                />
                <div
                  onClick={generateCaptcha}
                  style={{
                    width: '100px',
                    height: '44px',
                    background: '#f3f4f6',
                    borderRadius: '8px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    fontWeight: 600,
                    letterSpacing: '3px',
                    userSelect: 'none',
                    fontSize: '18px',
                    color: '#374151',
                    transition: 'background 0.2s'
                  }}
                  onMouseEnter={(e) => e.target.style.background = '#e5e7eb'}
                  onMouseLeave={(e) => e.target.style.background = '#f3f4f6'}
                >
                  {captcha}
                </div>
              </div>
            </Form.Item>

            <Form.Item style={{ marginTop: '32px' }}>
              <Button
                type="primary"
                htmlType="submit"
                block
                size="large"
                loading={loading}
                style={{
                  background: 'linear-gradient(90deg, #3b82f6, #a855f7)',
                  border: 'none',
                  borderRadius: '8px',
                  height: '48px',
                  fontWeight: 600,
                  fontSize: '16px',
                  boxShadow: '0 4px 12px rgba(59, 130, 246, 0.2)'
                }}
              >
                登录
              </Button>
            </Form.Item>
          </Form>

          <div style={{ textAlign: 'center', marginTop: '20px', color: '#6b7280' }}>
            还没有账号？ <Link to="/register" style={{ color: '#3b82f6', fontWeight: 500, textDecoration: 'none' }}>立即注册</Link>
          </div>
        </div>
      </div>
    </div>
  );
}