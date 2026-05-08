import React, { useMemo } from 'react';

function Sidebar({ currentMenu = 'article', changeMenu }) {
  const menus = useMemo(
    () => [
      { key: 'dashboard', label: '仪表盘' },
      { key: 'article', label: '文章管理' },
      { key: 'settings', label: '系统设置' },
    ],
    []
  );

  return (
    <aside className="cms-sidebar" aria-label="侧边栏导航">
      <div className="cms-sidebar__brand">
        <div className="cms-sidebar__logo">H</div>
        <div className="cms-sidebar__brandText">
          <div className="cms-sidebar__brandTitle">Hexa-CMS</div>
          <div className="cms-sidebar__brandSub">Admin Console</div>
        </div>
      </div>

      <nav className="cms-sidebar__nav">
        {menus.map((item) => {
          const isActive = item.key === currentMenu;
          return (
            <button
              key={item.key}
              type="button"
              className={`cms-navItem ${isActive ? 'is-active' : ''}`}
              onClick={() => changeMenu?.(item.key)}
              aria-current={isActive ? 'page' : undefined}
            >
              <span className="cms-navItem__dot" aria-hidden="true" />
              <span className="cms-navItem__label">{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="cms-sidebar__footer" />
    </aside>
  );
}

export default Sidebar;
