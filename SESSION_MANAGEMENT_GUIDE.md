# 📚 Session Management & Playback Guide

## ✨ New Features Complete!

Your test recorder now has **full session management** and **playback** capabilities!

### 🎯 What's New

1. **💾 Save Sessions** - Store recorded test flows in IndexedDB
2. **📚 Session Library** - View, manage, and organize all saved sessions  
3. **✏️ Step Editor** - Edit, reorder, and delete individual steps
4. **▶️ Playback** - Replay sessions automatically
5. **🗄️ IndexedDB Storage** - Persistent, client-side database

---

## 🚀 Complete Workflow

### 1. Record a Session

```
1. Open extension → "🎬 Recorder" tab
2. Click "Start Recording"
3. Perform actions on the webpage:
   - Login to a site
   - Fill out a form
   - Navigate through pages
4. Press ESC or click "Stop Recording"
```

### 2. Save the Session

```
After recording:
1. See "Save Session" section appear
2. Enter a name: "Login Flow" or "Checkout Process"
3. Click "💾 Save Session"
4. Done! Steps are now in IndexedDB
```

### 3. View Saved Sessions

```
1. Go to "📚 Sessions" tab
2. See all your saved sessions with:
   - Session name
   - URL where it was recorded
   - Number of steps
   - Created date
```

### 4. Play/Replay a Session

```
1. In "📚 Sessions" tab
2. Find the session you want
3. Click "▶ Play"
4. Watch as the extension:
   - Navigates through each step
   - Clicks buttons
   - Fills forms
   - Selects options
   - Shows progress indicator
```

### 5. Edit a Session

```
1. Click "Edit" on any session
2. Step Editor opens showing table with:
   - Step number
   - Event type (CLICK, INPUT, CHANGE)
   - Context (what element)
   - CSS selector
   - Value (if any)
3. You can:
   - ↑↓ Reorder steps
   - ✏️ Edit selectors (click to edit)
   - × Delete steps
   - Rename session
4. Click "Save Changes"
```

---

## 📊 Session Manager UI

### Sessions List View
```
┌──────────────────────────────────────────┐
│ Saved Test Sessions        [Refresh]     │
├──────────────────────────────────────────┤
│ ┌────────────────────────────────────┐   │
│ │ Login Flow                         │   │
│ │ https://example.com/login          │   │
│ │ 5 steps • Nov 10, 2025            │   │
│ │ [▶ Play] [Edit] [Delete]          │   │
│ └────────────────────────────────────┘   │
│                                           │
│ ┌────────────────────────────────────┐   │
│ │ Checkout Process                   │   │
│ │ https://shop.example.com/checkout  │   │
│ │ 12 steps • Nov 9, 2025            │   │
│ │ [▶ Play] [Edit] [Delete]          │   │
│ └────────────────────────────────────┘   │
└──────────────────────────────────────────┘
```

### Step Editor View
```
┌──────────────────────────────────────────────────────┐
│ [← Back]  Login Flow              [Save Changes]     │
├──────────────────────────────────────────────────────┤
│ URL: https://example.com/login                       │
│ Steps: 5                                             │
├──────────────────────────────────────────────────────┤
│ #  | Type  | Context         | Selector     | Value │
├────┼───────┼─────────────────┼──────────────┼───────┤
│ 1  | CLICK | Login: Email    | #email       |       │
│ 2  | INPUT | Login: Email    | #email       | test  │
│ 3  | CLICK | Login: Password | #password    |       │
│ 4  | INPUT | Login: Password | #password    | **** │
│ 5  | CLICK | Login button    | button[...]  |       │
└──────────────────────────────────────────────────────┘
```

---

## 🎬 Playback Features

### Visual Indicators

**During Playback:**
```
┌───────────────────────────────┐
│ ● Playing: Login Flow         │  ← Top center
│ Step 3 / 5 - INPUT           │
└───────────────────────────────┘
```

**Element Highlighting:**
- Each step highlights the target element
- Orange border and background
- Smooth scroll to element
- Pulse animation

**Completion Toast:**
```
┌─────────────────────────────┐
│ ✅ Session "Login Flow"     │  ← Bottom right
│    completed!               │
└─────────────────────────────┘
```

### Playback Speed
- 500ms delay between steps
- Smooth scrolling to elements
- Visual feedback for each action

---

## 💾 IndexedDB Storage

### Database Structure
```javascript
Database: PainAITestRecorder
Store: testSessions

Schema:
{
  id: "session-1731234567890",
  name: "Login Flow",
  url: "https://example.com/login",
  steps: [
    {
      id: "step-...",
      selector: "#email",
      eventType: "click",
      context: "Login: Email",
      ...
    }
  ],
  createdAt: 1731234567890,
  updatedAt: 1731234567890
}
```

### Storage Benefits
- ✅ Persists across browser restarts
- ✅ No size limits (unlike localStorage)
- ✅ Indexed for fast queries
- ✅ Client-side only (no server needed)
- ✅ Per-origin isolation (secure)

---

## 🔧 Editing Steps

### Reorder Steps
```
Click ↑ to move step up
Click ↓ to move step down

Example:
Before:          After:
1. Click A       1. Click B  ← Moved up
2. Click B  ↑    2. Click A
3. Click C       3. Click C
```

### Edit Selectors
```
1. Click on any selector in table
2. Input field appears
3. Type new selector
4. Press Enter or click outside
5. Selector updated!
```

### Delete Steps
```
Click × button on any step
Confirms deletion
Step removed immediately
```

---

## 🎯 Use Cases

### 1. Daily Login Automation
```
Record: Login to your work dashboard
Save as: "Daily Login"
Play: Every morning with one click!
```

### 2. Form Testing
```
Record: Fill out complex registration form
Save as: "User Registration"
Play: Test form validation repeatedly
```

### 3. E-commerce Checkout
```
Record: Complete checkout process
Save as: "Checkout Flow"
Play: Test payment gateway integration
```

### 4. Data Entry
```
Record: Fill repeated form fields
Save as: "Data Entry Template"
Play: Speed up repetitive tasks
```

### 5. UI Testing
```
Record: Navigate through UI
Save as: "Navigation Test"
Play: Regression testing for UI changes
```

---

## 📋 Complete Example Workflow

### Scenario: Testing Login

#### Step 1: Record
```
1. Go to your login page
2. Start recording
3. Click email field
4. Type "test@example.com"
5. Click password field
6. Type "password123"
7. Click "Sign In"
8. Stop recording
```

#### Step 2: Save
```
1. Name it: "Login Test"
2. Click "Save Session"
3. Confirmation: "Session saved!"
```

#### Step 3: Edit (Optional)
```
1. Go to Sessions tab
2. Click "Edit" on "Login Test"
3. Maybe delete the first click (redundant)
4. Or change email to different test account
5. Save changes
```

#### Step 4: Replay
```
1. Go to Sessions tab
2. Click "▶ Play" on "Login Test"
3. Watch it run automatically!
4. Perfect for:
   - Testing after code changes
   - Demos
   - Training videos
   - Regression testing
```

---

## 🐛 Troubleshooting

### Session Not Playing?
```
❓ Problem: Click "Play" but nothing happens
✅ Solutions:
   1. Make sure you're on the same URL
   2. Check if page structure changed
   3. Try editing selectors
   4. Check browser console for errors
```

### Steps Out of Order?
```
❓ Problem: Steps execute in wrong order
✅ Solutions:
   1. Edit session
   2. Use ↑↓ buttons to reorder
   3. Save changes
   4. Replay
```

### Element Not Found?
```
❓ Problem: "Element not found" error
✅ Solutions:
   1. Page structure may have changed
   2. Edit session
   3. Click selector to edit
   4. Update to new selector
   5. Save & try again
```

### Sessions Not Saving?
```
❓ Problem: Save button doesn't work
✅ Solutions:
   1. Check browser console
   2. IndexedDB might be disabled
   3. Try different browser
   4. Check privacy settings
```

---

## 🎨 UI Features

### Color-Coded Types
- 🔵 **CLICK** - Blue badge
- 🟣 **INPUT** - Purple badge
- 🟠 **CHANGE** - Orange badge

### Interactive Elements
- ✏️ **Click selectors to edit**
- ↕️ **Drag-friendly reordering**
- 🗑️ **One-click deletion**
- 💾 **Auto-save indicators**

### Smart Context
- "Login: Email" instead of "input"
- "Submit button" instead of "button"
- "Search field" instead of "input[type=search]"

---

## 💡 Pro Tips

### 1. Name Sessions Well
```
❌ Bad: "Test 1", "Session", "Untitled"
✅ Good: "Login Flow", "Checkout with PayPal", "Search Products"
```

### 2. Keep Sessions Focused
```
❌ Bad: One giant session with 50 steps
✅ Good: Multiple small sessions (5-10 steps each)
```

### 3. Use Descriptive Contexts
```
The smart context detection helps!
Forms with proper labels = better context
```

### 4. Edit for Reusability
```
After recording, edit to:
- Remove redundant clicks
- Update hardcoded values
- Add wait steps if needed
```

### 5. Organize by Feature
```
naming-convention:
[Feature] [Action]

Examples:
"Auth - Login"
"Auth - Signup"
"Cart - Add Product"
"Cart - Checkout"
```

---

## 📊 Statistics

Your extension can now:
- ✅ Record unlimited steps
- ✅ Save unlimited sessions
- ✅ Store in IndexedDB (huge capacity)
- ✅ Replay automatically
- ✅ Edit any step
- ✅ Reorder steps visually
- ✅ Delete unwanted steps
- ✅ Rename sessions
- ✅ Track creation dates
- ✅ Show step counts

---

## 🔄 Data Flow

```
Recording
   ↓
Steps Array
   ↓
Save Session (with name + URL)
   ↓
IndexedDB
   ↓
Sessions Tab (list all)
   ↓
Edit or Play
   ↓
If Edit: Step Editor → Update → IndexedDB
If Play: SessionPlayer → Execute on page
```

---

## 🎉 What You Can Do Now

### Testing
- ✅ Automate login tests
- ✅ Regression testing
- ✅ Form validation tests
- ✅ Navigation tests
- ✅ E2E workflows

### Automation
- ✅ Repetitive data entry
- ✅ Daily workflows
- ✅ Form filling
- ✅ Multi-step processes

### Documentation
- ✅ Record user flows
- ✅ Create tutorials
- ✅ Demo features
- ✅ Training materials

### Development
- ✅ Test after changes
- ✅ Reproduce bugs
- ✅ Validate fixes
- ✅ CI/CD integration (future)

---

## 🚀 Quick Reference

| Action | Location | Button |
|--------|----------|--------|
| Record | Recorder Tab | "Start Recording" |
| Stop | ESC key | or "Stop Recording" |
| Save | Recorder Tab | "💾 Save Session" |
| View All | Sessions Tab | Automatic list |
| Play | Sessions Tab | "▶ Play" |
| Edit | Sessions Tab | "Edit" |
| Delete | Sessions Tab | "Delete" |

---

**Ready to test?**

1. Reload extension in `chrome://extensions/`
2. Open `test-page.html`
3. Record a login flow
4. Save it
5. Edit it
6. Play it back!

🎬 **Happy Recording & Replaying!** 🎉

