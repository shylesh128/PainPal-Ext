export class ElementHighlighter {
  private overlay: HTMLDivElement;
  private readonly HIGHLIGHT_ID = "pain-ai-highlight";

  constructor() {
    this.overlay = this.createOverlay();
  }

  private createOverlay(): HTMLDivElement {
    const existing = document.getElementById(this.HIGHLIGHT_ID);
    if (existing) existing.remove();

    const overlay = document.createElement("div");
    overlay.id = this.HIGHLIGHT_ID;
    overlay.style.cssText = `
      position: absolute;
      border: 3px solid #4CAF50;
      background: rgba(76, 175, 80, 0.1);
      pointer-events: none;
      z-index: 999999;
      display: none;
      box-shadow: 0 0 10px rgba(76, 175, 80, 0.5);
      transition: all 0.1s ease;
    `;
    document.body.appendChild(overlay);
    return overlay;
  }

  show(element: Element) {
    const rect = element.getBoundingClientRect();
    this.overlay.style.display = "block";
    this.overlay.style.top = `${rect.top + window.scrollY}px`;
    this.overlay.style.left = `${rect.left + window.scrollX}px`;
    this.overlay.style.width = `${rect.width}px`;
    this.overlay.style.height = `${rect.height}px`;
  }

  hide() {
    this.overlay.style.display = "none";
  }

  flash() {
    this.overlay.style.background = "rgba(255, 152, 0, 0.3)";
    this.overlay.style.borderColor = "#FF9800";

    setTimeout(() => {
      this.overlay.style.background = "rgba(76, 175, 80, 0.1)";
      this.overlay.style.borderColor = "#4CAF50";
    }, 200);
  }
}
