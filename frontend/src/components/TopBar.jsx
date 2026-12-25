import React from 'react';
import { useLocation } from 'react-router-dom';
import { useRepo } from '../context/RepoContext';

const PAGE_NAMES = {
  '/dashboard': 'Repository Summary',
  '/explain': 'Code Explainer',
  '/ask': 'Ask Repository',
  '/compare': 'Repo Comparison',
  '/': 'Add repository',
};

export default function TopBar() {
  const { theme, toggleTheme, repoData } = useRepo();
  const location = useLocation();
  const pageName = PAGE_NAMES[location.pathname] || 'Workspace';

  const handleImport = () => {
    // placeholder — no-op import action
  };

  return (
    <header className="topbar">
      <div className="breadcrumb">
        <span className="breadcrumb-workspace">Workspace</span>
        <span className="breadcrumb-sep">&gt;</span>
        <span className="breadcrumb-page">{pageName}</span>
      </div>
      <div className="topbar-actions">
        {repoData && (
          <button className="topbar-btn" onClick={handleImport}>
            ↑ Import response
          </button>
        )}
        <button className="theme-toggle-btn" onClick={toggleTheme} title="Toggle theme">
          {theme === 'dark' ? '☀' : '🌙'}
        </button>
      </div>
    </header>
  );
}
