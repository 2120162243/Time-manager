import React, { useMemo, useState } from 'react';

function ArticleList() {
  const [query, setQuery] = useState('');

  const articles = useMemo(
    () => [
      { id: 'a1', title: '欢迎使用 Hexa-CMS', status: '已发布', author: 'Admin', updatedAt: '2026-03-17' },
      { id: 'a2', title: '如何写出高质量内容', status: '草稿', author: 'Admin', updatedAt: '2026-03-15' },
      { id: 'a3', title: '发布流程与权限说明', status: '已发布', author: 'Editor', updatedAt: '2026-03-12' },
    ],
    []
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return articles;
    return articles.filter((a) => a.title.toLowerCase().includes(q) || a.author.toLowerCase().includes(q));
  }, [articles, query]);

  return (
    <section className="cms-page">
      <div className="cms-pageHeader">
        <div>
          <h3 className="cms-pageTitle">文章管理</h3>
          <div className="cms-pageMeta">共 {filtered.length} 篇</div>
        </div>
        <div className="cms-pageActions">
          <input
            className="cms-input"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜索标题/作者"
          />
          <button className="cms-btnPrimary" type="button">
            新建文章
          </button>
        </div>
      </div>

      <div className="cms-card">
        <div className="cms-tableHeader">
          <div>标题</div>
          <div>状态</div>
          <div>作者</div>
          <div>更新时间</div>
        </div>

        {filtered.length === 0 ? (
          <div className="cms-empty">没有匹配的文章。</div>
        ) : (
          filtered.map((a) => (
            <div key={a.id} className="cms-tableRow">
              <div className="cms-strong">{a.title}</div>
              <div>
                <span className={a.status === '已发布' ? 'cms-badge success' : 'cms-badge warning'}>
                  {a.status}
                </span>
              </div>
              <div className="cms-muted">{a.author}</div>
              <div className="cms-muted">{a.updatedAt}</div>
            </div>
          ))
        )}
      </div>
    </section>
  );
}

export default ArticleList;
