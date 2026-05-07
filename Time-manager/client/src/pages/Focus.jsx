import { useState, useRef, useEffect } from 'react';
import { Button, Statistic, Space, message, Input, Table, DatePicker, Row, Col, Card } from 'antd';
import { SearchOutlined } from '@ant-design/icons';
import api from '../api';
import dayjs from 'dayjs';

export default function Focus() {
  const [time, setTime] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const timerRef = useRef(null);
  const token = localStorage.getItem('token');
  
  // 新增状态
  const [taskDescription, setTaskDescription] = useState('');
  const [records, setRecords] = useState([]);
  const [selectedDate, setSelectedDate] = useState(null); // DatePicker 支持 null 值

  const start = () => {
    if (timerRef.current) return; // 防止重复启动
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
    try {
      // 将秒数转换为分钟（保留小数，精确到秒）
      const durationInMinutes = time / 60;
      
      await api.post('/focus', { 
        duration: parseFloat(durationInMinutes.toFixed(2)), // 保留两位小数
        type: 'pomodoro',
        description: taskDescription || null
      });
      message.success('专注记录保存成功');
      reset();
      setTaskDescription('');
      getRecords(); // 刷新记录列表
    } catch (err) {
      console.error('保存专注记录失败:', err);
      message.error('保存失败：' + (err.response?.data?.msg || err.message));
    }
  };

  // 获取专注记录
  const getRecords = async () => {
    try {
      let url = 'http://localhost:3001/api/focus';
      const params = {};
      
      if (selectedDate) {
        params.start_date = selectedDate.format('YYYY-MM-DD');
        params.end_date = selectedDate.format('YYYY-MM-DD');
      }
      
      const res = await api.get('/focus', { params });
      setRecords(res.data);
    } catch (err) {
      console.error('获取记录失败:', err);
      message.error('获取记录失败');
    }
  };

  // 日期改变时刷新记录
  const handleDateChange = (date) => {
    setSelectedDate(date);
    // 延迟一下等日期稳定后再获取
    setTimeout(() => getRecords(), 100);
  };

  // 页面加载时获取记录
  useEffect(() => {
    getRecords();
  }, []);

  return (
    <div style={{ padding: '20px' }}>
      <h2>专注模式</h2>
      
      {/* 专注计时器区域 */}
      <Card style={{ marginBottom: 24, textAlign: 'center' }}>
        <Statistic 
          title="已专注" 
          value={time} 
          suffix="秒" 
          styles={{ content: { fontSize: 48, fontWeight: 'bold' } }}
          style={{ marginBottom: 30 }} 
        />
        
        {/* 任务描述输入 */}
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
        
        <Space size="large">
          <Button 
            type="primary" 
            size="large" 
            onClick={start} 
            disabled={isRunning}
            style={{ width: 120 }}
          >
            {isRunning ? '专注中...' : '开始专注'}
          </Button>
          <Button 
            size="large" 
            onClick={stop} 
            disabled={!isRunning}
            style={{ width: 120 }}
          >
            暂停
          </Button>
          <Button 
            size="large" 
            onClick={save}
            style={{ width: 120 }}
          >
            保存记录
          </Button>
        </Space>
      </Card>
      
      {/* 记录列表区域 */}
      <Card title="专注记录">
        <Row gutter={16} style={{ marginBottom: 16 }}>
          <Col span={8}>
            <DatePicker
              value={selectedDate}
              onChange={handleDateChange}
              placeholder="选择日期筛选"
              allowClear
              style={{ width: '100%' }}
            />
          </Col>
          <Col span={4}>
            <Button 
              icon={<SearchOutlined />} 
              onClick={getRecords}
              block
            >
              查询
            </Button>
          </Col>
        </Row>
        
        <Table
          columns={[
            {
              title: '专注内容',
              dataIndex: 'description',
              key: 'description',
              render: (text) => text || '-'
            },
            {
              title: '专注时长',
              dataIndex: 'duration',
              key: 'duration',
              render: (val) => {
                // 将分钟数转换为时分秒格式
                const totalSeconds = Math.round(val * 60); // 转换为总秒数
                const hours = Math.floor(totalSeconds / 3600);
                const minutes = Math.floor((totalSeconds % 3600) / 60);
                const seconds = totalSeconds % 60;
                
                const parts = [];
                if (hours > 0) parts.push(`${hours}小时`);
                if (minutes > 0) parts.push(`${minutes}分`);
                if (seconds > 0 || parts.length === 0) parts.push(`${seconds}秒`);
                
                return parts.join('');
              }
            },
            {
              title: '类型',
              dataIndex: 'type',
              key: 'type',
              render: (val) => {
                const typeMap = {
                  pomodoro: '番茄钟',
                  custom: '自定义',
                  long_break: '长休息',
                  short_break: '短休息'
                };
                return typeMap[val] || val;
              }
            },
            {
              title: '专注时间',
              dataIndex: 'created_at',
              key: 'created_at',
              render: (val) => dayjs(val).format('YYYY-MM-DD HH:mm')
            }
          ]}
          dataSource={records}
          rowKey="_id"
          pagination={{ pageSize: 10 }}
          locale={{ emptyText: '暂无专注记录' }}
        />
      </Card>
    </div>
  );
}