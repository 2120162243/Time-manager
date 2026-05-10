import React, { useState, useEffect, useCallback } from 'react';
import { Form, Input, Button, Select, message, Spin } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, CalendarOutlined } from '@ant-design/icons';
import api from '../api';

const { Option } = Select;

export default function Courses() {
  const [data, setData] = useState([]);
  const [form] = Form.useForm();
  const [currentWeek, setCurrentWeek] = useState(1);
  const [editingCourse, setEditingCourse] = useState(null);
  const [loading, setLoading] = useState(false);

  const getCourses = useCallback(async (week) => {
    setLoading(true);
    try {
      const res = await api.get('/courses', { params: { week } });
      setData(res.data);
    } catch (err) {
      message.error('获取课程失败');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    getCourses(currentWeek);
  }, [getCourses, currentWeek]);

  const onFinish = async (values) => {
    try {
      if (editingCourse) {
        await api.put(`/courses/${editingCourse._id}`, values);
        message.success('修改课程成功');
        setEditingCourse(null);
      } else {
        await api.post('/courses', values);
        message.success('添加课程成功');
      }
      getCourses(currentWeek);
      form.resetFields();
    } catch (err) {
      message.error(err.response?.data?.msg || '操作失败');
    }
  };

  const handleEdit = (course) => {
    setEditingCourse(course);
    form.setFieldsValue({
      name: course.name,
      teacher: course.teacher,
      location: course.location,
      day_of_week: course.day_of_week,
      start_section: course.start_section,
      end_section: course.end_section,
    });
  };

  const handleDelete = async (courseId) => {
    try {
      await api.delete(`/courses/${courseId}`);
      message.success('删除课程成功');
      getCourses(currentWeek);
    } catch (err) {
      message.error('删除失败');
    }
  };

  const handleCancel = () => {
    setEditingCourse(null);
    form.resetFields();
  };

  const days = ['星期一', '星期二', '星期三', '星期四', '星期五', '星期六', '星期日'];
  const timeSlots = [
    { label: '第一大节\n08:20-09:55', start: 1, end: 2, color: '#e6f7ff' },
    { label: '第二大节\n10:15-11:50', start: 3, end: 4, color: '#f6ffed' },
    { label: '第三大节\n13:50-15:25', start: 5, end: 6, color: '#fff7e6' },
    { label: '第四大节\n15:45-17:20', start: 7, end: 8, color: '#fff2f0' },
    { label: '第五大节\n19:00-20:35', start: 9, end: 10, color: '#f9f0ff' },
  ];

  return (
    <div className="page-courses">
      <div className="courses-header">
        <div>
          <h2>
            <CalendarOutlined style={{ marginRight: 8, color: '#1890ff' }} />
            课程管理
          </h2>
          <div className="page-note">管理你的课程信息，支持快速添加</div>
        </div>
        <div className="courses-actions">
          <Select
            value={currentWeek}
            onChange={setCurrentWeek}
            style={{ width: 120 }}
            suffixIcon={<CalendarOutlined />}
          >
            {Array.from({ length: 16 }, (_, i) => i + 1).map((week) => (
              <Option key={week} value={week}>
                第{week}周
              </Option>
            ))}
          </Select>
        </div>
      </div>

      <div className="courses-wrap">
        {/* 添加/编辑课程表单 */}
        <div className="card">
          <div className="card-item">
            <h3 style={{ margin: '0 0 10px 0', display: 'flex', alignItems: 'center' }}>
              <PlusOutlined style={{ marginRight: 8, color: '#1890ff' }} />
              {editingCourse ? '修改课程' : '添加课程'}
            </h3>
            <Form
              form={form}
              layout="vertical"
              onFinish={onFinish}
              className="form-inline"
            >
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(100px, 1fr))',
                  gap: 10,
                }}
              >
                <Form.Item name="name" rules={[{ required: true }]} style={{ marginBottom: 0 }}>
                  <Input placeholder="课程名" />
                </Form.Item>
                <Form.Item name="teacher" style={{ marginBottom: 0 }}>
                  <Input placeholder="老师" />
                </Form.Item>
                <Form.Item name="location" style={{ marginBottom: 0 }}>
                  <Input placeholder="地点" />
                </Form.Item>
                <Form.Item name="day_of_week" style={{ marginBottom: 0 }}>
                  <Select placeholder="星期">
                    <Option value={1}>一</Option>
                    <Option value={2}>二</Option>
                    <Option value={3}>三</Option>
                    <Option value={4}>四</Option>
                    <Option value={5}>五</Option>
                  </Select>
                </Form.Item>
                <Form.Item name="start_section" style={{ marginBottom: 0 }}>
                  <Input placeholder="开始节次" />
                </Form.Item>
                <Form.Item name="end_section" style={{ marginBottom: 0 }}>
                  <Input placeholder="结束节次" />
                </Form.Item>
              </div>
              <div style={{ marginTop: 10, display: 'flex', gap: 10 }}>
                <Button
                  type="primary"
                  htmlType="submit"
                  style={{
                    flex: 1,
                    background: 'linear-gradient(90deg, #1890ff, #722ed1)',
                    border: 'none',
                  }}
                >
                  {editingCourse ? '修改' : '添加'}
                </Button>
                {editingCourse && (
                  <Button onClick={handleCancel} style={{ flex: 1 }}>
                    取消
                  </Button>
                )}
              </div>
            </Form>
          </div>
        </div>

        {/* 课程表网格 */}
        <div className="card" style={{ marginTop: 16, padding: 0, overflow: 'auto' }}>
          <Spin spinning={loading}>
            <div
              className="course-grid"
              style={{
                display: 'grid',
                gridTemplateColumns: '70px repeat(7, minmax(100px, 1fr))',
                gridTemplateRows: '40px repeat(5, 120px)',
                width: 'max-content',
                minWidth: '100%',
              }}
            >
              {/* 左上角 - 时间/节次 */}
              <div
                className="course-grid-cell"
                style={{ background: '#fafafa', position: 'sticky', left: 0, zIndex: 2 }}
              >
                <div
                  style={{
                    height: 40,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#666',
                    fontWeight: 500,
                    borderBottom: '1px solid #f0f0f0',
                    fontSize: 11,
                  }}
                >
                  时间
                </div>
                {timeSlots.map((t, idx) => (
                  <div
                    key={idx}
                    className="course-grid-cell"
                    style={{
                      height: 120,
                      padding: 4,
                      borderTop: '1px solid #f0f0f0',
                      color: '#999',
                      whiteSpace: 'pre-line',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      textAlign: 'center',
                      background: '#fafafa',
                      fontSize: 10,
                      lineHeight: 1.4,
                    }}
                  >
                    {t.label}
                  </div>
                ))}
              </div>

              {/* 每天的列 */}
              {days.map((d, colIdx) => (
                <div
                  key={d}
                  className="course-grid-cell"
                  style={{
                    borderRight: colIdx < 6 ? '1px solid #f0f0f0' : 'none',
                    background: '#fff',
                  }}
                >
                  <div
                    style={{
                      height: 40,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 500,
                      background: '#fafafa',
                      borderBottom: '1px solid #f0f0f0',
                      whiteSpace: 'nowrap',
                      fontSize: 12,
                      color: '#666',
                    }}
                  >
                    {d}
                  </div>
                  {timeSlots.map((slot, rowIdx) => {
                    const cellCourses = data.filter((c) => {
                      const s = Number(c.start_section);
                      if (!s) return false;
                      if (Number(c.day_of_week) !== colIdx + 1) return false;
                      return s >= slot.start && s <= slot.end;
                    });
                    return (
                      <div
                        key={rowIdx}
                        className="course-grid-cell"
                        style={{
                          height: 120,
                          borderTop: '1px solid #f0f0f0',
                          padding: 4,
                          background: '#fff',
                          overflow: 'hidden',
                        }}
                      >
                        {cellCourses.map((c) => (
                          <div
                            key={c._id}
                            className="course-item"
                            style={{
                              width: '100%',
                              textAlign: 'center',
                              marginBottom: 2,
                              background: slot.color,
                              borderRadius: 4,
                              padding: '4px 2px',
                            }}
                          >
                            <div
                              style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                              }}
                            >
                              <span
                                style={{
                                  fontWeight: 500,
                                  fontSize: 11,
                                  color: '#333',
                                  overflow: 'hidden',
                                  textOverflow: 'ellipsis',
                                  whiteSpace: 'nowrap',
                                  lineHeight: 1.4,
                                  flex: 1,
                                }}
                                title={c.name}
                              >
                                {c.name}
                              </span>
                              <div style={{ display: 'flex', gap: 2, flexShrink: 0 }}>
                                <Button
                                  type="link"
                                  size="small"
                                  icon={<EditOutlined />}
                                  style={{ padding: 0, fontSize: 10, color: '#1890ff', minWidth: 0 }}
                                  onClick={() => handleEdit(c)}
                                />
                                <Button
                                  type="link"
                                  size="small"
                                  danger
                                  icon={<DeleteOutlined />}
                                  style={{ padding: 0, fontSize: 10, color: '#ff4d4f', minWidth: 0 }}
                                  onClick={() => handleDelete(c._id)}
                                />
                              </div>
                            </div>
                            <div
                              style={{
                                color: '#666',
                                fontSize: 10,
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap',
                              }}
                            >
                              {c.teacher}
                            </div>
                            <div
                              style={{
                                color: '#999',
                                fontSize: 10,
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap',
                              }}
                            >
                              {c.location}
                            </div>
                          </div>
                        ))}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </Spin>
        </div>
      </div>
    </div>
  );
}
