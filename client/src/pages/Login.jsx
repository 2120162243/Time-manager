import { Form, Input, Button, Card, message } from 'antd';
import api from '../api';
import { Link, useNavigate } from 'react-router-dom';
import { useState } from 'react';

export default function Login() {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const onFinish = async (values) => {
    setLoading(true);
    try {
      // 使用 api 实例（自动读取环境变量）
      const res = await api.post('/login', values);
      // 保存 token 到本地
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('username', res.data.username);
      message.success('登录成功！正在跳转...');
      
      // 触发自定义事件，通知 App 组件更新 token 状态
      window.dispatchEvent(new Event('tokenChange'));
            
      // 跳转到课程页
      setTimeout(() => {
        navigate('/courses');
      }, 500);
    } catch (err) {
      message.error(err.response?.data?.msg || '用户名或密码错误');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', background: '#f5f5f5' }}>
      <Card title="学途时光 - 登录" style={{ width: 350 }}>
        <Form onFinish={onFinish} autoComplete="off">
          <Form.Item 
            name="username" 
            rules={[{ required: true, message: '请输入用户名！' }]}
          >
            <Input placeholder="请输入用户名" size="large" />
          </Form.Item>
          <Form.Item 
            name="password" 
            rules={[{ required: true, message: '请输入密码！' }]}
          >
            <Input.Password placeholder="请输入密码" size="large" />
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit" block size="large" loading={loading}>
              登录
            </Button>
          </Form.Item>
          <div style={{ textAlign: 'center', marginTop: 10 }}>
            还没有账号？ <Link to="/register">立即注册</Link>
          </div>
        </Form>
      </Card>
    </div>
  );
}