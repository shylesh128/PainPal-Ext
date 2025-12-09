# 🎬 PainAI Test Recorder

A powerful Chrome extension for recording user interactions and generating automated test scripts. Built with React, TypeScript, and Chrome Extension Manifest V3.

---

## 📋 Table of Contents

- [Features](#-features)
- [Quick Start](#-quick-start)
- [How It Works](#-how-it-works)
- [Recording Actions](#-recording-actions)
- [Saving & Replaying](#-saving--replaying)
- [Keyboard Shortcuts](#-keyboard-shortcuts)
- [Architecture](#-architecture)
- [Development](#-development)
- [Troubleshooting](#-troubleshooting)

---

## ✨ Features

### Core Capabilities
- ✅ **Record User Interactions** - Click, input, select, and navigation events
- ✅ **Playwright-Compatible Selectors** - ARIA labels, roles, test IDs, and semantic attributes
- ✅ **Smart Context Detection** - Automatically identifies login forms, search fields, etc.
- ✅ **Full Iframe Support** - Records and replays actions in nested iframes (same-origin)
- ✅ **Input Debouncing** - Consolidates typing into single steps (no more 100 steps for one field!)
- ✅ **Multi-Page Recording** - Tracks navigation between pages and SPAs
- ✅ **Live Recording Panel** - See steps as they're captured in real-time
- ✅ **Session Management** - Save, edit, and organize your test flows
- ✅ **Automated Playback** - Replay recorded sessions to automate testing
- ✅ **Comprehensive Logging** - Full visibility into every action
- ✅ **Duplicate Prevention** - Smart detection prevents duplicate steps
- 🌑 **Shadow DOM Support** - Full support for Web Components and nested shadow roots

### Technical Features
- 🎯 **Robust Selectors** - Prioritizes accessibility attributes (aria-label, role, title)
- 🎚️ **Configurable Priorities** - Customize selector strategy order in Settings
- 🔄 **Background Storage** - Steps saved even if popup is closed
- 📊 **IndexedDB Storage** - Persistent session storage
- ⌨️ **Keyboard Shortcuts** - ESC to stop, Ctrl+Shift+R to toggle
- 🎨 **Visual Feedback** - Element highlighting and recording indicators
- 🌑 **Shadow DOM Traversal** - Automatic detection and path generation through shadow boundaries
- 🖼️ **Iframe Navigation** - Intelligent frame traversal for playback

---

## 🚀 Quick Start

### Installation

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd chrome-ext-react
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Build the extension**
   ```bash
   npm run build
   ```

4. **Load in Chrome**
   - Open `chrome://extensions`
   - Enable "Developer mode"
   - Click "Load unpacked"
   - Select the `dist` folder

### First Recording

1. **Click the extension icon** in Chrome toolbar
2. **Click "Start Recording"**
3. **Interact with any webpage** (click, type, navigate)
4. **Press ESC** or click "Stop Recording"
5. **Enter a session name** and click "Save Session"
6. **Done!** Your test flow is saved

### Testing with Shadow DOM

The extension fully supports Web Components and Shadow DOM:

1. **Open** `test-page.html` (included in repo) to test Shadow DOM capture
2. **Start recording** and interact with the Shadow DOM test sections
3. **See detailed logs** showing `inShadowDOM: true` for shadow elements
4. **Playback works** automatically with nested shadow roots (up to 3+ levels deep)

📚 **See [SHADOW_DOM_GUIDE.md](./SHADOW_DOM_GUIDE.md)** for complete documentation

---

## 🎯 How It Works

### Recording Flow

```
User Action → Content Script Captures → Background Stores → Popup Displays
     ↓              ↓                         ↓                   ↓
   Click        Generates Step          Saves to Storage    Shows in UI
   Input        Enriches Context        Prevents Duplicates Updates Count
   Navigate     Adds Metadata           Logs Everything     Live Panel
```

### Key Components

1. **Content Script** (`recordingScript.ts`)
   - Listens to DOM events (click, input, change)
   - Generates robust selectors
   - Detects context (login, search, etc.)
   - Tracks navigation

2. **Background Script** (`background/index.ts`)
   - Stores steps in `chrome.storage.local`
   - Prevents duplicate steps
   - Handles keyboard shortcuts
   - Manages communication

3. **Popup UI** (`popup/index.tsx`)
   - Start/stop recording controls
   - Live step display
   - Session management interface
   - Step editor

4. **Storage Layer** (`utils/storage.ts`)
   - IndexedDB for persistent sessions
   - chrome.storage.local for active recording
   - CRUD operations for sessions

---

## 📝 Recording Actions

### Supported Event Types

#### 1. **Click Events**
Captures clicks on any element:
```typescript
{
  eventType: "click",
  selector: "#login-button",
  context: "Login Button",
  tagName: "button"
}
```

#### 2. **Input Events** (Debounced)
Waits 500ms after typing stops:
```typescript
{
  eventType: "input",
  selector: "#email-field",
  value: "user@example.com",
  context: "Email"
}
```

**Why debouncing?**
- Typing "hello" creates **1 step**, not 5
- Cleaner, more reliable tests
- Faster playback

#### 3. **Change Events**
Dropdowns, checkboxes, radio buttons:
```typescript
{
  eventType: "change",
  selector: "#country-select",
  value: "USA",
  context: "Country Selection"
}
```

#### 4. **Navigation Events**
Page transitions and SPA routes:
```typescript
{
  eventType: "navigation",
  url: "https://example.com/dashboard",
  context: "Navigate to: /dashboard"
}
```

### Context Detection

The extension automatically identifies common UI patterns:

| Pattern | Detection | Context |
|---------|-----------|---------|
| Login Form | `type="email"` + `type="password"` | "Login: Email", "Login: Password" |
| Signup Form | Form with "signup", "register" keywords | "Signup: Name", "Signup: Email" |
| Search Field | Input with "search" in name/placeholder | "Search Field" |
| Action Buttons | Common button texts (Submit, Login, etc.) | "Submit Button", "Login Button" |

---

## 💾 Saving & Replaying

### Saving a Session

1. **Record your actions**
2. **Stop recording** (ESC or button)
3. **Enter session name**: "Login Flow", "Checkout Process", etc.
4. **Click "Save Session"**

Sessions are stored with:
- Unique ID
- Session name
- Starting URL
- All recorded steps
- Created/updated timestamps

### Viewing Sessions

1. **Click "Sessions" tab** in popup
2. **See all saved sessions** with:
   - Session name
   - Number of steps
   - Creation date
   - Starting URL

### Editing Sessions

1. **Click "Edit"** on any session
2. **Modify steps**:
   - Change selectors
   - Update values
   - Edit context descriptions
   - Delete steps
3. **Click "Save Changes"**

### Replaying Sessions

1. **Navigate to starting URL** (or let playback do it)
2. **Click "Play"** on session
3. **Watch automation**:
   - Each step executes with visual highlighting
   - 500ms delay between steps
   - Console logs show progress
   - Toast notification on completion

---

## ⌨️ Keyboard Shortcuts

| Shortcut | Action | Description |
|----------|--------|-------------|
| **ESC** | Stop Recording | Stops active recording and logs all steps |
| **Ctrl+Shift+R** (Windows/Linux) | Toggle Recording | Start/stop recording from anywhere |
| **Cmd+Shift+R** (Mac) | Toggle Recording | Start/stop recording from anywhere |

---

## 🏗️ Architecture

### Project Structure

```
chrome-ext-react/
├── src/
│   ├── content/              # Content scripts (injected into pages)
│   │   ├── capture/          # Event capturing logic
│   │   │   ├── EventCapture.ts      # DOM event listeners
│   │   │   └── StepFactory.ts       # Step creation
│   │   ├── ui/               # On-page UI components
│   │   │   ├── ElementHighlighter.ts
│   │   │   ├── RecordingIndicator.ts
│   │   │   └── RecordingPanel.ts    # Live step display
│   │   ├── playback/         # Session replay
│   │   │   └── SessionPlayer.ts
│   │   └── recordingScript.ts       # Main orchestrator
│   ├── background/           # Background service worker
│   │   └── index.ts          # Message handling, storage
│   ├── popup/                # Extension popup
│   │   ├── hooks/            # React hooks
│   │   │   └── useRecording.ts
│   │   ├── index.tsx         # Main popup component
│   │   └── styles.css        # Popup styles
│   ├── components/           # React components
│   │   ├── TestRecorder.tsx  # Recording tab
│   │   ├── SessionManager.tsx # Sessions tab
│   │   ├── StepEditor.tsx     # Step editing UI
│   │   └── ...
│   ├── utils/                # Utility functions
│   │   ├── selectorGenerator.ts  # Selector/XPath generation
│   │   ├── contextDetector.ts    # Context detection
│   │   └── storage.ts            # IndexedDB wrapper
│   └── types/                # TypeScript types
│       └── index.ts
├── public/                   # Static assets
│   └── manifest.json         # Extension manifest
└── dist/                     # Built extension (git-ignored)
```

### Data Flow

#### Recording
```
1. User clicks on page
2. EventCapture detects click
3. StepFactory creates step with selector, context, URL
4. Content script sends message to background
5. Background stores in chrome.storage.local (prevents duplicates)
6. Popup receives message and updates UI
7. RecordingPanel shows step in real-time
```

#### Storage
```
Active Recording:
  chrome.storage.local
    └── testSteps: TestStep[]  (temporary, cleared on save)

Saved Sessions:
  IndexedDB: PainAITestRecorderDB
    └── testSessions
        ├── session-123...
        ├── session-456...
        └── ...
```

#### Playback
```
1. User clicks "Play" on session
2. SessionPlayer iterates through steps
3. For each step:
   a. Find element using selector (CSS or XPath)
   b. Highlight element
   c. Execute action (click, input, change, navigate)
   d. Wait 500ms
4. Show completion toast
```

---

## 🛠️ Development

### Prerequisites
- Node.js 16+
- npm or yarn
- Chrome browser

### Development Workflow

1. **Start development build**
   ```bash
   npm run build
   ```

2. **Watch mode** (auto-rebuild on changes)
   ```bash
   npm run watch
   ```

3. **Load extension** in Chrome
   - Navigate to `chrome://extensions`
   - Enable "Developer mode"
   - Click "Load unpacked"
   - Select `dist` folder

4. **Make changes** to source files

5. **Reload extension**
   - Click reload icon in `chrome://extensions`
   - Or press Ctrl+R on the extension

6. **Test** your changes

### Debugging

#### Console Logs
Open DevTools (F12) and check:
- **Background Service Worker**: Click "service worker" link in `chrome://extensions`
- **Content Script**: DevTools on the webpage
- **Popup**: Right-click extension icon → "Inspect popup"

#### Common Log Prefixes
```
🎬 - Recording lifecycle
🖱️ - Click events
⌨️ - Input events
🔄 - Change events
🌐 - Navigation
📝 - Step creation
✅ - Success
❌ - Errors
💾 - Storage operations
🚀 - Playback
📊 - Statistics
```

#### Storage Inspection
```javascript
// In DevTools console:

// View active recording steps
chrome.storage.local.get('testSteps', (r) => console.log(r))

// Clear active steps
chrome.storage.local.clear()

// View saved sessions (in IndexedDB)
// Use Application tab → IndexedDB → PainAITestRecorderDB
```

---

## 🐛 Troubleshooting

### Steps not being captured

**Check:**
1. ✅ Recording indicator visible?
2. ✅ Console shows "Step captured" logs?
3. ✅ Extension has permissions for the page?
4. ✅ Page isn't restricted (chrome://, file://, etc.)?

**Fix:**
- Reload the extension
- Check console for errors
- Verify permissions in manifest.json

### Input steps creating too many records

**Expected:** Input is debounced by 500ms. Multiple keystroke logs are normal, but only ONE step should be created after typing stops.

**Check console for:**
```
⌨️ Input debounce reset: email-field
⌨️ Input debounce reset: email-field
⌨️ Input captured (after debounce): {...}  ← Only this creates a step
```

### Only one step saved (multiple captured)

**This was the original bug - now fixed!**

**The fix:**
- Background script now stores steps directly
- Works even if popup is closed
- Duplicate detection by step ID

**Verify:**
```
✅ Step captured: click - Email
🔄 Starting storage process...
📖 Read from storage, existing steps: 0
📝 Preparing to store 1 steps
💾 Step stored in background (1 total)  ← Should see this!
```

### Playback fails

**Common issues:**
1. **Element not found** - Page structure changed since recording
2. **Wrong URL** - Not on the same page as recording
3. **Timing issues** - Page loading slower than expected

**Solutions:**
- Edit session and update selectors
- Increase playback delay in `SessionPlayer.ts`
- Ensure correct starting URL

### Duplicate steps

**The extension now prevents duplicates!**

**If you see:**
```
⚠️ Duplicate step detected, skipping: step-xxx-xxx
```

This is working correctly - duplicate was blocked.

---

## 📚 Additional Documentation

- **[LOGGING_GUIDE.md](./LOGGING_GUIDE.md)** - Complete guide to all log messages
- **[KEYBOARD_SHORTCUTS.md](./KEYBOARD_SHORTCUTS.md)** - Detailed shortcut reference
- **[CHANGES_SUMMARY.md](./CHANGES_SUMMARY.md)** - Recent bug fixes and features
- **[ARCHITECTURE.md](./ARCHITECTURE.md)** - Deep dive into architecture
- **[USAGE_GUIDE.md](./USAGE_GUIDE.md)** - Comprehensive usage guide

---

## 🎯 Use Cases

### QA Testing
- Record manual test scenarios
- Replay for regression testing
- Share sessions with team

### Bug Reproduction
- Record steps to reproduce bugs
- Include in bug reports
- Developers can replay exact scenario

### Documentation
- Create visual guides
- Record feature workflows
- Training materials

### Automation
- Automate repetitive tasks
- Form filling
- Multi-step workflows

---

## 🚧 Known Limitations

1. **Restricted Pages**: Cannot record on:
   - `chrome://` pages
   - `chrome-extension://` pages
   - Chrome Web Store

2. **Cross-Origin Iframes**: 
   - Cannot access iframes from different domains (browser security)
   - Same-origin iframes work perfectly with full recording and playback support

3. **Dynamic Content**: 
   - Selectors may break if page structure changes significantly
   - Consider using more specific selectors or XPath

4. **Timing**:
   - Fixed 500ms delay between playback steps
   - May need adjustment for slow-loading pages

5. **File Uploads**:
   - File input interactions captured but paths are local
   - May not replay correctly on different machines

---

## 🤝 Contributing

Contributions welcome! Please:
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

---

## 📄 License

[Your License Here]

---

## 🙏 Acknowledgments

Built with:
- React
- TypeScript
- Chrome Extension APIs
- Webpack
- IndexedDB

---

## 📞 Support

For issues, questions, or feature requests:
- Open an issue on GitHub
- Check existing documentation
- Review console logs for debugging

---

**Happy Testing! 🎬✨**
