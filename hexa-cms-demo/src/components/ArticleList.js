import React, { useMemo, useState } from 'react';

const pad2 = (n) => String(n).padStart(2, '0');
const formatDateYMD = (d) => {
  const dt = new Date(d);
  if (Number.isNaN(dt.getTime())) return '-';
  return `${dt.getFullYear()}-${pad2(dt.getMonth() + 1)}-${pad2(dt.getDate())}`;
};

function ArticleList() {
  const initialRows = useMemo(
    () => [
      { id: 1001, title: '用 Hexagonal 架构搭建可演进的 Node 服务', publishedAt: '2026-03-01' },
      { id: 1002, title: 'React 管理后台：表格筛选与分页的最佳实践', publishedAt: '2026-03-05' },
      { id: 1003, title: '如何设计一套可复用的权限模型（RBAC）', publishedAt: '2026-03-07' },
      { id: 1004, title: '性能优化：从渲染到请求的全链路排查清单', publishedAt: '2026-03-10' },
      { id: 1005, title: '内容系统常见坑：草稿、发布与回滚', publishedAt: '2026-03-12' },
    ],
    []
  );

  const [rows, setRows] = useState(initialRows);
  const [keyword, setKeyword] = useState('');

  const filtered = useMemo(() => {
    const k = keyword.trim().toLowerCase();
    if (!k) return rows;
    return rows.filter((r) => String(r.id).includes(k) || r.title.toLowerCase().includes(k));
  }, [keyword, rows]);

  const onEdit = (row) => {
    window.alert(`编辑文章：#${row.id} ${row.title}`);
  };

  const onDelete = (row) => {
    const ok = window.confirm(`确认删除文章 #${row.id} 吗？\n\n标题：${row.title}\n发布日期：${formatDateYMD(row.publishedAt)}`);
    if (!ok) return;
    setRows((prev) => prev.filter((x) => x.id !== row.id));
  };

  const onView = (row) => {
    window.alert(`预览文章：#${row.id}\n\n${row.title}`);
  };

  const onCreate = () => {
    const nextId = rows.reduce((m, r) => Math.max(m, r.id), 1000) + 1;
    const title = window.prompt('请输入文章标题（演示用）：', `新文章 ${nextId}`);
    if (!title) return;
    setRows((prev) => [
      { id: nextId, title: title.trim(), publishedAt: formatDateYMD(new Date()) },
      ...prev,
    ]);
  };

  return (
    <section className="cms-card">
      <div className="cms-card__header">
        <div>
          <div className="cms-card__title">文章管理</div>
          <div className="cms-card__subtitle">本页为演示：数据来自前端假数据，可进行新增/删除等操作。</div>
        </div>

        <div className="cms-toolbar">
          <div className="cms-inputWrap">
            <input
              className="cms-input"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="搜索 ID 或标题…"
              aria-label="搜索文章"
            />
          </div>
          <button type="button" className="cms-btn cms-btn--primary" onClick={onCreate}>
            新建文章
          </button>
        </div>
      </div>

      <div className="cms-tableWrap" role="region" aria-label="文章列表表格" tabIndex={0}>
        <table className="cms-table">
          <thead>
            <tr>
              <th style={{ width: 90 }}>ID</th>
              <th>文章标题</th>
              <th style={{ width: 140 }}>发布日期</th>
              <th style={{ width: 220 }}>操作</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={4} className="cms-empty">
                  没有匹配的数据。你可以试试清空搜索关键词，或点击“新建文章”添加一条。
                </td>
              </tr>
            ) : (
              filtered.map((row) => (
                <tr key={row.id}>
                  <td className="cms-mono">#{row.id}</td>
                  <td className="cms-ellipsis" title={row.title}>
                    {row.title}
                  </td>
                  <td>{formatDateYMD(row.publishedAt)}</td>
                  <td>
                    <div className="cms-actions">
                      <button type="button" className="cms-btn cms-btn--ghost" onClick={() => onView(row)}>
                        预览
                      </button>
                      <button type="button" className="cms-btn cms-btn--ghost" onClick={() => onEdit(row)}>
                        编辑
                      </button>
                      <button type="button" className="cms-btn cms-btn--danger" onClick={() => onDelete(row)}>
                        删除
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="cms-card__footer">
        <div className="cms-muted">
          共 <span className="cms-mono">{filtered.length}</span> 条（原始数据 <span className="cms-mono">{rows.length}</span> 条）
        </div>
      </div>
    </section>
  );
}

export default ArticleList;

