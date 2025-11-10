# Keyboard Shortcuts Guide

## 🎹 Available Shortcuts

### **ESC** - Stop Recording (In-Page)

- **When**: While recording is active on any webpage
- **Action**: Immediately stops recording
- **Feedback**: Toast notification appears: "Recording stopped (ESC)"
- **Updates**: Popup UI automatically syncs to show recording stopped

### **Ctrl+Shift+R** (Windows/Linux) | **Cmd+Shift+R** (Mac) - Toggle Recording

- **When**: Any time on any webpage
- **Action**: Starts recording if stopped, stops if recording
- **Works**: Even when popup is closed
- **Note**: Must reload extension after installation for this to work

## 🔧 How It Works

### ESC Key (Immediate Stop)

```
User presses ESC
    ↓
Content script detects keypress
    ↓
Stops recording immediately
    ↓
Sends status update to popup
    ↓
Shows toast notification
    ↓
Popup UI updates button state
```

### Ctrl+Shift+R (Global Toggle)

```
User presses Ctrl+Shift+R
    ↓
Chrome triggers command
    ↓
Background script receives command
    ↓
Queries current recording status
    ↓
Toggles recording state
    ↓
Sends message to content script
    ↓
Content script starts/stops recording
```

## 🎯 Usage Examples

### Scenario 1: Quick Stop While Recording

1. Start recording from popup
2. Interact with page
3. Press **ESC** to stop instantly
4. See toast: "Recording stopped (ESC)"
5. Red badge disappears
6. Steps are saved

### Scenario 2: Toggle Without Popup

1. Navigate to any website
2. Press **Ctrl+Shift+R** to start
3. Recording indicator appears
4. Interact with page
5. Press **Ctrl+Shift+R** again to stop
6. Or press **ESC** to stop

### Scenario 3: Emergency Stop

- Recording interfering with normal browsing?
- Just press **ESC** - instant stop!
- No need to find the popup

## 🆕 UI Changes

### When Recording:

```
┌────────────────────────────────────┐
│ ⏹ Stop Recording  │ Clear Steps   │
├────────────────────────────────────┤
│ ● Recording in progress...         │
│                Press ESC to stop ← │
└────────────────────────────────────┘
```

### When Not Recording:

```
┌────────────────────────────────────┐
│ ▶ Start Recording │ Clear Steps    │
├────────────────────────────────────┤
│ Shortcuts: Ctrl+Shift+R to toggle │
│            ESC to stop             │
└────────────────────────────────────┘
```

## 🐛 Troubleshooting

### Ctrl+Shift+R Not Working?

1. **Reload the extension**:
   - Go to `chrome://extensions/`
   - Click reload button on your extension
2. **Check for conflicts**:

   - Go to `chrome://extensions/shortcuts`
   - Verify "PainAI Test Recorder" has the shortcut assigned
   - Change if it conflicts with other extensions

3. **Refresh the page**:
   - Content script needs to be loaded
   - Refresh the tab you want to record

### ESC Key Not Stopping?

1. **Check console**:
   - Open DevTools (F12)
   - Look for "⏹️ Recording stopped" message
2. **Verify content script loaded**:
   - In console, type: `window.__painAiRecorder`
   - Should not be undefined
3. **Red badge still showing?**:
   - Might be cached, refresh the page
   - Or manually click "Stop Recording" in popup

### Toast Not Appearing?

- Check if page has extremely high z-index elements
- Toast uses `z-index: 9999999` (should be highest)
- Toast appears for 2 seconds then slides away

## 🔄 Changes from Original

### Before:

- ❌ Only way to stop: Click button in popup
- ❌ Popup must stay open
- ❌ No keyboard shortcuts

### After:

- ✅ Press ESC to stop instantly
- ✅ Use Ctrl+Shift+R to toggle
- ✅ Visual toast feedback
- ✅ Works without popup open
- ✅ Automatic UI sync

## 🎨 Toast Notification

When you press ESC:

```
┌──────────────────────────┐
│ Recording stopped (ESC)  │ ← Slides in from right
└──────────────────────────┘
```

- **Appears**: Top-right, below recording badge
- **Duration**: 2 seconds
- **Animation**: Slides in/out smoothly
- **Style**: Dark background, white text
- **Z-index**: 9999999 (above everything)

## 📝 Customizing Shortcuts

Want different keys?

1. Go to `chrome://extensions/shortcuts`
2. Find "PainAI Test Recorder"
3. Click pencil icon next to "Start/Stop recording"
4. Press your preferred key combination
5. Click outside to save

**Suggestions:**

- `Ctrl+R` (if not used by page reload)
- `Alt+R` (less likely to conflict)
- `Ctrl+Shift+T` (if you want T for Test)

## 🎯 Best Practices

### For Quick Tests:

1. Press **Ctrl+Shift+R** to start
2. Do your actions
3. Press **ESC** when done
4. Open popup to review steps

### For Detailed Recording:

1. Open popup first
2. Click "Start Recording" (see live steps)
3. Interact with page
4. Press **ESC** or click "Stop"
5. Review and export

### For Continuous Recording:

1. Start with **Ctrl+Shift+R**
2. Record multiple interactions
3. Press **ESC** to pause/review
4. Start again with **Ctrl+Shift+R**
5. Repeat as needed

## 🚀 Pro Tips

1. **Muscle Memory**: Get used to ESC for stopping - it's fastest
2. **Global Toggle**: Use Ctrl+Shift+R when popup is closed
3. **Watch Toast**: Confirms your action was registered
4. **Check Console**: "⏹️ Recording stopped" means it worked
5. **Sync Check**: Popup button should match recording state

## 🔍 Technical Details

### ESC Handler

```typescript
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && isRecording) {
    stopRecording();
    notifyPopup();
    showToast("Recording stopped (ESC)");
  }
});
```

### Chrome Commands

```json
"commands": {
  "toggle-recording": {
    "suggested_key": {
      "default": "Ctrl+Shift+R",
      "mac": "Command+Shift+R"
    },
    "description": "Start/Stop recording"
  }
}
```

---

**Quick Reference Card:**

| Shortcut         | Action           | Works When                |
| ---------------- | ---------------- | ------------------------- |
| **ESC**          | Stop recording   | Recording active, on page |
| **Ctrl+Shift+R** | Toggle recording | Anytime, anywhere         |
| Click button     | Start/Stop       | Popup open                |

**Remember**: ESC is your friend for quick stops! 🎯
