# Architecture Overview - Phase 1

## Design Principles

### SOLID Implementation

#### Single Responsibility Principle (SRP)

Each class has one clear purpose:

- `ElementHighlighter` → Visual feedback only
- `RecordingIndicator` → Status badge only
- `EventCapture` → DOM event listening only
- `StepFactory` → Test step creation only
- `RecordingManager` → Orchestration only

#### Open/Closed Principle (OCP)

- Extensible for new event types without modifying core
- New selector strategies can be added to `selectorGenerator`
- UI components accept props for customization

#### Dependency Inversion (DIP)

- Components depend on abstractions (callbacks, interfaces)
- `EventCapture` receives callback, doesn't know about storage
- `RecordingManager` coordinates without tight coupling

## Component Diagram

```
┌─────────────────────────────────────────────────┐
│              Chrome Extension                    │
├─────────────────────────────────────────────────┤
│                                                  │
│  ┌──────────────┐        ┌──────────────┐      │
│  │   Popup UI   │◄──────►│  Background  │      │
│  │   (React)    │ Message│   Worker     │      │
│  └──────────────┘  Passing└──────────────┘      │
│         │                       │                │
│         │                       │                │
│         └───────────┬───────────┘                │
│                     │                            │
│                     ▼                            │
│            ┌──────────────┐                      │
│            │   Content    │                      │
│            │   Script     │                      │
│            └──────────────┘                      │
│                     │                            │
│      ┌──────────────┼──────────────┐            │
│      │              │               │            │
│      ▼              ▼               ▼            │
│ ┌─────────┐  ┌──────────┐  ┌────────────┐      │
│ │Element  │  │Recording │  │Event       │      │
│ │Highlight│  │Indicator │  │Capture     │      │
│ └─────────┘  └──────────┘  └────────────┘      │
│                                    │             │
│                                    ▼             │
│                            ┌────────────┐       │
│                            │Step        │       │
│                            │Factory     │       │
│                            └────────────┘       │
└─────────────────────────────────────────────────┘
```

## Message Flow

```
User Clicks "Start Recording"
        │
        ▼
   Popup Component
        │
        ▼
  chrome.tabs.sendMessage({ type: 'START_RECORDING' })
        │
        ▼
   Content Script
        │
        ▼
  RecordingManager.startRecording()
        │
        ├──► EventCapture.start()
        ├──► ElementHighlighter (attached)
        └──► RecordingIndicator.show()


User Clicks Element
        │
        ▼
   EventCapture.handleClick()
        │
        ▼
   Callback to RecordingManager
        │
        ▼
   StepFactory.create()
        │
        ▼
  chrome.runtime.sendMessage({ type: 'TEST_STEP', payload: step })
        │
        ├──► Background (logs)
        └──► Popup (updates UI)
                │
                ▼
         TestStepsList renders
```

## Data Flow

```
DOM Event
   ↓
EventCapture (captures)
   ↓
StepFactory (transforms)
   ↓
TestStep Object
   ↓
Chrome Message API
   ↓
┌─────────────┬──────────────┐
│             │              │
▼             ▼              ▼
Background   Popup    chrome.storage.local
(logs)      (displays)   (persists)
```

## Class Responsibilities

### Content Script Layer

#### RecordingManager (Coordinator)

```typescript
+ startRecording(): void
+ stopRecording(): void
- setupMessageListener(): void
- handleStepRecorded(element, type, value): void
```

**Responsibility**: Orchestrate recording flow

#### EventCapture (Observer)

```typescript
+ start(highlighter): void
+ stop(): void
- handleClick(event): void
- handleInput(event): void
- handleChange(event): void
```

**Responsibility**: Listen to DOM events

#### StepFactory (Builder)

```typescript
+ create(element, eventType, value): TestStep
- generateId(): string
- getFramePath(): string[]
```

**Responsibility**: Build test step objects

#### ElementHighlighter (View)

```typescript
+ show(element): void
+ hide(): void
+ flash(): void
```

**Responsibility**: Visual feedback

#### RecordingIndicator (View)

```typescript
+ show(): void
+ hide(): void
```

**Responsibility**: Status display

### Popup Layer

#### useRecording (Hook)

```typescript
+ isRecording: boolean
+ steps: TestStep[]
+ startRecording(): Promise<void>
+ stopRecording(): Promise<void>
+ clearSteps(): Promise<void>
```

**Responsibility**: Recording state management

#### TestRecorder (Container)

**Responsibility**: Compose UI components

#### RecordingControls (Presenter)

**Responsibility**: User controls

#### TestStepsList (Presenter)

**Responsibility**: Display steps

## Selector Generation Strategy

```
Priority Order:
1. ID selector (#unique-id)
   └─ Fastest, most reliable

2. Name attribute ([name="fieldName"])
   └─ Common in forms

3. Data attributes ([data-testid="value"])
   └─ Best practice for testing

4. Unique class combination (.class1.class2)
   └─ Often works for modern apps

5. Tag + nth-of-type (div:nth-of-type(3))
   └─ Fallback for dynamic content

6. Full path (body > div > section > button)
   └─ Last resort, most brittle
```

## Storage Strategy

```typescript
// Saved to chrome.storage.local
{
  testSteps: TestStep[]
}

// Auto-save on every new step
// Load on popup mount
// Clear on user action
```

## Extension Lifecycle

```
Extension Installed
   ↓
Background Worker Starts
   ↓
Content Script Injected (all pages)
   ↓
RecordingManager Initialized
   ↓
Listening for messages...


User Opens Popup
   ↓
React App Mounts
   ↓
useRecording Hook Initializes
   ↓
Load steps from storage
   ↓
Setup message listener
   ↓
Ready for interaction
```

## Performance Considerations

### Event Capture

- Uses event capturing (true flag) for early interception
- Debouncing not needed (steps are atomic)
- Minimal overhead when not recording

### Selector Generation

- Cached computations where possible
- Early exit on ID match
- Lazy evaluation of complex paths

### Message Passing

- Lightweight JSON payloads
- No recursive object structures
- Async communication (non-blocking)

### Storage

- Batched writes to storage
- Only save on changes
- Limit stored step count (could add in future)

## Security Considerations

### Content Script Isolation

- Separate execution context
- No direct page JavaScript access
- Safe from XSS on target pages

### Permissions

- `activeTab`: Only access when user interacts
- `storage`: Sandboxed storage
- `scripting`: Required for dynamic injection

### Data Handling

- No network requests in Phase 1
- All data stays local
- User controls data (clear button)

## Extensibility Points

### Future Enhancements

1. **New Event Types**: Add to EventCapture handlers
2. **Export Formats**: Add exporters for different test frameworks
3. **Selector Strategies**: Extend selectorGenerator
4. **AI Integration**: Add analysis layer (Phase 4)
5. **Shadow DOM**: Enhance element traversal
6. **Assertions**: Add validation capture (Phase 3)

### Plugin Architecture (Future)

```typescript
interface RecorderPlugin {
  name: string;
  onStepRecorded(step: TestStep): void;
  onSessionStart(): void;
  onSessionEnd(): void;
}
```

## Testing Strategy (Future)

```
Unit Tests
├── selectorGenerator.test.ts
├── StepFactory.test.ts
└── EventCapture.test.ts

Integration Tests
├── recording-flow.test.ts
└── message-passing.test.ts

E2E Tests
└── full-recording-session.test.ts
```

## Build Process

```
TypeScript → Webpack → Bundle
                ↓
        ┌───────┴───────┐
        │               │
   popup.js       content.js
   (React UI)    (Recorder)
        │               │
        └───────┬───────┘
                ↓
           background.js
           (Coordinator)
                ↓
        Copy Static Assets
        (manifest, icons)
                ↓
            dist/
         (Production)
```

---

## Summary

Phase 1 delivers a **clean, modular, extensible** foundation:

- SOLID principles throughout
- Minimal effective comments
- Type-safe TypeScript
- Modern React patterns
- Manifest v3 compliant
- Ready for Phase 2 enhancements
