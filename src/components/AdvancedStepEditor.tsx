import React, { useState, useEffect } from 'react';
import { TestStep } from '../types';
import { generateAllSelectors, SelectorOption, getBestSelector } from '../utils/allSelectorsGenerator';
import { useToast } from '../context/ToastContext';

interface AdvancedStepEditorProps {
  step: TestStep;
  stepNumber: number;
  onUpdate: (updates: Partial<TestStep>) => void;
  onClose: () => void;
}

export const AdvancedStepEditor: React.FC<AdvancedStepEditorProps> = ({
  step,
  stepNumber,
  onUpdate,
  onClose,
}) => {
  const [selectorOptions, setSelectorOptions] = useState<SelectorOption[]>([]);
  const [customSelector, setCustomSelector] = useState('');
  const [customSelectorValid, setCustomSelectorValid] = useState<boolean | null>(null);
  const [customMatchCount, setCustomMatchCount] = useState(0);
  const [isTestingSelector, setIsTestingSelector] = useState(false);
  const { addToast } = useToast();

  // Event type options
  const eventTypes: TestStep['eventType'][] = ['click', 'input', 'change', 'navigation'];

  useEffect(() => {
    // We can't generate selectors here since we don't have access to the actual element
    // In a real scenario, we would send a message to the content script to generate selectors
    // For now, we'll create a placeholder that shows the concept
    
    // Placeholder: Show current selector as an option
    const currentOption: SelectorOption = {
      strategy: 'current',
      selector: step.selector,
      priority: 0,
      isUnique: true,
      matchCount: 1,
      description: 'Current Selector',
    };
    
    setSelectorOptions([currentOption]);
  }, [step.selector]);

  const handleSelectorChange = (newSelector: string) => {
    onUpdate({ selector: newSelector });
    addToast('Selector updated', 'success');
  };

  const handleCustomSelectorChange = (value: string) => {
    setCustomSelector(value);
    
    // Validate selector syntax
    try {
      document.querySelector(value);
      setCustomSelectorValid(true);
      
      // In production, we'd query the actual page
      // For now, just set a placeholder count
      setCustomMatchCount(1);
    } catch (error) {
      setCustomSelectorValid(false);
      setCustomMatchCount(0);
    }
  };

  const handleTestSelector = async () => {
    if (!customSelector) return;
    
    setIsTestingSelector(true);
    
    try {
      // Send message to content script to test selector
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (!tab.id) {
        addToast('No active tab found', 'error');
        return;
      }

      const response = await chrome.tabs.sendMessage(tab.id, {
        type: 'TEST_SELECTOR',
        payload: { selector: customSelector },
      });

      if (response.error) {
        addToast(`Invalid selector: ${response.error}`, 'error');
        setCustomSelectorValid(false);
      } else {
        setCustomMatchCount(response.matchCount);
        setCustomSelectorValid(response.matchCount > 0);
        addToast(`Found ${response.matchCount} elements`, 'info');
      }
    } catch (error) {
      console.error('Test selector error:', error);
      addToast('Failed to test selector', 'error');
    } finally {
      setIsTestingSelector(false);
    }
  };

  const handleUseCustomSelector = () => {
    if (customSelector && customSelectorValid) {
      onUpdate({ selector: customSelector });
      setCustomSelector('');
      addToast('Custom selector applied', 'success');
    }
  };

  return (
    <div className="advanced-step-editor">
      <div className="advanced-editor-header">
        <h3>Edit Step #{stepNumber}</h3>
        <button className="btn-icon" onClick={onClose} aria-label="Close">
          ×
        </button>
      </div>

      <div className="advanced-editor-content">
        {/* Event Type */}
        <div className="form-group">
          <label>Event Type</label>
          <select
            value={step.eventType}
            onChange={(e) => onUpdate({ eventType: e.target.value as TestStep['eventType'] })}
            className="form-select"
          >
            {eventTypes.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </div>

        {/* Context/Description */}
        <div className="form-group">
          <label>Context / Description</label>
          <input
            type="text"
            value={step.context || ''}
            onChange={(e) => onUpdate({ context: e.target.value })}
            className="form-input"
            placeholder="e.g., Login Button, Email Field"
          />
        </div>

        {/* Value (for input/change events) */}
        {(step.eventType === 'input' || step.eventType === 'change') && (
          <div className="form-group">
            <label>Value</label>
            <input
              type="text"
              value={step.value || ''}
              onChange={(e) => onUpdate({ value: e.target.value })}
              className="form-input"
              placeholder="Enter value"
            />
          </div>
        )}

        {/* Selector Options */}
        <div className="form-group">
          <label>Selector Strategy</label>
          <div className="selector-options">
            {selectorOptions.map((option) => (
              <div
                key={option.selector}
                className={`selector-option ${
                  option.selector === step.selector ? 'selected' : ''
                }`}
                onClick={() => handleSelectorChange(option.selector)}
              >
                <div className="selector-option-header">
                  {option.selector === step.selector && <span className="checkmark">✓</span>}
                  <span className="strategy-name">{option.description}</span>
                  <span className="priority-badge">P{option.priority}</span>
                </div>
                <code className="selector-code">{option.selector}</code>
                <div className="selector-meta">
                  {option.isUnique ? (
                    <span className="unique-badge">Unique</span>
                  ) : (
                    <span className="match-count">Matches: {option.matchCount}</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Custom Selector Input */}
        <div className="form-group">
          <label>Custom Selector</label>
          <div className="custom-selector-group">
            <input
              type="text"
              value={customSelector}
              onChange={(e) => handleCustomSelectorChange(e.target.value)}
              className={`form-input ${
                customSelectorValid === true
                  ? 'valid'
                  : customSelectorValid === false
                  ? 'invalid'
                  : ''
              }`}
              placeholder="Enter custom CSS selector"
            />
            <button
              className="btn btn-secondary btn-sm"
              onClick={handleTestSelector}
              disabled={!customSelector || isTestingSelector}
            >
              {isTestingSelector ? 'Testing...' : 'Test'}
            </button>
            <button
              className="btn btn-primary btn-sm"
              onClick={handleUseCustomSelector}
              disabled={!customSelector || !customSelectorValid}
            >
              Use
            </button>
          </div>
          {customMatchCount > 0 && (
            <div className="selector-feedback success">
              ✓ Matches {customMatchCount} element{customMatchCount !== 1 ? 's' : ''}
            </div>
          )}
          {customSelectorValid === false && (
            <div className="selector-feedback error">
              ✗ Invalid selector or no matches
            </div>
          )}
        </div>

        {/* XPath Display */}
        <div className="form-group">
          <label>XPath (Fallback)</label>
          <code className="xpath-display">{step.xpath || 'Not available'}</code>
        </div>

        {/* Frame Path (if in iframe) */}
        {step.framePath && step.framePath.length > 0 && (
          <div className="form-group">
            <label>Frame Path</label>
            <div className="frame-path">
              {step.framePath.map((frame, index) => (
                <div key={index} className="frame-item">
                  🖼️ {frame}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Metadata Display */}
        <div className="form-group">
          <label>Metadata</label>
          <div className="metadata-grid">
            <div className="metadata-item">
              <span className="metadata-label">Tag:</span>
              <code>{step.tagName}</code>
            </div>
            <div className="metadata-item">
              <span className="metadata-label">URL:</span>
              <code className="truncate">{step.url}</code>
            </div>
            <div className="metadata-item">
              <span className="metadata-label">Timestamp:</span>
              <span>{new Date(step.timestamp).toLocaleString()}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="advanced-editor-footer">
        <button className="btn btn-secondary" onClick={onClose}>
          Close
        </button>
      </div>
    </div>
  );
};
