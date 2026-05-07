import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './PostList.css'; // 引入组件专属样式
import { Link } from 'react-router-dom'; // 引入 Link 组件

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
            {/* 新增发布按钮 */}
            <Link to="/post/new" style={{ display: 'inline-block', marginBottom: '15px', padding: '10px', backgroundColor: '#007bff', color: 'white', textDecoration: 'none', borderRadius: '4px' }}>
                + 发布新文章
            </Link>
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
                                <td>
                                    {/* 【新增】将标题变成超链接，点击跳转到详情页 */}
                                    <strong>
                                        <Link to={`/post/${post.id}`} style={{ color: '#007bff', textDecoration: 'none' }}>
                                            {post.title}
                                        </Link>
                                    </strong>
                                </td>
                                <td>{post.author}</td>
                                <td>
                                    {/* 跳转到对应的编辑路由，带上文章 id */}
                                    <Link to={`/post/edit/${post.id}`} className="btn-edit" style={{ padding: '5px 10px', backgroundColor: '#ffc107', color: 'black', textDecoration: 'none', borderRadius: '4px', marginRight: '10px' }}>
                                        编辑
                                    </Link>
                                    
                                    {/* 【新增】查看详情按钮，跳转到详情路由 */}
                                    <Link to={`/post/${post.id}`} className="btn-detail" style={{ padding: '5px 10px', backgroundColor: '#17a2b8', color: 'white', textDecoration: 'none', borderRadius: '4px' }}>
                                        查看详情
                                    </Link>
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