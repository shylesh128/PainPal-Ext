import { TestStep } from "../../types";
import { ElementHighlighter } from "../ui/ElementHighlighter";
import { getEventTarget } from "../../utils/shadowDomHelper";

type EventCallback = (
  element: Element,
  eventType: TestStep["eventType"],
  value?: string
) => void;

export class EventCapture {
  private readonly IGNORED_IDS = [
    "pain-ai-highlight",
    "pain-ai-highlight-label",
    "pain-ai-recording-indicator",
  ];
  private isActive = false;
  private onCapture: EventCallback;
  private highlighter?: ElementHighlighter;
  private inputTimers: Map<Element, NodeJS.Timeout> = new Map();
  private lastInputValues: Map<Element, string> = new Map();

  constructor(onCapture: EventCallback) {
    this.onCapture = onCapture;
  }

  start(highlighter: ElementHighlighter) {
    if (this.isActive) return;

    this.isActive = true;
    this.highlighter = highlighter;
    this.attachListeners();
  }

  stop() {
    if (!this.isActive) return;

    this.isActive = false;

    // Clear all pending input timers
    this.inputTimers.forEach((timer) => clearTimeout(timer));
    this.inputTimers.clear();
    this.lastInputValues.clear();

    this.detachListeners();
  }

  private attachListeners() {
    document.addEventListener("mouseover", this.handleMouseOver, true);
    document.addEventListener("click", this.handleClick, true);
    document.addEventListener("input", this.handleInput, true);
    document.addEventListener("change", this.handleChange, true);
  }

  private detachListeners() {
    document.removeEventListener("mouseover", this.handleMouseOver, true);
    document.removeEventListener("click", this.handleClick, true);
    document.removeEventListener("input", this.handleInput, true);
    document.removeEventListener("change", this.handleChange, true);
  }

  private isIgnoredElement(element: Element): boolean {
    return this.IGNORED_IDS.includes(element.id);
  }

  private handleMouseOver = (event: MouseEvent) => {
    if (!this.isActive) return;

    const target = getEventTarget(event);
    if (this.isIgnoredElement(target)) return;

    this.highlighter?.show(target);
  };

  private handleClick = (event: MouseEvent) => {
    if (!this.isActive) return;

    const target = getEventTarget(event);
    if (this.isIgnoredElement(target)) return;

    console.log("🖱️ Click captured:", {
      tag: target.tagName,
      id: target.id,
      class: target.className,
      text: target.textContent?.substring(0, 50),
      inShadowDOM: target.getRootNode() !== document,
    });

    this.onCapture(target, "click");
  };

  private handleInput = (event: Event) => {
    if (!this.isActive) return;

    const target = getEventTarget(event) as HTMLInputElement | HTMLTextAreaElement;

    // Clear existing timer for this element
    const existingTimer = this.inputTimers.get(target);
    if (existingTimer) {
      clearTimeout(existingTimer);
      console.log("⌨️ Input debounce reset:", target.id || target.name);
    }

    // Debounce input - only capture after user stops typing for 500ms
    const timer = setTimeout(() => {
      const currentValue = target.value;
      const lastValue = this.lastInputValues.get(target);

      // Only capture if value actually changed
      if (currentValue !== lastValue) {
        console.log("⌨️ Input captured (after debounce):", {
          element: target.id || target.name,
          value:
            currentValue.substring(0, 50) +
            (currentValue.length > 50 ? "..." : ""),
          previousValue: lastValue,
        });
        this.lastInputValues.set(target, currentValue);
        this.onCapture(target, "input", currentValue);
      }

      this.inputTimers.delete(target);
    }, 500);

    this.inputTimers.set(target, timer);
  };

  private handleChange = (event: Event) => {
    if (!this.isActive) return;

    const target = getEventTarget(event) as HTMLSelectElement | HTMLInputElement;
    const value = this.extractValue(target);

    console.log("🔄 Change captured:", {
      tag: target.tagName,
      type: (target as HTMLInputElement).type,
      id: target.id || target.name,
      value: value,
      inShadowDOM: target.getRootNode() !== document,
    });

    this.onCapture(target, "change", value);
  };

  private extractValue(element: HTMLSelectElement | HTMLInputElement): string {
    if (element.type === "checkbox" || element.type === "radio") {
      return (element as HTMLInputElement).checked.toString();
    }
    return element.value;
  }
}
