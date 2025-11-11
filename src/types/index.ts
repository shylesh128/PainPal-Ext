// Test Step Types
export type EventType =
  | "click"
  | "input"
  | "change"
  | "select"
  | "hover"
  | "navigation";

export interface ShadowPath {
  shadowHosts: string[];
  finalSelector: string;
}

export interface TestStep {
  id: string;
  selector: string;
  eventType: EventType;
  value?: string;
  timestamp: number;
  framePath?: string[];
  xpath?: string;
  tagName?: string;
  textContent?: string;
  attributes?: Record<string, string>;
  context?: string;
  url?: string; // For navigation steps
  shadowPath?: ShadowPath; // For elements inside Shadow DOM
}

// Message Types
export type MessageType =
  | "START_RECORDING"
  | "STOP_RECORDING"
  | "TEST_STEP"
  | "RECORDING_STATUS"
  | "GET_STEPS"
  | "CLEAR_STEPS"
  | "RUN_TESTS"
  | "PING"
  | "PLAY_SESSION";

export interface BaseMessage {
  type: MessageType;
}

export interface TestStepMessage extends BaseMessage {
  type: "TEST_STEP";
  payload: TestStep;
}

export interface RecordingStatusMessage extends BaseMessage {
  type: "RECORDING_STATUS";
  isRecording: boolean;
}

export interface StartRecordingMessage extends BaseMessage {
  type: "START_RECORDING";
}

export interface StopRecordingMessage extends BaseMessage {
  type: "STOP_RECORDING";
}

export interface GetStepsMessage extends BaseMessage {
  type: "GET_STEPS";
}

export interface ClearStepsMessage extends BaseMessage {
  type: "CLEAR_STEPS";
}

export interface PingMessage extends BaseMessage {
  type: "PING";
}

export type ChromeMessage =
  | TestStepMessage
  | RecordingStatusMessage
  | StartRecordingMessage
  | StopRecordingMessage
  | GetStepsMessage
  | ClearStepsMessage
  | PingMessage;

// Storage Types
export interface StoredTestSession {
  id: string;
  name: string;
  url: string;
  steps: TestStep[];
  createdAt: number;
  updatedAt: number;
}

export interface RecordingState {
  isRecording: boolean;
  currentSession?: StoredTestSession;
  steps: TestStep[];
}
