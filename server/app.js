const express = require('express');
const mongoose = require('mongoose')
const userRoutes = require('./routes/users');
const postRoutes = require('./routes/posts');
// 1引入 session 中间件 [3]
const session = require('express-session'); 

const crypto = require('crypto'); // Node.js 内置加解密模块

const app = express();
const PORT = 5000;

// 1. 引入 auth 路由文件
const authRoutes = require('./routes/auth'); 
// 内置中间件：解析 POST/PUT 请求体中的 JSON 数据
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// 2. 配置 Session 中间件 [1]
app.use(session({
    secret: 'hexa-cms-super-secret-key', // 用于加密 Session 的密钥，可以随便写一段复杂的字符串 [1]
    resave: false,
    saveUninitialized: true
}));

// 【连接 MongoDB】 数据库如果不存在，MongoDB会自动创建
mongoose.connect('mongodb://localhost:27017/hex-cms')
  .then(() => console.log('✅ 数据库连接成功！'))
  .catch(err => console.error('❌ 数据库连接失败：', err));


// 将 auth 路由挂载到 '/api/auth' 前缀下
app.use('/api/auth', authRoutes);
app.use('/api/posts', postRoutes);


// 全局中间件：捕获所有未定义的路由，返回标准的 404 Not Found
app.use((req, res, next) => {
    res.status(404).json({ error: "404 Not Found: 抱歉，您请求的接口路径不存在" });
});

// 全局错误处理中间件：捕获代码异常，返回 500 Internal Server Error
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ error: "500 Internal Server Error: 服务器内部崩溃" });
});

app.listen(PORT, () => {
    console.log(`'🚀 API Server running on port 5000`);
});