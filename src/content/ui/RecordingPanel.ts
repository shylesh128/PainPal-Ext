import { TestStep } from "../../types";

export class RecordingPanel {
  private panel: HTMLDivElement | null = null;
  private readonly PANEL_ID = "pain-ai-recording-panel";
  private stepsList: HTMLDivElement | null = null;
  private stepCount = 0;

  show() {
    if (this.panel) return;

    this.panel = document.createElement("div");
    this.panel.id = this.PANEL_ID;
    this.panel.innerHTML = `
      <div class="pain-ai-panel-container">
        <div class="pain-ai-panel-header">
          <div class="pain-ai-panel-title">
            <span class="pain-ai-recording-dot"></span>
            <span>Recording</span>
            <span class="pain-ai-step-counter">0 steps</span>
          </div>
          <button class="pain-ai-panel-minimize" title="Minimize">−</button>
        </div>
        <div class="pain-ai-panel-body">
          <div class="pain-ai-steps-container"></div>
        </div>
        <div class="pain-ai-panel-footer">
          <small>Press ESC to stop | Ctrl+Shift+R to toggle</small>
        </div>
      </div>
      <style>
        .pain-ai-panel-container {
          position: fixed;
          bottom: 20px;
          right: 20px;
          width: 380px;
          max-height: 500px;
          background: white;
          border-radius: 12px;
          box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
          z-index: 9999998;
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
          display: flex;
          flex-direction: column;
          animation: slideInUp 0.3s ease-out;
          border: 2px solid #f44336;
        }

        @keyframes slideInUp {
          from {
            transform: translateY(100px);
            opacity: 0;
          }
          to {
            transform: translateY(0);
            opacity: 1;
          }
        }

        .pain-ai-panel-container.minimized {
          max-height: 52px;
        }

        .pain-ai-panel-container.minimized .pain-ai-panel-body,
        .pain-ai-panel-container.minimized .pain-ai-panel-footer {
          display: none;
        }

        .pain-ai-panel-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 12px 16px;
          background: linear-gradient(135deg, #f44336 0%, #e91e63 100%);
          color: white;
          border-radius: 10px 10px 0 0;
          user-select: none;
          cursor: move;
        }

        .pain-ai-panel-title {
          display: flex;
          align-items: center;
          gap: 8px;
          font-weight: 600;
          font-size: 14px;
        }

        .pain-ai-recording-dot {
          width: 8px;
          height: 8px;
          background: white;
          border-radius: 50%;
          animation: pulse 1.5s ease-in-out infinite;
        }

        .pain-ai-step-counter {
          background: rgba(255, 255, 255, 0.2);
          padding: 2px 8px;
          border-radius: 10px;
          font-size: 12px;
        }

        .pain-ai-panel-minimize {
          background: rgba(255, 255, 255, 0.2);
          border: none;
          color: white;
          width: 24px;
          height: 24px;
          border-radius: 4px;
          cursor: pointer;
          font-size: 18px;
          line-height: 1;
          transition: background 0.2s;
        }

        .pain-ai-panel-minimize:hover {
          background: rgba(255, 255, 255, 0.3);
        }

        .pain-ai-panel-body {
          flex: 1;
          overflow-y: auto;
          padding: 12px;
          background: #fafafa;
          max-height: 380px;
        }

        .pain-ai-steps-container {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .pain-ai-step-item {
          background: white;
          padding: 10px 12px;
          border-radius: 8px;
          border-left: 3px solid #4caf50;
          animation: slideInRight 0.3s ease-out;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
        }

        @keyframes slideInRight {
          from {
            transform: translateX(20px);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }

        .pain-ai-step-item.click {
          border-left-color: #2196f3;
        }

        .pain-ai-step-item.input {
          border-left-color: #9c27b0;
        }

        .pain-ai-step-item.change {
          border-left-color: #ff9800;
        }

        .pain-ai-step-header {
          display: flex;
          align-items: center;
          gap: 6px;
          margin-bottom: 4px;
        }

        .pain-ai-step-number {
          background: #e0e0e0;
          color: #333;
          font-size: 11px;
          font-weight: 600;
          padding: 2px 6px;
          border-radius: 4px;
          min-width: 20px;
          text-align: center;
        }

        .pain-ai-step-type {
          background: #e3f2fd;
          color: #1976d2;
          font-size: 10px;
          font-weight: 600;
          padding: 2px 6px;
          border-radius: 4px;
          text-transform: uppercase;
        }

        .pain-ai-step-item.input .pain-ai-step-type {
          background: #f3e5f5;
          color: #7b1fa2;
        }

        .pain-ai-step-item.change .pain-ai-step-type {
          background: #fff3e0;
          color: #f57c00;
        }

        .pain-ai-step-context {
          font-size: 11px;
          color: #757575;
          margin-left: auto;
        }

        .pain-ai-step-description {
          font-size: 13px;
          color: #212121;
          margin-bottom: 4px;
          font-weight: 500;
        }

        .pain-ai-step-details {
          font-size: 11px;
          color: #757575;
          font-family: 'Courier New', monospace;
        }

        .pain-ai-step-value {
          margin-top: 4px;
          padding: 4px 8px;
          background: #fffbea;
          border-radius: 4px;
          font-size: 11px;
          color: #f57c00;
          font-family: 'Courier New', monospace;
        }

        .pain-ai-panel-footer {
          padding: 8px 12px;
          background: #f5f5f5;
          border-top: 1px solid #e0e0e0;
          border-radius: 0 0 10px 10px;
          font-size: 11px;
          color: #757575;
          text-align: center;
        }

        .pain-ai-empty-state {
          text-align: center;
          padding: 40px 20px;
          color: #999;
        }

        .pain-ai-empty-state-icon {
          font-size: 48px;
          margin-bottom: 12px;
        }

        .pain-ai-panel-body::-webkit-scrollbar {
          width: 6px;
        }

        .pain-ai-panel-body::-webkit-scrollbar-track {
          background: #f0f0f0;
        }

        .pain-ai-panel-body::-webkit-scrollbar-thumb {
          background: #ccc;
          border-radius: 3px;
        }

        .pain-ai-panel-body::-webkit-scrollbar-thumb:hover {
          background: #999;
        }
      </style>
    `;

    document.body.appendChild(this.panel);
    this.stepsList = this.panel.querySelector(".pain-ai-steps-container");
    this.setupInteractions();
    this.showEmptyState();
  }

  private setupInteractions() {
    const minimizeBtn = this.panel?.querySelector(".pain-ai-panel-minimize");
    minimizeBtn?.addEventListener("click", () => this.toggleMinimize());

    // Make panel draggable
    const header = this.panel?.querySelector(".pain-ai-panel-header");
    if (header && this.panel) {
      this.makeDraggable(this.panel, header as HTMLElement);
    }
  }

  private makeDraggable(panel: HTMLElement, handle: HTMLElement) {
    let isDragging = false;
    let currentX = 0;
    let currentY = 0;
    let initialX = 0;
    let initialY = 0;

    handle.addEventListener("mousedown", (e) => {
      isDragging = true;
      initialX = e.clientX - currentX;
      initialY = e.clientY - currentY;
    });

    document.addEventListener("mousemove", (e) => {
      if (isDragging) {
        e.preventDefault();
        currentX = e.clientX - initialX;
        currentY = e.clientY - initialY;
        panel.style.right = "auto";
        panel.style.bottom = "auto";
        panel.style.left = `${currentX}px`;
        panel.style.top = `${currentY}px`;
      }
    });

    document.addEventListener("mouseup", () => {
      isDragging = false;
    });
  }

  private toggleMinimize() {
    this.panel?.querySelector(".pain-ai-panel-container")?.classList.toggle("minimized");
  }

  private showEmptyState() {
    if (!this.stepsList) return;
    this.stepsList.innerHTML = `
      <div class="pain-ai-empty-state">
        <div class="pain-ai-empty-state-icon">🎬</div>
        <div>Start interacting with the page</div>
      </div>
    `;
  }

  addStep(step: TestStep, context: string) {
    if (!this.stepsList) return;

    // Remove empty state
    const emptyState = this.stepsList.querySelector(".pain-ai-empty-state");
    if (emptyState) {
      emptyState.remove();
    }

    this.stepCount++;
    this.updateCounter();

    const stepElement = document.createElement("div");
    stepElement.className = `pain-ai-step-item ${step.eventType}`;
    
    const description = this.generateDescription(step, context);
    const valueHtml = step.value ? `<div class="pain-ai-step-value">Value: "${step.value}"</div>` : "";

    stepElement.innerHTML = `
      <div class="pain-ai-step-header">
        <span class="pain-ai-step-number">${this.stepCount}</span>
        <span class="pain-ai-step-type">${step.eventType}</span>
        <span class="pain-ai-step-context">${context}</span>
      </div>
      <div class="pain-ai-step-description">${description}</div>
      <div class="pain-ai-step-details">${step.selector}</div>
      ${valueHtml}
    `;

    this.stepsList.appendChild(stepElement);
    
    // Auto-scroll to bottom
    if (this.panel) {
      const body = this.panel.querySelector(".pain-ai-panel-body");
      if (body) {
        body.scrollTop = body.scrollHeight;
      }
    }
  }

  private generateDescription(step: TestStep, context: string): string {
    const tag = step.tagName;
    const text = step.textContent ? ` "${step.textContent}"` : "";
    
    switch (step.eventType) {
      case "click":
        return `Click ${context}${text}`;
      case "input":
        return `Type into ${context}${text}`;
      case "change":
        return `Select ${context}${text}`;
      default:
        return `${step.eventType} on ${tag}`;
    }
  }

  private updateCounter() {
    const counter = this.panel?.querySelector(".pain-ai-step-counter");
    if (counter) {
      counter.textContent = `${this.stepCount} step${this.stepCount !== 1 ? "s" : ""}`;
    }
  }

  hide() {
    this.panel?.remove();
    this.panel = null;
    this.stepsList = null;
    this.stepCount = 0;
  }

  clear() {
    this.stepCount = 0;
    this.updateCounter();
    this.showEmptyState();
  }
}

