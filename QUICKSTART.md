# Quick Start Guide - Phase 1

## Installation (2 minutes)

```bash
# Install dependencies
npm install

# Build the extension
npm run build
```

## Load in Chrome (1 minute)

1. Open Chrome and navigate to: `chrome://extensions/`
2. Toggle **"Developer mode"** (top right)
3. Click **"Load unpacked"**
4. Select the `dist` folder from this project
5. Pin the extension to your toolbar (optional)

## First Test Recording (30 seconds)

1. **Click the extension icon** → Opens popup
2. **Go to any website** (e.g., google.com)
3. **Click "Start Recording"** (green button)
4. **Interact with the page**:
   - Click a button
   - Type in a search box
   - Select from a dropdown
5. **Click "Stop Recording"** (red button)
6. **See your steps** appear in the list!

## What You'll See

### While Recording

- 🟢 **Green border** follows your mouse (shows what will be recorded)
- 🔴 **Red badge** at top-right ("Recording")
- 🟠 **Orange flash** when a step is captured

### After Recording

- 📝 **Step list** with:
  - Event types (CLICK, INPUT, CHANGE)
  - CSS selectors
  - Element tags
  - Values entered
  - Text content

## Example Recording Session

Visit `https://example.com`:

1. Start recording
2. Click on "More information..."
3. See step captured:
   ```
   1  CLICK  a
   a[href="https://www.iana.org/domains/example"]
   Text: More information...
   ```

## Storage

- Steps automatically save to `chrome.storage.local`
- Persist between sessions
- Click **"Clear Steps"** to reset

## Troubleshoads

### Extension not working?

- Check Chrome DevTools console for errors
- Verify content script is injected (check page console)
- Try reloading the extension

### Steps not showing?

- Make sure popup stays open while recording
- Check browser console for message passing errors
- Verify storage permissions are granted

### Highlighting not visible?

- Check page doesn't override z-index
- Verify content script loaded (`window.__painAiRecorder`)

## Development Mode

### Watch mode (auto-rebuild):

```bash
npm start
```

### Check for issues:

```bash
npm run build
```

## File Structure Reference

```
dist/              ← Load this folder in Chrome
├── popup.html     ← Extension popup UI
├── popup.js       ← React UI code
├── content.js     ← Injected into webpages
├── background.js  ← Service worker
└── manifest.json  ← Extension config
```

## Next: Phase 2

Once comfortable with Phase 1:

- Export tests to Playwright/Cypress
- Edit recorded steps
- Manage test sessions
- Advanced selector strategies

---

**Need help?** Check `PHASE1_COMPLETE.md` for full documentation.
