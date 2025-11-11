export class ElementHighlighter {
  private overlay: HTMLDivElement;
  private label: HTMLDivElement;
  private readonly HIGHLIGHT_ID = "pain-ai-highlight";
  private readonly LABEL_ID = "pain-ai-highlight-label";

  constructor() {
    this.overlay = this.createOverlay();
    this.label = this.createLabel();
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

  private createLabel(): HTMLDivElement {
    const existing = document.getElementById(this.LABEL_ID);
    if (existing) existing.remove();

    const label = document.createElement("div");
    label.id = this.LABEL_ID;
    label.style.cssText = `
      position: absolute;
      background: rgba(0, 0, 0, 0.85);
      color: white;
      padding: 4px 8px;
      border-radius: 4px;
      font-size: 11px;
      font-family: monospace;
      pointer-events: none;
      z-index: 1000000;
      display: none;
      white-space: nowrap;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
    `;
    document.body.appendChild(label);
    return label;
  }

  show(element: Element) {
    // Check if element is in shadow DOM
    const isInShadow = element.getRootNode() !== document;
    
    // Store state for flash method
    this.overlay.setAttribute("data-element-in-shadow", isInShadow.toString());
    
    // Get element position
    const rect = element.getBoundingClientRect();
    
    // Update overlay position
    this.overlay.style.display = "block";
    this.overlay.style.top = `${rect.top + window.scrollY}px`;
    this.overlay.style.left = `${rect.left + window.scrollX}px`;
    this.overlay.style.width = `${rect.width}px`;
    this.overlay.style.height = `${rect.height}px`;
    
    // Change color for shadow DOM elements (orange) vs regular DOM (green)
    if (isInShadow) {
      this.overlay.style.borderColor = "#FF9800";
      this.overlay.style.background = "rgba(255, 152, 0, 0.15)";
      this.overlay.style.boxShadow = "0 0 10px rgba(255, 152, 0, 0.6)";
    } else {
      this.overlay.style.borderColor = "#4CAF50";
      this.overlay.style.background = "rgba(76, 175, 80, 0.1)";
      this.overlay.style.boxShadow = "0 0 10px rgba(76, 175, 80, 0.5)";
    }

    // Show label with element info
    this.updateLabel(element, rect, isInShadow);
    
    // Debug logging
    console.log("🎯 Highlighting element:", {
      tag: element.tagName,
      id: element.id,
      inShadowDOM: isInShadow,
      rect: { top: rect.top, left: rect.left, width: rect.width, height: rect.height }
    });
  }

  private updateLabel(element: Element, rect: DOMRect, isInShadow: boolean) {
    // Build label text
    const tag = element.tagName.toLowerCase();
    const id = element.id ? `#${element.id}` : "";
    const shadowIndicator = isInShadow ? " 🌑" : "";
    const text = element.textContent?.trim().substring(0, 20) || "";
    
    const labelText = `${tag}${id}${shadowIndicator}${text ? `: ${text}` : ""}`;
    
    this.label.textContent = labelText;
    this.label.style.display = "block";
    
    // Position label above element, or below if not enough space
    const labelTop = rect.top + window.scrollY - 28;
    if (labelTop < window.scrollY) {
      // Not enough space above, position below
      this.label.style.top = `${rect.bottom + window.scrollY + 4}px`;
    } else {
      this.label.style.top = `${labelTop}px`;
    }
    this.label.style.left = `${rect.left + window.scrollX}px`;
    
    // Color label based on shadow DOM status
    if (isInShadow) {
      this.label.style.background = "rgba(255, 152, 0, 0.95)";
      this.label.style.color = "black";
    } else {
      this.label.style.background = "rgba(0, 0, 0, 0.85)";
      this.label.style.color = "white";
    }
  }

  hide() {
    this.overlay.style.display = "none";
    this.label.style.display = "none";
  }

  flash() {
    this.overlay.style.background = "rgba(255, 152, 0, 0.3)";
    this.overlay.style.borderColor = "#FF9800";

    setTimeout(() => {
      const currentElement = this.overlay.getAttribute("data-element-in-shadow");
      if (currentElement === "true") {
        this.overlay.style.background = "rgba(255, 152, 0, 0.15)";
        this.overlay.style.borderColor = "#FF9800";
      } else {
        this.overlay.style.background = "rgba(76, 175, 80, 0.1)";
        this.overlay.style.borderColor = "#4CAF50";
      }
    }, 200);
  }
}
