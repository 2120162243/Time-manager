import React, { useMemo, useState } from 'react';

function Sidebar({
  brand = 'Hexa-CMS',
  activeKey,
  onSelect,
  defaultCollapsed = false,
  defaultOpen = true,
}) {
  const [collapsed, setCollapsed] = useState(Boolean(defaultCollapsed));
  const [open, setOpen] = useState(Boolean(defaultOpen));

  const items = useMemo(
    () => [
      { key: 'dashboard', label: '仪表盘', icon: '🏠' },
      { key: 'articles', label: '文章管理', icon: '📝' },
      { key: 'categories', label: '分类管理', icon: '🏷️' },
      { key: 'settings', label: '系统设置', icon: '⚙️' },
    ],
    []
  );

  const currentKey = activeKey ?? items[0]?.key;

  return (
    <>
      <button
        type="button"
        className="cms-sidebar-mobileToggle"
        onClick={() => setOpen(true)}
        aria-label="打开侧边栏"
      >
        ☰
      </button>

      <div
        className={open ? 'cms-sidebar-backdrop open' : 'cms-sidebar-backdrop'}
        onClick={() => setOpen(false)}
        role="presentation"
      />

      <aside
        className={[
          'cms-sidebar',
          collapsed ? 'is-collapsed' : '',
          open ? 'is-open' : '',
        ]
          .filter(Boolean)
          .join(' ')}
        aria-label="侧边栏导航"
      >
        <div className="cms-sidebar-top">
          <div className="cms-sidebar-brand" title={brand}>
            {collapsed ? brand.slice(0, 1) : brand}
          </div>
          <div className="cms-sidebar-actions">
            <button
              type="button"
              className="cms-sidebar-iconBtn cms-sidebar-closeBtn"
              onClick={() => setOpen(false)}
              aria-label="关闭侧边栏"
              title="关闭"
            >
              ✕
            </button>
            <button
              type="button"
              className="cms-sidebar-iconBtn"
              onClick={() => setCollapsed((v) => !v)}
              aria-label={collapsed ? '展开侧边栏' : '收起侧边栏'}
              title={collapsed ? '展开' : '收起'}
            >
              {collapsed ? '»' : '«'}
            </button>
          </div>
        </div>

        <nav className="cms-sidebar-nav">
          {items.map((it) => {
            const active = it.key === currentKey;
            return (
              <button
                key={it.key}
                type="button"
                className={active ? 'cms-sidebar-item active' : 'cms-sidebar-item'}
                onClick={() => {
                  onSelect?.(it.key);
                  setOpen(false);
                }}
                title={collapsed ? it.label : undefined}
                aria-current={active ? 'page' : undefined}
              >
                <span className="cms-sidebar-itemIcon" aria-hidden="true">
                  {it.icon}
                </span>
                {!collapsed ? <span className="cms-sidebar-itemLabel">{it.label}</span> : null}
              </button>
            );
          })}
        </nav>

        <div className="cms-sidebar-footer">{!collapsed ? `© ${new Date().getFullYear()} Hexa-CMS` : '©'}</div>
      </aside>
    </>
  );
}

export default Sidebar;
