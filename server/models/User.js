const mongoose = require('mongoose');

// 定义集合的架构
const userSchema = new mongoose.Schema({
    username: { type: String, required: true, unique: true }, // 用户名必填且唯一
    password: { type: String, required: true },              // 加密后的密码必填
    createdAt: { type: Date, default: Date.now }             // 默认注册时间
});

// 导出名为 'User' 的模型
module.exports = mongoose.model('User', userSchema);