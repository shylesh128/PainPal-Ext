import { TestStep } from "../../types";
import {
  generateSelector,
  generateXPath,
  getElementAttributes,
  getElementText,
} from "../../utils/selectorGenerator";
import {
  isInShadowRoot,
  generateShadowSelector,
  describeShadowPath,
} from "../../utils/shadowDomHelper";

export class StepFactory {
  create(
    element: Element,
    eventType: TestStep["eventType"],
    value?: string
  ): TestStep {
    const shadowPath = isInShadowRoot(element)
      ? generateShadowSelector(element, generateSelector) ?? undefined
      : undefined;

    const step: TestStep = {
      id: this.generateId(),
      selector: generateSelector(element),
      xpath: generateXPath(element),
      eventType,
      value,
      timestamp: Date.now(),
      tagName: element.tagName.toLowerCase(),
      textContent: getElementText(element),
      attributes: getElementAttributes(element),
      framePath: this.getFramePath(),
      url: window.location.href, // Capture current URL
      shadowPath, // Include shadow path if element is in shadow DOM
    };

    console.log("📝 Step created:", {
      id: step.id,
      type: step.eventType,
      selector: step.selector,
      url: step.url,
      value: step.value?.substring(0, 50),
      inShadowDOM: !!shadowPath,
      shadowPath: shadowPath ? describeShadowPath(shadowPath) : undefined,
    });

    return step;
  }

  private generateId(): string {
    return `step-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  private getFramePath(): string[] {
    const path: string[] = [];
    let win: Window | null = window;

    while (win && win !== win.parent) {
      try {
        const frame = Array.from(
          win.parent.document.querySelectorAll("iframe")
        ).find((f) => f.contentWindow === win);
        if (frame) {
          path.unshift(generateSelector(frame));
        }
        win = win.parent;
      } catch {
        break;
      }
    }

    return path;
  }
}
