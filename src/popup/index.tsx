import React, { useState } from "react";
import ReactDOM from "react-dom/client";
import "./styles.css";
import { TestRecorder } from "../components/TestRecorder";
import { SessionManager } from "../components/SessionManager";

type SidebarTab = "recorder" | "sessions";

const Popup: React.FC = () => {
  const [activeTab, setActiveTab] = useState<SidebarTab>("recorder");

  const renderSidebar = () => (
    <div className="sidebar">
      <div className="sidebar-header">
        <h1>🎬 PainAI</h1>
        <p>Test Recorder</p>
      </div>
      
      <div className="sidebar-tabs">
        <button
          className={activeTab === "recorder" ? "active" : ""}
          onClick={() => setActiveTab("recorder")}
        >
          <span className="tab-icon">🎬</span>
          <span className="tab-label">Recorder</span>
        </button>
        <button
          className={activeTab === "sessions" ? "active" : ""}
          onClick={() => setActiveTab("sessions")}
        >
          <span className="tab-icon">📚</span>
          <span className="tab-label">Sessions</span>
        </button>
      </div>

      <div className="sidebar-footer">
        <small>v1.0.0</small>
      </div>
    </div>
  );

  return (
    <div className="popup-container">
      {renderSidebar()}
      <div className="content">
        {activeTab === "recorder" && <TestRecorder />}
        {activeTab === "sessions" && <SessionManager />}
      </div>
    </div>
  );
};

// Mount the React app
const root = ReactDOM.createRoot(
  document.getElementById("root") as HTMLElement
);
root.render(<Popup />);
