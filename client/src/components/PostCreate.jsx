import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';
// 1. 引入 React-Quill 组件及核心 CSS 样式文件
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css'; // 引入雪白主题样式

function PostCreate() {
    const navigate = useNavigate();
    
    // 2. 定义表单的状态 (State)
    // 标题和作者使用普通字符串
    const [title, setTitle] = useState('');
    const [author, setAuthor] = useState('');
    // content 用于专门接收富文本编辑器产出的 HTML 字符串
    const [content, setContent] = useState('');
    const [errorMsg, setErrorMsg] = useState('');

    // 3. 处理表单提交
    const handleSubmit = async (e) => {
        e.preventDefault(); // 阻止浏览器默认刷新行为
        setErrorMsg('');

        // 基础数据校验：富文本编辑器默认空值可能是 '<p><br></p>'，需进行过滤
        if (!title || !author || content === '<p><br></p>' || !content) {
            return setErrorMsg("请完整填写标题、作者与文章正文！");
        }

        try {
            // 4. 将打包好的文章数据发送给 Express 后端
            const postData = { title, author, content };
            const response = await axios.post('/api/posts', postData);

            if (response.status === 201) {
                // 5. 发布成功：页面瞬间跳回文章列表页，利用 PRG 模式思想避免重复提交
                navigate('/post');
            }
        } catch (error) {
            console.error("发布失败:", error);
            setErrorMsg("服务器开小差了，发布失败，请稍后再试。");
        }
    };

    return (
        <div className="post-create-container" style={{ maxWidth: '800px', margin: '0 auto', padding: '20px', backgroundColor: 'white', borderRadius: '8px' }}>
            <h2>📝 发布新文章</h2>
            <hr />
            
            {errorMsg && <p style={{ color: 'red', fontWeight: 'bold' }}>{errorMsg}</p>}
            
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                {/* 普通输入框：标题 */}
                <div className="form-group">
                    <label>文章标题：</label>
                    <input 
                        type="text" 
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="请输入引人入胜的标题..."
                        style={{ width: '100%', padding: '10px', marginTop: '5px' }}
                    />
                </div>

                {/* 普通输入框：作者 */}
                <div className="form-group">
                    <label>作者：</label>
                    <input 
                        type="text" 
                        value={author}
                        onChange={(e) => setAuthor(e.target.value)}
                        placeholder="文章作者"
                        style={{ width: '100%', padding: '10px', marginTop: '5px' }}
                    />
                </div>

                {/* 核心组件：富文本编辑器 */}
                <div className="form-group" style={{ marginBottom: '40px' }}>
                    <label>文章正文：</label>
                    <div style={{ height: '300px', marginTop: '5px' }}>
                        <ReactQuill 
                            theme="snow" 
                            value={content} 
                            onChange={setContent} // Quill 的 onChange 直接返回字符串本身，而非 event 对象
                            style={{ height: '100%' }}
                        />
                    </div>
                </div>

                <div style={{ display: 'flex', gap: '10px' }}>
                    <button type="submit" style={{ padding: '10px 20px', backgroundColor: '#28a745', color: 'white', border: 'none', cursor: 'pointer', borderRadius: '4px' }}>
                        🚀 确认发布
                    </button>
                    <Link to="/post" style={{ padding: '10px 20px', backgroundColor: '#6c757d', color: 'white', textDecoration: 'none', borderRadius: '4px' }}>
                        取消返回
                    </Link>
                </div>
            </form>
        </div>
    );
}

export default PostCreate;