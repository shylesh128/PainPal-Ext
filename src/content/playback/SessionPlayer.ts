import { StoredTestSession, TestStep } from '../../types';

export class SessionPlayer {
  private isPlaying = false;
  private currentStepIndex = 0;

  async play(session: StoredTestSession): Promise<void> {
    if (this.isPlaying) {
      console.warn('⚠️ Session already playing');
      return;
    }

    this.isPlaying = true;
    this.currentStepIndex = 0;

    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    console.log("🚀 PLAYBACK STARTED");
    console.log(`📝 Session: ${session.name}`);
    console.log(`📊 Total steps: ${session.steps.length}`);
    console.log(`🌐 Starting URL: ${session.url}`);
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");

    this.showPlaybackIndicator(session.name);

    try {
      for (const step of session.steps) {
        if (!this.isPlaying) {
          console.log("⏹️ Playback stopped by user");
          break;
        }

        console.log(`\n🎯 Executing step ${this.currentStepIndex + 1}/${session.steps.length}:`, {
          type: step.eventType,
          context: step.context,
          selector: step.selector,
          value: step.value?.substring(0, 50),
          url: step.url
        });

        await this.executeStep(step, this.currentStepIndex + 1, session.steps.length);
        console.log(`✅ Step ${this.currentStepIndex + 1} completed successfully`);
        
        this.currentStepIndex++;
        await this.delay(500);
      }

      console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
      console.log("✅ PLAYBACK FINISHED");
      console.log(`📊 ${session.steps.length} steps executed`);
      console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
      
      this.showToast(`✅ Session "${session.name}" completed!`, 'success');
    } catch (error) {
      console.error("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
      console.error('❌ PLAYBACK ERROR:', error);
      console.error("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
      this.showToast(`❌ Playback failed: ${error}`, 'error');
    } finally {
      this.isPlaying = false;
      this.hidePlaybackIndicator();
    }
  }

  stop() {
    this.isPlaying = false;
  }

  private async executeStep(step: TestStep, stepNum: number, total: number): Promise<void> {
    this.updatePlaybackProgress(stepNum, total, step);

    // Handle navigation steps
    if (step.eventType === 'navigation' && step.url) {
      console.log(`🌐 Navigating to: ${step.url}`);
      window.location.href = step.url;
      await this.delay(2000); // Wait for navigation
      return;
    }

    const element = await this.findElement(step);
    if (!element) {
      console.error(`❌ Element not found:`, {
        selector: step.selector,
        xpath: step.xpath,
        step: step
      });
      throw new Error(`Element not found: ${step.selector}`);
    }

    console.log(`🎬 Executing ${step.eventType} on:`, {
      tag: (element as HTMLElement).tagName,
      id: (element as HTMLElement).id,
      selector: step.selector
    });

    this.highlightElement(element);

    switch (step.eventType) {
      case 'click':
        console.log(`🖱️ Clicking element`);
        (element as HTMLElement).click();
        break;
      case 'input':
        if (element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement) {
          console.log(`⌨️ Setting input value: "${step.value}"`);
          element.focus();
          element.value = step.value || '';
          element.dispatchEvent(new Event('input', { bubbles: true }));
        }
        break;
      case 'change':
        if (element instanceof HTMLSelectElement) {
          console.log(`🔄 Changing select value to: "${step.value}"`);
          element.value = step.value || '';
          element.dispatchEvent(new Event('change', { bubbles: true }));
        } else if (element instanceof HTMLInputElement) {
          if (element.type === 'checkbox' || element.type === 'radio') {
            console.log(`☑️ Setting ${element.type} to: ${step.value}`);
            element.checked = step.value === 'true';
          } else {
            console.log(`🔄 Changing input value to: "${step.value}"`);
            element.value = step.value || '';
          }
          element.dispatchEvent(new Event('change', { bubbles: true }));
        }
        break;
      default:
        console.warn(`⚠️ Unsupported event type: ${step.eventType}`);
    }
  }

  private async findElement(step: TestStep): Promise<Element | null> {
    // Navigate into iframe chain if framePath is present
    let targetDocument = document;
    if (step.framePath && step.framePath.length > 0) {
      console.log(`🖼️ Navigating into iframe chain:`, step.framePath);
      
      for (const frameSelector of step.framePath) {
        const iframe = targetDocument.querySelector(frameSelector) as HTMLIFrameElement;
        if (!iframe?.contentWindow) {
          console.error(`❌ Iframe not found: ${frameSelector}`);
          return null;
        }

        try {
          // Wait for iframe to be ready
          await this.waitForIframeReady(iframe);
          targetDocument = iframe.contentWindow.document;
          console.log(`✅ Navigated into iframe: ${frameSelector}`);
        } catch (error) {
          console.error(`❌ Cannot access iframe (cross-origin?):`, error);
          return null;
        }
      }
    }

    // If element is in shadow DOM, use shadow path to find it
    if (step.shadowPath) {
      const { findElementInShadow } = await import("../../utils/shadowDomHelper");
      const element = findElementInShadow(step.shadowPath);
      if (element) {
        console.log(`🌑 Found element in Shadow DOM:`, {
          shadowHosts: step.shadowPath.shadowHosts.length,
          finalSelector: step.shadowPath.finalSelector,
        });
        return element;
      }
    }

    // Try regular selector in target document
    let element = targetDocument.querySelector(step.selector);
    
    if (!element && step.xpath) {
      const result = targetDocument.evaluate(
        step.xpath,
        targetDocument,
        null,
        XPathResult.FIRST_ORDERED_NODE_TYPE,
        null
      );
      element = result.singleNodeValue as Element;
    }

    if (element) {
      const framePath = step.framePath?.join(' > ') || 'main frame';
      console.log(`✅ Found element in ${framePath}`);
    }

    return element;
  }

  private async waitForIframeReady(iframe: HTMLIFrameElement): Promise<void> {
    return new Promise((resolve, reject) => {
      // If iframe is already loaded
      if (iframe.contentDocument?.readyState === 'complete') {
        resolve();
        return;
      }

      // Wait for load event
      const timeout = setTimeout(() => {
        reject(new Error('Iframe load timeout'));
      }, 5000);

      iframe.addEventListener('load', () => {
        clearTimeout(timeout);
        resolve();
      }, { once: true });
    });
  }

  private highlightElement(element: Element) {
    const rect = element.getBoundingClientRect();
    const highlight = document.createElement('div');
    highlight.style.cssText = `
      position: absolute;
      top: ${rect.top + window.scrollY}px;
      left: ${rect.left + window.scrollX}px;
      width: ${rect.width}px;
      height: ${rect.height}px;
      border: 3px solid #ff9800;
      background: rgba(255, 152, 0, 0.2);
      pointer-events: none;
      z-index: 9999999;
      animation: highlight-pulse 0.5s ease-in-out;
    `;

    const style = document.createElement('style');
    style.textContent = `
      @keyframes highlight-pulse {
        0%, 100% { opacity: 1; transform: scale(1); }
        50% { opacity: 0.7; transform: scale(1.05); }
      }
    `;
    document.head.appendChild(style);
    document.body.appendChild(highlight);

    element.scrollIntoView({ behavior: 'smooth', block: 'center' });

    setTimeout(() => {
      highlight.remove();
      style.remove();
    }, 500);
  }

  private showPlaybackIndicator(sessionName: string) {
    const indicator = document.createElement('div');
    indicator.id = 'painai-playback-indicator';
    indicator.innerHTML = `
      <div style="
        position: fixed;
        top: 10px;
        left: 50%;
        transform: translateX(-50%);
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        color: white;
        padding: 12px 24px;
        border-radius: 24px;
        font-family: Arial, sans-serif;
        font-size: 14px;
        font-weight: 600;
        z-index: 9999999;
        box-shadow: 0 4px 20px rgba(0,0,0,0.3);
        display: flex;
        align-items: center;
        gap: 12px;
      ">
        <span style="
          width: 12px;
          height: 12px;
          background: white;
          border-radius: 50%;
          animation: playback-pulse 1s ease-in-out infinite;
        "></span>
        <span id="playback-text">Playing: ${sessionName}</span>
        <span id="playback-progress">0 / 0</span>
      </div>
      <style>
        @keyframes playback-pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.5; transform: scale(0.8); }
        }
      </style>
    `;
    document.body.appendChild(indicator);
  }

  private updatePlaybackProgress(current: number, total: number, step: TestStep) {
    const progressEl = document.getElementById('playback-progress');
    if (progressEl) {
      progressEl.textContent = `${current} / ${total} - ${step.eventType}`;
    }
  }

  private hidePlaybackIndicator() {
    const indicator = document.getElementById('painai-playback-indicator');
    indicator?.remove();
  }

  private showToast(message: string, type: 'success' | 'error') {
    const toast = document.createElement('div');
    const bgColor = type === 'success' ? '#4caf50' : '#f44336';
    
    toast.style.cssText = `
      position: fixed;
      bottom: 20px;
      right: 20px;
      background: ${bgColor};
      color: white;
      padding: 16px 24px;
      border-radius: 8px;
      font-family: Arial, sans-serif;
      font-size: 14px;
      font-weight: 600;
      z-index: 9999999;
      box-shadow: 0 4px 12px rgba(0,0,0,0.3);
      animation: slideInUp 0.3s ease-out;
    `;
    toast.textContent = message;
    
    document.body.appendChild(toast);
    
    setTimeout(() => {
      toast.style.animation = 'slideInUp 0.3s ease-out reverse';
      setTimeout(() => toast.remove(), 300);
    }, 3000);
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

