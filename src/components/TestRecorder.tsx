import React, { useState } from "react";
import { useRecording } from "../popup/hooks/useRecording";
import { RecordingControls } from "./RecordingControls";
import { TestStepsList } from "./TestStepsList";
import { useToast } from "../context/ToastContext";

export const TestRecorder: React.FC = () => {
  const {
    isRecording,
    steps,
    startRecording,
    stopRecording,
    clearSteps,
    saveSession,
  } = useRecording();
  const [sessionName, setSessionName] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const { addToast } = useToast();

  const handleSaveSession = async () => {
    if (!sessionName.trim()) {
      addToast("Please enter a session name", "warning");
      return;
    }

    if (steps.length === 0) {
      addToast("No steps to save", "warning");
      return;
    }

    setIsSaving(true);
    try {
      await saveSession(sessionName);
      addToast(`Session "${sessionName}" saved successfully!`, "success");
      setSessionName("");
      clearSteps();
    } catch (error) {
      addToast("Failed to save session", "error");
      console.error(error);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="test-recorder">
      <div className="recorder-header">
        <h2>Test Recorder</h2>
        <p>Record user interactions and generate test steps</p>
      </div>

      <RecordingControls
        isRecording={isRecording}
        onStart={startRecording}
        onStop={stopRecording}
        onClear={clearSteps}
        stepCount={steps.length}
      />

      {steps.length > 0 && !isRecording && (
        <div className="save-session-section">
          <input
            type="text"
            className="session-name-input"
            placeholder="Enter session name (e.g., Login Flow, Checkout Process)"
            value={sessionName}
            onChange={(e) => setSessionName(e.target.value)}
          />
          <button
            className="btn btn-primary"
            onClick={handleSaveSession}
            disabled={isSaving}
          >
            {isSaving ? "Saving..." : "💾 Save Session"}
          </button>
        </div>
      )}

      <TestStepsList steps={steps} />
    </div>
  );
};
