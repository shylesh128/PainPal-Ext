import React, { useState, useEffect } from 'react';
import { StoredTestSession } from '../types';
import { storage } from '../utils/storage';
import { StepEditor } from './StepEditor';

export const SessionManager: React.FC = () => {
  const [sessions, setSessions] = useState<StoredTestSession[]>([]);
  const [selectedSession, setSelectedSession] = useState<StoredTestSession | null>(null);
  const [isLoading, setIsLoading] = useState(true);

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
    if (!confirm('Are you sure you want to delete this session?')) return;
    
    try {
      await storage.deleteSession(id);
      setSessions(sessions.filter(s => s.id !== id));
      if (selectedSession?.id === id) {
        setSelectedSession(null);
      }
    } catch (error) {
      console.error('Failed to delete session:', error);
      alert('Failed to delete session');
    }
  };

  const handlePlaySession = async (session: StoredTestSession) => {
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (!tab.id) return;

      chrome.tabs.sendMessage(tab.id, {
        type: 'PLAY_SESSION',
        payload: session
      });
    } catch (error) {
      console.error('Failed to play session:', error);
      alert('Failed to play session');
    }
  };

  const handleSessionUpdated = async (updated: StoredTestSession) => {
    try {
      await storage.saveSession(updated);
      setSessions(sessions.map(s => s.id === updated.id ? updated : s));
      setSelectedSession(updated);
    } catch (error) {
      console.error('Failed to update session:', error);
      alert('Failed to update session');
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
      <div className="session-header">
        <h2>Saved Test Sessions</h2>
        <button className="btn btn-secondary" onClick={loadSessions}>
          Refresh
        </button>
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

