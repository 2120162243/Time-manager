# 快速开始指南 🚀

## 📦 安装与配置

### 1. 安装依赖
```bash
npm install
```

### 2. 配置数据库
编辑 `.env` 文件，配置你的 MySQL 信息：
```env
PORT=3001
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=你的密码
DB_NAME=time_manager
JWT_SECRET=随机字符串（用于 JWT 加密）
```

### 3. 创建数据库
```bash
npm run migrate
```

这个命令会：
- 创建 `time_manager` 数据库
- 创建所有必要的表（users, courses, tasks, goals, focus_records 等）
- 创建新增的表（tags, task_tags, user_settings, reminders, classroom_memories）

### 4. 启动服务
```bash
npm run dev
```

看到以下输出表示成功：
```
✅ 后端运行：http://localhost:3001
📊 数据库：time_manager@localhost
```

---

## 🧪 测试功能

运行自动化测试脚本：
```bash
npm test
```

测试会验证所有新增功能：
- ✓ 用户注册/登录
- ✓ 标签管理
- ✓ 任务管理（含子任务）
- ✓ 专注记录
- ✓ 课程管理
- ✓ 教室记忆
- ✓ 用户设置
- ✓ 提醒功能
- ✓ 统计功能
- ✓ 数据备份

---

## 🎯 核心功能使用示例

### 1. 用户注册与登录

**注册新用户：**
```bash
POST http://localhost:3001/api/register
Content-Type: application/json

{
  "username": "zhangsan",
  "password": "123456"
}
```

**登录获取 Token：**
```bash
POST http://localhost:3001/api/login
Content-Type: application/json

{
  "username": "zhangsan",
  "password": "123456"
}

# 响应：
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "username": "zhangsan"
}
```

---

### 2. 标签管理

**创建标签：**
```bash
POST http://localhost:3001/api/tags
Authorization: Bearer <your_token>
Content-Type: application/json

{
  "name": "学习",
  "color": "#e74c3c"
}
```

**获取所有标签：**
```bash
GET http://localhost:3001/api/tags
Authorization: Bearer <your_token>
```

---

### 3. 任务管理

**创建主任务：**
```bash
POST http://localhost:3001/api/tasks
Authorization: Bearer <your_token>
Content-Type: application/json

{
  "title": "准备期末考试",
  "description": "复习所有科目",
  "priority": "high",
  "due_date": "2026-04-15 23:59:59",
  "estimated_minutes": 300,
  "repeat_type": "daily"
}
```

**创建子任务：**
```bash
POST http://localhost:3001/api/tasks
Authorization: Bearer <your_token>
Content-Type: application/json

{
  "title": "复习数学",
  "parent_id": 1,
  "priority": "high",
  "estimated_minutes": 90
}
```

**为任务添加标签：**
```bash
POST http://localhost:3001/api/tasks/1/tags
Authorization: Bearer <your_token>
Content-Type: application/json

{
  "tag_id": 1
}
```

**获取子任务列表：**
```bash
GET http://localhost:3001/api/tasks/1/subtasks
Authorization: Bearer <your_token>
```

---

### 4. 专注记录（番茄钟）

**记录一次专注：**
```bash
POST http://localhost:3001/api/focus
Authorization: Bearer <your_token>
Content-Type: application/json

{
  "duration": 25,
  "type": "pomodoro",
  "task_id": 1,
  "description": "完成第一章复习"
}
```

**获取专注统计：**
```bash
# 按类型统计
GET http://localhost:3001/api/focus/stats-by-type
Authorization: Bearer <your_token>

# 番茄钟数量
GET http://localhost:3001/api/focus/pomodoro-count
Authorization: Bearer <your_token>
```

---

### 5. 课程管理

**批量导入课程：**
```bash
POST http://localhost:3001/api/courses/batch
Authorization: Bearer <your_token>
Content-Type: application/json

{
  "courses": [
    {
      "name": "高等数学",
      "teacher": "张教授",
      "location": "教学楼 A101",
      "day_of_week": 1,
      "start_section": 1,
      "end_section": 2
    },
    {
      "name": "大学英语",
      "teacher": "李老师",
      "location": "教学楼 B202",
      "day_of_week": 2,
      "start_section": 3,
      "end_section": 4
    }
  ]
}
```

**导出课程：**
```bash
GET http://localhost:3001/api/courses/export
Authorization: Bearer <your_token>
```

---

### 6. 教室记忆

**保存教室记忆：**
```bash
POST http://localhost:3001/api/classroom-memory
Authorization: Bearer <your_token>
Content-Type: application/json

{
  "course_name": "高等数学",
  "location": "教学楼 A101"
}
```

**获取常用教室：**
```bash
GET http://localhost:3001/api/classroom-memory/高等数学
Authorization: Bearer <your_token>
```

---

### 7. 用户设置（番茄钟配置）

**获取个人设置：**
```bash
GET http://localhost:3001/api/settings
Authorization: Bearer <your_token>
```

**更新设置：**
```bash
PUT http://localhost:3001/api/settings
Authorization: Bearer <your_token>
Content-Type: application/json

{
  "pomodoro_duration": 30,
  "short_break_duration": 10,
  "long_break_duration": 20,
  "pomodoros_before_long_break": 5,
  "auto_start_breaks": 1,
  "notifications_enabled": 1
}
```

---

### 8. 提醒功能

**创建提醒：**
```bash
POST http://localhost:3001/api/reminders
Authorization: Bearer <your_token>
Content-Type: application/json

{
  "task_id": 1,
  "reminder_time": "2026-03-28 09:00:00",
  "message": "该开始学习了！",
  "repeat_type": "none"
}
```

**获取提醒列表：**
```bash
GET http://localhost:3001/api/reminders
Authorization: Bearer <your_token>
```

---

### 9. 数据统计

**周统计：**
```bash
GET http://localhost:3001/api/stats/weekly
Authorization: Bearer <your_token>
```

**月统计（详细报表）：**
```bash
GET http://localhost:3001/api/stats/monthly?year=2026&month=3
Authorization: Bearer <your_token>
```

响应包含：
- 专注数据（总时长、平均时长、每日趋势）
- 任务完成情况（完成率、预估时间 vs 实际时间）
- 按类型分组统计

---

### 10. 数据备份

**创建备份：**
```bash
POST http://localhost:3001/api/backup/create
Authorization: Bearer <your_token>
```

**导出数据：**
```bash
GET http://localhost:3001/api/export/data
Authorization: Bearer <your_token>
```

---

## 📝 常见问题

### Q1: 数据库迁移失败怎么办？
A: 检查以下几点：
1. MySQL 服务是否运行
2. `.env` 中的数据库用户名密码是否正确
3. 是否有创建数据库的权限

### Q2: Token 如何使用？
A: 登录后会返回 token，在请求其他接口时，需要在 Header 中添加：
```
Authorization: Bearer <your_token>
```

### Q3: 如何重置数据库？
A: 删除数据库后重新运行迁移：
```sql
DROP DATABASE time_manager;
```
```bash
npm run migrate
```

---

## 🔗 API 完整列表

### 认证
- `POST /api/register` - 用户注册
- `POST /api/login` - 用户登录

### 任务管理
- `GET /api/tasks` - 获取任务列表
- `POST /api/tasks` - 创建任务
- `PUT /api/tasks/:id` - 更新任务
- `DELETE /api/tasks/:id` - 删除任务
- `GET /api/tasks/:id/subtasks` - 获取子任务
- `GET /api/tasks/:id/tags` - 获取任务标签
- `POST /api/tasks/:id/tags` - 添加标签
- `DELETE /api/tasks/:id/tags/:tag_id` - 移除标签

### 标签管理
- `GET /api/tags` - 获取所有标签
- `POST /api/tags` - 创建标签
- `PUT /api/tags/:id` - 更新标签
- `DELETE /api/tags/:id` - 删除标签

### 课程管理
- `GET /api/courses` - 获取课程列表
- `POST /api/courses` - 创建课程
- `PUT /api/courses/:id` - 更新课程
- `DELETE /api/courses/:id` - 删除课程
- `POST /api/courses/batch` - 批量导入课程
- `GET /api/courses/export` - 导出课程

### 教室记忆
- `POST /api/classroom-memory` - 保存教室记忆
- `GET /api/classroom-memory/:course_name` - 获取教室记忆

### 专注管理
- `POST /api/focus` - 记录专注时间
- `GET /api/focus` - 获取专注记录
- `GET /api/focus/stats-by-type` - 按类型统计
- `GET /api/focus/pomodoro-count` - 番茄钟计数

### 目标管理
- `GET /api/goals` - 获取目标列表
- `POST /api/goals` - 创建目标
- `PUT /api/goals/:id` - 更新目标
- `DELETE /api/goals/:id` - 删除目标

### 提醒管理
- `GET /api/reminders` - 获取提醒列表
- `POST /api/reminders` - 创建提醒
- `DELETE /api/reminders/:id` - 删除提醒
- `PUT /api/reminders/:id/mark-sent` - 标记为已发送

### 用户设置
- `GET /api/settings` - 获取个人设置
- `PUT /api/settings` - 更新设置

### 统计
- `GET /api/stats/weekly` - 周统计
- `GET /api/stats/daily` - 每日统计
- `GET /api/stats/monthly` - 月统计

### 数据管理
- `GET /api/export/data` - 导出数据
- `POST /api/backup/create` - 创建备份

### 用户信息
- `GET /api/user/profile` - 获取用户信息
- `PUT /api/user/profile` - 更新用户信息

---

## 💡 开发建议

1. **使用 Postman 或 Insomnia** 测试 API
2. **查看 FEATURES.md** 了解详细功能说明
3. **运行 npm test** 验证所有功能正常
4. **查看控制台日志** 排查问题

祝你使用愉快！🎉
