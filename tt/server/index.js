const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const connectDB = require('./db');
const auth = require('./authMiddleware');
const User = require('./models/User');
const Course = require('./models/Course');
const Task = require('./models/Task');
const Goal = require('./models/Goal');
const FocusRecord = require('./models/FocusRecord');
const Tag = require('./models/Tag');
const ClassroomMemory = require('./models/ClassroomMemory');
require('dotenv').config();

connectDB();

const app = express();
app.use(cors());
app.use(express.json());

// 请求日志中间件
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// 1. 用户注册
app.post('/api/register', async (req, res) => {
  try {
    const { username, password } = req.body;
    
    // 输入验证
    if (!username || !password) {
      return res.status(400).json({ msg: '用户名和密码不能为空' });
    }
    
    if (username.length < 3 || username.length > 20) {
      return res.status(400).json({ msg: '用户名长度应为 3-20 个字符' });
    }
    
    if (password.length < 6) {
      return res.status(400).json({ msg: '密码长度至少为 6 个字符' });
    }
    
    const hashedPwd = await bcrypt.hash(password, 10);
    await User.create({ username, password: hashedPwd });
    res.json({ msg: '注册成功' });
  } catch (err) {
    console.error('注册错误:', err);
    res.status(400).json({ msg: '用户名已存在' });
  }
});

// 2. 用户登录
app.post('/api/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    
    // 输入验证
    if (!username || !password) {
      return res.status(400).json({ msg: '用户名和密码不能为空' });
    }
    
    const user = await User.findOne({ username });
    if (!user) return res.status(400).json({ msg: '用户不存在' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ msg: '密码错误' });

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
    res.json({ token, username: user.username });
  } catch (err) {
    console.error('登录错误:', err);
    res.status(500).json({ msg: '服务器错误' });
  }
});

// 3. 课程接口 CRUD
app.get('/api/courses', auth, async (req, res) => {
  const { week } = req.query; // 当前周次（1-16）
  
  // 先获取所有课程
  let courses = await Course.find({ user_id: req.user_id }).sort({ day_of_week: 1, start_section: 1 });
  
  // 如果指定了周次，在应用层过滤
  if (week) {
    const weekNum = parseInt(week);
    courses = courses.filter(course => {
      if (!course.week_pattern) return true; // 没有周次模式默认显示
      
      const pattern = course.week_pattern;
      
      // 处理特殊格式："1-16/2,4,6,8,10,12,14,16"
      if (pattern.includes('/')) {
        const parts = pattern.split('/');
        for (const part of parts) {
          if (part.includes('-')) {
            const rangeParts = part.split('-');
            const start = parseInt(rangeParts[0]);
            const end = parseInt(rangeParts[1]);
            if (weekNum >= start && weekNum <= end) return true;
          } else {
            const weeks = part.split(',').map(s => parseInt(s.trim()));
            if (weeks.includes(weekNum)) return true;
          }
        }
        return false;
      }
      
      // 处理范围格式："1-16" 或 "13-16"
      if (pattern.includes('-') && !pattern.includes(',')) {
        const rangeParts = pattern.split('-');
        const start = parseInt(rangeParts[0]);
        const end = parseInt(rangeParts[1]);
        return weekNum >= start && weekNum <= end;
      }
      
      // 处理列表格式："1,3,5,7,9,11,13,15"
      if (pattern.includes(',')) {
        const weeks = pattern.split(',').map(s => parseInt(s.trim()));
        return weeks.includes(weekNum);
      }
      
      // 单个数字
      return weekNum === parseInt(pattern);
    });
  }
  
  res.json(courses);
});

app.post('/api/courses', auth, async (req, res) => {
  const { name, teacher, location, day_of_week, start_section, end_section } = req.body;
  
  // 验证必填字段
  if (!name || !day_of_week || start_section === undefined || end_section === undefined) {
    return res.status(400).json({ msg: '缺少必填字段' });
  }
  
  // 检查时间冲突
  const conflicts = await Course.find({
    user_id: req.user_id,
    day_of_week,
    $or: [
      { start_section: { $lte: start_section }, end_section: { $gte: start_section } },
      { start_section: { $lte: end_section }, end_section: { $gte: end_section } }
    ]
  });
  
  if (conflicts.length > 0) {
    return res.status(400).json({ msg: '课程时间冲突' });
  }
  
  await Course.create({
    user_id: req.user_id,
    name,
    teacher,
    location,
    day_of_week,
    start_section,
    end_section
  });
  res.json({ msg: '添加成功' });
});

app.put('/api/courses/:id', auth, async (req, res) => {
  const { id } = req.params;
  const { name, teacher, location, day_of_week, start_section, end_section } = req.body;
  
  // 检查是否与其他课程冲突（排除自己）
  const conflicts = await Course.find({
    user_id: req.user_id,
    _id: { $ne: id },
    day_of_week,
    $or: [
      { start_section: { $lte: start_section }, end_section: { $gte: start_section } },
      { start_section: { $lte: end_section }, end_section: { $gte: end_section } }
    ]
  });
  
  if (conflicts.length > 0) {
    return res.status(400).json({ msg: '课程时间冲突' });
  }
  
  await Course.findByIdAndUpdate(id, {
    name, teacher, location, day_of_week, start_section, end_section
  });
  res.json({ msg: '更新成功' });
});

app.delete('/api/courses/:id', auth, async (req, res) => {
  await Course.findByIdAndDelete(req.params.id);
  res.json({ msg: '删除成功' });
});

// 批量导入课程
app.post('/api/courses/batch', auth, async (req, res) => {
  const { courses } = req.body;
  
  if (!courses || !Array.isArray(courses)) {
    return res.status(400).json({ msg: '课程数据格式错误' });
  }
  
  try {
    for (const course of courses) {
      const { name, teacher, location, day_of_week, start_section, end_section } = course;
      if (!name || !day_of_week || start_section === undefined || end_section === undefined) {
        continue; // 跳过无效课程
      }
      
      // 检查时间冲突
      const conflicts = await Course.find({
        user_id: req.user_id,
        day_of_week,
        $or: [
          { start_section: { $lte: start_section }, end_section: { $gte: start_section } },
          { start_section: { $lte: end_section }, end_section: { $gte: end_section } }
        ]
      });
      
      if (conflicts.length === 0) {
        await Course.create({
          user_id: req.user_id,
          name, teacher, location, day_of_week, start_section, end_section
        });
      }
    }
    res.json({ msg: '批量导入成功' });
  } catch (err) {
    res.status(400).json({ msg: '导入失败' });
  }
});

// 导出课程为 JSON
app.get('/api/courses/export', auth, async (req, res) => {
  const courses = await Course.find({ user_id: req.user_id }).sort({ day_of_week: 1, start_section: 1 });
  res.json({ exportDate: new Date().toISOString(), courses });
});

// 保存教室记忆
app.post('/api/classroom-memory', auth, async (req, res) => {
  const { course_name, location } = req.body;
  
  if (!course_name || !location) {
    return res.status(400).json({ msg: '课程名称和教室不能为空' });
  }
  
  try {
    await ClassroomMemory.findOneAndUpdate(
      { user_id: req.user_id, course_name },
      { $inc: { usage_count: 1 } },
      { upsert: true, new: true }
    );
    res.json({ msg: '保存成功' });
  } catch (err) {
    res.status(400).json({ msg: '保存失败' });
  }
});

// 获取课程的教室记忆
app.get('/api/classroom-memory/:course_name', auth, async (req, res) => {
  const memories = await ClassroomMemory.find({ 
    user_id: req.user_id, 
    course_name: req.params.course_name 
  }).sort({ usage_count: -1 }).limit(5);
  res.json(memories);
});

// 4. 任务接口 CRUD
app.get('/api/tasks', auth, async (req, res) => {
  const { status, priority } = req.query;
  let query = { user_id: req.user_id };
  
  if (status !== undefined) {
    query.is_completed = status === 'completed';
  }
  
  if (priority) {
    query.priority = priority;
  }
  
  const tasks = await Task.find(query).sort({ due_date: 1, priority: -1 });
  res.json(tasks);
});

app.post('/api/tasks', auth, async (req, res) => {
  const { title, description, due_date, priority = 'medium', parent_id, repeat_type = 'none', repeat_end_date, estimated_minutes } = req.body;
  
  if (!title) {
    return res.status(400).json({ msg: '任务标题不能为空' });
  }
  
  // 如果是子任务，验证父任务存在
  if (parent_id) {
    const parentTask = await Task.findOne({ _id: parent_id, user_id: req.user_id });
    if (!parentTask) {
      return res.status(400).json({ msg: '父任务不存在' });
    }
  }
  
  await Task.create({
    user_id: req.user_id,
    title,
    description,
    due_date,
    priority,
    is_completed: false,
    parent_id,
    repeat_type,
    repeat_end_date,
    estimated_minutes: estimated_minutes || 0
  });
  res.json({ msg: '添加成功' });
});

app.put('/api/tasks/:id', auth, async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, due_date, priority, is_completed, parent_id, repeat_type, repeat_end_date, estimated_minutes, actual_minutes } = req.body;
    
    console.log(`[更新任务] ID: ${id}, 数据:`, req.body);
    
    // 验证任务所有权
    const task = await Task.findOne({ _id: id, user_id: req.user_id });
    if (!task) {
      console.log(`[更新任务] 任务不存在：ID=${id}`);
      return res.status(404).json({ msg: '任务不存在' });
    }
    
    // 如果是子任务，验证父任务存在
    if (parent_id && parent_id !== id.toString()) {
      const parentTask = await Task.findOne({ _id: parent_id, user_id: req.user_id });
      if (!parentTask) {
        return res.status(400).json({ msg: '父任务不存在' });
      }
    }
    
    // 如果任务完成状态改变，记录完成时间
    let completed_at = null;
    const currentCompleted = task.is_completed;
    const newCompleted = is_completed !== undefined ? !!is_completed : currentCompleted;
    
    if (newCompleted === true && currentCompleted === false) {
      completed_at = new Date();
    }
    
    // 构建更新对象
    const updateData = {};
    if (title !== undefined) updateData.title = title;
    if (description !== undefined) updateData.description = description;
    if (due_date !== undefined) updateData.due_date = due_date;
    if (priority !== undefined) updateData.priority = priority;
    if (is_completed !== undefined) updateData.is_completed = newCompleted;
    if (parent_id !== undefined) updateData.parent_id = parent_id;
    if (repeat_type !== undefined) updateData.repeat_type = repeat_type;
    if (repeat_end_date !== undefined) updateData.repeat_end_date = repeat_end_date;
    if (estimated_minutes !== undefined) updateData.estimated_minutes = estimated_minutes;
    if (actual_minutes !== undefined) updateData.actual_minutes = actual_minutes;
    if (completed_at) updateData.completed_at = completed_at;
    
    await Task.findByIdAndUpdate(id, updateData);
    console.log(`[更新任务] 更新成功`);
    res.json({ msg: '更新成功' });
  } catch (err) {
    console.error('[更新任务] 发生错误:', err);
    res.status(500).json({ msg: '更新任务失败', error: err.message });
  }
});

app.delete('/api/tasks/:id', auth, async (req, res) => {
  await Task.findByIdAndDelete(req.params.id);
  res.json({ msg: '删除成功' });
});

// 获取子任务列表
app.get('/api/tasks/:id/subtasks', auth, async (req, res) => {
  const subtasks = await Task.find({ parent_id: req.params.id, user_id: req.user_id }).sort({ created_at: 1 });
  res.json(subtasks);
});

// 获取任务的标签
app.get('/api/tasks/:id/tags', auth, async (req, res) => {
  // 在 MongoDB 中，我们可以在 Task 模型中存储 tag_ids 数组，或者使用关联表
  // 这里为了保持与原有逻辑一致，我们假设有一个 TaskTag 模型或者直接查询 Tag
  // 由于之前没有定义 TaskTag 模型，我们先实现简单的标签管理
  const tags = await Tag.find({ user_id: req.user_id }); 
  res.json(tags);
});

// 为任务添加标签
app.post('/api/tasks/:id/tags', auth, async (req, res) => {
  const { tag_id } = req.body;
  
  if (!tag_id) {
    return res.status(400).json({ msg: '标签 ID 不能为空' });
  }
  
  // 验证任务和标签都存在且属于该用户
  const task = await Task.findOne({ _id: req.params.id, user_id: req.user_id });
  if (!task) {
    return res.status(404).json({ msg: '任务不存在' });
  }
  
  const tag = await Tag.findOne({ _id: tag_id, user_id: req.user_id });
  if (!tag) {
    return res.status(404).json({ msg: '标签不存在' });
  }
  
  // 更新任务的 tags 数组
  await Task.findByIdAndUpdate(req.params.id, { $addToSet: { tags: tag_id } });
  res.json({ msg: '添加成功' });
});

// 移除任务的标签
app.delete('/api/tasks/:id/tags/:tag_id', auth, async (req, res) => {
  await Task.findByIdAndUpdate(req.params.id, { $pull: { tags: req.params.tag_id } });
  res.json({ msg: '移除成功' });
});

// 标签管理接口
app.get('/api/tags', auth, async (req, res) => {
  const tags = await Tag.find({ user_id: req.user_id }).sort({ name: 1 });
  res.json(tags);
});

app.post('/api/tags', auth, async (req, res) => {
  const { name, color = '#3498db' } = req.body;
  
  if (!name) {
    return res.status(400).json({ msg: '标签名称不能为空' });
  }
  
  try {
    await Tag.create({ user_id: req.user_id, name, color });
    res.json({ msg: '添加成功' });
  } catch (err) {
    res.status(400).json({ msg: '标签名称已存在' });
  }
});

app.put('/api/tags/:id', auth, async (req, res) => {
  const { name, color } = req.body;
  
  try {
    await Tag.findByIdAndUpdate(req.params.id, { name, color });
    res.json({ msg: '更新成功' });
  } catch (err) {
    res.status(400).json({ msg: '标签名称已存在' });
  }
});

app.delete('/api/tags/:id', auth, async (req, res) => {
  await Tag.findByIdAndDelete(req.params.id);
  res.json({ msg: '删除成功' });
});

// 5. 目标接口 CRUD
app.get('/api/goals', auth, async (req, res) => {
  try {
    console.log('获取目标列表 - 用户 ID:', req.user_id);
    const goals = await Goal.find({ user_id: req.user_id }).sort({ created_at: -1 });
    console.log('查询成功，返回数据:', goals.length, '条');
    res.json(goals);
  } catch (err) {
    console.error('获取目标错误 - 详细错误:', err.message);
    console.error('完整错误堆栈:', err.stack);
    res.status(500).json({ msg: '获取目标列表失败', error: err.message });
  }
});

app.post('/api/goals', auth, async (req, res) => {
  try {
    const { title, progress = 0, deadline } = req.body;
    
    if (!title) {
      return res.status(400).json({ msg: '目标标题不能为空' });
    }
    
    // 转换 deadline 格式：从 ISO 字符串转为 MySQL DATETIME 格式
    let formattedDeadline = null;
    if (deadline) {
      // 如果是 ISO 格式字符串（包含 T），转换为 MySQL 格式
      if (typeof deadline === 'string' && deadline.includes('T')) {
        const date = new Date(deadline);
        // 格式化为 YYYY-MM-DD HH:MM:SS
        formattedDeadline = date.toISOString().slice(0, 19).replace('T', ' ');
      } else {
        formattedDeadline = deadline;
      }
    }
    
    await Goal.create({
      user_id: req.user_id,
      title,
      progress,
      deadline: formattedDeadline
    });
    res.json({ msg: '添加成功' });
  } catch (err) {
    console.error('添加目标错误:', err);
    res.status(500).json({ msg: '添加目标失败' });
  }
});

app.put('/api/goals/:id', auth, async (req, res) => {
  try {
    const { id } = req.params;
    const { title, progress, deadline } = req.body;
    
    console.log(`[更新目标] ID: ${id}, 请求数据:`, { title, progress, deadline });
    
    // 验证目标所有权
    const goal = await Goal.findOne({ _id: id, user_id: req.user_id });
    if (!goal) {
      console.log(`[更新目标] 目标不存在：ID=${id}`);
      return res.status(404).json({ msg: '目标不存在' });
    }
    
    // 使用原有数据作为默认值
    const finalTitle = title !== undefined ? title : goal.title;
    const finalProgress = progress !== undefined ? progress : goal.progress;
    
    console.log(`[更新目标] 最终数据:`, { finalTitle, finalProgress, deadline: goal.deadline });
    
    // 转换 deadline 格式：从 ISO 字符串转为 Date 对象
    let formattedDeadline = null;
    if (deadline !== undefined) {
      // 如果是 ISO 格式字符串（包含 T），转换为 Date
      if (typeof deadline === 'string' && deadline.includes('T')) {
        formattedDeadline = new Date(deadline);
      } else {
        formattedDeadline = deadline;
      }
    } else {
      // 如果没有提供 deadline，使用原有值
      formattedDeadline = goal.deadline;
    }
    
    console.log(`[更新目标] 执行 MongoDB UPDATE`);
    await Goal.findByIdAndUpdate(id, {
      title: finalTitle,
      progress: finalProgress,
      deadline: formattedDeadline
    });
    console.log(`[更新目标] 更新成功`);
    res.json({ msg: '进度更新成功' });
  } catch (err) {
    console.error('[更新目标] 发生错误:', err);
    res.status(500).json({ msg: '更新目标失败', error: err.message });
  }
});

app.delete('/api/goals/:id', auth, async (req, res) => {
  try {
    await Goal.findByIdAndDelete(req.params.id);
    res.json({ msg: '删除成功' });
  } catch (err) {
    console.error('删除目标错误:', err);
    res.status(500).json({ msg: '删除目标失败' });
  }
});

// 6. 专注记录接口
app.post('/api/focus', auth, async (req, res) => {
  const { duration, type = 'pomodoro', task_id, description } = req.body;
  
  if (!duration || duration <= 0) {
    return res.status(400).json({ msg: '专注时长必须大于 0' });
  }
  
  // 如果关联了任务，更新任务的实际耗时
  if (task_id) {
    const task = await Task.findOne({ _id: task_id, user_id: req.user_id });
    if (task) {
      const newActualMinutes = (task.actual_minutes || 0) + duration;
      await Task.findByIdAndUpdate(task_id, { actual_minutes: newActualMinutes });
    }
  }
  
  await FocusRecord.create({
    user_id: req.user_id,
    duration,
    type,
    task_id,
    description
  });
  res.json({ msg: '记录成功' });
});

// 获取专注记录
app.get('/api/focus', auth, async (req, res) => {
  const { start_date, end_date, type } = req.query;
  let query = { user_id: req.user_id };
  
  if (start_date && end_date) {
    query.created_at = {
      $gte: new Date(start_date),
      $lte: new Date(end_date)
    };
  }
  
  if (type) {
    query.type = type;
  }
  
  const records = await FocusRecord.find(query).sort({ created_at: -1 });
  res.json(records);
});

// 专注统计 - 按类型分组
app.get('/api/focus/stats-by-type', auth, async (req, res) => {
  const { start_date, end_date } = req.query;
  let match = { user_id: new mongoose.Types.ObjectId(req.user_id) };
  
  if (start_date && end_date) {
    match.created_at = {
      $gte: new Date(start_date),
      $lte: new Date(end_date)
    };
  }
  
  const stats = await FocusRecord.aggregate([
    { $match: match },
    {
      $group: {
        _id: '$type',
        count: { $sum: 1 },
        total_duration: { $sum: '$duration' },
        avg_duration: { $avg: '$duration' }
      }
    },
    { $sort: { total_duration: -1 } },
    {
      $project: {
        type: '$_id',
        count: 1,
        total_duration: 1,
        avg_duration: 1,
        _id: 0
      }
    }
  ]);
  
  res.json(stats);
});

// 专注统计 - 番茄钟数量
app.get('/api/focus/pomodoro-count', auth, async (req, res) => {
  const { start_date, end_date } = req.query;
  let match = { user_id: new mongoose.Types.ObjectId(req.user_id), type: 'pomodoro' };
  
  if (start_date && end_date) {
    match.created_at = {
      $gte: new Date(start_date),
      $lte: new Date(end_date)
    };
  }
  
  const count = await FocusRecord.countDocuments(match);
  res.json({ count });
});

// 7. 统计接口
app.get('/api/stats/weekly', auth, async (req, res) => {
  try {
    const now = new Date();
    const startOfWeek = new Date(now.setDate(now.getDate() - now.getDay()));
    startOfWeek.setHours(0, 0, 0, 0);
    
    // 本周专注总时长
    const focusStats = await FocusRecord.aggregate([
      { $match: { user_id: new mongoose.Types.ObjectId(req.user_id), created_at: { $gte: startOfWeek } } },
      { $group: { _id: null, total_duration: { $sum: '$duration' }, session_count: { $sum: 1 } } }
    ]);
    
    // 任务完成情况
    const taskStats = await Task.aggregate([
      { $match: { user_id: new mongoose.Types.ObjectId(req.user_id), created_at: { $gte: startOfWeek } } },
      { $group: { 
        _id: null, 
        total_tasks: { $sum: 1 }, 
        completed_tasks: { $sum: { $cond: ['$is_completed', 1, 0] } }
      }}
    ]);
    
    // 课程数量
    const totalCourses = await Course.countDocuments({ user_id: req.user_id });
    
    // 目标平均进度
    const goalStats = await Goal.aggregate([
      { $match: { user_id: new mongoose.Types.ObjectId(req.user_id) } },
      { $group: { _id: null, avg_progress: { $avg: '$progress' } } }
    ]);
    
    const focusData = focusStats[0] || {};
    const taskData = taskStats[0] || {};
    const goalData = goalStats[0] || {};
    
    res.json({
      focus: {
        totalDuration: focusData.total_duration || 0,
        sessionCount: focusData.session_count || 0
      },
      tasks: {
        totalTasks: taskData.total_tasks || 0,
        completedTasks: taskData.completed_tasks || 0,
        completionRate: taskData.total_tasks > 0 
          ? Math.round((taskData.completed_tasks / taskData.total_tasks) * 100) 
          : 0
      },
      courses: {
        totalCourses
      },
      goals: {
        avgProgress: Math.round(goalData.avg_progress || 0)
      }
    });
  } catch (err) {
    console.error('统计接口错误:', err);
    res.status(500).json({ msg: '获取统计数据失败' });
  }
});

// 每日专注时长统计（最近 7 天）
app.get('/api/stats/daily', auth, async (req, res) => {
  try {
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    
    const rows = await FocusRecord.aggregate([
      { $match: { user_id: new mongoose.Types.ObjectId(req.user_id), created_at: { $gte: sevenDaysAgo } } },
      { $group: { 
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$created_at' } }, 
        total_duration: { $sum: '$duration' } 
      }},
      { $sort: { _id: 1 } },
      { $project: { date: '$_id', total_duration: 1, _id: 0 } }
    ]);
    
    res.json(rows);
  } catch (err) {
    console.error('每日统计错误:', err);
    res.status(500).json({ msg: '获取每日统计失败' });
  }
});

// 8. 用户信息接口
app.get('/api/user/profile', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user_id).select('-password');
    
    if (!user) {
      return res.status(404).json({ msg: '用户不存在' });
    }
    
    res.json(user);
  } catch (err) {
    console.error('获取用户信息错误:', err);
    res.status(500).json({ msg: '服务器错误' });
  }
});

app.put('/api/user/profile', auth, async (req, res) => {
  try {
    const { username } = req.body;
    
    if (username) {
      // 检查用户名是否已存在
      const existing = await User.findOne({ username, _id: { $ne: req.user_id } });
      
      if (existing) {
        return res.status(400).json({ msg: '用户名已存在' });
      }
      
      await User.findByIdAndUpdate(req.user_id, { username });
    }
    
    res.json({ msg: '更新成功' });
  } catch (err) {
    console.error('更新用户信息错误:', err);
    res.status(500).json({ msg: '服务器错误' });
  }
});

// 9. 导出数据接口
app.get('/api/export/data', auth, async (req, res) => {
  try {
    // 导出所有数据
    const courses = await Course.find({ user_id: req.user_id });
    const tasks = await Task.find({ user_id: req.user_id });
    const goals = await Goal.find({ user_id: req.user_id });
    const focusRecords = await FocusRecord.find({ user_id: req.user_id });
    const tags = await Tag.find({ user_id: req.user_id });
    
    res.json({
      exportDate: new Date().toISOString(),
      data: {
        courses,
        tasks,
        goals,
        focusRecords,
        tags
      }
    });
  } catch (err) {
    console.error('导出数据错误:', err);
    res.status(500).json({ msg: '导出失败' });
  }
});

// 10. 用户设置接口 (简化版，暂不实现持久化存储或改为 MongoDB 存储)
// 由于原代码中未提供 user_settings 的 Schema，这里暂时返回默认值
app.get('/api/settings', auth, async (req, res) => {
  res.json({
    pomodoro_duration: 25,
    short_break_duration: 5,
    long_break_duration: 15,
    pomodoros_before_long_break: 4,
    auto_start_breaks: false,
    notifications_enabled: true
  });
});

app.put('/api/settings', auth, async (req, res) => {
  // 在实际项目中应保存到数据库
  res.json({ msg: '更新成功' });
});

// 11. 提醒管理接口 (简化版)
app.get('/api/reminders', auth, async (req, res) => {
  res.json([]);
});

app.post('/api/reminders', auth, async (req, res) => {
  res.json({ msg: '添加成功' });
});

app.delete('/api/reminders/:id', auth, async (req, res) => {
  res.json({ msg: '删除成功' });
});

app.put('/api/reminders/:id/mark-sent', auth, async (req, res) => {
  res.json({ msg: '标记成功' });
});

// 12. 增强统计接口 - 月度报表
app.get('/api/stats/monthly', auth, async (req, res) => {
  try {
    const { year, month } = req.query;
    const currentYear = parseInt(year) || new Date().getFullYear();
    const currentMonth = parseInt(month) || new Date().getMonth() + 1;
    
    const startDate = new Date(currentYear, currentMonth - 1, 1);
    const endDate = new Date(currentYear, currentMonth, 0, 23, 59, 59);
    
    // 专注数据统计
    const focusStats = await FocusRecord.aggregate([
      { $match: { user_id: new mongoose.Types.ObjectId(req.user_id), created_at: { $gte: startDate, $lte: endDate } } },
      { $group: { 
        _id: null, 
        total_sessions: { $sum: 1 },
        total_duration: { $sum: '$duration' },
        avg_duration: { $avg: '$duration' }
      }}
    ]);
    
    // 任务完成情况
    const taskStats = await Task.aggregate([
      { $match: { user_id: new mongoose.Types.ObjectId(req.user_id), created_at: { $gte: startDate, $lte: endDate } } },
      { $group: { 
        _id: null,
        total_tasks: { $sum: 1 },
        completed_tasks: { $sum: { $cond: ['$is_completed', 1, 0] } },
        total_estimated_minutes: { $sum: '$estimated_minutes' },
        total_actual_minutes: { $sum: '$actual_minutes' }
      }}
    ]);
    
    // 每日专注趋势
    const dailyTrend = await FocusRecord.aggregate([
      { $match: { user_id: new mongoose.Types.ObjectId(req.user_id), created_at: { $gte: startDate, $lte: endDate } } },
      { $group: { 
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$created_at' } }, 
        duration: { $sum: '$duration' } 
      }},
      { $sort: { _id: 1 } },
      { $project: { date: '$_id', duration: 1, _id: 0 } }
    ]);
    
    // 按类型分组统计
    const typeStats = await FocusRecord.aggregate([
      { $match: { user_id: new mongoose.Types.ObjectId(req.user_id), created_at: { $gte: startDate, $lte: endDate } } },
      { $group: { 
        _id: '$type', 
        count: { $sum: 1 }, 
        total_duration: { $sum: '$duration' } 
      }},
      { $project: { type: '$_id', count: 1, total_duration: 1, _id: 0 } }
    ]);
    
    const fs = focusStats[0] || {};
    const ts = taskStats[0] || {};
    
    res.json({
      period: `${currentYear}-${String(currentMonth).padStart(2, '0')}`,
      focus: {
        totalSessions: fs.total_sessions || 0,
        totalDuration: fs.total_duration || 0,
        avgDuration: Math.round(fs.avg_duration || 0),
        dailyTrend,
        byType: typeStats
      },
      tasks: {
        totalTasks: ts.total_tasks || 0,
        completedTasks: ts.completed_tasks || 0,
        completionRate: ts.total_tasks > 0 
          ? Math.round((ts.completed_tasks / ts.total_tasks) * 100) 
          : 0,
        totalEstimatedMinutes: ts.total_estimated_minutes || 0,
        totalActualMinutes: ts.total_actual_minutes || 0
      }
    });
  } catch (err) {
    console.error('月度统计错误:', err);
    res.status(500).json({ msg: '获取月度统计失败' });
  }
});

// 13. 数据备份接口
app.post('/api/backup/create', auth, async (req, res) => {
  try {
    const backupData = {
      backupDate: new Date().toISOString(),
      userId: req.user_id,
      data: {}
    };
    
    // 备份所有数据
    backupData.data.courses = await Course.find({ user_id: req.user_id });
    backupData.data.tasks = await Task.find({ user_id: req.user_id });
    backupData.data.goals = await Goal.find({ user_id: req.user_id });
    backupData.data.focus_records = await FocusRecord.find({ user_id: req.user_id });
    backupData.data.tags = await Tag.find({ user_id: req.user_id });
    
    res.json({
      msg: '备份成功',
      backupData
    });
  } catch (err) {
    console.error('创建备份错误:', err);
    res.status(500).json({ msg: '创建备份失败' });
  }
});

// 14. 全局错误处理中间件
app.use((err, req, res, next) => {
  console.error('全局错误:', err);
  
  // MongoDB 连接错误
  if (err.name === 'MongooseError' || err.name === 'MongoNetworkError') {
    return res.status(500).json({ msg: '数据库连接失败' });
  }
  
  // JSON 解析错误
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({ msg: '无效的 JSON 格式' });
  }
  
  // 默认错误
  res.status(err.status || 500).json({ 
    msg: err.message || '服务器内部错误' 
  });
});

// 404 处理
app.use((req, res) => {
  res.status(404).json({ msg: '接口不存在' });
});

// 启动服务
app.listen(process.env.PORT, () => {
  console.log(`✅ 后端运行：http://localhost:${process.env.PORT}`);
  console.log(`📊 数据库：MongoDB`);
});