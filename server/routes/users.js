const express = require('express');
const router = express.Router();
const requireAuth = require('../middlewares/auth'); // 引入自定义的认证中间件
const mongoose = require('mongoose');
const User = require('../models/User');
const crypto = require('crypto');



// 1. [Read - GET] 获取资源列表，并演示内容协商 (Content Negotiation)
router.get('/', (req, res) => {
    // 客户端通过 Accept 请求头决定接收 JSON 还是 XML
    res.format({
        'application/json': function () {
            res.status(200).json(users); // 200 OK
        },
        'application/xml': function () {
            let xml = '<users>';
            users.forEach(u => {
                xml += `<user><id>${u.id}</id><name>${u.name}</name></user>`;
            });
            xml += '</users>';
            res.status(200).send(xml); // 200 OK
        },
        'default': function () {
            res.status(406).send('406 Not Acceptable: 不支持的数据格式');
        }
    });
});

// 2[Read - GET Single] 获取单个特定用户资源
router.get('/:id', (req, res) => {
    // 提取路径中的动态参数 ID 并转为数字
    const targetId = parseInt(req.params.id); 
    
    // 在内存数组中查找该用户
    const user = users.find(u => u.id === targetId);
    
    // 如果找不到对应 ID 的用户，返回 404 状态码和提示
    if (!user) {
        return res.status(404).json({ error: "404 Not Found: 抱歉，要查找的用户不存在" });
    }
    
    // 如果找到了，返回 200 OK 状态码和用户详情
    res.status(200).json(user);
});

// 3. [Create - POST] 创建新资源
router.post('/', (req, res) => {
    const { name, role } = req.body;
    
    // 脏数据校验：如果缺少必填项，返回 400 Bad Request
    if (!name) {
        return res.status(400).json({ error: "400 Bad Request: 缺少必填参数 name" });
    }
    
    const newUser = { 
        id: users.length > 0 ? users[users.length - 1].id + 1 : 1, 
        name, 
        role: role || 'user' 
    };
    users.push(newUser);
    
    // 创建成功，必须返回 201 Created 状态码
    res.status(201).json({ message: "资源创建成功！", data: newUser });
});



// 4. [Update - PUT] 完整更新资源（挂载 requireAuth 中间件进行安全拦截）
router.put('/:id', requireAuth, (req, res) => {
    const targetId = parseInt(req.params.id);
    const userIndex = users.findIndex(u => u.id === targetId);
    
    if (userIndex === -1) {
        return res.status(404).json({ error: "404 Not Found: 要修改的用户不存在" });
    }
    
    users[userIndex].name = req.body.name || users[userIndex].name;
    users[userIndex].role = req.body.role || users[userIndex].role;
    
    res.status(200).json({ message: "用户信息更新成功", data: users[userIndex] });
});

// 5. [Delete - DELETE] 删除资源（同样需要授权拦截）
router.delete('/:id', requireAuth, (req, res) => {
    const targetId = parseInt(req.params.id);
    const initialLength = users.length;
    users = users.filter(u => u.id !== targetId);
    
    if (users.length === initialLength) {
        return res.status(404).json({ error: "404 Not Found: 要删除的用户不存在" });
    }
    
    // 成功删除，不需要返回主体数据时通常使用 204 No Content
    res.status(204).send(); 
});

module.exports = router;