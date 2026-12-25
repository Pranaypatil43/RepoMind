import React, { useState, useRef, useEffect } from 'react';
import api from '../api/client';
import ResponseRenderer from '../components/response/ResponseRenderer';
import ResponseCard from '../components/ResponseCard';
import LoadingSkeleton from '../components/LoadingSkeleton';
import { useRepo } from '../context/RepoContext';

function extractRepoName(url) {
  if (!url) return '—';
  return url.replace('https://github.com/', '').replace('http://github.com/', '');
}

export default function RepoComparison() {
  const { setPageResponse } = useRepo();
  const [history, setHistory] = useState([]);
  const [repo1Url, setRepo1Url] = useState('');
  const [repo2Url, setRepo2Url] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const bottomRef = useRef(null);

  // Keep TOC/sidebar in sync with latest comparison
  useEffect(() => {
    setPageResponse(history[history.length - 1]?.result || null);
  }, [history]);

  // Auto-scroll to bottom when history or loading changes
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [history, loading]);

  const handleCompare = async () => {
    if (!repo1Url.trim() || !repo2Url.trim()) {
      setError('Please enter both repository URLs.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const res = await api.post('/api/compare', {
        repo_url1: repo1Url.trim(),
        repo_url2: repo2Url.trim(),
      });
      setHistory(prev => [
        ...prev,
        {
          id: Date.now(),
          repo1: repo1Url,
          repo2: repo2Url,
          result: res.data.result,
          timestamp: new Date().toLocaleTimeString(),
        },
      ]);
    } catch (err) {
      setError(err.response?.data?.detail || 'Comparison failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="compare-page-layout">
      {/* Header */}
      <div className="compare-page-header">
        <div className="intel-badge">✦ Repository Intelligence</div>
        <h1 className="page-heading">Repo Comparison</h1>
        <p className="page-subtitle">Compare two GitHub repositories side by side with AI analysis.</p>
      </div>

      {/* History scroll area */}
      <div className="compare-history-scroll">
        {history.length === 0 && !loading && (
          <div className="compare-empty-state">
            <div className="compare-empty-icon">⇄</div>
            <p>Enter two repository URLs below to compare them.</p>
            <p className="muted">Your comparison history will appear here.</p>
          </div>
        )}

        {history.map(item => (
          <div key={item.id} className="compare-history-item">
            <div className="compare-vs-header">
              <div className="compare-repo-pill">{extractRepoName(item.repo1)}</div>
              <div className="compare-vs-badge">VS</div>
              <div className="compare-repo-pill">{extractRepoName(item.repo2)}</div>
              <span className="compare-timestamp">{item.timestamp}</span>
            </div>
            <ResponseCard badge="AI Analysis">
              <ResponseRenderer sections={item.result} />
            </ResponseCard>
          </div>
        ))}

        {loading && (
          <div className="compare-history-item">
            <div className="compare-vs-header">
              <div className="compare-repo-pill">{extractRepoName(repo1Url)}</div>
              <div className="compare-vs-badge">VS</div>
              <div className="compare-repo-pill">{extractRepoName(repo2Url)}</div>
            </div>
            <div className="response-card">
              <div className="response-card-body"><LoadingSkeleton /></div>
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input bar */}
      <div className="compare-input-bar">
        <div className="compare-inputs-row">
          <input
            className="compare-input"
            placeholder="https://github.com/owner/repo1"
            value={repo1Url}
            onChange={e => setRepo1Url(e.target.value)}
          />
          <div className="compare-vs-divider">VS</div>
          <input
            className="compare-input"
            placeholder="https://github.com/owner/repo2"
            value={repo2Url}
            onChange={e => setRepo2Url(e.target.value)}
          />
          <button className="compare-btn" onClick={handleCompare} disabled={loading}>
            {loading ? <span className="spinner" /> : '⇄'} Compare →
          </button>
        </div>
        {error && <p className="error-msg">{error}</p>}
        {history.length > 0 && (
          <button className="compare-clear-btn" onClick={() => setHistory([])}>
            Clear history
          </button>
        )}
      </div>
    </div>
  );
}
