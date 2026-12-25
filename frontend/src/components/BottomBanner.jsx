import React, { useState } from 'react';
import { useRepo } from '../context/RepoContext';
import api from '../api/client';

export default function BottomBanner() {
  const { setRepoUrl, setRepoData } = useRepo();
  const [showModal, setShowModal] = useState(false);
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleAnalyze = async () => {
    if (!url.trim()) { setError('Please enter a GitHub repository URL.'); return; }
    setError('');
    setLoading(true);
    try {
      const res = await api.post('/api/analyze', { repo_url: url.trim() });
      setRepoUrl(url.trim());
      setRepoData(res.data);
      setShowModal(false);
    } catch (err) {
      setError(err.response?.data?.detail || 'Analysis failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="bottom-banner">
        <div className="banner-left">
          <h2>🐱 Your GitHub Repository. Supercharged with <span className="accent">AI</span>.</h2>
          <p>Connect any public GitHub repository and unlock deep AI insights instantly.</p>
        </div>
        <div className="banner-badges">
          <span className="badge">✅ Secure &amp; Private</span>
          <span className="badge">⚡ Fast Analysis</span>
          <span className="badge">🤖 Powered by Groq</span>
        </div>
        <button className="btn-primary" onClick={() => setShowModal(true)}>Start Exploring →</button>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h3>🚀 Analyze Repository</h3>
            <input
              className="modal-input"
              type="text"
              placeholder="https://github.com/user/repo"
              value={url}
              onChange={e => setUrl(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleAnalyze()}
              autoFocus
            />
            {error && <p className="error-msg">{error}</p>}
            <div className="modal-actions">
              <button className="btn-outline" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn-primary" onClick={handleAnalyze} disabled={loading}>
                {loading && <span className="spinner" />}
                {loading ? 'Analyzing...' : 'Analyze'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
