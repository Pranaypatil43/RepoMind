import React, { createContext, useContext, useState, useEffect } from 'react';

const RepoContext = createContext(null);

export function RepoProvider({ children }) {
  const [repoUrl, setRepoUrl] = useState('');
  const [repoData, setRepoData] = useState(null);
  const [theme, setTheme] = useState('dark');
  const [pageResponse, setPageResponse] = useState(null); // current page response text for TOC

  const [chatSessions, setChatSessions] = useState([]);
  // each session: { id, title, messages, createdAt }
  // messages: [{ role: 'user'|'assistant', sections: string|null, text: string }]

  const [activeChatId, setActiveChatId] = useState(null);

  // Helper: create a new session
  const newChatSession = () => {
    const id = Date.now().toString();
    const session = { id, title: 'New conversation', messages: [], createdAt: new Date() };
    setChatSessions(prev => [session, ...prev]);
    setActiveChatId(id);
    return id;
  };

  // Helper: update session messages
  const updateChatSession = (id, messages) => {
    setChatSessions(prev => prev.map(s => {
      if (s.id !== id) return s;
      const firstUser = messages.find(m => m.role === 'user');
      const title = firstUser ? firstUser.text.slice(0, 40) + (firstUser.text.length > 40 ? '\u2026' : '') : s.title;
      return { ...s, messages, title };
    }));
  };

  // Helper: delete a session
  const deleteChatSession = (id) => {
    setChatSessions(prev => prev.filter(s => s.id !== id));
    if (activeChatId === id) setActiveChatId(null);
  };

  const toggleTheme = () => {
    setTheme(prev => {
      const next = prev === 'dark' ? 'light' : 'dark';
      document.body.dataset.theme = next;
      return next;
    });
  };

  useEffect(() => {
    document.body.dataset.theme = theme;
  }, []);

  return (
    <RepoContext.Provider value={{
      repoUrl, setRepoUrl,
      repoData, setRepoData,
      theme, toggleTheme,
      pageResponse, setPageResponse,
      chatSessions, setChatSessions,
      activeChatId, setActiveChatId,
      newChatSession, updateChatSession, deleteChatSession
    }}>
      {children}
    </RepoContext.Provider>
  );
}

export function useRepo() {
  return useContext(RepoContext);
}
