import { useState, useEffect, useCallback } from 'react';
import { Table, Form, Input, Button, message, InputNumber, Modal, Progress, Spin, Empty } from 'antd';
import { TrophyOutlined, PlusOutlined, EditOutlined } from '@ant-design/icons';
import api from '../api';

export default function Goals() {
  const [data, setData] = useState([]);
  const [form] = Form.useForm();
  const [editForm] = Form.useForm();
  const [modalVisible, setModalVisible] = useState(false);
  const [currentGoal, setCurrentGoal] = useState(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const getGoals = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/goals');
      setData(res.data);
    } catch (err) {
      message.error('获取目标失败');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    getGoals();
  }, [getGoals]);

  const onFinish = async (values) => {
    try {
      await api.post('/goals', { ...values, progress: 0 });
      message.success('添加目标成功');
      getGoals();
      form.resetFields();
    } catch (err) {
      message.error('添加目标失败');
    }
  };

  const openEditModal = (record) => {
    setCurrentGoal(record);
    setModalVisible(true);
    setTimeout(() => editForm.setFieldsValue({ progress: record.progress }), 0);
  };

  const saveProgress = async () => {
    if (!currentGoal) return;
    setSaving(true);
    try {
      const values = await editForm.validateFields();
      await api.put(`/goals/${currentGoal._id}`, { progress: values.progress });
      message.success('进度修改成功！');
      setModalVisible(false);
      getGoals();
    } catch (err) {
      if (err.errorFields) return; // 表单校验失败，不弹错误
      message.error('修改进度失败');
    } finally {
      setSaving(false);
    }
  };

  const columns = [
    { title: '目标名称', dataIndex: 'title', width: '50%' },
    {
      title: '当前进度',
      dataIndex: 'progress',
      render: (v) => (
        <Progress
          percent={v}
          strokeColor={{ '0%': '#108ee9', '100%': '#87d068' }}
          format={(p) => `${p}%`}
        />
      ),
      width: '30%',
    },
    {
      title: '操作',
      render: (record) => (
        <Button
          type="primary"
          size="small"
          icon={<EditOutlined />}
          onClick={() => openEditModal(record)}
          style={{
            background: 'linear-gradient(90deg, #1890ff, #722ed1)',
            border: 'none',
          }}
        >
          修改进度
        </Button>
      ),
      width: '20%',
    },
  ];

  return (
    <div style={{ padding: 20 }}>
      <h2>
        <TrophyOutlined style={{ marginRight: 8, color: '#faad14' }} />
        目标管理
      </h2>

      <Form
        form={form}
        layout="inline"
        onFinish={onFinish}
        style={{ marginBottom: 20, flexWrap: 'wrap', gap: '8px 0' }}
      >
        <Form.Item
          name="title"
          rules={[{ required: true, message: '请输入目标名称！' }]}
        >
          <Input
            placeholder="例如：本学期过六级、学会React"
            style={{ width: 300, borderRadius: 8 }}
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
            添加目标
          </Button>
        </Form.Item>
      </Form>

      <Spin spinning={loading}>
        <Table
          columns={columns}
          dataSource={data}
          rowKey="_id"
          bordered
          pagination={{ pageSize: 5 }}
          locale={{ emptyText: <Empty description="暂无目标，设定一个目标开始努力吧！" /> }}
        />
      </Spin>

      <Modal
        title="修改目标进度"
        open={modalVisible}
        onOk={saveProgress}
        onCancel={() => setModalVisible(false)}
        confirmLoading={saving}
        destroyOnClose
      >
        <Form form={editForm} layout="vertical">
          <Form.Item
            name="progress"
            label="进度（0-100）"
            rules={[
              { required: true, message: '请输入进度！' },
              { type: 'number', min: 0, max: 100, message: '进度只能在 0-100 之间！' },
            ]}
          >
            <InputNumber
              min={0}
              max={100}
              style={{ width: '100%' }}
              formatter={(value) => `${value}%`}
              parser={(value) => value.replace('%', '')}
            />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
