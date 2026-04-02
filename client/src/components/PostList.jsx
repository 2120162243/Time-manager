import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './PostList.css'; // 引入组件专属样式

function PostList() {
    // 1. 定义局部状态，用于存放从 Express 后端拿到的文章数据
    const [posts, setPosts] = useState([]);
    const [loading, setLoading] = useState(true);

    // 2. 使用 useEffect 钩子，在组件首次加载时向后端发起请求
    useEffect(() => {
        // 由于 package.json 中配置了 proxy，这里请求 /api/posts 会自动转发到 http://localhost:5000/api/posts
        axios.get('/api/posts')
            .then(response => {
                setPosts(response.data); // 将后端发回的数据存入 state
                setLoading(false);       // 关闭加载状态
            })
            .catch(error => {
                console.error("拉取后端数据失败：", error);
                setLoading(false);
            });
    }, []); // 依赖项为空数组，确保只在首次挂载时执行

    // 3. 动态渲染 UI
    return (
        <div className="table-container">
            <h2>Hexa-CMS 文章管理</h2>
            
            {loading ? (
                <p className="loading-text">正在从 Express 后端拉取数据...</p>
            ) : (
                <table className="cms-table">
                    <thead>
                        <tr>
                            <th>文章 ID</th>
                            <th>文章标题</th>
                            <th>作者</th>
                            <th>操作</th>
                        </tr>
                    </thead>
                    <tbody>
                        {/* 使用 .map() 动态遍历后端返回的数据 */}
                        {posts.map(post => (
                            <tr key={post.id}>
                                <td>{post.id}</td>
                                <td><strong>{post.title}</strong></td>
                                <td>{post.author}</td>
                                <td>
                                    <button className="btn-edit">编辑</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
        </div>
    );
}

export default PostList;