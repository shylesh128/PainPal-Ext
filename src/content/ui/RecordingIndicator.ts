export class RecordingIndicator {
  private readonly INDICATOR_ID = "pain-ai-recording-indicator";

  show() {
    if (document.getElementById(this.INDICATOR_ID)) return;

    const indicator = document.createElement("div");
    indicator.id = this.INDICATOR_ID;
    indicator.innerHTML = `
      <div style="
        position: fixed;
        top: 10px;
        right: 10px;
        background: #161616;
        color: #E7E7E8;
        padding: 10px 20px;
        border-radius: 20px;
        font-family: 'Inter', sans-serif;
        font-size: 14px;
        font-weight: 600;
        z-index: 9999999;
        box-shadow: 0 4px 12px rgba(0,0,0,0.4);
        display: flex;
        align-items: center;
        gap: 10px;
        border: 1px solid #333;
      ">
        <span style="
          width: 10px;
          height: 10px;
          background: #EF4444;
          border-radius: 50%;
          animation: pulse 1.5s ease-in-out infinite;
          box-shadow: 0 0 8px rgba(239, 68, 68, 0.5);
        "></span>
        <span>Recording</span>
      </div>
      <style>
        @keyframes pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.5; transform: scale(1.1); }
        }
      </style>
    `;
    document.body.appendChild(indicator);
  }

  hide() {
    const indicator = document.getElementById(this.INDICATOR_ID);
    indicator?.remove();
  }
}
