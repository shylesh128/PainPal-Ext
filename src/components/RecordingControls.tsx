import React from "react";

interface RecordingControlsProps {
  isRecording: boolean;
  onStart: () => void;
  onStop: () => void;
  onClear: () => void;
  stepCount: number;
}

export const RecordingControls: React.FC<RecordingControlsProps> = ({
  isRecording,
  onStart,
  onStop,
  onClear,
  stepCount,
}) => {
  return (
    <div className="recording-controls">
      <div className="button-group">
        {!isRecording ? (
          <button className="btn btn-primary" onClick={onStart}>
            ▶ Start Recording
          </button>
        ) : (
          <button className="btn btn-stop" onClick={onStop}>
            ⏹ Stop Recording
          </button>
        )}
        <button
          className="btn btn-secondary"
          onClick={onClear}
          disabled={stepCount === 0}
        >
          Clear Steps
        </button>
      </div>

      {isRecording && (
        <div className="recording-status">
          <span className="recording-pulse"></span>
          Recording in progress...
          <span className="keyboard-hint">Press ESC to stop</span>
        </div>
      )}

      {!isRecording && (
        <div className="keyboard-shortcuts">
          <small>
            Shortcuts: <kbd>Ctrl+Shift+R</kbd> to toggle | <kbd>ESC</kbd> to
            stop
          </small>
        </div>
      )}
    </div>
  );
};
