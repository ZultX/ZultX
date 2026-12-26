<!-- mcp-name: io.github.ZultX/zultx-whale-radar -->

<p align="center"><img src="assets/logo-512.png" width="120" alt="ZultX logo"></p>

# ZultX Whale Radar: MCP server

Whale-buy data and token trust scores for **Solana** and **Base**, for AI agents and trading bots.
Three tools are free. The rest are pay-per-call in USDC on Base using the [x402](https://www.x402.org) protocol. No API key, no signup.

- **Endpoint:** `https://www.zultx.online/api/mcp` (Streamable HTTP, no authentication)
- **Landing page:** https://www.zultx.online/mcp
- **Server card:** https://www.zultx.online/.well-known/mcp/server-card.json
- **Web app (free):** https://www.zultx.online/radar

> Use the **www** address. The bare domain redirects, and MCP clients do not follow redirects on POST.

A "whale buy" here means a single buy of **$2,000 or more** in a trending pool on Solana or Base.

## Tools

| Tool | Price | What it does |
|---|---|---|
| `get_trending_whales` | Free | Top 3 tokens by whale-buy volume in the last 24 hours |
| `get_token_trust_score` | Free | 0-100 trust score, letter grade and the exact red flags (RugCheck on Solana, GoPlus on Base) |
| `get_market_pulse` | Free | 24h whale buys, total volume, hot-token count, top token |
| `get_whale_feed` | $0.01 | Newest whale buys with filters (chain, min size, age). Built for polling bots |
| `scan_token_whales` | $0.01 | Live buys and sells of one token: pressure, unique buyers, concentration, biggest trades |
| `get_hot_tokens` | $0.02 | Tokens that 2+ different wallets bought recently, with trust scores |
| `track_whale_wallet` | $0.03 | 1-7 day profile of one wallet: buys, sizes, accumulation signals, activity score |
| `get_token_report` | $0.05 | Scan + whale log + trust score + plain-language signals in one call |

Prices are per call in USDC and may change; the server card always shows the current price.
Arguments are checked **before** payment is requested, so a malformed call is never charged.

## Connect

**Any client that supports remote (Streamable HTTP) MCP servers**, for example Cursor (`.cursor/mcp.json`):

```json
{
  "mcpServers": {
    "zultx": { "url": "https://www.zultx.online/api/mcp" }
  }
}
```

**Claude Code:**

```bash
claude mcp add --transport http zultx https://www.zultx.online/api/mcp
```

**VS Code** (`.vscode/mcp.json`):

```json
{
  "servers": {
    "zultx": { "type": "http", "url": "https://www.zultx.online/api/mcp" }
  }
}
```

**Claude** (claude.ai / Claude Desktop): add a custom connector and paste `https://www.zultx.online/api/mcp`.

**Test from a terminal:**

```bash
npx @modelcontextprotocol/inspector https://www.zultx.online/api/mcp
```

Desktop chat clients cannot sign payments themselves, so they get the three free tools.
Agents and bots with an x402 wallet can use every tool.

## Paying with x402

ZultX uses the [x402 MCP transport](https://github.com/x402-foundation/x402/blob/main/specs/transports-v2/mcp.md).
When a paid tool is called without payment, the reply is an MCP tool result with `isError: true` whose
`structuredContent` holds the payment requirements (price, network, receiving address). An x402-capable client signs a
USDC payment, repeats the call with it in `_meta["x402/payment"]`, and gets the data.

You need a wallet holding USDC on Base. No ETH is needed for gas.

An example client is in [`examples/paid-call.mjs`](examples/paid-call.mjs). It refuses to pay more than $0.05 per call.

```bash
cd examples
npm install
PRIVATE_KEY=0x... node paid-call.mjs scan_token_whales '{"address":"So11111111111111111111111111111111111111112"}'
```

Use a separate wallet with only a few dollars in it, and never commit the key.

## Paid tools over plain HTTP

Every paid tool is also a normal x402 endpoint: `GET https://www.zultx.online/api/x402/<tool_name>` with the arguments as query parameters.

```bash
curl -i "https://www.zultx.online/api/x402/scan_token_whales?address=So11111111111111111111111111111111111111112"
```

Without payment the reply is HTTP `402` with a `PAYMENT-REQUIRED` header. An x402 HTTP client signs the payment and repeats
the request with `PAYMENT-SIGNATURE`. The full description is at https://www.zultx.online/openapi.json

## Which tool when

| You want to | Call | Arguments |
|---|---|---|
| See where big money is going now | `get_trending_whales` | `chain` (optional) |
| Check a token before buying | `get_token_trust_score` | `address` |
| Get a one-line market summary | `get_market_pulse` | none |
| Poll for new whale buys (bots) | `get_whale_feed` | `chain`, `min_usd`, `minutes`, `limit` (all optional) |
| See buy and sell pressure on one token | `scan_token_whales` | `address` |
| Find tokens several wallets are buying | `get_hot_tokens` | `chain`, `minutes`, `min_wallets`, `limit` (all optional) |
| Look at one wallet's history | `track_whale_wallet` | `wallet`, `days` (optional, 1-7) |
| Do full due diligence before a trade | `get_token_report` | `address` |

`chain` is `solana` or `base`. It is detected from the address, so you can leave it out.

## Call it without an MCP client

```bash
curl -s https://www.zultx.online/api/mcp \
  -H 'content-type: application/json' \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"get_trending_whales","arguments":{}}}'
```

## Troubleshooting

| You see | What to do |
|---|---|
| Redirect or failed connection | Use `https://www.zultx.online/api/mcp` (with `www`) |
| HTTP 405 on GET | Expected. Send a POST with a JSON-RPC body |
| `invalid_arguments` | The message includes a working example |
| `rate_limited` | Free tools have a per-minute limit. Wait and retry |
| `payments_unavailable` | Paid tools are temporarily off. Free tools still work |
| `provider_busy` | The market data provider is busy. Retry in about a minute |

## Example prompts

- "Which tokens are whales buying right now on Solana?"
- "Is this token safe? Give me the trust score and red flags: `<address>`"
- "Which tokens did two or more different whales buy in the last hour? Include trust scores."
- "Give me a full report on `<token address>` before I trade."

## Honest limits

- Data comes from ZultX's own log of whale buys ($2,000+) in trending pools, not the full chain.
- The wallet "activity score" measures activity, not profit or skill.
- Trust scores come from public checkers (RugCheck, GoPlus) and can miss risks.
- Information only. **Not financial advice.**

## Links

Website https://www.zultx.online · GitHub https://github.com/ZultX/ZultX · MCP page https://www.zultx.online/mcp · Developers https://www.zultx.online/developers

Built by [Hardik Z. Sharma](https://portfolio.zultx.online), founder of [ZultX](https://www.zultx.online).

## License

Documentation in this repository is MIT licensed. The hosted service is operated by ZultX.
