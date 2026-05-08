# 时间管理系统后端 - 功能增强说明

## 📋 新增功能概览

### 1. 任务管理增强 ✨

#### 子任务功能
- **API**: 
  - `GET /api/tasks/:id/subtasks` - 获取任务的所有子任务
  - 支持创建子任务（通过 `parent_id` 参数）
  
#### 标签系统
- **API**:
  - `GET /api/tags` - 获取所有标签
  - `POST /api/tags` - 创建标签
  - `PUT /api/tags/:id` - 更新标签
  - `DELETE /api/tags/:id` - 删除标签
  - `GET /api/tasks/:id/tags` - 获取任务的标签
  - `POST /api/tasks/:id/tags` - 为任务添加标签
  - `DELETE /api/tasks/:id/tags/:tag_id` - 移除任务的标签

#### 重复任务
- 支持任务重复类型：`none`, `daily`, `weekly`, `monthly`, `yearly`
- 可设置重复结束日期

#### 时间估算
- `estimated_minutes` - 预估耗时（分钟）
- `actual_minutes` - 实际耗时（分钟，专注时自动更新）

---

### 2. 课程表增强 📚

#### 批量导入
- **API**: `POST /api/courses/batch`
- 支持一次性导入多门课程
- 自动跳过时间冲突的课程

#### 课程导出
- **API**: `GET /api/courses/export`
- 导出课程为 JSON 格式

#### 教室记忆
- **API**: 
  - `POST /api/classroom-memory` - 保存教室记忆
  - `GET /api/classroom-memory/:course_name` - 获取课程的常用教室
- 自动记录每门课程的上课地点
- 按使用次数排序，智能推荐教室

---

### 3. 专注模块增强 🍅

#### 番茄钟配置
- **用户设置接口**:
  - `GET /api/settings` - 获取个人设置
  - `PUT /api/settings` - 更新设置
- 可配置项:
  - `pomodoro_duration` - 番茄钟时长（默认 25 分钟）
  - `short_break_duration` - 短休息时长（默认 5 分钟）
  - `long_break_duration` - 长休息时长（默认 15 分钟）
  - `pomodoros_before_long_break` - 几次番茄钟后长休息（默认 4 次）
  - `auto_start_breaks` - 是否自动开始休息
  - `notifications_enabled` - 是否启用通知

#### 专注记录增强
- 支持关联任务（`task_id`）
- 支持添加描述（`description`）
- 自动更新任务的实际耗时

#### 专注统计
- **API**:
  - `GET /api/focus/stats-by-type` - 按类型统计专注数据
  - `GET /api/focus/pomodoro-count` - 获取番茄钟数量统计
  - 支持日期范围筛选

---

### 4. 提醒通知功能 🔔

#### 提醒管理
- **API**:
  - `GET /api/reminders` - 获取所有提醒
  - `POST /api/reminders` - 创建提醒
  - `DELETE /api/reminders/:id` - 删除提醒
  - `PUT /api/reminders/:id/mark-sent` - 标记提醒为已发送
- 支持关联任务或课程
- 支持重复类型：`none`, `daily`, `weekly`, `custom`

---

### 5. 统计分析增强 📊

#### 月度报表
- **API**: `GET /api/stats/monthly?year=2026&month=3`
- 包含内容:
  - 专注数据统计（总时长、平均时长、会话数）
  - 每日专注趋势
  - 按类型分组统计
  - 任务完成情况（完成率、预估时间 vs 实际时间）

#### 每周统计增强
- 原有 `GET /api/stats/weekly` 保持不变
- 新增每日统计数据接口

---

### 6. 数据备份与恢复 💾

#### 数据备份
- **API**: `POST /api/backup/create`
- 备份所有数据表：
  - courses, tasks, goals, focus_records
  - tags, task_tags, reminders
- 返回完整的 JSON 备份数据

#### 数据导出增强
- `GET /api/export/data` - 导出所有数据（包含标签和任务关联）

---

## 🗄️ 数据库变更

### 新增表结构

1. **tags** - 标签表
2. **task_tags** - 任务 - 标签关联表
3. **user_settings** - 用户设置表
4. **reminders** - 提醒表
5. **classroom_memories** - 教室记忆表

### 任务表增强字段
- `parent_id` - 父任务 ID（子任务）
- `completed_at` - 完成时间
- `repeat_type` - 重复类型
- `repeat_end_date` - 重复结束日期
- `estimated_minutes` - 预估耗时
- `actual_minutes` - 实际耗时

### 专注记录表增强字段
- `task_id` - 关联任务 ID
- `description` - 专注描述

---

## 🚀 快速开始

### 1. 安装依赖
```bash
npm install
```

### 2. 配置环境变量
编辑 `.env` 文件：
```env
PORT=3001
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=time_manager
JWT_SECRET=your_secret_key
```

### 3. 数据库迁移
```bash
npm run migrate
```

### 4. 启动服务
```bash
npm run dev
```

---

## 📝 API 使用示例

### 创建带标签的任务
```javascript
// 1. 创建标签
POST /api/tags
{
  "name": "学习",
  "color": "#e74c3c"
}

// 2. 创建任务
POST /api/tasks
{
  "title": "学习数学",
  "priority": "high",
  "estimated_minutes": 90,
  "repeat_type": "daily"
}

// 3. 为任务添加标签
POST /api/tasks/:id/tags
{
  "tag_id": 1
}
```

### 记录专注时间
```javascript
POST /api/focus
{
  "duration": 25,
  "type": "pomodoro",
  "task_id": 1,
  "description": "完成第一章学习"
}
```

### 获取月度统计
```javascript
GET /api/stats/monthly?year=2026&month=3
```

响应示例：
```json
{
  "period": "2026-03",
  "focus": {
    "totalSessions": 50,
    "totalDuration": 1250,
    "avgDuration": 25,
    "dailyTrend": [...],
    "byType": [...]
  },
  "tasks": {
    "totalTasks": 30,
    "completedTasks": 25,
    "completionRate": 83,
    "totalEstimatedMinutes": 2700,
    "totalActualMinutes": 2500
  }
}
```

---

## 🔧 中间件说明

### 认证中间件 (authMiddleware.js)
- 所有需要登录的接口都需要在 Header 中携带 Token
- 格式：`Authorization: Bearer <token>`

---

## 📌 注意事项

1. **数据库迁移**: 首次使用或更新数据库结构后，请运行 `npm run migrate`
2. **时区设置**: 确保 MySQL 时区与服务器一致
3. **索引优化**: 所有查询关键字段都已添加索引
4. **级联删除**: 外键都设置了级联删除，删除用户会自动删除所有相关数据

---

## 🎯 后续优化建议

1. 添加定时任务，自动发送提醒通知
2. 实现数据恢复接口（从备份导入）
3. 添加数据可视化图表接口
4. 支持多人协作功能
5. 添加文件附件功能

---

## 📞 技术支持

如有问题，请检查：
1. MySQL 服务是否正常运行
2. `.env` 配置是否正确
3. 数据库迁移是否成功执行

祝使用愉快！🎉
