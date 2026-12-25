import React, { useEffect } from 'react';
import { useRepo } from '../context/RepoContext';
import ResponseRenderer from '../components/response/ResponseRenderer';
import ResponseCard from '../components/ResponseCard';
import ContextPanel from '../components/ContextPanel';

export default function Dashboard() {
  const { repoData, setPageResponse } = useRepo();
  const summary = repoData?.summary ?? repoData?.summary_sections ?? null;

  useEffect(() => {
    setPageResponse(typeof summary === 'string' ? summary : null);
    return () => setPageResponse(null);
  }, [summary]);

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
        <h1 className="page-heading">Repository Summary</h1>
        <p className="page-subtitle">Get oriented with the project structure, stack, and workflow.</p>
        {summary ? (
          <ResponseCard badge="Public GitHub data">
            <ResponseRenderer sections={summary} />
          </ResponseCard>
        ) : (
          <div className="card"><p className="muted">No summary available.</p></div>
        )}
      </div>
      <ContextPanel responseText={summary} />
    </>
  );
}
