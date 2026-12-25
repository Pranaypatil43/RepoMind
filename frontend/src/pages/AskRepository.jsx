import React, { useState, useRef, useEffect } from 'react';
import { useRepo } from '../context/RepoContext';
import api from '../api/client';
import ResponseRenderer from '../components/response/ResponseRenderer';
import ContextPanel from '../components/ContextPanel';
import LoadingSkeleton from '../components/response/LoadingSkeleton';

export default function AskRepository() {
  const { repoUrl, repoData, chatSessions, activeChatId, setActiveChatId, newChatSession, updateChatSession } = useRepo();
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  const activeSession = chatSessions.find(s => s.id === activeChatId);
  const messages = activeSession?.messages || [];

  useEffect(() => {
    // Auto-scroll when messages change
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  // Do NOT auto-create a session on mount — sessions are created either by
  // clicking "+ New question" in the sidebar or on first message send.

  const handleSend = async () => {
    const q = input.trim();
    if (!q || loading) return;
    setInput('');

    // Use existing active session, or create one now on first send
    let sessionId = activeChatId;
    if (!sessionId || !chatSessions.find(s => s.id === sessionId)) {
      sessionId = newChatSession();
    }

    const currentMessages = chatSessions.find(s => s.id === sessionId)?.messages || messages;
    const newMessages = [...currentMessages, { role: 'user', text: q, sections: null }];
    updateChatSession(sessionId, newMessages);
    setLoading(true);
    try {
      const res = await api.post('/api/ask', { repo_url: repoUrl, question: q });
      const answer = res.data.answer_sections ?? res.data.answer;
      updateChatSession(sessionId, [...newMessages, { role: 'assistant', sections: answer, text: '' }]);
    } catch (err) {
      const errMsg = err.response?.data?.detail || 'Something went wrong.';
      updateChatSession(sessionId, [...newMessages, { role: 'assistant', sections: errMsg, text: errMsg }]);
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    if (activeChatId) updateChatSession(activeChatId, []);
  };

  const lastAssistant = [...messages].reverse().find(m => m.role === 'assistant');
  const sourceRefs = lastAssistant?.sections?.source_files || lastAssistant?.sections?.sources || [];

  if (!repoData && messages.length === 0 && !activeChatId) {
    return (
      <div className="page-main">
        <div className="card"><p className="muted">Please analyze a repository first.</p></div>
      </div>
    );
  }

  return (
    <>
      <div className="ask-page-layout">

        {/* Page header */}
        <div className="ask-page-header">
          <div className="intel-badge">✦ Repository Intelligence</div>
          <h1 className="page-heading">Ask Repository</h1>
          <p className="page-subtitle">Explore how a codebase works with source-backed explanations.</p>
        </div>

        {/* Session header */}
        <div className="ask-session-header">
          <span className="ask-session-title">
            {activeSession?.title || (activeChatId ? 'New conversation' : 'Ask anything about your repository')}
          </span>
          <button className="ask-new-chat-btn" onClick={() => newChatSession()}>+ New chat</button>
        </div>

        {/* Scrollable messages */}
        <div className="ask-messages-scroll">
          {messages.length === 0 && !loading && (
            <p className="muted" style={{ fontSize: 14, padding: '24px 0' }}>
              Ask anything about your repository…
            </p>
          )}

          {messages.map((m, i) => (
            <div key={i}>
              {m.role === 'user' ? (
                <div className="chat-question">❓ {m.text}</div>
              ) : (
                <div className="response-card" style={{ marginTop: 12, marginBottom: 8 }}>
                  <div className="response-card-header">
                    <div className="response-card-icon">&lt;/&gt;</div>
                    <span className="response-card-title">RepoMind</span>
                    <span className="response-card-badge">Local source lookup</span>
                  </div>
                  <div className="response-card-subtitle">Repository answer</div>
                  <div className="response-card-divider" />
                  <div className="response-card-body">
                    <ResponseRenderer sections={m.sections} />
                  </div>
                </div>
              )}
            </div>
          ))}

          {loading && (
            <div className="response-card" style={{ marginTop: 12, marginBottom: 8 }}>
              <div className="response-card-header">
                <div className="response-card-icon">&lt;/&gt;</div>
                <span className="response-card-title">RepoMind</span>
                <span className="response-card-badge">Thinking…</span>
              </div>
              <div className="response-card-body">
                <LoadingSkeleton />
              </div>
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        {/* Fixed input at bottom */}
        <div className="ask-input-bar">
          {!repoData && (
            <div className="ask-no-repo-note">
              🔗 Analyze a repository to ask new questions.
            </div>
          )}
          {repoData && (
          <div className="chat-input-row">
            <span className="chat-input-icon">✉</span>
            <input
              className="chat-input-new"
              type="text"
              placeholder="Ask about this repository..."
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSend()}
            />
            <button className="chat-send-btn" onClick={handleSend} disabled={loading}>↑</button>
          </div>
          )}
          <div className="chat-preview-note">
            {repoData && <><span>🔒</span><span>Preview mode · Questions match file paths.</span></>}
            <button
              style={{ marginLeft: 'auto', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: 11 }}
              onClick={handleClear}
            >Clear chat</button>
          </div>
        </div>

      </div>

      <ContextPanel
        responseText={lastAssistant?.sections ?? null}
        sourceRefs={Array.isArray(sourceRefs) ? sourceRefs : []}
      />
    </>
  );
}
