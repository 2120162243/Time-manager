import { useState, useEffect, useCallback } from 'react';
import { Table, Form, Input, Button, Select, Checkbox, message, DatePicker, Tag, Spin, Empty } from 'antd';
import { CheckSquareOutlined, PlusOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import api from '../api';

const { Option } = Select;

export default function Tasks() {
  const [data, setData] = useState([]);
  const [form] = Form.useForm();
  const token = localStorage.getItem('token');
  const [loading, setLoading] = useState(false);

  const getTasks = useCallback(async () => {
    if (!token) { message.error('请先登录'); return; }
    setLoading(true);
    try {
      const res = await api.get('/tasks');
      setData(res.data);
    } catch (err) {
      console.error('获取任务失败:', err);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    getTasks();
  }, [getTasks]);

  const onFinish = async (values) => {
    try {
      const formattedValues = {
        ...values,
        due_date: values.due_date ? dayjs(values.due_date).format('YYYY-MM-DD HH:mm:ss') : null,
      };
      await api.post('/tasks', formattedValues);
      message.success('添加任务成功');
      getTasks();
      form.resetFields();
    } catch (err) {
      message.error('添加失败：' + (err.response?.data?.msg || err.message));
    }
  };

  const toggleComplete = async (id, currentStatus) => {
    try {
      await api.put(`/tasks/${id}`, { is_completed: !currentStatus });
      getTasks();
    } catch (err) {
      message.error('更新失败：' + (err.response?.data?.msg || err.message));
    }
  };

  const priorityColor = { low: 'green', medium: 'orange', high: 'red' };

  const columns = [
    {
      title: '任务名称',
      dataIndex: 'title',
      render: (text, record) => (
        <span
          style={{
            textDecoration: record.is_completed ? 'line-through' : 'none',
            color: record.is_completed ? '#999' : '#333',
          }}
        >
          {text}
        </span>
      ),
    },
    {
      title: '优先级',
      dataIndex: 'priority',
      render: (val) => (
        <Tag color={priorityColor[val]}>
          {val === 'low' ? '低' : val === 'medium' ? '中' : '高'}
        </Tag>
      ),
    },
    {
      title: '截止日期',
      dataIndex: 'due_date',
      render: (text) => (text ? dayjs(text).format('YYYY-MM-DD') : '-'),
    },
    {
      title: '完成状态',
      render: (r) => (
        <Checkbox
          checked={r.is_completed === 1 || r.is_completed === true}
          onChange={() =>
            toggleComplete(r._id, r.is_completed === 1 || r.is_completed === true)
          }
        >
          {r.is_completed ? '已完成' : '未完成'}
        </Checkbox>
      ),
    },
  ];

  return (
    <div style={{ padding: 20 }}>
      <h2>
        <CheckSquareOutlined style={{ marginRight: 8, color: '#1890ff' }} />
        任务规划
      </h2>

      <Form
        form={form}
        layout="inline"
        onFinish={onFinish}
        style={{ marginBottom: 20, flexWrap: 'wrap', gap: '8px 0' }}
      >
        <Form.Item name="title" rules={[{ required: true, message: '请输入任务名称' }]}>
          <Input placeholder="任务名" style={{ width: 200, borderRadius: 8 }} />
        </Form.Item>
        <Form.Item name="priority" initialValue="medium">
          <Select placeholder="优先级" style={{ width: 120, borderRadius: 8 }}>
            <Option value="low">低</Option>
            <Option value="medium">中</Option>
            <Option value="high">高</Option>
          </Select>
        </Form.Item>
        <Form.Item name="due_date">
          <DatePicker
            placeholder="截止日期"
            format="YYYY-MM-DD"
            style={{ width: 150, borderRadius: 8 }}
          />
        </Form.Item>
        <Form.Item>
          <Button
            type="primary"
            htmlType="submit"
            icon={<PlusOutlined />}
            style={{
              background: 'linear-gradient(90deg, #1890ff, #722ed1)',
              border: 'none',
              borderRadius: 8,
            }}
          >
            添加任务
          </Button>
        </Form.Item>
      </Form>

      <Spin spinning={loading}>
        <Table
          columns={columns}
          dataSource={data}
          rowKey="_id"
          pagination={{ pageSize: 10 }}
          locale={{ emptyText: <Empty description="暂无任务，添加一个任务开始规划吧！" /> }}
        />
      </Spin>
    </div>
  );
}
