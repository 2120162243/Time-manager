/**
 * API 测试脚本
 * 用于快速测试所有新增的 API 接口
 */

const axios = require('axios');

const BASE_URL = 'http://localhost:3001/api';
let token = '';

// 颜色输出
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m'
};

async function test(name, fn) {
  try {
    await fn();
    console.log(`${colors.green}✓${colors.reset} ${name}`);
  } catch (err) {
    console.log(`${colors.red}✗${colors.reset} ${name}`);
    console.error(`  错误：${err.message}`);
  }
}

async function runTests() {
  console.log(`${colors.blue}=== 开始 API 测试 ===${colors.reset}\n`);

  // 1. 注册
  await test('用户注册', async () => {
    const res = await axios.post(`${BASE_URL}/register`, {
      username: 'testuser',
      password: '123456'
    });
    if (res.status !== 200) throw new Error('注册失败');
  });

  // 2. 登录
  await test('用户登录', async () => {
    const res = await axios.post(`${BASE_URL}/login`, {
      username: 'testuser',
      password: '123456'
    });
    token = res.data.token;
    if (!token) throw new Error('未获取到 token');
  });

  const headers = { Authorization: `Bearer ${token}` };

  // 3. 创建标签
  let tagId;
  await test('创建标签', async () => {
    const res = await axios.post(`${BASE_URL}/tags`, {
      name: '学习',
      color: '#e74c3c'
    }, { headers });
    if (res.status !== 200) throw new Error('创建标签失败');
  });

  await test('获取标签列表', async () => {
    const res = await axios.get(`${BASE_URL}/tags`, { headers });
    if (res.data.length === 0) throw new Error('标签列表为空');
    tagId = res.data[0].id;
  });

  // 4. 创建任务
  let taskId;
  await test('创建主任务', async () => {
    const res = await axios.post(`${BASE_URL}/tasks`, {
      title: '学习任务',
      description: '这是一个测试任务',
      priority: 'high',
      estimated_minutes: 90,
      repeat_type: 'daily'
    }, { headers });
    if (res.status !== 200) throw new Error('创建任务失败');
  });

  await test('获取任务列表', async () => {
    const res = await axios.get(`${BASE_URL}/tasks`, { headers });
    if (res.data.length === 0) throw new Error('任务列表为空');
    taskId = res.data[0].id;
  });

  // 5. 为任务添加标签
  await test('为任务添加标签', async () => {
    const res = await axios.post(`${BASE_URL}/tasks/${taskId}/tags`, {
      tag_id: tagId
    }, { headers });
    if (res.status !== 200) throw new Error('添加标签失败');
  });

  await test('获取任务的标签', async () => {
    const res = await axios.get(`${BASE_URL}/tasks/${taskId}/tags`, { headers });
    if (res.data.length === 0) throw new Error('任务标签为空');
  });

  // 6. 创建子任务
  await test('创建子任务', async () => {
    const res = await axios.post(`${BASE_URL}/tasks`, {
      title: '子任务 1',
      parent_id: taskId,
      priority: 'medium'
    }, { headers });
    if (res.status !== 200) throw new Error('创建子任务失败');
  });

  await test('获取子任务列表', async () => {
    const res = await axios.get(`${BASE_URL}/tasks/${taskId}/subtasks`, { headers });
    if (res.data.length === 0) throw new Error('子任务列表为空');
  });

  // 7. 专注记录
  await test('记录专注时间', async () => {
    const res = await axios.post(`${BASE_URL}/focus`, {
      duration: 25,
      type: 'pomodoro',
      task_id: taskId,
      description: '测试专注'
    }, { headers });
    if (res.status !== 200) throw new Error('记录专注失败');
  });

  await test('获取专注记录', async () => {
    const res = await axios.get(`${BASE_URL}/focus`, { headers });
    if (res.data.length === 0) throw new Error('专注记录为空');
  });

  await test('获取专注类型统计', async () => {
    const res = await axios.get(`${BASE_URL}/focus/stats-by-type`, { headers });
    if (res.data.length === 0) throw new Error('统计数据为空');
  });

  // 8. 课程相关
  await test('批量导入课程', async () => {
    const res = await axios.post(`${BASE_URL}/courses/batch`, {
      courses: [
        { name: '数学', teacher: '张老师', location: 'A101', day_of_week: 1, start_section: 1, end_section: 2 },
        { name: '英语', teacher: '李老师', location: 'B202', day_of_week: 2, start_section: 3, end_section: 4 }
      ]
    }, { headers });
    if (res.status !== 200) throw new Error('批量导入失败');
  });

  await test('导出课程', async () => {
    const res = await axios.get(`${BASE_URL}/courses/export`, { headers });
    if (!res.data.courses) throw new Error('导出数据格式错误');
  });

  // 9. 教室记忆
  await test('保存教室记忆', async () => {
    const res = await axios.post(`${BASE_URL}/classroom-memory`, {
      course_name: '数学',
      location: 'A101'
    }, { headers });
    if (res.status !== 200) throw new Error('保存教室记忆失败');
  });

  await test('获取教室记忆', async () => {
    const res = await axios.get(`${BASE_URL}/classroom-memory/数学`, { headers });
    if (res.data.length === 0) throw new Error('教室记忆为空');
  });

  // 10. 用户设置
  await test('获取用户设置', async () => {
    const res = await axios.get(`${BASE_URL}/settings`, { headers });
    if (!res.data.pomodoro_duration) throw new Error('设置数据错误');
  });

  await test('更新用户设置', async () => {
    const res = await axios.put(`${BASE_URL}/settings`, {
      pomodoro_duration: 30,
      short_break_duration: 10
    }, { headers });
    if (res.status !== 200) throw new Error('更新设置失败');
  });

  // 11. 提醒
  await test('创建提醒', async () => {
    const res = await axios.post(`${BASE_URL}/reminders`, {
      task_id: taskId,
      reminder_time: new Date(Date.now() + 3600000).toISOString(),
      message: '该学习了！',
      repeat_type: 'none'
    }, { headers });
    if (res.status !== 200) throw new Error('创建提醒失败');
  });

  await test('获取提醒列表', async () => {
    const res = await axios.get(`${BASE_URL}/reminders`, { headers });
    if (res.data.length === 0) throw new Error('提醒列表为空');
  });

  // 12. 统计
  await test('获取周统计', async () => {
    const res = await axios.get(`${BASE_URL}/stats/weekly`, { headers });
    if (!res.data.focus) throw new Error('统计数据格式错误');
  });

  await test('获取月统计', async () => {
    const res = await axios.get(`${BASE_URL}/stats/monthly`, { headers });
    if (!res.data.period) throw new Error('月度统计数据格式错误');
  });

  // 13. 数据备份
  await test('创建数据备份', async () => {
    const res = await axios.post(`${BASE_URL}/backup/create`, {}, { headers });
    if (!res.data.backupData) throw new Error('备份数据格式错误');
  });

  // 14. 数据导出
  await test('导出数据', async () => {
    const res = await axios.get(`${BASE_URL}/export/data`, { headers });
    if (!res.data.data) throw new Error('导出数据格式错误');
  });

  console.log(`\n${colors.blue}=== 测试完成 ===${colors.reset}`);
}

// 运行测试
runTests().catch(err => {
  console.error(`${colors.red}测试执行失败:${colors.reset}`, err.message);
  process.exit(1);
});
