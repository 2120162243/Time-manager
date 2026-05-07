import { useState, useEffect, useCallback } from 'react';
import { Table, Form, Input, Button, message, InputNumber, Modal } from 'antd';
import api from '../api';

export default function Goals() {
  const [data, setData] = useState([]);
  const [form] = Form.useForm();
  const [editForm] = Form.useForm(); // 编辑进度的表单
  const [modalVisible, setModalVisible] = useState(false); // 进度修改弹窗
  const [currentGoal, setCurrentGoal] = useState(null); // 当前编辑的目标
  const token = localStorage.getItem('token');

  // 获取所有目标
  const getGoals = useCallback(async () => {
    try {
      const res = await api.get('/goals');
      setData(res.data);
    } catch (err) {
      console.error('getGoals error:', err);
      const info = err.response && err.response.data ? `${err.response.status} ${JSON.stringify(err.response.data)}` : err.message;
      message.error('获取目标失败：' + info);
    }
  }, [token]);

  useEffect(() => {
    const fetch = async () => {
      await getGoals();
    };
    fetch();
  }, [getGoals]);

  // 添加新目标
  const onFinish = async (values) => {
    try {
      // 新增目标默认进度0%
      await api.post('/goals', {
        ...values,
        progress: 0 // 新增进度字段
      });
      message.success('添加目标成功');
      getGoals();
      form.resetFields();
    } catch (err) {
      console.error('create goal error:', err);
      const info = err.response && err.response.data ? `${err.response.status} ${JSON.stringify(err.response.data)}` : err.message;
      message.error('添加目标失败：' + info);
    }
  };

  // 打开进度修改弹窗
  const openEditModal = (record) => {
    setCurrentGoal(record);
    setModalVisible(true);
    // Modal 打开后再设置表单值，避免警告
    setTimeout(() => {
      editForm.setFieldsValue({ progress: record.progress });
    }, 0);
  };

  // 保存进度修改
  const saveProgress = async () => {
    if (!currentGoal) return;
    try {
      const values = await editForm.validateFields();
      console.log('准备更新进度:', { id: currentGoal._id, progress: values.progress });
      
      // 调用后端接口更新进度
      const response = await api.put(`/goals/${currentGoal._id}`, {
        progress: values.progress
      });
      
      console.log('更新成功响应:', response.data);
      message.success('进度修改成功！');
      setModalVisible(false);
      getGoals(); // 刷新目标列表
    } catch (err) {
      console.error('update progress error:', err);
      console.error('错误详情:', err.response?.data);
      console.error('错误状态:', err.response?.status);
      const info = err.response && err.response.data ? `${err.response.status} ${JSON.stringify(err.response.data)}` : err.message;
      message.error('修改进度失败：' + info);
    }
  };

  // 表格列配置（新增「修改进度」按钮）
  const columns = [
    { title: '目标名称', dataIndex: 'title', width: '50%' },
    { 
      title: '当前进度', 
      dataIndex: 'progress', 
      render: (v) => `${v}%`,
      width: '20%'
    },
    { 
      title: '操作', 
      render: (record) => (
        <Button type="primary" size="small" onClick={() => openEditModal(record)}>
          修改进度
        </Button>
      ),
      width: '30%'
    },
  ];

  return (
    <div>
      <h2>目标管理</h2>
      {/* 添加目标表单 */}
      <Form form={form} layout="inline" onFinish={onFinish} style={{ marginBottom: 20 }}>
        <Form.Item 
          name="title" 
          rules={[{ required: true, message: '请输入目标名称！' }]}
        >
          <Input placeholder="例如：本学期过六级、学会React" style={{ width: 300 }} />
        </Form.Item>
        <Form.Item>
          <Button type="primary" htmlType="submit">添加目标</Button>
        </Form.Item>
      </Form>

      {/* 目标列表 */}
      <Table 
        columns={columns} 
        dataSource={data} 
        rowKey="_id" 
        bordered 
        pagination={{ pageSize: 5 }}
      />

      {/* 进度修改弹窗 */}
      <Modal
        title="修改目标进度"
        open={modalVisible}
        onOk={saveProgress}
        onCancel={() => setModalVisible(false)}
        destroyOnHidden
      >
        <Form form={editForm} layout="vertical">
          <Form.Item 
            name="progress" 
            label="进度（0-100）"
            rules={[
              { required: true, message: '请输入进度！' },
              { 
                type: 'number', 
                min: 0, 
                max: 100, 
                message: '进度只能在 0-100 之间！' 
              }
            ]}
          >
            <InputNumber 
              min={0} 
              max={100} 
              style={{ width: '100%' }} 
              formatter={value => `${value}%`}
              parser={value => value.replace('%', '')}
            />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}