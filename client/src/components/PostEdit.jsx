import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useParams, useNavigate, Link } from 'react-router-dom';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';

function PostEdit() {
    const { id } = useParams(); // 从动态路由中提取文章 ID
    const navigate = useNavigate();
    
    // 状态管理
    const [title, setTitle] = useState('');
    const [author, setAuthor] = useState('');
    const [content, setContent] = useState('');
    
    const [loading, setLoading] = useState(true);
    const [errorMsg, setErrorMsg] = useState('');

    // 1. 组件挂载时，发起 GET 请求拉取旧数据进行回显
    useEffect(() => {
        axios.get(`/api/posts/${id}`)
            .then(response => {
                const post = response.data;
                // 将拉取到的数据填入状态中，ReactQuill 会自动解析 HTML 字符串并回显带格式的图文
                setTitle(post.title);
                setAuthor(post.author);
                setContent(post.content);
                setLoading(false);
            })
            .catch(error => {
                console.error("拉取文章失败:", error);
                setErrorMsg("无法加载文章数据，它可能已被删除。");
                setLoading(false);
            });
    }, [id]);

    // 2. 拦截表单提交，发起 PUT 请求更新数据
    const handleSubmit = async (e) => {
        e.preventDefault();
        setErrorMsg('');

        if (!title || !author || !content || content === '<p><br></p>') {
            return setErrorMsg("请完整填写标题、作者与文章正文！");
        }

        try {
            const updatedData = { title, author, content };
            // 发送 PUT 谓词请求，覆盖数据库中的旧记录
            const response = await axios.put(`/api/posts/${id}`, updatedData);

            if (response.status === 200) {
                // 更新成功后，跳转回文章列表页（或者跳转到详情页）
                navigate('/post');
            }
        } catch (error) {
            console.error("更新失败:", error);
            setErrorMsg("服务器处理异常，更新失败，请稍后再试。");
        }
    };

    if (loading) return <p style={{ padding: '20px' }}>正在加载文章数据，请稍候...</p>;

    return (
        <div className="post-edit-container" style={{ maxWidth: '800px', margin: '0 auto', padding: '20px', backgroundColor: 'white', borderRadius: '8px' }}>
            <h2>✏️ 编辑文章</h2>
            <hr />
            
            {errorMsg && <p style={{ color: 'red', fontWeight: 'bold' }}>{errorMsg}</p>}
            
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <div className="form-group">
                    <label>文章标题：</label>
                    <input 
                        type="text" 
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        style={{ width: '100%', padding: '10px', marginTop: '5px' }}
                        required
                    />
                </div>

                <div className="form-group">
                    <label>作者：</label>
                    <input 
                        type="text" 
                        value={author}
                        onChange={(e) => setAuthor(e.target.value)}
                        style={{ width: '100%', padding: '10px', marginTop: '5px' }}
                        required
                    />
                </div>

                <div className="form-group" style={{ marginBottom: '40px' }}>
                    <label>文章正文：</label>
                    <div style={{ height: '300px', marginTop: '5px' }}>
                        <ReactQuill 
                            theme="snow" 
                            value={content} 
                            onChange={setContent}
                            style={{ height: '100%' }}
                        />
                    </div>
                </div>

                <div style={{ display: 'flex', gap: '10px' }}>
                    <button type="submit" style={{ padding: '10px 20px', backgroundColor: '#007bff', color: 'white', border: 'none', cursor: 'pointer', borderRadius: '4px' }}>
                        💾 保存修改
                    </button>
                    {/* 取消修改，放弃编辑并返回 */}
                    <Link to="/post" style={{ padding: '10px 20px', backgroundColor: '#6c757d', color: 'white', textDecoration: 'none', borderRadius: '4px' }}>
                        放弃返回
                    </Link>
                </div>
            </form>
        </div>
    );
}

export default PostEdit;