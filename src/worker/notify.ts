import type { DiffSummary } from "./diff";

interface SendChangeAlertInput {
  toEmail: string;
  monitorName: string;
  monitorUrl: string;
  diff: DiffSummary;
}

interface WebhookAlertInput {
  monitorName: string;
  monitorUrl: string;
  diff: DiffSummary;
  webhookUrl?: string | null;
  slackWebhookUrl?: string | null;
}

/**
 * Sends a change-alert email via Resend's HTTP API. If RESEND_API_KEY isn't
 * set (e.g. local dev without email configured yet), this logs to the
 * console instead of throwing, so the worker keeps running.
 */
export async function sendChangeAlert({ toEmail, monitorName, monitorUrl, diff }: SendChangeAlertInput) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.ALERTS_FROM_EMAIL ?? "Sniffly <alerts@sniffly.watch>";

  const html = renderEmailHtml({ monitorName, monitorUrl, diff });

  if (!apiKey) {
    console.log(`[email skipped — no RESEND_API_KEY] Would have alerted ${toEmail} about "${monitorName}"`);
    return;
  }

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: toEmail,
      subject: `Change detected: ${monitorName}`,
      html,
    }),
  });

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`Resend API error (${res.status}): ${body}`);
  }
}

export async function sendWebhookAlerts({ webhookUrl, slackWebhookUrl, monitorName, monitorUrl, diff }: WebhookAlertInput) {
  const summary = {
    monitorName,
    monitorUrl,
    additions: diff.additions,
    deletions: diff.deletions,
    preview: diff.preview,
  };
  const deliveries: Promise<void>[] = [];

  if (slackWebhookUrl) {
    deliveries.push(postJson(slackWebhookUrl, {
      text: `Change detected: *${monitorName}* (+${diff.additions} / -${diff.deletions})\n${monitorUrl}`,
      blocks: [
        { type: "section", text: { type: "mrkdwn", text: `*Change detected: ${monitorName}*\n<${monitorUrl}|Open monitored URL>` } },
        { type: "section", text: { type: "mrkdwn", text: `+${diff.additions} added · -${diff.deletions} removed` } },
      ],
    }));
  }
  if (webhookUrl) deliveries.push(postJson(webhookUrl, { type: "change.detected", occurredAt: new Date().toISOString(), ...summary }));
  await Promise.all(deliveries);
}

export async function sendDigestAlert({
  toEmail,
  changes,
}: {
  toEmail: string;
  changes: Array<{ monitorName: string; monitorUrl: string; detectedAt: Date }>;
}) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.log(`[digest skipped — no RESEND_API_KEY] Would have alerted ${toEmail} about ${changes.length} change(s)`);
    return;
  }
  const items = changes.map((change) => `<li><a href="${escapeHtml(change.monitorUrl)}">${escapeHtml(change.monitorName)}</a> — ${change.detectedAt.toISOString()}</li>`).join("");
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: process.env.ALERTS_FROM_EMAIL ?? "Sniffly <alerts@sniffly.watch>",
      to: toEmail,
      subject: `Sniffly daily digest: ${changes.length} change${changes.length === 1 ? "" : "s"}`,
      html: `<div style="font-family:-apple-system,sans-serif"><h2>Your daily Sniffly digest</h2><p>${changes.length} monitored change(s) were detected.</p><ul>${items}</ul></div>`,
    }),
  });
  if (!response.ok) throw new Error(`Resend API error (${response.status})`);
}

async function postJson(url: string, body: unknown) {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", "User-Agent": "SnifflyBot/1.0" },
    body: JSON.stringify(body),
  });
  if (!response.ok) throw new Error(`Webhook delivery failed with HTTP ${response.status}`);
}

function renderEmailHtml({
  monitorName,
  monitorUrl,
  diff,
}: {
  monitorName: string;
  monitorUrl: string;
  diff: DiffSummary;
}): string {
  const lines = diff.preview
    .map((line) => {
      const bg = line.type === "add" ? "#e6ffed" : line.type === "remove" ? "#ffeef0" : "transparent";
      const color = line.type === "add" ? "#1a7f37" : line.type === "remove" ? "#cf222e" : "#57606a";
      const prefix = line.type === "add" ? "+" : line.type === "remove" ? "-" : " ";
      return `<div style="background:${bg};color:${color};font-family:ui-monospace,monospace;font-size:12px;padding:2px 8px;white-space:pre-wrap;">${prefix} ${escapeHtml(line.value)}</div>`;
    })
    .join("");

  return `
    <div style="font-family:-apple-system,sans-serif;max-width:600px;margin:0 auto;">
      <h2 style="font-size:16px;">Change detected on <strong>${escapeHtml(monitorName)}</strong></h2>
      <p style="color:#6b7280;font-size:13px;font-family:ui-monospace,monospace;">${escapeHtml(monitorUrl)}</p>
      <p style="font-size:13px;color:#374151;">
        <strong style="color:#1a7f37;">+${diff.additions} added</strong>
        &nbsp;·&nbsp;
        <strong style="color:#cf222e;">-${diff.deletions} removed</strong>
      </p>
      <div style="border:1px solid #e5e7eb;border-radius:8px;overflow:hidden;margin-top:12px;">
        ${lines}
      </div>
    </div>
  `;
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
