import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { RepoProvider, useRepo } from './context/RepoContext';
import Sidebar from './components/Sidebar';
import TopBar from './components/TopBar';
import Dashboard from './pages/Dashboard';
import CodeExplainer from './pages/CodeExplainer';
import AskRepository from './pages/AskRepository';
import RepoComparison from './pages/RepoComparison';
import LandingPage from './pages/LandingPage';

function AppInner() {
  const { repoData } = useRepo();
  return (
    <div className="app-layout">
      <Sidebar />
      <div className="main-area">
        <TopBar />
        <div className="page-content">
          <Routes>
            <Route path="/" element={repoData ? <Navigate to="/dashboard" replace /> : <LandingPage />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/explain" element={<CodeExplainer />} />
            <Route path="/ask" element={<AskRepository />} />
            <Route path="/compare" element={<RepoComparison />} />
          </Routes>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <RepoProvider>
      <AppInner />
    </RepoProvider>
  );
}
