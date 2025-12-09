import { TestStep, ChromeMessage, StoredTestSession } from "../types";
import { ElementHighlighter } from "./ui/ElementHighlighter";
import { RecordingIndicator } from "./ui/RecordingIndicator";
import { RecordingPanel } from "./ui/RecordingPanel";
import { EventCapture } from "./capture/EventCapture";
import { StepFactory } from "./capture/StepFactory";
import { ContextDetector } from "../utils/contextDetector";
import { SessionPlayer } from "./playback/SessionPlayer";

class RecordingManager {
  private isRecording = false;
  private highlighter: ElementHighlighter;
  private indicator?: RecordingIndicator;
  private panel?: RecordingPanel;
  private eventCapture: EventCapture;
  private stepFactory: StepFactory;
  private contextDetector: ContextDetector;
  private sessionPlayer: SessionPlayer;
  private currentUrl: string = window.location.href;
  private navigationHandler: (() => void) | null = null;

  constructor() {
    this.highlighter = new ElementHighlighter();
    this.eventCapture = new EventCapture(this.handleStepRecorded);
    this.stepFactory = new StepFactory();
    this.contextDetector = new ContextDetector();
    this.sessionPlayer = new SessionPlayer();

    // Only initialize UI components in the top frame
    if (window === window.top) {
      this.indicator = new RecordingIndicator();
      this.panel = new RecordingPanel();
      
      // Listen for steps from child iframes
      window.addEventListener("message", this.handleIframeMessage);
    }

    this.setupMessageListener();
    this.setupKeyboardShortcuts();
  }

  private setupKeyboardShortcuts() {
    document.addEventListener("keydown", this.handleKeyPress);
  }

  private setupMessageListener() {
    chrome.runtime.onMessage.addListener(
      (message: any, sender, sendResponse) => {
        switch (message.type) {
          case "START_RECORDING":
            this.startRecording();
            sendResponse({ success: true, isRecording: true });
            break;
          case "STOP_RECORDING":
            this.stopRecording();
            sendResponse({ success: true, isRecording: false });
            break;
          case "RECORDING_STATUS":
            sendResponse({ isRecording: this.isRecording });
            break;
          case "PLAY_SESSION":
            this.sessionPlayer.play(message.payload as StoredTestSession);
            sendResponse({ success: true });
            break;
          case "TEST_SELECTOR":
            // Test a custom selector and return match count
            try {
              const selector = message.payload.selector;
              const elements = document.querySelectorAll(selector);
              
              // Highlight all matching elements temporarily
              elements.forEach((el) => {
                this.highlighter.show(el);
              });
              
              // Auto-hide after 2 seconds
              setTimeout(() => {
                this.highlighter.hide();
              }, 2000);
              
              sendResponse({ 
                success: true, 
                matchCount: elements.length,
                error: null 
              });
            } catch (error: any) {
              sendResponse({ 
                success: false, 
                matchCount: 0,
                error: error.message 
              });
            }
            break;
          case "PING":
            sendResponse({ status: "alive" });
            break;
        }
        return true;
      }
    );
  }

  public startRecording() {
    if (this.isRecording) return;

    this.isRecording = true;
    this.isRecording = true;
    this.eventCapture.start(this.highlighter);
    
    if (window === window.top) {
      this.indicator?.show();
      this.panel?.show();
    }

    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    console.log("🎬 RECORDING STARTED");
    console.log("📍 Current URL:", window.location.href);
    console.log("⏰ Timestamp:", new Date().toISOString());
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");

    // Track navigation events
    this.setupNavigationTracking();
  }

  public async stopRecording() {
    if (!this.isRecording) return;

    this.isRecording = false;
    this.isRecording = false;
    this.eventCapture.stop();
    this.highlighter.hide();
    
    if (window === window.top) {
      this.indicator?.hide();
      this.panel?.hide();
    }

    // Remove navigation tracking
    this.cleanupNavigationTracking();

    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    console.log("⏹️ RECORDING STOPPED");
    console.log("⏰ Timestamp:", new Date().toISOString());

    // Log all captured steps from storage
    try {
      const result = await chrome.storage.local.get("testSteps");
      const allSteps = result.testSteps || [];

      console.log(`📊 Total steps captured: ${allSteps.length}`);
      console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
      console.log("📝 ALL CAPTURED STEPS:");
      console.table(
        allSteps.map((step: TestStep, index: number) => ({
          "#": index + 1,
          ID: step.id,
          Type: step.eventType,
          Context: step.context || step.tagName,
          Selector: step.selector,
          Value: step.value?.substring(0, 30) || "",
          URL: step.url?.substring(0, 50) || "",
        }))
      );
      console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
      console.log("🔍 FULL STEP DETAILS (expand to see):");
      console.log(JSON.stringify(allSteps, null, 2));
      console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    } catch (error) {
      console.error("❌ Error reading steps from storage:", error);
    }

    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  }

  private handleKeyPress = async (event: KeyboardEvent) => {
    if (event.key === "Escape" && this.isRecording) {
      await this.stopRecording();

      // Notify popup that recording stopped via keyboard
      chrome.runtime.sendMessage({
        type: "RECORDING_STATUS",
        isRecording: false,
      } as ChromeMessage);

      // Show toast notification
      this.showToast("Recording stopped (ESC) - Check console for details");
    }
  };

  private showToast(message: string) {
    const toast = document.createElement("div");
    toast.style.cssText = `
      position: fixed;
      top: 60px;
      right: 10px;
      background: #333;
      color: white;
      padding: 12px 20px;
      border-radius: 8px;
      font-family: Arial, sans-serif;
      font-size: 14px;
      z-index: 9999999;
      box-shadow: 0 2px 10px rgba(0,0,0,0.3);
      animation: slideIn 0.3s ease-out;
    `;
    toast.textContent = message;

    const style = document.createElement("style");
    style.textContent = `
      @keyframes slideIn {
        from { transform: translateX(400px); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
      }
    `;
    document.head.appendChild(style);
    document.body.appendChild(toast);

    setTimeout(() => {
      toast.style.animation = "slideIn 0.3s ease-out reverse";
      setTimeout(() => toast.remove(), 300);
    }, 2000);
  }

  private setupNavigationTracking() {
    this.currentUrl = window.location.href;

    // Track URL changes (for SPAs and navigation)
    this.navigationHandler = () => {
      const newUrl = window.location.href;
      if (newUrl !== this.currentUrl) {
        console.log("🌐 Navigation detected:", {
          from: this.currentUrl,
          to: newUrl,
        });

        // Create a navigation step
        const navigationStep: TestStep = {
          id: `step-${Date.now()}-${Math.random().toString(36).substring(7)}`,
          eventType: "navigation",
          selector: "window",
          timestamp: Date.now(),
          url: newUrl,
          value: newUrl,
          context: `Navigate to: ${newUrl}`,
        };

        this.panel?.addStep(navigationStep, `Navigate to: ${newUrl}`);

        chrome.runtime
          .sendMessage({
            type: "TEST_STEP",
            payload: navigationStep,
          } as ChromeMessage)
          .catch(() => {
            console.log("Navigation step recorded:", newUrl);
          });

        this.currentUrl = newUrl;
      }
    };

    // Listen for navigation events
    window.addEventListener("popstate", this.navigationHandler);

    // Intercept pushState and replaceState for SPA navigation
    const originalPushState = history.pushState;
    const originalReplaceState = history.replaceState;

    history.pushState = (...args) => {
      originalPushState.apply(history, args);
      this.navigationHandler?.();
    };

    history.replaceState = (...args) => {
      originalReplaceState.apply(history, args);
      this.navigationHandler?.();
    };
  }

  private cleanupNavigationTracking() {
    if (this.navigationHandler) {
      window.removeEventListener("popstate", this.navigationHandler);
      this.navigationHandler = null;
    }
  }

  private handleStepRecorded = (
    element: Element,
    eventType: TestStep["eventType"],
    value?: string
  ) => {
    const step = this.stepFactory.create(element, eventType, value);
    const context = this.contextDetector.detectContext(element);
    const contextDescription =
      this.contextDetector.getShortDescription(context);

    // Determine if we're in an iframe
    const isInIframe = window !== window.top;
    const iframeIndicator = isInIframe ? "🖼️ " : "";
    const enrichedContext = `${iframeIndicator}${contextDescription}`;

    const enrichedStep = { ...step, context: enrichedContext };

    console.log("✅ Step recorded and enriched:", {
      stepId: enrichedStep.id,
      eventType: enrichedStep.eventType,
      context: enrichedContext,
      selector: enrichedStep.selector,
      value: enrichedStep.value?.substring(0, 50),
      url: enrichedStep.url,
      timestamp: enrichedStep.timestamp,
      isInIframe,
      framePath: enrichedStep.framePath,
    });

    // Add to live panel only if we are in the top frame
    if (window === window.top) {
      this.panel?.addStep(enrichedStep, enrichedContext);
    } else {
      // If in iframe, send to parent frame for UI display
      try {
        window.parent.postMessage(
          {
            type: "IFRAME_TEST_STEP",
            payload: enrichedStep,
          },
          "*"
        );
        console.log("📤 Step forwarded to parent frame via postMessage");
      } catch (error) {
        console.warn("⚠️ Could not send to parent frame:", error);
      }
    }

    // Send to popup/background (for storage)
    // Note: chrome.runtime.sendMessage broadcasts to ALL listeners
    chrome.runtime
      .sendMessage({
        type: "TEST_STEP",
        payload: enrichedStep,
      } as ChromeMessage)
      .then(() => {
        console.log("📤 Step message sent to background successfully");
      })
      .catch((error) => {
        // Message may fail if no receivers, that's okay
        console.log("📤 Step message failed (no receivers?):", error.message);
      });

    this.highlighter.flash();
  };


  private handleIframeMessage = (event: MessageEvent) => {
    // Only process our custom iframe step messages
    if (event.data?.type === "IFRAME_TEST_STEP" && this.isRecording) {
      const step: TestStep = event.data.payload;
      
      console.log("📥 Received step from iframe:", {
        stepId: step.id,
        context: step.context,
        selector: step.selector,
        framePath: step.framePath,
      });

      // Add to the main frame's recording panel
      const contextDescription = step.context || "🖼️ Iframe Interaction";
      this.panel?.addStep(step, contextDescription);
    }
  };
}

new RecordingManager();
