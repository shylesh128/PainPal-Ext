import React from "react";
import { TestStep } from "../types";

interface TestStepsListProps {
  steps: TestStep[];
}

export const TestStepsList: React.FC<TestStepsListProps> = ({ steps }) => {
  if (steps.length === 0) {
    return (
      <div className="empty-state">
        <p>No steps recorded yet. Click "Start Recording" to begin.</p>
      </div>
    );
  }

  return (
    <div className="steps-list">
      <h3>Recorded Steps ({steps.length})</h3>
      {steps.map((step, index) => (
        <div key={step.id} className="step-item">
          <div className="step-header">
            <span className="step-number">{index + 1}</span>
            <span className={`step-type step-type-${step.eventType}`}>
              {step.eventType}
            </span>
            <span className="step-tag">{step.tagName}</span>
          </div>
          {step.context && (
            <div className="step-context-badge">{step.context}</div>
          )}
          <div className="step-details">
            <div className="step-selector">{step.selector}</div>
            {step.value && (
              <div className="step-value">
                Value: <code>{step.value}</code>
              </div>
            )}
            {step.textContent && (
              <div className="step-text">{step.textContent}</div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
};
