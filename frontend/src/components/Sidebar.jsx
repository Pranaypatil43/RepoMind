import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useRepo } from '../context/RepoContext';

const NAV = [
  { to: '/dashboard', icon: '≡', label: 'Repository Summary' },
  { to: '/explain', icon: '</>', label: 'Code Explainer' },
  { to: '/ask', icon: '□', label: 'Ask Repository' },
  { to: '/compare', icon: '⇄', label: 'Repo Comparison' },
];

function parseTOC(text) {
  if (!text || typeof text !== 'string') return [];
  return text.split('\n')
    .filter(line => /^#{1,3}\s/.test(line))
    .map(line => {
      const m = line.match(/^(#{1,3})\s+(.+)/);
      return m ? { level: m[1].length, text: m[2].replace(/[*_`#]/g, '').trim() } : null;
    })
    .filter(Boolean)
    .slice(0, 12);
}

function SidebarTOC() {
  const { pageResponse } = useRepo();
  const toc = parseTOC(typeof pageResponse === 'string' ? pageResponse : '');
  if (toc.length === 0) return null;
  return (
    <div className="sidebar-toc">
      <div className="sidebar-section-label">≡ On This Page</div>
      {toc.map((h, i) => (
        <span
          key={i}
          className="sidebar-toc-item"
          style={{ paddingLeft: 16 + (h.level - 1) * 10 }}
        >
          {h.text}
        </span>
      ))}
    </div>
  );
}

export default function Sidebar() {
  const { repoData, setRepoData, setRepoUrl, repoUrl, chatSessions, activeChatId, setActiveChatId, deleteChatSession, newChatSession } = useRepo();
  const navigate = useNavigate();

  const handleAddRepo = () => {
    setRepoData(null);
    setRepoUrl('');
    navigate('/');
  };

  const repoInfo = repoData?.repo_info || {};
  const repoFullName = repoUrl ? repoUrl.replace('https://github.com/', '') : repoInfo.name || '';
  const description = repoInfo.description || '';
  const language = repoInfo.language || '';
  const branch = repoInfo.default_branch || 'main';
  const stars = repoInfo.stargazers_count ?? null;
  const forks = repoInfo.forks_count ?? null;

  return (
    <aside className="sidebar">

      {/* Logo */}
      <div className="sidebar-logo">
        <div className="sidebar-logo-icon">&lt;/&gt;</div>
        <div className="sidebar-logo-name">RepoMind.</div>
        <div className="sidebar-logo-sub">Code Intelligence</div>
      </div>

      {/* Repository section */}
      <div className="sidebar-section-label">Repository</div>
      <button className="add-repo-btn" onClick={handleAddRepo}>
        <span>+ Add repository</span>
        <span>›</span>
      </button>

      {/* Repo info card */}
      {repoData && repoFullName && (
        <div className="sidebar-repo-card">
          <div className="sidebar-repo-header">
            <div className="sidebar-repo-icon">&lt;/&gt;</div>
            <div className="sidebar-repo-meta">
              <div className="sidebar-repo-name">{repoFullName}</div>
              <div className="sidebar-repo-branch">⎇ {branch}</div>
            </div>
          </div>
          {description && <p className="sidebar-repo-desc">{description}</p>}
          <div className="sidebar-repo-badges">
            {language && (
              <span className="sidebar-repo-lang">
                <span className="sidebar-repo-lang-dot" />
                {language}
              </span>
            )}
            <span className="sidebar-repo-public">Public</span>
          </div>
          {(stars !== null || forks !== null) && (
            <div className="sidebar-repo-stats">
              {stars !== null && <span>⭐ {stars.toLocaleString()}</span>}
              {forks !== null && <span>⑂ {forks.toLocaleString()}</span>}
            </div>
          )}
          {repoUrl && (
            <a href={repoUrl} target="_blank" rel="noopener noreferrer" className="sidebar-repo-link">
              ↗ View on GitHub
            </a>
          )}
        </div>
      )}

      {/* Workspace nav */}
      <div className="sidebar-section-label" style={{ marginTop: 12 }}>Workspace</div>
      <nav>
        {NAV.map(({ to, icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) => 'sidebar-nav-item' + (isActive ? ' active' : '')}
          >
            <span style={{ fontSize: 11, flexShrink: 0 }}>{icon}</span>
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      {repoData && (
        <button className="sidebar-new-question" onClick={() => { newChatSession(); navigate('/ask'); }}>
          + New question
        </button>
      )}

      {/* Chat history */}
      {chatSessions.length > 0 && (
        <div className="sidebar-chat-history">
          <div className="sidebar-section-label">Recent Chats</div>
          {chatSessions.slice(0, 8).map(session => (
            <div
              key={session.id}
              className={'sidebar-chat-item' + (activeChatId === session.id ? ' active' : '')}
              onClick={() => { setActiveChatId(session.id); navigate('/ask'); }}
            >
              <span className="sidebar-chat-icon">&#x1F4AC;</span>
              <span className="sidebar-chat-title">{session.title}</span>
              <button
                className="sidebar-chat-delete"
                onClick={e => { e.stopPropagation(); deleteChatSession(session.id); }}
                title="Delete"
              >&#xD7;</button>
            </div>
          ))}
        </div>
      )}

      {/* ON THIS PAGE TOC */}
      <SidebarTOC />

      {/* Footer */}
      <div className="response-workspace">
        <div className="sidebar-section-label" style={{ padding: '0 0 8px' }}>Response workspace</div>
        <div className="response-workspace-title">🤖 Response workspace</div>
        <div className="response-workspace-desc">
          Preview rich answers with <span>real repository sources</span>.
        </div>
      </div>

    </aside>
  );
}
