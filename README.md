# Cloudflare MCP

Connect ADI agents and assistants to [Cloudflare](https://developers.cloudflare.com/agents/model-context-protocol/mcp-servers-for-cloudflare/) through Cloudflare's official remote Model Context Protocol (MCP) server. Inspect and manage Workers, KV, R2, D1, DNS, and edge observability.

| kind | name | what it is |
| --- | --- | --- |
| mcp | `cloudflare` | Cloudflare's official Streamable HTTP MCP server (`https://mcp.cloudflare.com/mcp`) |

## What it does

- **Workers & compute** — Inspect deployed Workers, bindings, and account resources.
- **Storage & data** — Work with KV, R2, and D1 resources.
- **Edge & DNS** — Inspect zones, DNS configuration, and observability data.

## Install it

```sh
adi-mono marketplace install adi/cloudflare
```

This registers the `cloudflare` MCP server definition (`https://mcp.cloudflare.com/mcp`, Streamable HTTP transport) in your ADI MCP store.

Attach it to any ADI agent in **Settings → Agents** or via CLI:

```sh
adi-mono agents save <your-agent> --mcp cloudflare
```

Verify the server definition:

```sh
adi-mono mcp show cloudflare
```

## Authentication

- **Transport**: Streamable HTTP (`https://mcp.cloudflare.com/mcp`)
- **Auth**: OAuth 2.1 — sign in with your Cloudflare account when prompted.

## Verify

Once connected and authenticated, try asking your agent:

> "List my Cloudflare accounts and deployed Workers."

## Links

- Official MCP documentation: https://developers.cloudflare.com/agents/model-context-protocol/mcp-servers-for-cloudflare/
