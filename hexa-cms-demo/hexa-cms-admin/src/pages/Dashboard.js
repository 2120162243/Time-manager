import React, { useMemo } from 'react';

function StatCard({ label, value, hint }) {
  return (
    <div className="cms-statCard">
      <div className="cms-statLabel">{label}</div>
      <div className="cms-statValue">{value}</div>
      {hint ? <div className="cms-statHint">{hint}</div> : null}
    </div>
  );
}

function Dashboard() {
  const articles = useMemo(
    () => [
      { id: 'a1', title: '欢迎使用 Hexa-CMS', status: '已发布', views: 1280, updatedAt: '2026-03-17' },
      { id: 'a2', title: '如何写出高质量内容', status: '草稿', views: 0, updatedAt: '2026-03-15' },
      { id: 'a3', title: '发布流程与权限说明', status: '已发布', views: 642, updatedAt: '2026-03-12' },
      { id: 'a4', title: 'SEO 基础与站点地图', status: '已发布', views: 351, updatedAt: '2026-03-10' },
    ],
    []
  );

  const stats = useMemo(() => {
    const total = articles.length;
    const published = articles.filter((a) => a.status === '已发布').length;
    const draft = articles.filter((a) => a.status === '草稿').length;
    const views = articles.reduce((sum, a) => sum + (a.views || 0), 0);
    return { total, published, draft, views };
  }, [articles]);

  const recent = useMemo(() => articles.slice(0, 3), [articles]);

  return (
    <section className="cms-page">
      <div className="cms-pageHeader">
        <div>
          <h3 className="cms-pageTitle">仪表盘</h3>
          <div className="cms-pageMeta">今日概览与关键数据</div>
        </div>
        <div className="cms-pageActions">
          <button className="cms-btn" type="button">
            导出报表
          </button>
          <button className="cms-btnPrimary" type="button">
            新建文章
          </button>
        </div>
      </div>

      <div className="cms-statGrid">
        <StatCard label="文章总数" value={stats.total} hint="包含草稿与已发布" />
        <StatCard label="已发布" value={stats.published} hint="对外可见" />
        <StatCard label="草稿" value={stats.draft} hint="待完善/待审核" />
        <StatCard label="累计浏览" value={stats.views} hint="示例数据" />
      </div>

      <div className="cms-card">
        <div className="cms-cardHeader">
          <div className="cms-cardTitle">最近更新</div>
          <div className="cms-cardMeta">Top {recent.length}</div>
        </div>
        <div className="cms-tableHeader">
          <div>标题</div>
          <div>状态</div>
          <div>浏览</div>
          <div>更新时间</div>
        </div>
        {recent.map((a) => (
          <div key={a.id} className="cms-tableRow">
            <div className="cms-strong">{a.title}</div>
            <div>
              <span className={a.status === '已发布' ? 'cms-badge success' : 'cms-badge warning'}>{a.status}</span>
            </div>
            <div className="cms-muted">{a.views}</div>
            <div className="cms-muted">{a.updatedAt}</div>
          </div>
        ))}
      </div>
    </section>
  );
}

export default Dashboard;
