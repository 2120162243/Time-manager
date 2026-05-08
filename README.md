# 学途时光 - 时间管理应用（http://8.136.203.14）

一个全栈时间管理应用，包含课程管理、任务规划、目标跟踪和专注模式等功能。

## 项目结构

```
time-manager/
├── client/          # 前端 React 应用 (Vite + React + Ant Design)
│   ├── src/
│   │   ├── pages/   # 页面组件
│   │   ├── api.js   # API 配置
│   │   └── ...
│   ├── public/
│   └── package.json
├── server/          # 后端 Node.js 应用 (Express + MongoDB)
│   ├── index.js     # 主入口文件
│   ├── db.js        # 数据库连接配置
│   ├── models/      # Mongoose 数据模型
│   ├── authMiddleware.js  # 认证中间件
│   └── package.json
├── package.json     # 根级别脚本管理
└── README.md
```

## 快速开始

### 1. 克隆项目

```bash
git clone https://gitcode.com/an0116/Time-manager.git
cd Time-manager
```

### 2. 安装依赖

```bash
# 安装后端依赖
cd server
npm install

# 安装前端依赖
cd ../client
npm install
```

### 3. 配置环境变量

**后端配置**：在 `server/` 目录下创建 `.env` 文件（可复制 `.env.example`）：

```bash
cd server
cp .env.example .env
```

或直接创建 `server/.env` 文件：

```env
PORT=3000
MONGODB_URI=mongodb://localhost:27017/time_manager
JWT_SECRET=xuetushiguang_2025_mvp
```

**前端配置**：在 `client/` 目录下创建 `.env` 文件：

```env
VITE_API_BASE_URL=http://localhost:3000/api
```

### 4. 确保 MongoDB 运行

确保本地 MongoDB 服务已启动：

```bash
# Windows 检查 MongoDB 状态
Get-Service -Name MongoDB

# 如果未启动，启动 MongoDB 服务
Start-Service MongoDB
```

### 5. 运行开发服务器

```bash
# 分别启动后端和前端
# 终端 1：启动后端
cd server
npm run dev

# 终端 2：启动前端
cd client
npm run dev
```

- 前端运行在: http://localhost:5000
- 后端运行在: http://localhost:3000

**注意**：数据库索引会在应用启动时自动创建，无需手动执行迁移脚本。

### 生产环境访问

线上部署地址: http://8.136.203.14

## 功能特性

- 📚 **课程管理**: 周视图课程表，支持添加、编辑、删除课程，批量导入和 OCR 识别
- ✅ **任务规划**: 任务列表管理，支持优先级、截止日期、子任务和重复任务
- 🎯 **目标跟踪**: 目标设定与进度追踪
- ⏱️ **专注模式**: 番茄钟专注计时器，记录专注时长和统计
- 🔐 **用户认证**: JWT 身份验证
- 🏷️ **标签系统**: 为任务添加自定义标签进行分类
- 📊 **数据统计**: 周报、月报和每日专注趋势分析
- 💾 **数据导出**: 支持导出所有数据为 JSON 格式

## 技术栈

### 前端
- React 19
- Vite
- Ant Design 6
- Zustand (状态管理)
- Axios (HTTP 客户端)
- React Router 7
- Day.js (日期处理)

### 后端
- Node.js
- Express 5
- MongoDB (Mongoose)
- JWT (身份验证)
- bcryptjs (密码加密)
- Multer (文件上传)
- Tesseract.js (OCR)

## API 文档

主要 API 端点：

- `POST /api/register` - 用户注册
- `POST /api/login` - 用户登录
- `GET /api/courses` - 获取课程列表
- `POST /api/courses` - 创建课程
- `PUT /api/courses/:id` - 更新课程
- `DELETE /api/courses/:id` - 删除课程
- `GET /api/tasks` - 获取任务列表
- `POST /api/tasks` - 创建任务
- `PUT /api/tasks/:id` - 更新任务
- `GET /api/goals` - 获取目标列表
- `POST /api/goals` - 创建目标
- `PUT /api/goals/:id` - 更新目标
- `GET /api/focus` - 获取专注记录
- `POST /api/focus` - 创建专注记录

## 开发说明

### 前端开发

前端代码位于 `client/` 目录，使用 Vite 作为构建工具，支持热模块替换（HMR）。

### 后端开发

后端代码位于 `server/` 目录，使用 nodemon 实现自动重启。

### 数据库说明

项目使用 MongoDB 作为数据库，通过 Mongoose 进行数据建模。数据库索引在应用启动时自动创建，无需手动执行迁移脚本。

## 部署

### 构建前端

```bash
cd client
npm run build
```

构建产物将生成在 `client/dist/` 目录。

### 生产环境运行

建议使用 PM2 或其他进程管理器运行后端服务：

```bash
cd server
pm2 start index.js --name "time-manager-api"
```

