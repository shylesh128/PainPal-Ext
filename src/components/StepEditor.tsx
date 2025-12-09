import React, { useState } from 'react';
import { StoredTestSession, TestStep } from '../types';
import { AdvancedStepEditor } from './AdvancedStepEditor';
import { exportSelectedSteps, exportSessionToJSON, downloadPlaywrightCode } from '../utils/sessionExporter';
import { useToast } from '../context/ToastContext';

interface StepEditorProps {
  session: StoredTestSession;
  onBack: () => void;
  onSave: (session: StoredTestSession) => void;
}

export const StepEditor: React.FC<StepEditorProps> = ({ session, onBack, onSave }) => {
  const [editedSession, setEditedSession] = useState<StoredTestSession>(session);
  const [editingStepId, setEditingStepId] = useState<string | null>(null);
  const [advancedEditingStep, setAdvancedEditingStep] = useState<{ step: TestStep; index: number } | null>(null);
  const [selectedStepIds, setSelectedStepIds] = useState<Set<string>>(new Set());
  const [expandedStepIds, setExpandedStepIds] = useState<Set<string>>(new Set());
  const { addToast } = useToast();

  const handleNameChange = (name: string) => {
    setEditedSession({ ...editedSession, name });
  };

  const handleDeleteStep = (stepId: string) => {
    const updatedSteps = editedSession.steps.filter(s => s.id !== stepId);
    setEditedSession({ ...editedSession, steps: updatedSteps });
    addToast('Step deleted', 'success');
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

  // Bulk selection handlers
  const handleToggleSelectAll = () => {
    if (selectedStepIds.size === editedSession.steps.length) {
      setSelectedStepIds(new Set());
    } else {
      setSelectedStepIds(new Set(editedSession.steps.map(s => s.id)));
    }
  };

  const handleToggleStepSelection = (stepId: string) => {
    const newSelection = new Set(selectedStepIds);
    if (newSelection.has(stepId)) {
      newSelection.delete(stepId);
    } else {
      newSelection.add(stepId);
    }
    setSelectedStepIds(newSelection);
  };

  const handleBulkDelete = () => {
    const confirmed = window.confirm(`Delete ${selectedStepIds.size} selected steps?`);
    if (!confirmed) return;

    const updatedSteps = editedSession.steps.filter(s => !selectedStepIds.has(s.id));
    setEditedSession({ ...editedSession, steps: updatedSteps });
    setSelectedStepIds(new Set());
    addToast(`Deleted ${selectedStepIds.size} steps`, 'success');
  };

  const handleBulkExport = () => {
    exportSelectedSteps(editedSession, Array.from(selectedStepIds));
    addToast(`Exported ${selectedStepIds.size} steps`, 'success');
  };

  const handleDuplicateSelected = () => {
    const selectedSteps = editedSession.steps.filter(s => selectedStepIds.has(s.id));
    const duplicates = selectedSteps.map(step => ({
      ...step,
      id: `step-${Date.now()}-${Math.random().toString(36).substring(7)}`,
    }));
    
    const updatedSteps = [...editedSession.steps, ...duplicates];
    setEditedSession({ ...editedSession, steps: updatedSteps });
    setSelectedStepIds(new Set());
    addToast(`Duplicated ${selectedSteps.length} steps`, 'success');
  };

  // Expand/collapse handlers
  const handleToggleExpand = (stepId: string) => {
    const newExpanded = new Set(expandedStepIds);
    if (newExpanded.has(stepId)) {
      newExpanded.delete(stepId);
    } else {
      newExpanded.add(stepId);
    }
    setExpandedStepIds(newExpanded);
  };

  const handleOpenAdvancedEditor = (step: TestStep, index: number) => {
    setAdvancedEditingStep({ step, index });
  };

  const handleAdvancedUpdate = (updates: Partial<TestStep>) => {
    if (!advancedEditingStep) return;
    handleUpdateStep(advancedEditingStep.step.id, updates);
  };

  const handleExportSession = () => {
    exportSessionToJSON(editedSession);
    addToast('Session exported', 'success');
  };

  const handleExportPlaywright = () => {
    downloadPlaywrightCode(editedSession);
    addToast('Playwright code exported', 'success');
  };

  return (
    <div className="step-editor">
      {/* Advanced Editor Modal */}
      {advancedEditingStep && (
        <div className="modal-overlay">
          <div className="modal-content advanced-editor-modal">
            <AdvancedStepEditor
              step={advancedEditingStep.step}
              stepNumber={advancedEditingStep.index + 1}
              onUpdate={handleAdvancedUpdate}
              onClose={() => setAdvancedEditingStep(null)}
            />
          </div>
        </div>
      )}

      {/* Header */}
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
        <div className="header-actions">
          <button className="btn btn-secondary btn-sm" onClick={handleExportSession} title="Export as JSON">
            📥 Export JSON
          </button>
          <button className="btn btn-secondary btn-sm" onClick={handleExportPlaywright} title="Export as Playwright">
            🎭 Playwright
          </button>
          <button className="btn btn-primary" onClick={handleSave}>
            Save Changes
          </button>
        </div>
      </div>

      {/* Info Bar */}
      <div className="editor-info">
        <div>
          <strong>URL:</strong> {editedSession.url}
        </div>
        <div>
          <strong>Steps:</strong> {editedSession.steps.length}
        </div>
      </div>

      {/* Bulk Actions Toolbar */}
      {selectedStepIds.size > 0 && (
        <div className="bulk-actions-toolbar">
          <span className="selection-count">{selectedStepIds.size} selected</span>
          <button className="btn btn-sm btn-secondary" onClick={handleDuplicateSelected}>
            Duplicate
          </button>
          <button className="btn btn-sm btn-secondary" onClick={handleBulkExport}>
            Export Selected
          </button>
          <button className="btn btn-sm btn-danger" onClick={handleBulkDelete}>
            Delete Selected
          </button>
          <button className="btn btn-sm btn-secondary" onClick={() => setSelectedStepIds(new Set())}>
            Clear Selection
          </button>
        </div>
      )}

      {/* Steps List */}
      <div className="steps-list-container">
        {editedSession.steps.length === 0 ? (
          <div className="empty-state">
            <p>No steps in this session</p>
          </div>
        ) : (
          <div className="steps-list-enhanced">
            {/* Select All Header */}
            <div className="steps-list-header">
              <input
                type="checkbox"
                checked={selectedStepIds.size === editedSession.steps.length}
                onChange={handleToggleSelectAll}
                title="Select all"
              />
              <span>Select All</span>
            </div>

            {/* Step Items */}
            {editedSession.steps.map((step, index) => {
              const isExpanded = expandedStepIds.has(step.id);
              const isSelected = selectedStepIds.has(step.id);

              return (
                <div
                  key={step.id}
                  className={`step-item-enhanced ${isSelected ? 'selected' : ''}`}
                >
                  {/* Step Header */}
                  <div className="step-header-row">
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => handleToggleStepSelection(step.id)}
                      onClick={(e) => e.stopPropagation()}
                    />
                    <span className="step-number">#{index + 1}</span>
                    <span className={`step-type-badge step-type-${step.eventType}`}>
                      {step.eventType}
                    </span>
                    <span className="step-context">{step.context || step.tagName}</span>
                    <div className="step-header-actions">
                      <button
                        className="btn-icon"
                        onClick={() => handleToggleExpand(step.id)}
                        title={isExpanded ? 'Collapse' : 'Expand'}
                      >
                        {isExpanded ? '▲' : '▼'}
                      </button>
                      <button
                        className="btn-icon"
                        onClick={() => handleOpenAdvancedEditor(step, index)}
                        title="Advanced Editor"
                      >
                        ⚙️
                      </button>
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
                        title="Delete"
                      >
                        ×
                      </button>
                    </div>
                  </div>

                  {/* Expanded Details */}
                  {isExpanded && (
                    <div className="step-details-expanded">
                      <div className="detail-row">
                        <label>Selector:</label>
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
                      </div>
                      {step.value && (
                        <div className="detail-row">
                          <label>Value:</label>
                          <code>{step.value}</code>
                        </div>
                      )}
                      <div className="detail-row">
                        <label>XPath:</label>
                        <code className="xpath-code">{step.xpath || 'N/A'}</code>
                      </div>
                      {step.framePath && step.framePath.length > 0 && (
                        <div className="detail-row">
                          <label>Frame:</label>
                          <span>🖼️ {step.framePath.join(' → ')}</span>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

