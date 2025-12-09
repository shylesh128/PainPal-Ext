import React from 'react';
import ReactDOM from 'react-dom/client';
import '../popup/styles.css';
import '../popup/styles-enhanced.css';
import { SessionManager } from '../components/SessionManager';
import { ToastProvider } from '../context/ToastContext';
import { ToastContainer } from '../components/Toast';

// Full-screen editor entry point
const EditorApp: React.FC = () => {
  return (
    <ToastProvider>
      <div className="full-screen-editor">
        <div className="editor-header-bar">
          <div className="header-left">
            <h1>🎯 PainAI Session Editor</h1>
          </div>
          <div className="header-right">
            <button
              className="btn btn-secondary"
              onClick={() => window.close()}
            >
              Close Tab
            </button>
          </div>
        </div>
        <div className="editor-content">
          <SessionManager />
        </div>
      </div>
      <ToastContainer />
    </ToastProvider>
  );
};

const root = document.getElementById('root');
if (root) {
  ReactDOM.createRoot(root).render(<EditorApp />);
}
