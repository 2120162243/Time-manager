import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import DOMPurify from 'dompurify'; // 引入 XSS 清洗利器

function PostDetail() {
    // 1. useParams 钩子专门用于从 URL (如 /post/123) 中提取动态参数 id
    const { id } = useParams(); 
    const navigate = useNavigate();
    
    const [post, setPost] = useState(null);
    const [loading, setLoading] = useState(true);

    // 2. 组件挂载时，根据 URL 中的 id 向 Express 请求单条数据
    useEffect(() => {
        axios.get(`/api/posts/${id}`)
            .then(response => {
                setPost(response.data);
                setLoading(false);
            })
            .catch(error => {
                console.error("找不到该文章", error);
                setLoading(false);
            });
    }, [id]);

    // 3. 实现删除文章功能
    const handleDelete = async () => {
        const confirmDelete = window.confirm("危险操作：您确定要永久删除这篇文章吗？");
        if (confirmDelete) {
            try {
                // 发送 DELETE 谓词请求
                await axios.delete(`/api/posts/${id}`);
                // 删除成功后，利用 PRG 模式前端化，无缝跳回列表大盘
                navigate('/post');
            } catch (error) {
                alert("删除失败，请检查服务器连接");
            }
        }
    };

    if (loading) return <p>努力加载文章内容中...</p>;
    if (!post) return <h2>抱歉，文章不存在或已被删除。</h2>;

    // 4. 核心安全防御：清洗后端传来的 HTML 字符串，剔除潜在的 <script> 恶意代码
    const safeHTML = DOMPurify.sanitize(post.content);

    return (
        <div className="post-detail" style={{ maxWidth: '800px', margin: '0 auto', backgroundColor: '#fff', padding: '30px', borderRadius: '8px' }}>
            <h1>{post.title}</h1>
            <div style={{ color: '#888', marginBottom: '20px', fontSize: '0.9em' }}>
                <span>作者：{post.author}</span> | 
                <span style={{ marginLeft: '15px' }}>发布时间：{new Date(post.createdAt).toLocaleString()}</span>
            </div>
            
            <hr />
            
            {/* 危险渲染属性应用：此时数据已被 DOMPurify 净化，可以放心展示富文本排版 */}
            <div 
                className="rich-text-content" 
                style={{ marginTop: '20px', lineHeight: '1.6' }}
                dangerouslySetInnerHTML={{ __html: safeHTML }} 
            />

            <hr style={{ marginTop: '40px' }} />
            
            {/* 控制面板：编辑与删除 */}
            <div className="control-panel" style={{ display: 'flex', gap: '15px' }}>
                <Link to="/post" className="btn-secondary" style={{ padding: '8px 15px', backgroundColor: '#6c757d', color: 'white', textDecoration: 'none', borderRadius: '4px' }}>
                    返回列表
                </Link>
                <Link to={`/post/edit/${id}`} className="btn-warning" style={{ padding: '8px 15px', backgroundColor: '#ffc107', color: 'black', textDecoration: 'none', borderRadius: '4px' }}>
                    编辑文章
                </Link>
                <button onClick={handleDelete} className="btn-danger" style={{ padding: '8px 15px', backgroundColor: '#dc3545', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>永久删除</button>
            </div>
        </div>
    );
}

export default PostDetail;