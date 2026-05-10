import { useState, useRef, useEffect, useCallback } from 'react';
import { Button, Statistic, Space, message, Input, Table, DatePicker, Row, Col, Card, Spin, Empty } from 'antd';
import { SearchOutlined, PlayCircleOutlined, PauseCircleOutlined, SaveOutlined } from '@ant-design/icons';
import api from '../api';
import dayjs from 'dayjs';

export default function Focus() {
  const [time, setTime] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const timerRef = useRef(null);
  const [taskDescription, setTaskDescription] = useState('');
  const [records, setRecords] = useState([]);
  const [selectedDate, setSelectedDate] = useState(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const start = () => {
    if (timerRef.current) return;
    setIsRunning(true);
    timerRef.current = setInterval(() => setTime(v => v + 1), 1000);
  };

  const stop = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setIsRunning(false);
  };

  const reset = () => {
    stop();
    setTime(0);
  };

  const save = async () => {
    if (time === 0) {
      message.warning('请先开始专注或设置时间');
      return;
    }
    setSaving(true);
    try {
      const durationInMinutes = time / 60;
      await api.post('/focus', {
        duration: parseFloat(durationInMinutes.toFixed(2)),
        type: 'pomodoro',
        description: taskDescription || null,
      });
      message.success('专注记录保存成功');
      reset();
      setTaskDescription('');
      getRecords();
    } catch (err) {
      message.error('保存失败：' + (err.response?.data?.msg || err.message));
    } finally {
      setSaving(false);
    }
  };

  const getRecords = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (selectedDate) {
        params.start_date = selectedDate.format('YYYY-MM-DD');
        params.end_date = selectedDate.format('YYYY-MM-DD');
      }
      const res = await api.get('/focus', { params });
      setRecords(res.data);
    } catch (err) {
      message.error('获取记录失败');
    } finally {
      setLoading(false);
    }
  }, [selectedDate]);

  const handleDateChange = (date) => {
    setSelectedDate(date);
  };

  useEffect(() => {
    getRecords();
  }, [getRecords]);

  // 清理定时器
  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  // 格式化时间为 HH:MM:SS
  const formatTime = (seconds) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  return (
    <div style={{ padding: '20px' }}>
      <h2>专注模式</h2>

      {/* 专注计时器 */}
      <Card style={{ marginBottom: 24, textAlign: 'center' }}>
        <Statistic
          title="已专注"
          value={formatTime(time)}
          suffix=""
          styles={{ content: { fontSize: 48, fontWeight: 'bold', fontFamily: 'ui-monospace, Consolas, monospace' } }}
          style={{ marginBottom: 24 }}
        />

        <div style={{ marginBottom: 20, maxWidth: 500, margin: '0 auto 20px' }}>
          <Input.TextArea
            rows={2}
            placeholder="请输入你正在专注的任务或事项（可选）"
            value={taskDescription}
            onChange={(e) => setTaskDescription(e.target.value)}
            maxLength={200}
            showCount
            style={{ fontSize: 14 }}
          />
        </div>

        <Space size="large" wrap>
          <Button
            type="primary"
            size="large"
            icon={<PlayCircleOutlined />}
            onClick={start}
            disabled={isRunning}
            style={{ width: 120 }}
          >
            开始专注
          </Button>
          <Button
            size="large"
            icon={<PauseCircleOutlined />}
            onClick={stop}
            disabled={!isRunning}
            style={{ width: 120 }}
          >
            暂停
          </Button>
          <Button
            size="large"
            icon={<SaveOutlined />}
            onClick={save}
            loading={saving}
            style={{ width: 120 }}
          >
            保存记录
          </Button>
        </Space>
      </Card>

      {/* 专注记录 */}
      <Card title="专注记录">
        <Row gutter={16} style={{ marginBottom: 16 }}>
          <Col xs={24} sm={12} md={8}>
            <DatePicker
              value={selectedDate}
              onChange={handleDateChange}
              placeholder="选择日期筛选"
              allowClear
              style={{ width: '100%', marginBottom: 8 }}
            />
          </Col>
          <Col xs={12} sm={6} md={4}>
            <Button
              icon={<SearchOutlined />}
              onClick={getRecords}
              block
            >
              查询
            </Button>
          </Col>
        </Row>

        <Spin spinning={loading}>
          <Table
            columns={[
              {
                title: '专注内容',
                dataIndex: 'description',
                key: 'description',
                render: (text) => text || <span style={{ color: '#999' }}>-</span>,
              },
              {
                title: '专注时长',
                dataIndex: 'duration',
                key: 'duration',
                render: (val) => {
                  const totalSeconds = Math.round(val * 60);
                  const hours = Math.floor(totalSeconds / 3600);
                  const minutes = Math.floor((totalSeconds % 3600) / 60);
                  const seconds = totalSeconds % 60;
                  const parts = [];
                  if (hours > 0) parts.push(`${hours}小时`);
                  if (minutes > 0) parts.push(`${minutes}分`);
                  if (seconds > 0 || parts.length === 0) parts.push(`${seconds}秒`);
                  return parts.join('');
                },
              },
              {
                title: '类型',
                dataIndex: 'type',
                key: 'type',
                render: (val) => {
                  const typeMap = { pomodoro: '番茄钟', custom: '自定义', long_break: '长休息', short_break: '短休息' };
                  return typeMap[val] || val;
                },
              },
              {
                title: '专注时间',
                dataIndex: 'created_at',
                key: 'created_at',
                render: (val) => dayjs(val).format('YYYY-MM-DD HH:mm'),
              },
            ]}
            dataSource={records}
            rowKey="_id"
            pagination={{ pageSize: 10 }}
            locale={{ emptyText: <Empty description="暂无专注记录，开始你的第一次专注吧！" /> }}
          />
        </Spin>
      </Card>
    </div>
  );
}
