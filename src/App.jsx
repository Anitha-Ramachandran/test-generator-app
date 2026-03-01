import React, { useState } from 'react';
import SettingsPanel from './components/SettingsPanel';
import MainFlow from './components/MainFlow';
import { ToastProvider } from './components/Toast';
import './index.css';

function App() {
  const [aiKey, setAiKey] = useState(null);
  const [exportFormat, setExportFormat] = useState(
    localStorage.getItem('tg_export_format') || 'qmetry'
  );
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const handleAIConnect = (key) => {
    setAiKey(key);
  };

  return (
    <ToastProvider>
      <div className="dashboard-layout">

        {/* Collapsible Sidebar — settings only */}
        <aside
          className="sidebar glass-panel"
          style={{
            width: sidebarOpen ? '320px' : '0px',
            minWidth: sidebarOpen ? '320px' : '0px',
            overflow: 'hidden',
            transition: 'width 0.35s cubic-bezier(0.4,0,0.2,1), min-width 0.35s cubic-bezier(0.4,0,0.2,1)',
          }}
        >
          <div className="sidebar-content" style={{ paddingTop: '1.5rem' }}>
            <SettingsPanel onAIConnect={handleAIConnect} onFormatChange={setExportFormat} />
          </div>
        </aside>

        {/* Main Content Area */}
        <main className="main-content">
          <header className="top-bar">

            {/* Branding — always visible */}
            <div className="branding" style={{ padding: 0, border: 'none', gap: '0.75rem', flexShrink: 0 }}>
              <div className="logo-icon-wrap" style={{ padding: '0', background: 'none', boxShadow: 'none' }}>
                <img
                  src="/logo.png"
                  alt="TestCase Gen logo"
                  style={{ width: '40px', height: '40px', borderRadius: '12px', display: 'block' }}
                />
              </div>
              <div className="branding-text">
                <h1 style={{
                  fontSize: '1.05rem',
                  margin: 0,
                  fontWeight: 700,
                  letterSpacing: '-0.5px',
                  background: 'linear-gradient(135deg, #f8fafc 30%, #3b82f6 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                }}>TestCase Gen</h1>
                <span className="version fw-500" style={{ letterSpacing: '0.08em', fontSize: '0.68rem' }}>AI-POWERED QA STUDIO</span>
              </div>
            </div>

            {/* Settings toggle */}
            <button
              onClick={() => setSidebarOpen(o => !o)}
              title={sidebarOpen ? 'Collapse settings' : 'Open settings'}
              style={{
                display: 'flex', alignItems: 'center', gap: '0.4rem',
                background: 'rgba(255,255,255,0.05)',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: '8px',
                padding: '0.4rem 0.75rem',
                color: 'var(--text-secondary)',
                fontSize: '0.8rem', fontWeight: 500,
                cursor: 'pointer',
                transition: 'background 0.2s, color 0.2s',
                flexShrink: 0,
              }}
              onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.1)'; e.currentTarget.style.color = 'var(--text-primary)'; }}
              onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.05)'; e.currentTarget.style.color = 'var(--text-secondary)'; }}
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
              {sidebarOpen ? 'Hide Settings' : 'Settings'}
            </button>
          </header>

          <div className="content-scroll">
            <MainFlow aiKey={aiKey} exportFormat={exportFormat} />
          </div>
        </main>
      </div>
    </ToastProvider>
  );
}

export default App;

