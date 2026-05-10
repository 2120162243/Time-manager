import { Form, Input, Button, message } from 'antd';
import { UserOutlined, LockOutlined, MailOutlined } from '@ant-design/icons';
import api from '../api';
import { useNavigate, Link } from 'react-router-dom';
import { useState } from 'react';

export default function Register() {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const onFinish = async (values) => {
    setLoading(true);
    try {
      await api.post('/register', values);
      message.success('注册成功！请登录');
      navigate('/login');
    } catch (err) {
      message.error(err.response?.data?.msg || '注册失败，请重试');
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
    }}>
      {/* 左侧品牌区域 */}
      <div style={{
        flex: 1,
        background: 'linear-gradient(135deg, #a855f7 0%, #3b82f6 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
        overflow: 'hidden',
      }}>
        {/* 装饰圆点 */}
        <div style={{
          position: 'absolute',
          width: '200px',
          height: '200px',
          background: 'rgba(255,255,255,0.1)',
          borderRadius: '50%',
          top: '10%',
          right: '15%',
        }} />
        <div style={{
          position: 'absolute',
          width: '150px',
          height: '150px',
          background: 'rgba(255,255,255,0.1)',
          borderRadius: '50%',
          bottom: '20%',
          left: '10%',
        }} />
        <div style={{
          position: 'absolute',
          width: '100px',
          height: '100px',
          background: 'rgba(255,255,255,0.15)',
          borderRadius: '50%',
          top: '60%',
          right: '30%',
        }} />

        <div style={{
          textAlign: 'center',
          padding: '40px',
          border: '2px solid rgba(255,255,255,0.2)',
          borderRadius: '16px',
          background: 'rgba(255,255,255,0.05)',
          backdropFilter: 'blur(10px)',
        }}>
          <h1 style={{ fontSize: '48px', margin: 0, fontWeight: 700, letterSpacing: '2px', color: '#fff' }}>学途时光</h1>
          <p style={{ fontSize: '18px', marginTop: '12px', opacity: 0.9, letterSpacing: '1px', color: '#fff' }}>Time Manager</p>
        </div>
      </div>

      {/* 右侧注册表单 */}
      <div style={{
        flex: 1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#ffffff',
        padding: '0 60px',
      }}>
        <div style={{ width: '100%', maxWidth: '360px' }}>
          <div style={{ marginBottom: '40px' }}>
            <h2 style={{ fontSize: '28px', fontWeight: 600, color: '#1f2937', margin: 0 }}>注册</h2>
            <div style={{
              width: '40px',
              height: '3px',
              background: 'linear-gradient(90deg, #3b82f6, #a855f7)',
              marginTop: '8px',
            }} />
          </div>

          <Form onFinish={onFinish} autoComplete="off" layout="vertical">
            <Form.Item
              name="username"
              rules={[
                { required: true, message: '请输入用户名！' },
                { min: 2, message: '用户名至少 2 个字符' },
              ]}
            >
              <Input
                prefix={<UserOutlined style={{ color: '#9ca3af' }} />}
                placeholder="请输入用户名"
                size="large"
                style={{ borderRadius: '8px', height: '44px' }}
              />
            </Form.Item>

            <Form.Item
              name="password"
              rules={[
                { required: true, message: '请输入密码！' },
                { min: 6, message: '密码至少 6 个字符' },
              ]}
            >
              <Input.Password
                prefix={<LockOutlined style={{ color: '#9ca3af' }} />}
                placeholder="请输入密码"
                size="large"
                style={{ borderRadius: '8px', height: '44px' }}
              />
            </Form.Item>

            <Form.Item
              name="confirmPassword"
              dependencies={['password']}
              rules={[
                { required: true, message: '请确认密码！' },
                ({ getFieldValue }) => ({
                  validator(_, value) {
                    if (!value || getFieldValue('password') === value) {
                      return Promise.resolve();
                    }
                    return Promise.reject(new Error('两次输入的密码不一致！'));
                  },
                }),
              ]}
            >
              <Input.Password
                prefix={<LockOutlined style={{ color: '#9ca3af' }} />}
                placeholder="请再次输入密码"
                size="large"
                style={{ borderRadius: '8px', height: '44px' }}
              />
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
                  boxShadow: '0 4px 12px rgba(59, 130, 246, 0.2)',
                }}
              >
                注册
              </Button>
            </Form.Item>
          </Form>

          <div style={{ textAlign: 'center', marginTop: '20px', color: '#6b7280' }}>
            已有账号？ <Link to="/login" style={{ color: '#3b82f6', fontWeight: 500, textDecoration: 'none' }}>立即登录</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
