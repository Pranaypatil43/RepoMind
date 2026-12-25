import React, { useState, useEffect } from 'react';
import { useRepo } from '../context/RepoContext';
import api from '../api/client';
import ResponseRenderer from '../components/response/ResponseRenderer';
import LoadingSkeleton from '../components/response/LoadingSkeleton';
import ResponseCard from '../components/ResponseCard';
import ContextPanel from '../components/ContextPanel';

export default function CodeExplainer() {
  const { repoUrl, repoData, setPageResponse } = useRepo();
  const [selectedFile, setSelectedFile] = useState('');
  const [explanation, setExplanation] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const files = repoData?.files ?? [];

  useEffect(() => {
    setPageResponse(typeof explanation === 'string' ? explanation : null);
    return () => setPageResponse(null);
  }, [explanation]);

  const handleExplain = async () => {
    if (!selectedFile) { setError('Please select a file.'); return; }
    setError('');
    setLoading(true);
    try {
      const res = await api.post('/api/explain', { repo_url: repoUrl, file_path: selectedFile });
      setExplanation(res.data.explanation_sections ?? res.data.explanation);
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to explain code.');
    } finally {
      setLoading(false);
    }
  };

  if (!repoData) {
    return (
      <div className="page-main">
        <div className="card"><p className="muted">Please analyze a repository first.</p></div>
      </div>
    );
  }

  return (
    <>
      <div className="page-main">
        <div className="intel-badge">✦ Repository Intelligence</div>
        <h1 className="page-heading">Code Explainer</h1>
        <p className="page-subtitle">Understand source code with excerpts and step-by-step explanations.</p>
        <div className="source-file-row">
          <span className="source-file-label">Source file</span>
          <select
            className="source-file-select"
            value={selectedFile}
            onChange={e => setSelectedFile(e.target.value)}
          >
            <option value="">— choose a file —</option>
            {files.map(f => <option key={f} value={f}>{f}</option>)}
          </select>
          <button className="explain-btn" onClick={handleExplain} disabled={loading}>
            {loading ? 'Explaining...' : 'Explain'}
          </button>
        </div>
        {error && <p className="error-msg">{error}</p>}
        {loading && <div className="card"><LoadingSkeleton /></div>}
        {explanation && !loading && (
          <ResponseCard badge="Public GitHub data">
            <ResponseRenderer sections={explanation} />
          </ResponseCard>
        )}
      </div>
      <ContextPanel responseText={explanation} />
    </>
  );
}
