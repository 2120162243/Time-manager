const express = require('express');
const app =express();

// 定义一个基础的 GET 路由，模拟返回文章列表
app.get('/api/posts', function(req, res) {
    // res.json 会自动将 JavaScript 数组格式化为 JSON 发送给前端
    res.json([
        { id: 1, title: 'React+Node.js 全栈之路', author: '张三' },
        { id: 2, title: '理解 Express 中间件', author: '李四' }
    ]);
});

// 在 5000 端口启动后端服务
app.listen(5000, () => {
    console.log('Express API 服务器已启动在 http://localhost:5000');
});