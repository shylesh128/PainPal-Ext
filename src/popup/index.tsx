import React, { useState } from 'react';
import ReactDOM from 'react-dom/client';
import './styles.css';
import './styles-enhanced.css';
import { TestRecorder } from '../components/TestRecorder';
import { SessionManager } from '../components/SessionManager';
import { SelectorSettings } from '../components/SelectorSettings';
import { ToastProvider } from '../context/ToastContext';
import { ToastContainer } from '../components/Toast';

type SidebarTab = 'recorder' | 'sessions' | 'settings';

const Popup: React.FC = () => {
  const [activeTab, setActiveTab] = useState<SidebarTab>('recorder');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const handleOpenInTab = () => {
    chrome.tabs.create({ url: chrome.runtime.getURL('editor.html') });
  };

  return (
    <div className="popup-container">
      {/* Collapsible Sidebar */}
      <div className={`sidebar ${sidebarCollapsed ? 'collapsed' : ''}`}>
        <div className="sidebar-header">
          {!sidebarCollapsed && <h1>🎬 PainAI</h1>}
          <button
            className="sidebar-toggle"
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            title={sidebarCollapsed ? 'Expand' : 'Collapse'}
          >
            {sidebarCollapsed ? '→' : '←'}
          </button>
        </div>

        <div className="sidebar-tabs">
          <button
            className={activeTab === 'recorder' ? 'active' : ''}
            onClick={() => setActiveTab('recorder')}
            title="Recorder"
          >
            <span className="tab-icon">🎬</span>
            {!sidebarCollapsed && <span className="tab-label">Recorder</span>}
          </button>
          <button
            className={activeTab === 'sessions' ? 'active' : ''}
            onClick={() => setActiveTab('sessions')}
            title="Sessions"
          >
            <span className="tab-icon">📚</span>
            {!sidebarCollapsed && <span className="tab-label">Sessions</span>}
          </button>
          <button
            className={activeTab === 'settings' ? 'active' : ''}
            onClick={() => setActiveTab('settings')}
            title="Settings"
          >
            <span className="tab-icon">⚙️</span>
            {!sidebarCollapsed && <span className="tab-label">Settings</span>}
          </button>
        </div>

        <div className="sidebar-footer">
          {!sidebarCollapsed ? (
            <>
              <button className="btn btn-primary btn-sm full-width" onClick={handleOpenInTab}>
                🔗 Open in Tab
              </button>
              <small style={{ display: 'block', textAlign: 'center', marginTop: '8px' }}>v1.0.0</small>
            </>
          ) : (
            <button className="btn-icon" onClick={handleOpenInTab} title="Open in Tab">
              🔗
            </button>
          )}
        </div>
      </div>

      {/* Content Area */}
      <div className="content">
        {activeTab === 'recorder' && <TestRecorder />}
        {activeTab === 'sessions' && <SessionManager />}
        {activeTab === 'settings' && <SelectorSettings />}
      </div>

      <ToastContainer />
    </div>
  );
};

// Mount the React app
const root = ReactDOM.createRoot(document.getElementById('root') as HTMLElement);
root.render(
  <ToastProvider>
    <Popup />
  </ToastProvider>
);
