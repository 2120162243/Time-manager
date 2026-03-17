import React, { useEffect, useMemo, useState } from 'react';

const STORAGE_KEY = 'hexa-cms-admin-settings';

function safeJsonParse(text, fallback) {
  try {
    return JSON.parse(text);
  } catch {
    return fallback;
  }
}

function Settings() {
  const defaults = useMemo(
    () => ({
      siteName: 'Hexa-CMS',
      siteDesc: '一个简洁高效的内容管理系统',
      baseUrl: 'https://example.com',
      allowRegister: false,
      theme: 'light',
    }),
    []
  );

  const [form, setForm] = useState(defaults);
  const [status, setStatus] = useState('');

  useEffect(() => {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const parsed = safeJsonParse(raw, null);
    if (!parsed) return;
    setForm({ ...defaults, ...parsed });
  }, [defaults]);

  const update = (patch) => setForm((prev) => ({ ...prev, ...patch }));

  const save = () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(form));
    setStatus('已保存到本地浏览器存储。');
    window.setTimeout(() => setStatus(''), 2000);
  };

  const reset = () => {
    localStorage.removeItem(STORAGE_KEY);
    setForm(defaults);
    setStatus('已恢复默认设置。');
    window.setTimeout(() => setStatus(''), 2000);
  };

  return (
    <section className="cms-page">
      <div className="cms-pageHeader">
        <div>
          <h3 className="cms-pageTitle">系统设置</h3>
          <div className="cms-pageMeta">示例表单：支持保存与恢复默认</div>
        </div>
        <div className="cms-pageActions">
          <button className="cms-btn" type="button" onClick={reset}>
            恢复默认
          </button>
          <button className="cms-btnPrimary" type="button" onClick={save}>
            保存
          </button>
        </div>
      </div>

      {status ? <div className="cms-toast">{status}</div> : null}

      <div className="cms-card">
        <div className="cms-cardHeader">
          <div className="cms-cardTitle">站点信息</div>
          <div className="cms-cardMeta">基础展示与访问入口</div>
        </div>
        <div className="cms-formGrid">
          <label className="cms-label">
            站点名称
            <input
              className="cms-input"
              value={form.siteName}
              onChange={(e) => update({ siteName: e.target.value })}
              placeholder="例如：我的博客"
            />
          </label>
          <label className="cms-label">
            站点描述
            <input
              className="cms-input"
              value={form.siteDesc}
              onChange={(e) => update({ siteDesc: e.target.value })}
              placeholder="一句话描述站点"
            />
          </label>
          <label className="cms-label">
            Base URL
            <input
              className="cms-input"
              value={form.baseUrl}
              onChange={(e) => update({ baseUrl: e.target.value })}
              placeholder="例如：https://example.com"
            />
          </label>
        </div>
      </div>

      <div className="cms-card">
        <div className="cms-cardHeader">
          <div className="cms-cardTitle">账户与外观</div>
          <div className="cms-cardMeta">演示项</div>
        </div>
        <div className="cms-formGrid">
          <label className="cms-label">
            主题
            <select className="cms-select" value={form.theme} onChange={(e) => update({ theme: e.target.value })}>
              <option value="light">浅色</option>
              <option value="dark">深色（仅示例）</option>
            </select>
          </label>
          <label className="cms-label cms-label-inline">
            <input
              type="checkbox"
              checked={form.allowRegister}
              onChange={(e) => update({ allowRegister: e.target.checked })}
            />
            允许用户注册
          </label>
        </div>
        <div className="cms-formHint">提示：这里未真正切换主题，只是保存该设置值。</div>
      </div>
    </section>
  );
}

export default Settings;

