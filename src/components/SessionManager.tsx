import React, { useState, useEffect, useRef } from 'react';
import { StoredTestSession } from '../types';
import { storage } from '../utils/storage';
import { StepEditor } from './StepEditor';
import { useToast } from '../context/ToastContext';
import { importSessionFromJSON, importMultipleSessions, exportAllSessions } from '../utils/sessionExporter';

export const SessionManager: React.FC = () => {
  const [sessions, setSessions] = useState<StoredTestSession[]>([]);
  const [selectedSession, setSelectedSession] = useState<StoredTestSession | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { addToast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    loadSessions();
  }, []);

  const loadSessions = async () => {
    setIsLoading(true);
    try {
      await storage.init();
      const allSessions = await storage.getAllSessions();
      setSessions(allSessions);
    } catch (error) {
      console.error('Failed to load sessions:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteSession = async (id: string) => {
    // Custom confirmation using toast context
    const confirmed = window.confirm('Are you sure you want to delete this session?');
    if (!confirmed) return;
    
    try {
      await storage.deleteSession(id);
      setSessions(sessions.filter(s => s.id !== id));
      if (selectedSession?.id === id) {
        setSelectedSession(null);
      }
      addToast('Session deleted successfully', 'success');
    } catch (error) {
      console.error('Failed to delete session:', error);
      addToast('Failed to delete session', 'error');
    }
  };

  const handlePlaySession = async (session: StoredTestSession) => {
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (!tab.id) {
        addToast('No active tab found', 'error');
        return;
      }

      chrome.tabs.sendMessage(tab.id, {
        type: 'PLAY_SESSION',
        payload: session
      });
      addToast('Playing session...', 'info');
    } catch (error) {
      console.error('Failed to play session:', error);
      addToast('Failed to play session', 'error');
    }
  };

  const handleSessionUpdated = async (updated: StoredTestSession) => {
    try {
      await storage.saveSession(updated);
      setSessions(sessions.map(s => s.id === updated.id ? updated : s));
      setSelectedSession(updated);
      addToast('Session updated successfully', 'success');
    } catch (error) {
      console.error('Failed to update session:', error);
      addToast('Failed to update session', 'error');
    }
  };

  const handleExportAll = () => {
    exportAllSessions(sessions);
    addToast(`Exported ${sessions.length} sessions`, 'success');
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileSelected = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      const importedSessions = await importMultipleSessions(file);
      
      // Save all imported sessions
      for (const session of importedSessions) {
        await storage.saveSession(session);
      }

      // Reload sessions
      await loadSessions();
      addToast(`Imported ${importedSessions.length} session(s)`, 'success');
    } catch (error) {
      console.error('Import failed:', error);
      addToast(`Import failed: ${error}`, 'error');
    } finally {
      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleString();
  };

  if (selectedSession) {
    return (
      <StepEditor
        session={selectedSession}
        onBack={() => setSelectedSession(null)}
        onSave={handleSessionUpdated}
      />
    );
  }

  return (
    <div className="session-manager">
      {/* Hidden file input for import */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".json"
        style={{ display: 'none' }}
        onChange={handleFileSelected}
      />

      <div className="session-header">
        <h2>Saved Test Sessions</h2>
        <div className="session-header-actions">
          <button className="btn btn-secondary btn-sm" onClick={handleImportClick}>
            📥 Import
          </button>
          <button 
            className="btn btn-secondary btn-sm" 
            onClick={handleExportAll}
            disabled={sessions.length === 0}
          >
            📤 Export All
          </button>
          <button className="btn btn-secondary" onClick={loadSessions}>
            Refresh
          </button>
        </div>
      </div>

      {isLoading ? (
        <div className="loading-state">Loading sessions...</div>
      ) : sessions.length === 0 ? (
        <div className="empty-state">
          <p>No saved sessions yet.</p>
          <p>Record some steps to create your first test session!</p>
        </div>
      ) : (
        <div className="sessions-list">
          {sessions.map((session) => (
            <div key={session.id} className="session-item">
              <div className="session-info">
                <h3>{session.name}</h3>
                <p className="session-url">{session.url}</p>
                <div className="session-meta">
                  <span>{session.steps.length} steps</span>
                  <span>•</span>
                  <span>{formatDate(session.createdAt)}</span>
                </div>
              </div>
              <div className="session-actions">
                <button
                  className="btn btn-primary btn-sm"
                  onClick={() => handlePlaySession(session)}
                  title="Play/Replay this session"
                >
                  ▶ Play
                </button>
                <button
                  className="btn btn-secondary btn-sm"
                  onClick={() => setSelectedSession(session)}
                  title="Edit steps"
                >
                  Edit
                </button>
                <button
                  className="btn btn-danger btn-sm"
                  onClick={() => handleDeleteSession(session.id)}
                  title="Delete session"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

