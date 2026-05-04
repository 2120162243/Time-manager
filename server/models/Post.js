const mongoose = require("mongoose");

// 1. 定义数据模式 (Schema)
const postSchema = new mongoose.Schema({
    title: { 
        type: String, 
        required: true,
        trim: true // 自动去除首尾空格
    },
    content: { 
        type: String, 
        required: true 
    },
    author: { 
        type: String, 
        required: true 
    },
    status: {
        type: String,
        enum: ['draft', 'published'], // 限定只能是草稿或已发布
        default: 'published'
    },
    createdAt: { 
        type: Date, 
        default: Date.now 
    }// 自动生成插入时间
});

module.exports = mongoose.model("Post", postSchema);