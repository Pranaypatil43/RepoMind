import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useRepo } from '../context/RepoContext';
import api from '../api/client';

export default function LandingPage() {
  const { setRepoUrl, setRepoData } = useRepo();
  const navigate = useNavigate();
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
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.detail || 'Analysis failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {loading && (
        <div className="loading-overlay">
          <div className="loading-spinner" />
          <span className="loading-text">Analyzing repository...</span>
        </div>
      )}

      <div className="landing-wrapper">
        {/* Top section: two columns */}
        <div className="landing-main">

          {/* Left */}
          <div className="landing-left page-enter" style={{animationDelay: '0.1s'}}>
            <div className="intel-badge page-enter" style={{animationDelay: '0s'}}>✦ Repository Intelligence</div>
            <div className="landing-step-label">+ Step 01 / Add Repository</div>
            <h1 className="landing-hero-title">
              Get to know<br />
              your <span className="accent">codebase.</span>
            </h1>
            <p className="landing-subtitle">
              Add a public GitHub repository to explore its structure, preview
              source code, and find files relevant to your questions.
            </p>

            <div className="landing-input-label">GitHub repository</div>
            <div className="landing-input-row">
              <span className="landing-input-icon">⎇</span>
              <input
                className="landing-url-input"
                type="text"
                placeholder="https://github.com/owner/repository"
                value={url}
                onChange={e => setUrl(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleAnalyze()}
                autoFocus
              />
              <button
                className="landing-add-btn"
                onClick={handleAnalyze}
                disabled={loading}
              >
                {loading ? 'Analyzing...' : 'Add repository →'}
              </button>
            </div>
            {error && <p className="error-msg">{error}</p>}

            <div className="landing-note">
              <span>🔒</span>
              <span>Public repositories only. No GitHub sign-in required.</span>
            </div>
            <a
              className="landing-example-link"
              href="#"
              onClick={e => { e.preventDefault(); setUrl('https://github.com/encode/httpx'); }}
            >
              Explore the HTTPX example ›
            </a>
          </div>

          {/* Right — Fig card */}
          <div className="landing-right page-enter" style={{animationDelay: '0.2s'}}>
            <div className="landing-fig-card">
              <div className="landing-fig-header">
                <span className="landing-fig-label">Fig. 01 / Repo Core</span>
                <span className="landing-fig-num">01 — 03</span>
              </div>
              <div className="landing-fig-body">
                <div className="fig-scan-line" />
                <div className="iso-scene">
                  {/* Dashed platform */}
                  <div className="iso-platform">
                    <div className="iso-platform-inner" />
                  </div>
                  {/* Main cube */}
                  <div className="iso-cube">
                    <div className="iso-cube-top">
                      <span className="iso-cube-label">&lt;/&gt;</span>
                    </div>
                    <div className="iso-cube-left">
                      <div className="iso-stripe" />
                      <div className="iso-stripe" />
                      <div className="iso-dot" />
                    </div>
                    <div className="iso-cube-right">
                      <div className="iso-stripe iso-stripe-r" />
                      <div className="iso-stripe iso-stripe-r" />
                    </div>
                  </div>
                  {/* Floating outline box — left */}
                  <div className="iso-float-box iso-float-left" />
                  {/* Floating outline box — right */}
                  <div className="iso-float-box iso-float-right" />
                  {/* Plus signs */}
                  <span className="iso-plus iso-plus-tl">+</span>
                  <span className="iso-plus iso-plus-tr">+</span>
                  <span className="iso-plus iso-plus-bl">+</span>
                  {/* Orange dots */}
                  <span className="iso-dot-accent iso-dot-br" />
                  <span className="iso-dot-accent iso-dot-bm" />
                </div>
              </div>
              <div className="landing-fig-footer">
                <span className="landing-fig-footer-label">Source Layers</span>
                <span className="landing-fig-footer-code">{'{}'}</span>
              </div>
            </div>
          </div>
        </div>

        {/* How it works */}
        <div className="how-it-works page-enter" style={{animationDelay: '0.3s'}}>
          <div className="how-it-works-label">↓ How It Works</div>
          <div className="how-it-works-cards">
            <div className="how-card">
              <div className="how-card-icon">↔</div>
              <div>
                <div className="how-card-title">Add a repository ✓</div>
                <div className="how-card-desc">Start with a public GitHub URL.</div>
              </div>
            </div>
            <div className="how-card">
              <div className="how-card-icon">💾</div>
              <div>
                <div className="how-card-title">Explore the code</div>
                <div className="how-card-desc">See languages, files, and real source.</div>
              </div>
            </div>
            <div className="how-card">
              <div className="how-card-icon">□</div>
              <div>
                <div className="how-card-title">Look up a topic</div>
                <div className="how-card-desc">Find relevant files in the repository.</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
