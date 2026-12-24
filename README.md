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

**Claude** (claude.ai / Claude Desktop): add a custom connector and paste `https://www.zultx.online/api/mcp`.

**Test from a terminal:**

```bash
npx @modelcontextprotocol/inspector https://www.zultx.online/api/mcp
```

Desktop chat clients cannot sign payments themselves, so they get the three free tools.
Agents and bots with an x402 wallet can use every tool.

## Paying with x402

When a paid tool is called without payment, the server answers `402 Payment Required` with the price,
network (Base) and receiving address. An x402-capable client signs a USDC payment, retries, and gets the data.
See the x402 docs: https://www.x402.org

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
