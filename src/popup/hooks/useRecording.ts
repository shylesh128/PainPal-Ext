import { useState, useEffect, useCallback } from "react";
import { TestStep, ChromeMessage, StoredTestSession } from "../../types";
import { storage } from "../../utils/storage";

export const useRecording = () => {
  const [isRecording, setIsRecording] = useState(false);
  const [steps, setSteps] = useState<TestStep[]>([]);

  useEffect(() => {
    const handleMessage = (message: ChromeMessage) => {
      if (message.type === "TEST_STEP") {
        console.log("📥 Popup received step:", {
          id: message.payload.id,
          type: message.payload.eventType,
          context: message.payload.context,
          url: message.payload.url,
        });

        setSteps((prev) => {
          // Check for duplicate step IDs to prevent duplicates
          const isDuplicate = prev.some(
            (step) => step.id === message.payload.id
          );
          if (isDuplicate) {
            console.warn(
              "⚠️ Duplicate step detected, skipping:",
              message.payload.id
            );
            return prev;
          }

          const newSteps = [...prev, message.payload];
          console.log(`📊 Total steps in state: ${newSteps.length}`);
          return newSteps;
        });
      }

      if (message.type === "RECORDING_STATUS") {
        console.log("🔄 Recording status changed:", message.isRecording);
        setIsRecording(message.isRecording);
      }
    };

    chrome.runtime.onMessage.addListener(handleMessage);
    loadStepsFromStorage();

    return () => chrome.runtime.onMessage.removeListener(handleMessage);
  }, []);

  const loadStepsFromStorage = async () => {
    const result = await chrome.storage.local.get("testSteps");
    if (result.testSteps) {
      console.log(`💾 Loaded ${result.testSteps.length} steps from storage`);
      setSteps(result.testSteps);
    } else {
      console.log("💾 No steps found in storage");
    }
  };

  const saveStepsToStorage = useCallback(async (stepsToSave: TestStep[]) => {
    console.log(`💾 Saving ${stepsToSave.length} steps to storage`);
    await chrome.storage.local.set({ testSteps: stepsToSave });
    console.log("✅ Steps saved to chrome.storage.local");
  }, []);

  useEffect(() => {
    if (steps.length > 0) {
      saveStepsToStorage(steps);
    }
  }, [steps, saveStepsToStorage]);

  const startRecording = async () => {
    const [tab] = await chrome.tabs.query({
      active: true,
      currentWindow: true,
    });
    if (!tab.id) return;

    chrome.tabs.sendMessage(tab.id, { type: "START_RECORDING" });
    setIsRecording(true);
  };

  const stopRecording = async () => {
    const [tab] = await chrome.tabs.query({
      active: true,
      currentWindow: true,
    });
    if (!tab.id) return;

    chrome.tabs.sendMessage(tab.id, { type: "STOP_RECORDING" });
    setIsRecording(false);
  };

  const clearSteps = async () => {
    setSteps([]);
    await chrome.storage.local.remove("testSteps");
  };

  const saveSession = async (name: string) => {
    // Get the latest steps from chrome.storage to ensure we have all steps
    const result = await chrome.storage.local.get("testSteps");
    const latestSteps = result.testSteps || steps;

    if (latestSteps.length === 0) {
      throw new Error("No steps to save");
    }

    const [tab] = await chrome.tabs.query({
      active: true,
      currentWindow: true,
    });

    const session: StoredTestSession = {
      id: `session-${Date.now()}`,
      name,
      url: tab.url || "",
      steps: latestSteps, // Use latest steps from storage
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    console.log(
      `Saving session "${name}" with ${session.steps.length} steps`,
      session
    );

    try {
      await storage.init();
      await storage.saveSession(session);
      console.log("Session saved successfully");
      return session;
    } catch (error) {
      console.error("Failed to save session:", error);
      throw error;
    }
  };

  return {
    isRecording,
    steps,
    startRecording,
    stopRecording,
    clearSteps,
    saveSession,
  };
};
