const express = require('express');
const router = express.Router();
const Post = require('../models/Post'); 

// 【GET】 获取所有文章列表 (Read 操作)
router.get('/', async (req, res) => {
    try {
        // 使用 .find() 获取全部文章，并使用 .sort() 按创建时间倒序排列
        const posts = await Post.find().sort({ createdAt: -1 });
        
        // 为了兼容之前的 PostList.jsx，我们构造一个带有 id 属性的响应数组
        const formattedPosts = posts.map(post => ({
            id: post._id,
            title: post.title,
            author: post.author,
            status: post.status,
            createdAt: post.createdAt
        }));

        // 返回 200 状态码及 JSON 数据
        res.status(200).json(formattedPosts);
    } catch (err) {
        console.error("拉取文章失败：", err);
        res.status(500).json({ message: "服务器内部错误，无法获取文章列表" });
    }
});

// 获取特定文章详情
// 冒号 :id 是动态路由参数，Express 会自动将其捕获到 req.params.id 中
router.get('/:id', async (req, res) => {
    try {
        // 使用 Mongoose 的 findById 方法，根据 MongoDB 的 _id 精确查找
        const post = await Post.findById(req.params.id);
        if (!post) {
            return res.status(404).json({ message: "未找到该文章" });
        }
        res.status(200).json(post);
    } catch (err) {
        res.status(500).json({ message: "查询文章详情失败，可能是 ID 格式不合法" });
    }
});

// 创建新文章接口 (Create 操作)
router.post('/', async (req, res) => {
    try {
        // 1. 通过 Express 中间件解析并解构出前端 axios 传来的 JSON 数据
        const { title, content, author } = req.body;
        
        // 2. 严谨的后端校验 (切忌只相信前端的校验)
        if (!title || !content || !author) {
            return res.status(400).json({ message: "标题、作者或正文不能为空！" });
        }

        // 3. 实例化 Mongoose 模型
        const newPost = new Post({ 
            title: title, 
            content: content, 
            author: author 
        });
        
        // 4. 将包含 HTML 格式富文本的正文保存到数据库
        await newPost.save();
        
        // 5. 返回 201 状态码 (资源创建成功) 给前端 React
        res.status(201).json({ message: "文章发布成功！", post: newPost });
        
    } catch (err) {
        console.error("文章入库失败:", err);
        res.status(500).json({ message: "服务器处理异常，请联系管理员。" });
    }
});

// 【PUT】 更新特定文章内容 (Update 操作)
router.put('/:id', async (req, res) => {
    try {
        const { title, content, author } = req.body;
        // findByIdAndUpdate: 参数1是ID，参数2是更新的内容，参数3 {new: true} 表示返回更新后的新数据
        const updatedPost = await Post.findByIdAndUpdate(
            req.params.id, 
            { title, content, author }, 
            { new: true } 
        );
        if (!updatedPost) return res.status(404).json({ message: "文章不存在" });
        res.status(200).json({ message: "文章更新成功！", post: updatedPost });
    } catch (err) {
        res.status(500).json({ message: "更新文章失败" });
    }
});

// 【DELETE】 删除特定文章 (Delete 操作)
router.delete('/:id', async (req, res) => {
    try {
        const deletedPost = await Post.findByIdAndDelete(req.params.id);
        if (!deletedPost) return res.status(404).json({ message: "文章不存在，无法删除" });
        res.status(200).json({ message: "文章已成功永久删除！" });
    } catch (err) {
        res.status(500).json({ message: "删除文章失败" });
    }
});

module.exports = router;