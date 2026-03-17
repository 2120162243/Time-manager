import React, { useMemo, useState } from 'react';

function ArticleList() {
  const [query, setQuery] = useState('');

  const initialArticles = useMemo(
    () => [
      {
        id: 'A-1001',
        title: '欢迎使用 Hexa-CMS',
        status: '已发布',
        author: 'Admin',
        publishAt: '2026-03-01',
      },
      {
        id: 'A-1002',
        title: '如何写出高质量内容',
        status: '草稿',
        author: 'Admin',
        publishAt: '—',
      },
      {
        id: 'A-1003',
        title: '发布流程与权限说明',
        status: '已发布',
        author: 'Editor',
        publishAt: '2026-02-20',
      },
      {
        id: 'A-1004',
        title: 'SEO 基础与站点地图',
        status: '已发布',
        author: 'Editor',
        publishAt: '2026-02-18',
      },
    ],
    []
  );

  const [articles, setArticles] = useState(initialArticles);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return articles;
    return articles.filter(
      (a) =>
        a.id.toLowerCase().includes(q) ||
        a.title.toLowerCase().includes(q) ||
        a.author.toLowerCase().includes(q)
    );
  }, [articles, query]);

  const onView = (row) => {
    window.alert(`查看文章：${row.id}\n标题：${row.title}`);
  };

  const onEdit = (row) => {
    window.alert(`编辑文章：${row.id}\n（示例：未接入路由/后端）`);
  };

  const onDelete = (row) => {
    const ok = window.confirm(`确认删除文章「${row.title}」？\n（示例：只会从列表移除）`);
    if (!ok) return;
    setArticles((prev) => prev.filter((a) => a.id !== row.id));
  };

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
            placeholder="搜索 ID/标题/作者"
          />
          <button className="cms-btnPrimary" type="button">
            新建文章
          </button>
        </div>
      </div>

      <div className="cms-card">
        <div className="cms-tableHeader cms-tableHeader-article">
          <div>ID</div>
          <div>文章标题</div>
          <div>状态</div>
          <div>发布日期</div>
          <div>操作</div>
        </div>

        {filtered.length === 0 ? (
          <div className="cms-empty">没有匹配的文章。</div>
        ) : (
          filtered.map((a) => (
            <div key={a.id} className="cms-tableRow cms-tableRow-article">
              <div className="cms-mono cms-muted">{a.id}</div>
              <div className="cms-strong">{a.title}</div>
              <div>
                <span className={a.status === '已发布' ? 'cms-badge success' : 'cms-badge warning'}>
                  {a.status}
                </span>
              </div>
              <div className="cms-muted">{a.publishAt}</div>
              <div className="cms-actions">
                <button className="cms-btnSm" type="button" onClick={() => onView(a)}>
                  查看
                </button>
                <button className="cms-btnSm" type="button" onClick={() => onEdit(a)}>
                  编辑
                </button>
                <button className="cms-btnSm danger" type="button" onClick={() => onDelete(a)}>
                  删除
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </section>
  );
}

export default ArticleList;
