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
        background: #f44336;
        color: white;
        padding: 10px 20px;
        border-radius: 20px;
        font-family: Arial, sans-serif;
        font-size: 14px;
        font-weight: bold;
        z-index: 9999999;
        box-shadow: 0 2px 10px rgba(0,0,0,0.3);
        display: flex;
        align-items: center;
        gap: 8px;
      ">
        <span style="
          width: 10px;
          height: 10px;
          background: white;
          border-radius: 50%;
          animation: pulse 1.5s ease-in-out infinite;
        "></span>
        <span>Recording</span>
      </div>
      <style>
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.3; }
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
