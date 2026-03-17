import React, { useMemo, useState } from 'react';

function makeId() {
  return Math.random().toString(16).slice(2, 10);
}

function Categories() {
  const initial = useMemo(
    () => [
      { id: 'c1', name: '产品', slug: 'product', count: 6 },
      { id: 'c2', name: '教程', slug: 'tutorial', count: 12 },
      { id: 'c3', name: '公告', slug: 'notice', count: 2 },
    ],
    []
  );

  const [rows, setRows] = useState(initial);
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');

  const add = () => {
    const n = name.trim();
    const s = slug.trim();
    if (!n || !s) return;
    if (rows.some((r) => r.slug.toLowerCase() === s.toLowerCase())) return;
    setRows((prev) => [{ id: makeId(), name: n, slug: s, count: 0 }, ...prev]);
    setName('');
    setSlug('');
  };

  const remove = (id) => {
    setRows((prev) => prev.filter((r) => r.id !== id));
  };

  return (
    <section className="cms-page">
      <div className="cms-pageHeader">
        <div>
          <h3 className="cms-pageTitle">分类管理</h3>
          <div className="cms-pageMeta">管理文章分类（示例：本地状态，不连后端）</div>
        </div>
      </div>

      <div className="cms-card">
        <div className="cms-cardHeader">
          <div className="cms-cardTitle">新增分类</div>
          <div className="cms-cardMeta">Slug 用于 URL</div>
        </div>
        <div className="cms-formRow">
          <label className="cms-label">
            名称
            <input className="cms-input" value={name} onChange={(e) => setName(e.target.value)} placeholder="例如：新闻" />
          </label>
          <label className="cms-label">
            Slug
            <input className="cms-input" value={slug} onChange={(e) => setSlug(e.target.value)} placeholder="例如：news" />
          </label>
          <div className="cms-formActions">
            <button className="cms-btnPrimary" type="button" onClick={add}>
              添加
            </button>
          </div>
        </div>
        <div className="cms-formHint">重复的 slug 会被拒绝；空值不添加。</div>
      </div>

      <div className="cms-card">
        <div className="cms-cardHeader">
          <div className="cms-cardTitle">分类列表</div>
          <div className="cms-cardMeta">共 {rows.length} 个</div>
        </div>
        <div className="cms-tableHeader cms-tableHeader-5">
          <div>名称</div>
          <div>Slug</div>
          <div>文章数</div>
          <div>操作</div>
          <div />
        </div>
        {rows.length === 0 ? (
          <div className="cms-empty">暂无分类。</div>
        ) : (
          rows.map((r) => (
            <div key={r.id} className="cms-tableRow cms-tableRow-5">
              <div className="cms-strong">{r.name}</div>
              <div className="cms-muted">{r.slug}</div>
              <div className="cms-muted">{r.count}</div>
              <div>
                <button className="cms-btn" type="button" onClick={() => remove(r.id)}>
                  删除
                </button>
              </div>
              <div />
            </div>
          ))
        )}
      </div>
    </section>
  );
}

export default Categories;

