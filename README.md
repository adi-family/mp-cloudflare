# Cloudflare

Connect ADI agents and assistants to [Cloudflare](https://developers.cloudflare.com/agents/model-context-protocol/mcp-servers-for-cloudflare/) through Cloudflare's official remote Model Context Protocol (MCP) server, and react automatically to Cloudflare Notifications webhooks. Inspect and manage Workers, KV, R2, D1, DNS, and edge observability.

| kind | name | what it is |
| --- | --- | --- |
| mcp | `cloudflare` | Cloudflare's official Streamable HTTP MCP server (`https://mcp.cloudflare.com/mcp`) |
| trigger | `cloudflare-webhook` | Webhook trigger (`POST /api/hooks/cloudflare-webhook`) that verifies `cf-webhook-auth`, emits `cloudflare.<alert_type>` ADI events, and optionally launches an agent |

## What it does

- **Workers & compute** — Inspect deployed Workers, bindings, and account resources.
- **Storage & data** — Work with KV, R2, and D1 resources.
- **Edge & DNS** — Inspect zones, DNS configuration, and observability data.
- **Webhook automation** — Receive Cloudflare Notification alerts (Workers errors, DDoS attacks, SSL expiry, health checks, billing), verify `cf-webhook-auth`, emit `cloudflare.<alert_type>` platform events, and optionally launch an agent to investigate.

## Install it

```sh
adi-mono marketplace install adi/cloudflare
```

This registers:

1. The `cloudflare` MCP server definition (`https://mcp.cloudflare.com/mcp`, Streamable HTTP transport) in your ADI MCP store.
2. The `cloudflare-webhook` webhook trigger (installed **disabled** by default).

Attach the MCP server to any ADI agent in **Settings → Agents** or via CLI:

```sh
adi-mono agents save <your-agent> --mcp cloudflare
```

Verify both elements:

```sh
adi-mono mcp show cloudflare
adi-mono triggers show cloudflare-webhook
```

## Configure the webhook trigger

1. **Register on ADI Relay and enable the trigger**:

```sh
adi-mono triggers save cloudflare-webhook --enabled true \
  --extra relay=public-eu \
  --extra agent=<your-agent>
```

2. **Create a webhook destination in Cloudflare** — In the Cloudflare Dashboard (**Notifications → Destinations → Webhooks → Create**), paste your relay URL, enter a **Secret**, click **Save and Test**, and attach the destination to any alert policies you want.

3. **Store the secret in ADI** so `cloudflare-webhook` verifies `cf-webhook-auth`:

```sh
adi-mono secrets set CLOUDFLARE_WEBHOOK_SECRET "<your-cloudflare-webhook-secret>"
```

### Trigger settings (`[extra]`)

| key | default | description |
| --- | --- | --- |
| `webhook_secret_env` | `CLOUDFLARE_WEBHOOK_SECRET` | Name of the ADI secret holding your Cloudflare webhook secret (`cf-webhook-auth`). |
| `agent` | `""` | Optional ADI agent id to launch when a matching alert arrives. |
| `events` | `*` | Comma-separated Cloudflare `alert_type` values that launch `agent` (`*` matches all non-test alerts). |
| `emit_events` | `true` | Emit `cloudflare.<alert_type>` events onto the ADI event bus. |

## Authentication (MCP)

- **Transport**: Streamable HTTP (`https://mcp.cloudflare.com/mcp`)
- **Auth**: OAuth 2.1 — sign in with your Cloudflare account when prompted.

## Verify

Once connected and authenticated, try asking your agent:

> "List my Cloudflare accounts and deployed Workers."

## Links

- Official MCP documentation: https://developers.cloudflare.com/agents/model-context-protocol/mcp-servers-for-cloudflare/
- Cloudflare Notifications Webhooks documentation: https://developers.cloudflare.com/notifications/get-started/configure-webhooks/
