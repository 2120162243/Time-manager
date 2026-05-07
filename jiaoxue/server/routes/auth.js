const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt'); // 引入 bcrypt 加密 [3]
const User = require('../models/User'); // Mongoose 用户模型

// 1. 【POST】用户注册 API
router.post('/register', async (req, res) => {
    try {
        const { username, password, password_repeat } = req.body;

        // 纯 API 的数据校验
        if (password !== password_repeat) {
            return res.status(400).json({ success: false, message: "两次输入的密码不一致！" });
        }
        
        const existingUser = await User.findOne({ username });
        if (existingUser) {
            return res.status(400).json({ success: false, message: "用户名已经被占用！" });
        }
        
        // 2. 密码加盐与哈希处理 (核心安全逻辑)
        // 生成强度为 10 的盐（数字越大越安全，但耗时也越长）
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);
        
         // 3. 创建新用户，注意这里存入数据库的是 hashedPassword！
        const newUser = new User({ username, password: hashedPassword });
        await newUser.save();
        
        // 注册成功，返回 201 状态码和 JSON
        res.status(201).json({ 
            success: true, 
            message: "注册成功！",
            user: { id: newUser._id, username: newUser.username }
        });
    } catch (err) {
        console.error("登录接口报错：", err); // 👈 加上这一行，方便以后排错
        res.status(500).json({ success: false, message: "服务器内部错误" });
    }
});

// 2. 【POST】用户登录 API
router.post('/login', async (req, res) => {
    try {
        const { username, password } = req.body;
        const user = await User.findOne({ username });
        
        // 找不到用户返回 404
        if (!user) {
            return res.status(404).json({ success: false, message: "抱歉，用户不存在。" });
        }
        
        // 对比密码哈希值
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            // 密码错误返回 401 越权
            return res.status(401).json({ success: false, message: "密码错误！" });
        }
        
        // 登录成功：在实际的 MERN 项目中，这里通常会签发 JWT Token [1] 或写入 Session
        // 这里以 Session 演示，前端需配置凭证携带 (credentials: 'include')
        req.session.user = { id: user._id, username: user.username };
        
        res.status(200).json({ 
            success: true, 
            message: "登录成功！",
            user: req.session.user
        });
    } catch (err) {
        res.status(500).json({ success: false, message: "服务器内部错误" });
    }
});

// 3. 【POST】退出登录 API
router.post('/logout', (req, res) => {
    req.session.destroy();
    res.status(200).json({ success: true, message: "已安全退出。" });
});

module.exports = router;