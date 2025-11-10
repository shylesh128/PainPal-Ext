import React, { useState } from 'react';
import { StoredTestSession, TestStep } from '../types';

interface StepEditorProps {
  session: StoredTestSession;
  onBack: () => void;
  onSave: (session: StoredTestSession) => void;
}

export const StepEditor: React.FC<StepEditorProps> = ({ session, onBack, onSave }) => {
  const [editedSession, setEditedSession] = useState<StoredTestSession>(session);
  const [editingStepId, setEditingStepId] = useState<string | null>(null);

  const handleNameChange = (name: string) => {
    setEditedSession({ ...editedSession, name });
  };

  const handleDeleteStep = (stepId: string) => {
    const updatedSteps = editedSession.steps.filter(s => s.id !== stepId);
    setEditedSession({ ...editedSession, steps: updatedSteps });
  };

  const handleUpdateStep = (stepId: string, updates: Partial<TestStep>) => {
    const updatedSteps = editedSession.steps.map(step =>
      step.id === stepId ? { ...step, ...updates } : step
    );
    setEditedSession({ ...editedSession, steps: updatedSteps });
    setEditingStepId(null);
  };

  const handleMoveStep = (index: number, direction: 'up' | 'down') => {
    const newSteps = [...editedSession.steps];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    
    if (targetIndex < 0 || targetIndex >= newSteps.length) return;
    
    [newSteps[index], newSteps[targetIndex]] = [newSteps[targetIndex], newSteps[index]];
    setEditedSession({ ...editedSession, steps: newSteps });
  };

  const handleSave = () => {
    onSave(editedSession);
    onBack();
  };

  return (
    <div className="step-editor">
      <div className="editor-header">
        <button className="btn btn-secondary" onClick={onBack}>
          ← Back
        </button>
        <input
          type="text"
          className="session-name-input"
          value={editedSession.name}
          onChange={(e) => handleNameChange(e.target.value)}
          placeholder="Session name"
        />
        <button className="btn btn-primary" onClick={handleSave}>
          Save Changes
        </button>
      </div>

      <div className="editor-info">
        <p><strong>URL:</strong> {editedSession.url}</p>
        <p><strong>Steps:</strong> {editedSession.steps.length}</p>
      </div>

      <div className="steps-table">
        <table>
          <thead>
            <tr>
              <th style={{ width: '50px' }}>#</th>
              <th style={{ width: '80px' }}>Type</th>
              <th>Context</th>
              <th>Selector</th>
              <th>Value</th>
              <th style={{ width: '150px' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {editedSession.steps.length === 0 ? (
              <tr>
                <td colSpan={6} className="empty-row">
                  No steps in this session
                </td>
              </tr>
            ) : (
              editedSession.steps.map((step, index) => (
                <tr key={step.id}>
                  <td>{index + 1}</td>
                  <td>
                    <span className={`step-type-badge step-type-${step.eventType}`}>
                      {step.eventType}
                    </span>
                  </td>
                  <td>{step.context || step.tagName}</td>
                  <td>
                    {editingStepId === step.id ? (
                      <input
                        type="text"
                        className="selector-input"
                        value={step.selector}
                        onChange={(e) =>
                          handleUpdateStep(step.id, { selector: e.target.value })
                        }
                        onBlur={() => setEditingStepId(null)}
                        autoFocus
                      />
                    ) : (
                      <code
                        className="selector-code"
                        onClick={() => setEditingStepId(step.id)}
                        title="Click to edit"
                      >
                        {step.selector}
                      </code>
                    )}
                  </td>
                  <td>
                    {step.value && (
                      <code className="value-code">{step.value}</code>
                    )}
                  </td>
                  <td>
                    <div className="step-actions">
                      <button
                        className="btn-icon"
                        onClick={() => handleMoveStep(index, 'up')}
                        disabled={index === 0}
                        title="Move up"
                      >
                        ↑
                      </button>
                      <button
                        className="btn-icon"
                        onClick={() => handleMoveStep(index, 'down')}
                        disabled={index === editedSession.steps.length - 1}
                        title="Move down"
                      >
                        ↓
                      </button>
                      <button
                        className="btn-icon btn-danger"
                        onClick={() => handleDeleteStep(step.id)}
                        title="Delete step"
                      >
                        ×
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

