# 📊 Comprehensive Logging Guide

## Overview

The extension now includes extensive logging throughout the entire recording and playback lifecycle. This helps you understand exactly what's happening at each step and debug any issues.

---

## 🎬 Recording Flow Logs

### 1. **Recording Start**
When you start recording, you'll see:

```
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🎬 RECORDING STARTED
📍 Current URL: https://example.com
⏰ Timestamp: 2025-11-10T12:30:45.123Z
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

### 2. **Event Capture Logs**

#### Click Events
```
🖱️ Click captured: {
  tag: "BUTTON",
  id: "submit-btn",
  class: "btn btn-primary",
  text: "Submit Form"
}
```

#### Input Events (Debounced)
```
⌨️ Input debounce reset: email-input
⌨️ Input captured (after debounce): {
  element: "email-input",
  value: "user@example.com",
  previousValue: undefined
}
```

**Note**: Input events are debounced with a 500ms delay. This means typing is only captured **after you stop typing for 0.5 seconds**, consolidating all keystrokes into one step.

#### Change Events
```
🔄 Change captured: {
  tag: "SELECT",
  type: "select-one",
  id: "country-select",
  value: "USA"
}
```

### 3. **Step Creation**
```
📝 Step created: {
  id: "step-1762788482006-ch7ma2hof",
  type: "input",
  selector: "#email-input",
  url: "https://example.com/login",
  value: "user@example.com"
}
```

### 4. **Step Enrichment with Context**
```
✅ Step recorded and enriched: {
  stepId: "step-1762788482006-ch7ma2hof",
  eventType: "input",
  context: "Email",
  selector: "#email-input",
  value: "user@example.com",
  url: "https://example.com/login"
}
```

### 5. **Navigation Tracking**
When you navigate to a different page during recording:
```
🌐 Navigation detected: {
  from: "https://example.com/login",
  to: "https://example.com/dashboard"
}
```

### 6. **Recording Stop**
```
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
⏹️ RECORDING STOPPED
⏰ Timestamp: 2025-11-10T12:35:22.456Z
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

---

## 📥 Popup Logs

### 1. **Step Reception**
When the popup receives a step from the content script:
```
📥 Popup received step: {
  id: "step-1762788482006-ch7ma2hof",
  type: "input",
  context: "Email",
  url: "https://example.com/login"
}
📊 Total steps in state: 5
```

### 2. **Storage Operations**
Loading from storage:
```
💾 Loaded 12 steps from storage
```

Saving to storage:
```
💾 Saving 12 steps to storage
✅ Steps saved to chrome.storage.local
```

### 3. **Session Saving**
```
Saving session "Login Flow Test" with 12 steps
Session saved successfully
```

---

## 🚀 Playback Logs

### 1. **Playback Start**
```
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🚀 PLAYBACK STARTED
📝 Session: Login Flow Test
📊 Total steps: 12
🌐 Starting URL: https://example.com/login
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

### 2. **Step Execution**
For each step:
```
🎯 Executing step 1/12: {
  type: "click",
  context: "Login Button",
  selector: "#login-btn",
  value: undefined,
  url: "https://example.com/login"
}

🎬 Executing click on: {
  tag: "BUTTON",
  id: "login-btn",
  selector: "#login-btn"
}
🖱️ Clicking element
✅ Step 1 completed successfully
```

### 3. **Navigation Steps**
```
🌐 Navigating to: https://example.com/dashboard
```

### 4. **Input Steps**
```
⌨️ Setting input value: "user@example.com"
```

### 5. **Change Steps**
```
🔄 Changing select value to: "USA"
☑️ Setting checkbox to: true
```

### 6. **Playback Completion**
```
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
✅ PLAYBACK FINISHED
📊 12 steps executed
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

### 7. **Playback Errors**
If something goes wrong:
```
❌ Element not found: {
  selector: "#missing-element",
  xpath: "//*[@id='missing-element']",
  step: {...}
}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
❌ PLAYBACK ERROR: Error: Element not found: #missing-element
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

---

## 🔍 Background Script Logs

The background script now provides cleaner logging:
```
Step click: Login Button
```

Instead of the verbose object logging, it now shows a concise summary.

---

## 🐛 Debugging Tips

### 1. **Finding Issues with Input Recording**
- Look for "Input debounce reset" messages - if you see many of these rapidly, the user is typing
- Wait for "Input captured (after debounce)" to see the final value that was recorded
- If an input isn't being captured, check that it waited 500ms after typing stopped

### 2. **Understanding Navigation**
- Check for "🌐 Navigation detected" logs to see page transitions
- Each navigation creates a separate step with `eventType: "navigation"`
- During playback, navigation steps will reload the page

### 3. **Playback Failures**
- "Element not found" errors show both the CSS selector and XPath
- Check the step details to see what was expected vs what's on the page
- Elements might have changed between recording and playback

### 4. **Step Count Discrepancy**
- If you see many steps during recording but only one saved, check the "Total steps in state" logs
- Verify the "Saving X steps to storage" message shows the correct count
- The state closure issue has been fixed by reading from `chrome.storage.local` before saving

---

## 📱 Visual Indicators

In addition to console logs, you'll see:

1. **Recording Panel** (bottom-right) - Shows live steps as they're recorded
2. **Recording Indicator** (top-right) - Pulsing red dot showing recording is active
3. **Playback Indicator** (top-center) - Shows playback progress
4. **Element Highlighting** - Orange flash when elements are clicked/filled during playback

---

## 🔧 Configuration

### Debounce Timing
Input events are debounced by **500ms** (0.5 seconds). To change this:

```typescript
// src/content/capture/EventCapture.ts, line 95
const timer = setTimeout(() => {
  // ...
}, 500); // Change this value
```

### Playback Speed
Steps execute with **500ms** delay between them. To change:

```typescript
// src/content/playback/SessionPlayer.ts, line 44
await this.delay(500); // Change this value
```

---

## 🎯 What's Tracked

### Every Step Includes:
- ✅ Event type (click, input, change, navigation)
- ✅ CSS selector
- ✅ XPath (fallback)
- ✅ Element tag name
- ✅ Element attributes (id, class, name, etc.)
- ✅ Text content
- ✅ Value (for inputs/selects)
- ✅ Context description (e.g., "Login: Email", "Search Field")
- ✅ Current URL
- ✅ Timestamp
- ✅ Frame path (for iframes)

### Navigation Steps Include:
- ✅ Previous URL
- ✅ New URL
- ✅ Timestamp
- ✅ Context: "Navigate to: [URL]"

---

## 🚀 How to Use

1. **Open DevTools Console** (F12) before starting recording
2. **Filter by emoji** for easier reading:
   - 🎬 - Recording lifecycle
   - 🖱️ - Click events
   - ⌨️ - Input events
   - 🔄 - Change events
   - 🌐 - Navigation
   - 📝 - Step creation
   - ✅ - Success messages
   - ❌ - Errors
   - 📥 - Popup messages
   - 💾 - Storage operations
   - 🚀 - Playback

3. **Use Console Filters**:
   ```
   # Show only recording events
   🎬

   # Show only errors
   ❌

   # Show step execution
   🎯
   ```

---

## 📊 Example Full Flow

```
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🎬 RECORDING STARTED
📍 Current URL: https://example.com/login
⏰ Timestamp: 2025-11-10T12:30:00.000Z
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

🖱️ Click captured: { tag: "INPUT", id: "email", ... }
📝 Step created: { id: "step-xxx", type: "click", ... }
✅ Step recorded and enriched: { stepId: "step-xxx", context: "Email", ... }

⌨️ Input debounce reset: email
⌨️ Input debounce reset: email
⌨️ Input captured (after debounce): { element: "email", value: "test@example.com" }
📝 Step created: { id: "step-yyy", type: "input", ... }
✅ Step recorded and enriched: { stepId: "step-yyy", context: "Email", ... }

🖱️ Click captured: { tag: "BUTTON", id: "submit", ... }
📝 Step created: { id: "step-zzz", type: "click", ... }
✅ Step recorded and enriched: { stepId: "step-zzz", context: "Submit", ... }

🌐 Navigation detected: { from: "...login", to: "...dashboard" }

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
⏹️ RECORDING STOPPED
⏰ Timestamp: 2025-11-10T12:31:00.000Z
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

📥 Popup received step: { id: "step-xxx", ... }
📊 Total steps in state: 1
📥 Popup received step: { id: "step-yyy", ... }
📊 Total steps in state: 2
...

💾 Saving 4 steps to storage
✅ Steps saved to chrome.storage.local

Saving session "Login Test" with 4 steps
Session saved successfully
```

---

## 🎯 Next Steps

Now that logging is comprehensive, you can:

1. ✅ **Debug recording issues** - See exactly when and what gets captured
2. ✅ **Track navigation** - See page transitions in your test flow
3. ✅ **Verify step storage** - Confirm all steps are saved correctly
4. ✅ **Monitor playback** - Watch each step execute with detailed logs
5. ✅ **Identify failures** - Get clear error messages with context

Open the console and start recording to see all these logs in action! 🚀

