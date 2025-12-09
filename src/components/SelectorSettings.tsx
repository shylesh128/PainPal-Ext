import React, { useState, useEffect } from "react";
import {
  SelectorConfig,
  SelectorPreference,
  DEFAULT_SELECTOR_PREFERENCES,
} from "../utils/SelectorConfig";
import { useToast } from "../context/ToastContext";

export const SelectorSettings: React.FC = () => {
  const [preferences, setPreferences] = useState<SelectorPreference[]>([]);
  const [loading, setLoading] = useState(true);
  const { addToast } = useToast();

  useEffect(() => {
    loadPreferences();
  }, []);

  const loadPreferences = async () => {
    setLoading(true);
    try {
      const prefs = await SelectorConfig.loadPreferences();
      setPreferences(prefs);
    } catch (error) {
      addToast("Failed to load preferences", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleToggle = (strategyName: string) => {
    setPreferences((prev) =>
      prev.map((pref) =>
        pref.strategyName === strategyName
          ? { ...pref, enabled: !pref.enabled }
          : pref
      )
    );
  };

  const handlePriorityChange = (strategyName: string, newPriority: number) => {
    setPreferences((prev) =>
      prev.map((pref) =>
        pref.strategyName === strategyName
          ? { ...pref, priority: newPriority }
          : pref
      )
    );
  };

  const handleSave = async () => {
    try {
      await SelectorConfig.savePreferences(preferences);
      addToast("Preferences saved successfully", "success");
    } catch (error) {
      addToast("Failed to save preferences", "error");
    }
  };

  const handleReset = async () => {
    try {
      await SelectorConfig.resetToDefaults();
      setPreferences(DEFAULT_SELECTOR_PREFERENCES);
      addToast("Reset to default preferences", "success");
    } catch (error) {
      addToast("Failed to reset preferences", "error");
    }
  };

  const handleMoveUp = (index: number) => {
    if (index === 0) return;
    const newPrefs = [...preferences];
    // Swap priorities
    const temp = newPrefs[index - 1].priority;
    newPrefs[index - 1].priority = newPrefs[index].priority;
    newPrefs[index].priority = temp;
    // Re-sort by priority
    newPrefs.sort((a, b) => a.priority - b.priority);
    setPreferences(newPrefs);
  };

  const handleMoveDown = (index: number) => {
    if (index === preferences.length - 1) return;
    const newPrefs = [...preferences];
    // Swap priorities
    const temp = newPrefs[index + 1].priority;
    newPrefs[index + 1].priority = newPrefs[index].priority;
    newPrefs[index].priority = temp;
    // Re-sort by priority
    newPrefs.sort((a, b) => a.priority - b.priority);
    setPreferences(newPrefs);
  };

  if (loading) {
    return (
      <div className="settings-container">
        <div className="loading">Loading preferences...</div>
      </div>
    );
  }

  const sortedPreferences = [...preferences].sort(
    (a, b) => a.priority - b.priority
  );

  return (
    <div className="settings-container">
      <div className="settings-header">
        <h2>Selector Strategy Settings</h2>
        <p className="settings-description">
          Configure the priority and availability of selector generation
          strategies. Higher priority strategies are tried first when recording
          interactions.
        </p>
      </div>

      <div className="preferences-list">
        {sortedPreferences.map((pref, index) => (
          <div
            key={pref.strategyName}
            className={`preference-item ${pref.enabled ? "enabled" : "disabled"}`}
          >
            <div className="preference-header">
              <div className="preference-priority">
                <span className="priority-badge">#{pref.priority}</span>
                <div className="priority-controls">
                  <button
                    onClick={() => handleMoveUp(index)}
                    disabled={index === 0}
                    aria-label="Move up"
                    className="priority-btn"
                  >
                    ▲
                  </button>
                  <button
                    onClick={() => handleMoveDown(index)}
                    disabled={index === sortedPreferences.length - 1}
                    aria-label="Move down"
                    className="priority-btn"
                  >
                    ▼
                  </button>
                </div>
              </div>

              <div className="preference-info">
                <div className="preference-name">{pref.strategyName}</div>
                <div className="preference-description">
                  {pref.description}
                </div>
              </div>

              <label className="toggle-switch">
                <input
                  type="checkbox"
                  checked={pref.enabled}
                  onChange={() => handleToggle(pref.strategyName)}
                  aria-label={`Toggle ${pref.strategyName}`}
                />
                <span className="toggle-slider"></span>
              </label>
            </div>
          </div>
        ))}
      </div>

      <div className="settings-actions">
        <button onClick={handleReset} className="btn-secondary">
          Reset to Defaults
        </button>
        <button onClick={handleSave} className="btn-primary">
          Save Changes
        </button>
      </div>
    </div>
  );
};
