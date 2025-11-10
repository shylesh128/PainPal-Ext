import { ChromeMessage, TestStep } from "../types";

chrome.runtime.onInstalled.addListener(() => {
  console.log("PainPal Test Recorder installed.");

  const defaultUrl = {
    id: Date.now().toString(),
    name: "Brightspace Extensions",
    url: "https://ansr.brightspacedemo.com/d2l/platformTools/extensions/App/extensions/4/edit",
  };

  chrome.storage.sync.set({
    automationUrls: [defaultUrl],
    currentAutomationUrl: defaultUrl.url,
    currentAutomationName: defaultUrl.name,
  });

  chrome.contextMenus.create({
    id: "automateNavigation",
    title: "Automate: " + defaultUrl.name,
    contexts: ["all"],
  });
});

// Context menu click handler
chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === "automateNavigation" && tab && tab.id !== undefined) {
    const tabId = tab.id;
    // Get the current URL from storage
    chrome.storage.sync.get("currentAutomationUrl", (data) => {
      const url =
        data.currentAutomationUrl ||
        "https://ansr.brightspacedemo.com/d2l/platformTools/extensions/App/extensions/4/edit";

      // Navigate the current tab to the specified URL
      chrome.tabs.update(tabId, {
        url: url,
      });
    });
  }
});

chrome.runtime.onMessage.addListener(
  (message: ChromeMessage | any, sender, sendResponse) => {
    // Store test steps in background (works even if popup is closed)
    if (message.type === "TEST_STEP") {
      console.log(
        `✅ Step captured: ${message.payload.eventType} - ${
          message.payload.context || message.payload.selector
        }`
      );

      console.log("🔄 Starting storage process...");

      // Store the step in chrome.storage.local immediately
      // This ensures steps are saved even if popup is closed
      try {
        chrome.storage.local.get("testSteps", (result) => {
          if (chrome.runtime.lastError) {
            console.error(
              "❌ Error reading from storage:",
              chrome.runtime.lastError
            );
            return;
          }

          console.log(
            "📖 Read from storage, existing steps:",
            result.testSteps?.length || 0
          );

          const existingSteps = result.testSteps || [];

          // Check for duplicates by ID
          const isDuplicate = existingSteps.some(
            (step: any) => step.id === message.payload.id
          );
          if (isDuplicate) {
            console.warn(`⚠️ Duplicate step blocked: ${message.payload.id}`);
            return;
          }

          const updatedSteps = [...existingSteps, message.payload];
          console.log(`📝 Preparing to store ${updatedSteps.length} steps`);

          chrome.storage.local.set({ testSteps: updatedSteps }, () => {
            if (chrome.runtime.lastError) {
              console.error(
                "❌ Error writing to storage:",
                chrome.runtime.lastError
              );
              return;
            }
            console.log(
              `💾 Step stored in background (${updatedSteps.length} total)`
            );
          });
        });
      } catch (error) {
        console.error("❌ Exception in storage:", error);
      }
    }

    if (message.type === "RECORDING_STATUS") {
      console.log(`🔄 Recording status: ${message.isRecording}`);
      // Messages automatically broadcast to all listeners
    }

    if (message.action === "updateContextMenuUrl") {
      chrome.storage.sync.set({
        currentAutomationUrl: message.url,
        currentAutomationName: message.name,
      });

      chrome.contextMenus.update("automateNavigation", {
        title: "Automate: " + message.name,
      });

      sendResponse({ success: true });
    }

    return true;
  }
);

// Handle keyboard shortcuts
chrome.commands.onCommand.addListener(async (command) => {
  if (command === "toggle-recording") {
    const [tab] = await chrome.tabs.query({
      active: true,
      currentWindow: true,
    });

    if (tab.id) {
      // Get current recording status
      chrome.tabs.sendMessage(
        tab.id,
        { type: "RECORDING_STATUS" } as ChromeMessage,
        (response) => {
          if (response?.isRecording) {
            chrome.tabs.sendMessage(tab.id!, {
              type: "STOP_RECORDING",
            } as ChromeMessage);
          } else {
            chrome.tabs.sendMessage(tab.id!, {
              type: "START_RECORDING",
            } as ChromeMessage);
          }
        }
      );
    }
  }
});

// Function to check if content script is already injected
const isContentScriptInjected = async (tabId: number): Promise<boolean> => {
  try {
    await chrome.tabs.sendMessage(tabId, { action: "ping" });
    return true;
  } catch (error) {
    return false;
  }
};

// Listen for tab activation and make sure content script is loaded
chrome.tabs.onActivated.addListener(async (activeInfo) => {
  try {
    const tab = await chrome.tabs.get(activeInfo.tabId);

    // Skip chrome:// and edge:// URLs as they cannot be injected
    if (
      tab.url &&
      !tab.url.startsWith("chrome://") &&
      !tab.url.startsWith("edge://")
    ) {
      const isInjected = await isContentScriptInjected(tab.id!);

      if (!isInjected) {
        console.log("Injecting content script into tab:", tab.id);
        await chrome.scripting.executeScript({
          target: { tabId: tab.id! },
          files: ["content.js"],
        });
      }
    }
  } catch (error) {
    console.error("Error checking/injecting content script:", error);
  }
});

// Make sure the content script is injected when navigating to a new page
chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
  if (
    changeInfo.status === "complete" &&
    tab.url &&
    !tab.url.startsWith("chrome://") &&
    !tab.url.startsWith("edge://")
  ) {
    try {
      const isInjected = await isContentScriptInjected(tabId);

      if (!isInjected) {
        console.log("Injecting content script into updated tab:", tabId);
        await chrome.scripting.executeScript({
          target: { tabId },
          files: ["content.js"],
        });
      }
    } catch (error) {
      console.error(
        "Error checking/injecting content script on updated tab:",
        error
      );
    }
  }
});
