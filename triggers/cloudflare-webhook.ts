import { timingSafeEqual } from "node:crypto";
import { agents, events, secrets, trigger } from "@adi/sdk";

if (!trigger.hasPayload()) {
  console.log("[cloudflare-webhook] empty payload (manual test fire) — nothing to process");
  process.exit(0);
}

const rawBytes = await trigger.rawPayload();
const headers = await trigger.headers();

const secretVar = trigger.extra("webhook_secret_env", "CLOUDFLARE_WEBHOOK_SECRET")!;
const webhookSecret = await secrets.get(secretVar);
const authHeader = headers["cf-webhook-auth"];

if (webhookSecret) {
  if (!authHeader) {
    console.error("[cloudflare-webhook] missing cf-webhook-auth header");
    process.exit(1);
  }
  const a = Buffer.from(authHeader, "utf8");
  const b = Buffer.from(webhookSecret, "utf8");
  if (a.length !== b.length || !timingSafeEqual(a, b)) {
    console.error("[cloudflare-webhook] invalid cf-webhook-auth header");
    process.exit(1);
  }
} else {
  console.warn(
    `[cloudflare-webhook] ${secretVar} is not set — skipping cf-webhook-auth verification`,
  );
}

let payload: Record<string, any>;
try {
  payload = JSON.parse(new TextDecoder().decode(rawBytes));
} catch (err) {
  console.error(`[cloudflare-webhook] payload is not valid JSON: ${err}`);
  process.exit(1);
}

const text: string = typeof payload.text === "string" ? payload.text.trim() : "";
const isTestMessage = !payload.alert_type && /this is a test message/i.test(text);
const rawAlertType = isTestMessage
  ? "test"
  : typeof payload.alert_type === "string"
    ? payload.alert_type.toLowerCase()
    : "notification";
const alertType = rawAlertType.replace(/[^a-z0-9._-]+/g, "_") || "notification";
const name: string = payload.name ?? "";
const accountId: string = payload.account_id ?? "";
const policyId: string = payload.policy_id ?? "";
const alertEvent: string = payload.alert_event ?? "";

console.log(
  `[cloudflare-webhook] ${alertType}${name ? ` (${name})` : ""}: ${text.slice(0, 200) || "(no text)"}`,
);

const summary = {
  alert_type: alertType,
  ...(name ? { name } : {}),
  ...(text ? { text } : {}),
  ...(accountId ? { account_id: accountId } : {}),
  ...(policyId ? { policy_id: policyId } : {}),
  ...(alertEvent ? { alert_event: alertEvent } : {}),
  ...(payload.ts ? { timestamp: payload.ts } : {}),
  ...(payload.data && typeof payload.data === "object" ? { data: payload.data } : {}),
};

if (trigger.extraBool("emit_events", true)) {
  const eventName = `cloudflare.${alertType}`;
  try {
    await events.emit(eventName, summary);
  } catch (err) {
    console.error(`[cloudflare-webhook] failed to emit ${eventName}: ${err}`);
  }
}

if (isTestMessage) {
  process.exit(0);
}

const agent = trigger.extra("agent");
const eventsRaw = trigger.extra("events", "*")!;
const allowedEvents =
  eventsRaw === "*"
    ? null
    : new Set(
        eventsRaw
          .split(",")
          .map((s) => s.trim().toLowerCase())
          .filter(Boolean),
      );

if (agent && (!allowedEvents || allowedEvents.has(alertType))) {
  const lines = [
    `Cloudflare alert: ${alertType}${name ? ` (${name})` : ""}`,
    accountId ? `Account ID: ${accountId}` : "",
    alertEvent ? `Event: ${alertEvent}` : "",
    text ? `Details: ${text}` : "",
    "",
    "Use the cloudflare MCP server to inspect the affected Workers, DNS zones, or edge observability data, then summarize the impact and recommended remediation.",
  ].filter((line, idx, arr) => line !== "" || (idx > 0 && idx < arr.length - 1));

  try {
    await agents.run(agent, { message: lines.join("\n") });
  } catch (err) {
    console.error(`[cloudflare-webhook] failed to launch agent ${agent}: ${err}`);
    process.exit(1);
  }
}
