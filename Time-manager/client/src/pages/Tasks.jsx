import { useState, useEffect, useCallback } from 'react';
import { Table, Form, Input, Button, Select, Checkbox, message, DatePicker } from 'antd';
import dayjs from 'dayjs';
import api from '../api';
const { Option } = Select;

export default function Tasks() {
  const [data, setData] = useState([]);
  const [form] = Form.useForm();
  const token = localStorage.getItem('token');

  console.log('当前 token:', token ? '存在' : '不存在');

  const getTasks = useCallback(async () => {
    if (!token) {
      message.error('请先登录');
      return;
    }
    try {
      const res = await api.get('/tasks');
      console.log('获取任务成功:', res.data.length, '条');
      setData(res.data);
    } catch (err) {
      console.error('获取任务失败:', err.response?.data || err.message);
    }
  }, [token]);

  useEffect(() => {
    const fetch = async () => {
      await getTasks();
    };
    fetch();
  }, [getTasks]);

  const onFinish = async (values) => {
    try {
      // 格式化日期为 MySQL 格式
      const formattedValues = {
        ...values,
        due_date: values.due_date ? dayjs(values.due_date).format('YYYY-MM-DD HH:mm:ss') : null
      };
      
      await api.post('/tasks', formattedValues);
      message.success('添加任务成功');
      getTasks();
      form.resetFields();
    } catch (err) {
      console.error('添加任务失败:', err);
      message.error('添加失败：' + (err.response?.data?.msg || err.message));
    }
  };

  const toggleComplete = async (id, currentStatus) => {
    console.log('切换任务状态:', { id, oldStatus: currentStatus, newStatus: !currentStatus });
    try {
      const newStatus = !currentStatus;
      const response = await api.put(`/tasks/${id}`, { 
        is_completed: newStatus
      });
      console.log('更新成功响应:', response.data);
      getTasks();
    } catch (err) {
      console.error('更新任务状态失败:', err);
      console.error('错误响应:', err.response);
      console.error('错误数据:', err.response?.data);
      message.error('更新失败：' + (err.response?.data?.msg || err.message));
    }
  };

  const columns = [
    { title: '任务名称', dataIndex: 'title' },
    { title: '优先级', dataIndex: 'priority' },
    { 
      title: '截止日期', 
      dataIndex: 'due_date',
      render: (text) => text ? dayjs(text).format('YYYY-MM-DD') : '-' 
    },
    { 
      title: '完成状态', 
      render: (r) => (
        <Checkbox 
          checked={r.is_completed === 1 || r.is_completed === true} 
          onChange={() => toggleComplete(r._id, r.is_completed === 1 || r.is_completed === true)}
        >
          已完成
        </Checkbox>
      ) 
    },
  ];

  return (
    <div>
      <h2>任务规划</h2>
      <Form form={form} layout="inline" onFinish={onFinish} style={{ marginBottom: 20 }}>
        <Form.Item 
          name="title" 
          rules={[{ required: true, message: '请输入任务名称' }]}
        >
          <Input placeholder="任务名" style={{ width: 200 }} />
        </Form.Item>
        <Form.Item 
          name="priority"
          initialValue="medium"
        >
          <Select placeholder="优先级" style={{ width: 100 }}>
            <Option value="low">低</Option>
            <Option value="medium">中</Option>
            <Option value="high">高</Option>
          </Select>
        </Form.Item>
        <Form.Item 
          name="due_date"
        >
          <DatePicker 
            placeholder="截止日期" 
            format="YYYY-MM-DD"
            style={{ width: 150 }}
          />
        </Form.Item>
        <Form.Item>
          <Button type="primary" htmlType="submit">添加任务</Button>
        </Form.Item>
      </Form>
      <Table 
        columns={columns} 
        dataSource={data} 
        rowKey="_id" 
        pagination={{ pageSize: 10 }}
      />
    </div>
  );
}