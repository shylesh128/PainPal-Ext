# Visual Usage Guide

## 🎬 Recording Your First Test

### Step 1: Open the Extension

```
Click Extension Icon → "Test Recorder" tab
```

You'll see:

- "Start Recording" button (green)
- "Clear Steps" button (gray, disabled)
- Empty state message

### Step 2: Start Recording

```
Click "Start Recording"
```

You'll see:

- Button changes to "Stop Recording" (red)
- Recording status appears: "● Recording in progress..."
- On the webpage: Red badge at top-right

### Step 3: Interact with the Page

```
Navigate to any website (e.g., google.com)
```

**Hover over elements:**

- See green border around element
- Border follows your mouse
- Shows which element will be recorded

**Click an element:**

- Orange flash confirms capture
- Step appears in popup immediately
- Badge stays red (still recording)

**Type in input field:**

- Each keystroke captured
- Value recorded in real-time
- See step with entered value

**Select from dropdown:**

- Selection captured
- Option value recorded
- Shows in step list

### Step 4: Stop Recording

```
Click "Stop Recording"
```

You'll see:

- Button changes back to "Start Recording"
- Recording status disappears
- Red badge removed from page
- All steps remain in list

### Step 5: Review Steps

```
Scroll through captured steps
```

Each step shows:

```
┌─────────────────────────────────────┐
│ [1] CLICK  button                   │
│                                      │
│ button.search-btn                    │
│ Text: Search                         │
└─────────────────────────────────────┘
```

## 🎨 Visual Elements Explained

### Recording Indicator (On Page)

```
┌──────────────────┐
│ ● Recording      │  ← Red badge, pulsing dot
└──────────────────┘
```

- Fixed position (top-right)
- Always visible while recording
- Pulses to show active state

### Element Highlight (On Hover)

```
┌─────────────────┐
│  Button Here    │  ← Green border, semi-transparent
└─────────────────┘
```

- 3px solid green border
- Light green background (10% opacity)
- Follows mouse precisely
- Updates on scroll

### Click Feedback (On Capture)

```
┌─────────────────┐
│  Button Here    │  ← Orange flash (200ms)
└─────────────────┘
```

- Briefly changes to orange
- Confirms step captured
- Returns to green quickly

### Popup UI Layout

```
┌────────────────────────────────────┐
│ Sidebar  │  Content Area           │
│          │                          │
│ Test     │  Test Recorder          │
│ Recorder │  Record user            │
│ ═══════  │  interactions...        │
│          │                          │
│ Extract  │  ┌───────────────────┐  │
│ Text     │  │ ▶ Start Recording │  │
│          │  │ Clear Steps       │  │
│ Plagia-  │  └───────────────────┘  │
│ rism     │                          │
│          │  Recorded Steps (3)     │
│ Automa-  │  ┌───────────────────┐  │
│ tion     │  │ [1] CLICK button  │  │
│          │  │ button.search     │  │
│ Support  │  └───────────────────┘  │
│          │  ┌───────────────────┐  │
│          │  │ [2] INPUT input   │  │
│          │  │ input#search-box  │  │
│          │  │ Value: "test"     │  │
│          │  └───────────────────┘  │
│          │  ┌───────────────────┐  │
│          │  │ [3] CHANGE select │  │
│          │  │ select#filter     │  │
│          │  │ Value: "all"      │  │
│          │  └───────────────────┘  │
└────────────────────────────────────┘
```

## 🎯 Step Types Explained

### CLICK Steps

```
┌─────────────────────────────────┐
│ [1] CLICK  a                    │
│                                  │
│ a[href="/about"]                 │
│ Text: About Us                   │
└─────────────────────────────────┘
```

**Captured when:**

- User clicks any clickable element
- Button, link, div with onClick, etc.

**Information stored:**

- CSS selector
- XPath (alternative)
- Element tag name
- Visible text content
- Timestamp

### INPUT Steps

```
┌─────────────────────────────────┐
│ [2] INPUT  input                │
│                                  │
│ input[name="username"]           │
│ Value: "john.doe"                │
│ Text: Username                   │
└─────────────────────────────────┘
```

**Captured when:**

- User types in text field
- User types in textarea

**Information stored:**

- All CLICK info, plus:
- Entered value

### CHANGE Steps

```
┌─────────────────────────────────┐
│ [3] CHANGE  select              │
│                                  │
│ select#country                   │
│ Value: "US"                      │
└─────────────────────────────────┘
```

**Captured when:**

- User selects dropdown option
- User checks/unchecks checkbox
- User selects radio button

**Information stored:**

- All CLICK info, plus:
- Selected value
- For checkbox: "true" or "false"

## 🔍 Selector Examples

### Best Case: ID

```
#unique-button
```

✅ Fast, reliable, unique

### Good: Name Attribute

```
input[name="email"]
```

✅ Common in forms, usually unique

### Common: Data Attribute

```
[data-testid="submit-btn"]
```

✅ Best practice for testing

### Acceptable: Class Combination

```
button.btn.btn-primary.submit
```

⚠️ Works if unique

### Fallback: Path with nth-child

```
body > div:nth-of-type(2) > section > button:nth-of-type(1)
```

⚠️ Brittle, but works

## 💾 Storage Behavior

### Auto-Save

- Every new step saved immediately
- Happens in background
- No user action needed

### Persistence

- Steps survive browser restart
- Steps survive extension reload
- Cleared only by user action

### Storage Location

```
chrome.storage.local
{
  "testSteps": [
    { id: "step-123...", selector: "...", ... },
    { id: "step-456...", selector: "...", ... }
  ]
}
```

## 🎪 Live Demo Scenario

### Example: Recording a Google Search

**1. Start recording**

- Green highlight appears

**2. Click on search box**

```
Step captured:
[1] CLICK  textarea
textarea[name="q"]
```

**3. Type "Chrome extensions"**

```
Step captured:
[2] INPUT  textarea
textarea[name="q"]
Value: "Chrome extensions"
```

**4. Click "Google Search" button**

```
Step captured:
[3] CLICK  input
input[name="btnK"]
Text: Google Search
```

**5. Stop recording**

- 3 steps saved
- Can replay later (Phase 3)

## 🎨 Color Coding Reference

### Event Type Colors

- 🔵 **CLICK** → Blue background
- 🟣 **INPUT** → Purple background
- 🟠 **CHANGE** → Orange background

### Button Colors

- 🟢 **Start Recording** → Green
- 🔴 **Stop Recording** → Red
- ⚫ **Clear Steps** → Gray

### Visual Feedback

- 🟢 **Hover** → Green border
- 🟠 **Capture** → Orange flash
- 🔴 **Recording** → Red badge

## 📱 Responsive Design

### Popup Size

```
Width:  600px
Height: 400px (scrollable)
```

### Step Cards

- Auto-scroll if many steps
- Hover effect on cards
- Click to inspect (future)

## ⌨️ Keyboard Shortcuts (Future)

Not implemented in Phase 1, but planned:

- `Ctrl+Shift+R` → Start/Stop recording
- `Ctrl+Shift+C` → Clear steps
- `Escape` → Stop recording

## 🐛 Troubleshooting Visually

### Problem: No green highlight

**Look for:**

- Red recording badge (should be visible)
- Check browser console (F12)
- Verify extension loaded

### Problem: Steps not appearing

**Look for:**

- Orange flash (confirms capture)
- Check popup console
- Verify message passing

### Problem: Highlight behind content

**Look for:**

- z-index issues on page
- Can still capture (flash still works)

---

**Ready to Record?**

1. `npm run build`
2. Load `dist/` in Chrome
3. Open extension
4. Click "Start Recording"
5. Interact with page
6. Watch the magic! ✨
