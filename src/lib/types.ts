export type MonitorType = "WEBPAGE" | "API";
export type CheckFrequency = "MIN_5" | "MIN_15" | "HOURLY" | "DAILY";
export type MonitorStatus = "ACTIVE" | "PAUSED" | "ERROR";

export interface MonitorListItem {
  id: string;
  name: string;
  url: string;
  type: MonitorType;
  frequency: CheckFrequency;
  status: MonitorStatus;
  lastCheckedAt: string | null; // ISO string
  lastChangedAt: string | null; // ISO string
  lastError?: string | null;
}

export const FREQUENCY_LABEL: Record<CheckFrequency, string> = {
  MIN_5: "Every 5 min",
  MIN_15: "Every 15 min",
  HOURLY: "Hourly",
  DAILY: "Daily",
};

export interface DiffLineItem {
  type: "add" | "remove" | "context";
  value: string;
}

export interface DiffSummaryItem {
  type: "text" | "json";
  additions: number;
  deletions: number;
  preview: DiffLineItem[];
  fields?: Array<{
    path: string;
    type: "added" | "removed" | "changed";
    oldValue?: unknown;
    newValue?: unknown;
  }>;
}

export interface ChangeEventListItem {
  id: string;
  detectedAt: string;
  diffSummary: DiffSummaryItem;
}

export interface MonitorDetailItem extends MonitorListItem {
  selector: string | null;
  jsonPaths: string[];
  ignorePatterns: string[];
  createdAt: string;
  totalChecks: number;
}

export interface UserSettings {
  id: string;
  name: string | null;
  email: string;
  timezone: string;
  notificationMode: "INSTANT" | "DIGEST";
  slackWebhookUrl: string | null;
  webhookUrl: string | null;
}
